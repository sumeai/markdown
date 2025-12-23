
export interface MarkdownFile {
  id: string;
  title: string;
  content: string;
  updatedAt: number;
}

export enum AIServiceAction {
  SUMMARIZE = 'SUMMARIZE',
  FIX_GRAMMAR = 'FIX_GRAMMAR',
  GENERATE_DIAGRAM = 'GENERATE_DIAGRAM',
  EXPLAIN = 'EXPLAIN'
}
