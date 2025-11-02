
import { Author, Work, OpenAlexAuthorsResponse, OpenAlexWorksResponse } from '../types';

const BASE_URL = "https://api.openalex.org";

/**
 * Finds the most relevant author on OpenAlex by name.
 * Heuristic: selects the author with the highest works_count from the first page of search results.
 */
export const findAuthor = async (name: string): Promise<Author | null> => {
  const url = `${BASE_URL}/authors?search=${encodeURIComponent(name)}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch author: ${response.statusText}`);
  }
  const data: OpenAlexAuthorsResponse = await response.json();
  if (data.results && data.results.length > 0) {
    // A simple heuristic: return the author with the most works.
    return data.results.sort((a, b) => b.works_count - a.works_count)[0];
  }
  return null;
};

/**
 * Fetches all works for a given OpenAlex author ID using cursor pagination.
 */
export const fetchAllWorks = async (authorId: string): Promise<Work[]> => {
  const allWorks: Work[] = [];
  let cursor: string | null = "*";
  const perPage = 200; // Max allowed per page

  while (cursor) {
    const url = `${BASE_URL}/works?filter=author.id:${authorId}&per-page=${perPage}&cursor=${cursor}`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch works: ${response.statusText}`);
    }
    const data: OpenAlexWorksResponse = await response.json();
    
    if (data.results && data.results.length > 0) {
      allWorks.push(...data.results);
    }
    
    cursor = data.meta.next_cursor;

    // Small delay to be polite to the API
    if (cursor) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }

  return allWorks;
};
