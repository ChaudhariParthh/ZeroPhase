export const DOC_TYPES = [
  'PRD',
  'DESIGN',
  'ARCHITECTURE',
  'DATABASE',
  'API',
  'AGENTS',
] as const;

export type DocType = (typeof DOC_TYPES)[number];

export const DOC_FILENAMES: Record<DocType, string> = {
  PRD: 'PRD.md',
  DESIGN: 'DESIGN.md',
  ARCHITECTURE: 'ARCHITECTURE.md',
  DATABASE: 'DATABASE.md',
  API: 'API.md',
  AGENTS: 'AGENTS.md',
};

export const DOC_LABELS: Record<DocType, string> = {
  PRD: 'Product Requirements',
  DESIGN: 'Design & UX',
  ARCHITECTURE: 'System Architecture',
  DATABASE: 'Database Schema',
  API: 'API Contract',
  AGENTS: 'Coding-Agent Instructions',
};

/**
 * Approved blueprint dependency DAG (PRD.md Section 12.1):
 *   PRD -> (DESIGN, ARCHITECTURE) -> DATABASE -> API -> AGENTS
 * Maps each document to its direct upstream parent documents.
 */
export const DOC_DEPENDENCIES: Record<DocType, readonly DocType[]> = {
  PRD: [],
  DESIGN: ['PRD'],
  ARCHITECTURE: ['PRD'],
  DATABASE: ['DESIGN', 'ARCHITECTURE'],
  API: ['DATABASE'],
  AGENTS: ['API'],
};

/**
 * Direct downstream children for each blueprint document.
 */
export const DOC_DEPENDENTS: Record<DocType, readonly DocType[]> = {
  PRD: ['DESIGN', 'ARCHITECTURE'],
  DESIGN: ['DATABASE'],
  ARCHITECTURE: ['DATABASE'],
  DATABASE: ['API'],
  API: ['AGENTS'],
  AGENTS: [],
};

/**
 * Returns all transitive downstream dependents of a document in topological order.
 */
export function getTransitiveDependents(docType: DocType): DocType[] {
  const visited = new Set<DocType>();
  const result: DocType[] = [];

  const visit = (current: DocType) => {
    for (const child of DOC_DEPENDENTS[current]) {
      if (!visited.has(child)) {
        visited.add(child);
        result.push(child);
        visit(child);
      }
    }
  };

  visit(docType);
  return DOC_TYPES.filter(type => visited.has(type));
}
