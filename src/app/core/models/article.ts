import { User } from './user';

export interface Article {
  _id: string; // Changed from optional to required
  title: string;
  slug: string;
  content: string;
  author: string; // ObjectId
  authorName: string;
  imageUrl?: string;
  tags: string[];
  views: number;
  likes: number;
  createdAt: Date; // Changed from optional to required
  updatedAt: Date; // Changed from optional to required
}

// Remove ArticleWithAuthor interface since backend doesn't provide full user data
// export interface ArticleWithAuthor extends Omit<Article, 'author'> {
//   author: User;
// }

export interface ArticleCreateRequest {
  title: string;
  content: string;
  imageUrl?: string;
  tags: string[];
}

export interface ArticleUpdateRequest {
  title?: string;
  content?: string;
  imageUrl?: string;
  tags?: string[];
}

export interface ArticleListResponse {
  articles: Article[]; // Changed from ArticleWithAuthor[] to Article[]
  totalCount: number;
  currentPage: number;
  totalPages: number;
}

export interface ArticleStats {
  views: number;
  likes: number;
  commentsCount: number;
}

// Backend response interfaces
export interface BackendArticleListResponse {
  articles: BackendArticleResponse[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface BackendArticleResponse {
  _id: string;
  title: string;
  slug: string;
  content: string;
  author: string;
  authorName: string;
  imageUrl?: string;
  tags: string[];
  views: number;
  likes: number;
  createdAt: string;
  updatedAt: string;
}