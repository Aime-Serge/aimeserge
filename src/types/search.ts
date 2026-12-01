export type SearchResultType = "project" | "research" | "blog" | "page";

export interface SearchResult {
  id: string;
  type: SearchResultType;
  title: string;
  snippet: string;
  href: string;
  tags: string[];
  score: number;
}

