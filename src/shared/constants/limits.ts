/**
 * Approved UTF-8 byte-based request payload caps (API.md Section 5).
 * Enforced before Zod validation.
 */
export const PAYLOAD_LIMITS_BYTES = {
  /** Standard JSON endpoints: 100 KB */
  JSON_DEFAULT: 100 * 1024,
  /** Blueprint Markdown edit (PUT .../documents/:docType): 300 KB */
  DOCUMENT_MARKDOWN: 300 * 1024,
  /** External coding-agent feedback (POST .../feedback): 50 KB */
  AGENT_FEEDBACK: 50 * 1024,
} as const;

export const PAGINATION_LIMITS = {
  DEFAULT: 20,
  MIN: 1,
  MAX: 100,
} as const;

export const IDEMPOTENCY_KEY_LIMITS = {
  MIN_LENGTH: 16,
  MAX_LENGTH: 128,
} as const;

export const SSE_HEARTBEAT_INTERVAL_MS = 15_000;

export const DEFAULT_AI_TIMEOUTS_SEC = {
  discovery_round: 60,
  product_definition: 120,
  blueprint_doc: 180,
  roadmap: 180,
  task_prompt: 120,
  feedback_analysis: 120,
} as const;
