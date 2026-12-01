export type SearchResultType = "project" | "research" | "blog" | "page" | "link";

export interface SearchResult {
  id: string;
  type: SearchResultType;
  title: string;
  snippet: string;
  href: string;
  tags: string[];
  score: number;
}

