import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, BehaviorSubject, of } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

import { 
  Comment, 
  CommentCreateRequest, 
  CommentUpdateRequest,
  CommentTree 
} from '../models/comment';

// Backend response interfaces - UPDATED to use articleId
export interface BackendCommentResponse {
  _id: string;
  articleId: string; // Changed from 'article' to 'articleId'
  parentComment: string | null;
  author: string;
  authorName: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface BackendCommentTreeResponse {
  comment: BackendCommentResponse;
  replies: BackendCommentTreeResponse[];
}

@Injectable({
  providedIn: 'root'
})
export class CommentService {
  private apiUrl = `${environment.apiUrl}/comments`;
  private loadingSubject = new BehaviorSubject<boolean>(false);
  public loading$ = this.loadingSubject.asObservable();

  constructor(private http: HttpClient) {}

  // Get comments for an article
  // In comment.service.ts - update the getArticleComments method
getArticleComments(articleId: string): Observable<CommentTree[]> {
  this.loadingSubject.next(true);
  
  const url = `${this.apiUrl}/article/${articleId}`;
  console.log('📡 Fetching comments from URL:', url);
  
  return this.http.get<BackendCommentTreeResponse[]>(url).pipe(
    map(response => {
      console.log('📨 Raw API response:', response);
      if (!response) {
        console.warn('❌ No comments data received from server');
        return [];
      }
      const transformed = this.transformBackendCommentTree(response);
      console.log('🔄 Transformed comments:', transformed);
      return transformed;
    }),
    tap(() => this.loadingSubject.next(false)),
    catchError((error) => {
      console.error('❌ Error fetching comments:', error);
      return this.handleGetCommentsError(error);
    })
  );
}

  // Create a new comment
  createComment(commentData: CommentCreateRequest): Observable<Comment> {
    this.loadingSubject.next(true);
    
    return this.http.post<BackendCommentResponse>(this.apiUrl, commentData).pipe(
      map(comment => {
        if (!comment) {
          throw new Error('No comment data received from server');
        }
        return this.transformBackendComment(comment);
      }),
      tap(() => this.loadingSubject.next(false)),
      catchError((error) => this.handleCommentError(error))
    );
  }

  // Create a reply to a comment
  createReply(parentId: string, commentData: CommentCreateRequest): Observable<Comment> {
    this.loadingSubject.next(true);
    
    const replyData: CommentCreateRequest = {
      ...commentData,
      parentComment: parentId
    };
    
    return this.http.post<BackendCommentResponse>(this.apiUrl, replyData).pipe(
      map(comment => {
        if (!comment) {
          throw new Error('No comment data received from server');
        }
        return this.transformBackendComment(comment);
      }),
      tap(() => this.loadingSubject.next(false)),
      catchError((error) => this.handleCommentError(error))
    );
  }

  // Update a comment
  updateComment(commentId: string, commentData: CommentUpdateRequest): Observable<Comment> {
    this.loadingSubject.next(true);
    
    return this.http.put<BackendCommentResponse>(`${this.apiUrl}/${commentId}`, commentData).pipe(
      map(comment => {
        if (!comment) {
          throw new Error('No comment data received from server');
        }
        return this.transformBackendComment(comment);
      }),
      tap(() => this.loadingSubject.next(false)),
      catchError((error) => this.handleCommentError(error))
    );
  }

