export interface Author {
  id: string;
  display_name: string;
  works_count: number;
  cited_by_count: number;
  summary_stats: {
    h_index: number;
  };
}

export interface Work {
  id: string;
  display_name: string;
  publication_year: number;
  publication_date: string;
  type: string;
  cited_by_count: number;
  doi: string | null;
  authorships: {
    author: {
      display_name: string;
    };
  }[];
  primary_location: {
    source: {
      id: string | null;
      display_name: string | null;
      type: string | null;
      issn_l: string | null;
      issn: string[] | null;
      metrics: {
        year: number;
        scimago_quartile: number | null;
      }[] | null;
    } | null;
  } | null;
}

export interface AnalysisResult {
  researcherName: string;
  hIndex?: number;
  works?: Work[];
  totalJournalPublications?: number;
  totalQ1JournalPublications?: number;
  totalCitations?: number;
  error?: string;
}

export interface OpenAlexAuthorsResponse {
  results: Author[];
}

export interface OpenAlexWorksResponse {
  meta: {
    count: number;
    next_cursor: string | null;
  };
  results: Work[];
}