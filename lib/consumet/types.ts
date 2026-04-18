export interface MangaResult {
  id: string;
  title: string;
  image: string;
  href?: string;
  headerForImage?: Record<string, string>;
  description?: string;
  status?: string;
  genres?: string[];
  authors?: string[];
  chapters?: Chapter[];
}

export interface Chapter {
  id: string;
  title?: string;
  chapterNumber?: string;
  releaseDate?: string;
  volumeNumber?: string;
}

export interface ChapterPage {
  img: string;
  page: number;
  headerForImage?: Record<string, string>;
}

export interface SearchResult {
  currentPage: number;
  hasNextPage: boolean;
  results: MangaResult[];
}
