import { describe, expect, it } from 'vitest';
import {
  AGENT_PRESETS,
  CODING_AGENTS,
  DOC_DEPENDENCIES,
  DOC_DEPENDENTS,
  DOC_FILENAMES,
  DOC_TYPES,
  PAYLOAD_LIMITS_BYTES,
  TASK_COMPLETED_LABEL,
  TASK_STATUSES,
  getTransitiveDependents,
} from '@/shared/constants';

describe('shared constants', () => {
  it('defines the 6 blueprint documents and approved dependency DAG', () => {
    expect(DOC_TYPES).toEqual([
      'PRD',
      'DESIGN',
      'ARCHITECTURE',
      'DATABASE',
      'API',
      'AGENTS',
    ]);
    expect(DOC_FILENAMES.PRD).toBe('PRD.md');
    expect(DOC_DEPENDENCIES.PRD).toEqual([]);
    expect(DOC_DEPENDENCIES.DESIGN).toEqual(['PRD']);
    expect(DOC_DEPENDENCIES.ARCHITECTURE).toEqual(['PRD']);
    expect(DOC_DEPENDENCIES.DATABASE).toEqual(['DESIGN', 'ARCHITECTURE']);
    expect(DOC_DEPENDENCIES.API).toEqual(['DATABASE']);
    expect(DOC_DEPENDENCIES.AGENTS).toEqual(['API']);

    expect(DOC_DEPENDENTS.PRD).toEqual(['DESIGN', 'ARCHITECTURE']);
    expect(getTransitiveDependents('PRD')).toEqual([
      'DESIGN',
      'ARCHITECTURE',
      'DATABASE',
      'API',
      'AGENTS',
    ]);
    expect(getTransitiveDependents('DATABASE')).toEqual(['API', 'AGENTS']);
    expect(getTransitiveDependents('AGENTS')).toEqual([]);
  });

  it('defines all approved coding agent presets', () => {
    expect(CODING_AGENTS).toEqual([
      'codex',
      'antigravity',
      'cursor',
      'claude_code',
      'generic',
    ]);
    for (const agent of CODING_AGENTS) {
      expect(AGENT_PRESETS[agent].id).toBe(agent);
      expect(AGENT_PRESETS[agent].label.length).toBeGreaterThan(0);
    }
  });

  it('defines honest task completion label and approved payload byte limits', () => {
    expect(TASK_STATUSES).toEqual([
      'not_started',
      'in_progress',
      'blocked',
      'completed',
    ]);
    expect(TASK_COMPLETED_LABEL).toBe('Done (Self-Reported)');
    expect(PAYLOAD_LIMITS_BYTES.JSON_DEFAULT).toBe(102_400);
    expect(PAYLOAD_LIMITS_BYTES.DOCUMENT_MARKDOWN).toBe(307_200);
    expect(PAYLOAD_LIMITS_BYTES.AGENT_FEEDBACK).toBe(51_200);
  });
});
