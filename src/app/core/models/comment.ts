export interface Comment {
  _id: string;
  content: string;
  author: string;
  authorName: string;
  articleId: string; // Changed from 'article' to 'articleId' to match backend
  parentComment?: string;
  createdAt: Date;
  updatedAt: Date;
  replies?: Comment[];
}

export interface CommentTree {
  comment: Comment;
  replies: CommentTree[];
}

export interface CommentCreateRequest {
  articleId: string; // Changed from 'article' to 'articleId' to match backend
  content: string;
  parentComment?: string;
}

export interface CommentUpdateRequest {
  content: string;
}