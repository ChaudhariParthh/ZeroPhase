export const CODING_AGENTS = [
  'codex',
  'antigravity',
  'cursor',
  'claude_code',
  'generic',
] as const;

export type CodingAgent = (typeof CODING_AGENTS)[number];

export interface AgentPreset {
  id: CodingAgent;
  label: string;
  shortLabel: string;
}

export const AGENT_PRESETS: Record<CodingAgent, AgentPreset> = {
  codex: {
    id: 'codex',
    label: 'Codex',
    shortLabel: 'Codex',
  },
  antigravity: {
    id: 'antigravity',
    label: 'Antigravity',
    shortLabel: 'Antigravity',
  },
  cursor: {
    id: 'cursor',
    label: 'Cursor',
    shortLabel: 'Cursor',
  },
  claude_code: {
    id: 'claude_code',
    label: 'Claude Code',
    shortLabel: 'Claude',
  },
  generic: {
    id: 'generic',
    label: 'Generic Coding Agent',
    shortLabel: 'Generic',
  },
};

export const DEFAULT_CODING_AGENT: CodingAgent = 'cursor';