  // Delete a comment
  deleteComment(commentId: string): Observable<{ message: string }> {
    this.loadingSubject.next(true);
    
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${commentId}`).pipe(
      tap(() => this.loadingSubject.next(false)),
      catchError((error) => this.handleDeleteError(error))
    );
  }

  // Get comment by ID
  getCommentById(commentId: string): Observable<Comment> {
    this.loadingSubject.next(true);
    
    return this.http.get<BackendCommentResponse>(`${this.apiUrl}/${commentId}`).pipe(
      map(comment => {
        if (!comment) {
          throw new Error('Comment not found');
        }
        return this.transformBackendComment(comment);
      }),
      tap(() => this.loadingSubject.next(false)),
      catchError((error) => this.handleCommentError(error))
    );
  }

  // Health check
  healthCheck(): Observable<{ status: string }> {
    return this.http.get<{ status: string }>(`${this.apiUrl}/health`);
  }

  // Transform backend comment tree to frontend format
  // In comment.service.ts - update the transform methods
private transformBackendCommentTree(backendTree: any): CommentTree[] {
  if (!backendTree) {
    console.warn('❌ Invalid comment tree data: null or undefined');
    return [];
  }
  
  // Handle case where backend returns a plain array of comments
  if (Array.isArray(backendTree) && backendTree.length > 0) {
    // Check if it's already in CommentTree format or plain comments
    if (backendTree[0].comment) {
      // Already in CommentTree format
      console.log('✅ Response is already in CommentTree format');
      return backendTree as CommentTree[];
    } else {
      // Convert plain comments to CommentTree format
      console.log('🔄 Converting plain comments to CommentTree format');
      return backendTree.map((comment: any) => ({
        comment: this.transformBackendComment(comment),
        replies: []
      }));
    }
  }
  
  console.warn('❌ Unexpected response format:', backendTree);
  return [];
}

private transformBackendComment(backendComment: any): Comment {
  if (!backendComment) {
    console.error('❌ Undefined backend comment received');
    throw new Error('Invalid comment data: comment is undefined');
  }
  
  console.log('🔄 Transforming backend comment:', backendComment);
  
  // Handle different property names (article vs articleId)
  const articleId = backendComment.articleId || backendComment.article;
  
  if (!backendComment._id) {
    console.error('❌ Invalid backend comment missing _id:', backendComment);
    throw new Error('Invalid comment data: missing _id');
  }

  try {
    const transformed: Comment = {
      _id: backendComment._id,
      articleId: articleId || '',
      parentComment: backendComment.parentComment || backendComment.parent || undefined,
      author: backendComment.author || '',
      authorName: backendComment.authorName || backendComment.authorName || 'Unknown User',
      content: backendComment.content || '',
      createdAt: new Date(backendComment.createdAt || Date.now()),
      updatedAt: new Date(backendComment.updatedAt || Date.now())
    };
    
    console.log('✅ Transformed comment:', transformed);
    return transformed;
  } catch (error) {
    console.error('❌ Error transforming comment:', error, backendComment);
    throw new Error('Failed to transform comment data');
  }
}

  // Specific error handlers for different return types
  private handleGetCommentsError(error: HttpErrorResponse): Observable<CommentTree[]> {
    try {
      this.loadingSubject.next(false);
    } catch (e) {
      console.warn('Could not update loading state:', e);
    }
    
    if (error.status === 304) {
      console.log('Comments not modified (304), using empty array');
      return of([]);
    }
    
    return throwError(() => this.createErrorMessage(error));
  }

  private handleCommentError(error: HttpErrorResponse): Observable<Comment> {
    try {
      this.loadingSubject.next(false);
    } catch (e) {
      console.warn('Could not update loading state:', e);
    }
    
    return throwError(() => this.createErrorMessage(error));
  }

  private handleDeleteError(error: HttpErrorResponse): Observable<{ message: string }> {
    try {
      this.loadingSubject.next(false);
    } catch (e) {
      console.warn('Could not update loading state:', e);
    }
    
    return throwError(() => this.createErrorMessage(error));
  }

  private createErrorMessage(error: HttpErrorResponse): Error {
    let errorMessage = 'An unknown error occurred!';
    
    if (error.error instanceof ErrorEvent) {
      errorMessage = `Error: ${error.error.message}`;
    } else {
      if (error.status === 0) {
        errorMessage = 'Unable to connect to the server. Please check your connection.';
      } else if (error.status === 404) {
        errorMessage = 'Comment not found.';
      } else if (error.status === 403) {
        errorMessage = 'You do not have permission to perform this action.';
      } else if (error.status === 401) {
        errorMessage = 'Please log in to perform this action.';
      } else if (error.status === 400) {
        errorMessage = error.error?.error || 'Invalid request data.';
      } else if (error.error && error.error.message) {
        errorMessage = error.error.message;
      } else if (error.error && error.error.error) {
        errorMessage = error.error.error;
      } else {
        errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
      }
    }
    
    console.error('CommentService Error:', errorMessage, error);
    return new Error(errorMessage);
  }
}