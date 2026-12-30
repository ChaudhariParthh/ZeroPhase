import 'server-only';
import { and, eq, inArray, lt, sql } from 'drizzle-orm';
import { getDb, type ZeroPhaseDatabase } from '@/server/db';
import {
  generationAttempts,
  quotaReservations,
  rateLimitBuckets,
  sessions,
  usageQuotaPeriods,
  verifications,
} from '@/server/db/schema';

export interface CleanupSummary {
  expiredSessionsDeleted: number;
  expiredVerificationsDeleted: number;
  expiredRateLimitsDeleted: number;
  staleGenerationsMarked: number;
  expiredReservationsReleased: number;
}

/**
 * Deletes expired auth/rate-limit rows and sweeps stale generation leases
 * (DATABASE.md §6, IMPLEMENTATION_PLAN.md P04-T05).
 */
export async function runExpiredRecordsCleanup(
  db: ZeroPhaseDatabase = getDb(),
  now: Date = new Date(),
): Promise<CleanupSummary> {
  const deletedSessions = await db
    .delete(sessions)
    .where(lt(sessions.expiresAt, now))
    .returning({ id: sessions.id });

  const deletedVerifications = await db
    .delete(verifications)
    .where(lt(verifications.expiresAt, now))
    .returning({ id: verifications.id });

  const deletedBuckets = await db
    .delete(rateLimitBuckets)
    .where(lt(rateLimitBuckets.expiresAt, now))
    .returning({ scope: rateLimitBuckets.scope });

  const { staleGenerationsMarked, expiredReservationsReleased } = await db.transaction(
    async tx => {
      const staleAttempts = await tx
        .update(generationAttempts)
        .set({
          status: 'stale',
          errorCode: 'LEASE_LOST',
          errorSummary: 'Generation lease expired before completion.',
          updatedAt: now,
        })
        .where(
          and(
            eq(generationAttempts.status, 'running'),
            lt(generationAttempts.leaseExpiresAt, now),
          ),
        )
        .returning({ id: generationAttempts.id });

      const expiredReservations = await tx
        .update(quotaReservations)
        .set({
          status: 'expired',
          resolvedAt: now,
          updatedAt: now,
        })
        .where(
          and(
            eq(quotaReservations.status, 'reserved'),
            lt(quotaReservations.expiresAt, now),
          ),
        )
        .returning({
          quotaPeriodId: quotaReservations.quotaPeriodId,
          units: quotaReservations.units,
        });

      const grouped = new Map<string, number>();
      for (const row of expiredReservations) {
        grouped.set(
          row.quotaPeriodId,
          (grouped.get(row.quotaPeriodId) ?? 0) + row.units,
        );
      }

      if (grouped.size > 0) {
        const periodIds = [...grouped.keys()];
        await tx
          .select({ id: usageQuotaPeriods.id })
          .from(usageQuotaPeriods)
          .where(inArray(usageQuotaPeriods.id, periodIds))
          .for('update');

        for (const [periodId, units] of grouped.entries()) {
          await tx
            .update(usageQuotaPeriods)
            .set({
              aiGenerationsReserved: sql`GREATEST(0, ${usageQuotaPeriods.aiGenerationsReserved} - ${units})`,
              updatedAt: now,
            })
            .where(eq(usageQuotaPeriods.id, periodId));
        }
      }

      return {
        staleGenerationsMarked: staleAttempts.length,
        expiredReservationsReleased: expiredReservations.length,
      };
    },
  );

  return {
    expiredSessionsDeleted: deletedSessions.length,
    expiredVerificationsDeleted: deletedVerifications.length,
    expiredRateLimitsDeleted: deletedBuckets.length,
    staleGenerationsMarked,
    expiredReservationsReleased,
  };
}
