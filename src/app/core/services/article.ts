import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

import { 
  Article, 
  ArticleCreateRequest, 
  ArticleUpdateRequest, 
  ArticleListResponse,
  BackendArticleListResponse,
  BackendArticleResponse
} from '../models/article';

@Injectable({
  providedIn: 'root'
})
export class ArticleService {
  private apiUrl = `${environment.apiUrl}/articles`;
  private loadingSubject = new BehaviorSubject<boolean>(false);
  public loading$ = this.loadingSubject.asObservable();

  constructor(private http: HttpClient) {}

  // Get all articles with pagination
  getArticles(page: number = 1, limit: number = 10): Observable<ArticleListResponse> {
    this.loadingSubject.next(true);
    
    const params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString());

    return this.http.get<BackendArticleListResponse>(this.apiUrl, { params }).pipe(
      map(response => this.transformBackendResponse(response)),
      tap(() => this.loadingSubject.next(false)),
      catchError((error) => this.handleError(error))
    );
  }

  // Get user's articles (my articles)
  getUserArticles(page: number = 1, limit: number = 10): Observable<ArticleListResponse> {
    this.loadingSubject.next(true);
    
    const params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString());

    return this.http.get<BackendArticleListResponse>(`${this.apiUrl}/user/my-articles`, { params }).pipe(
      map(response => this.transformBackendResponse(response)),
      tap(() => this.loadingSubject.next(false)),
      catchError((error) => this.handleError(error))
    );
  }

  // Get article by ID
  getArticleById(id: string): Observable<Article> {
    this.loadingSubject.next(true);
    
    return this.http.get<BackendArticleResponse>(`${this.apiUrl}/${id}`).pipe(
      map(article => this.transformBackendArticle(article)),
      tap(() => this.loadingSubject.next(false)),
      catchError((error) => this.handleError(error))
    );
  }

  // Get article by slug
  getArticleBySlug(slug: string): Observable<Article> {
    this.loadingSubject.next(true);
    
    return this.http.get<BackendArticleResponse[]>(`${this.apiUrl}/search?q=${slug}`).pipe(
      map(articles => {
        const article = articles.find(a => a.slug === slug);
        if (!article) {
          throw new Error('Article not found');
        }
        return this.transformBackendArticle(article);
      }),
      tap(() => this.loadingSubject.next(false)),
      catchError((error) => this.handleError(error))
    );
  }

  // Create new article
  createArticle(articleData: ArticleCreateRequest): Observable<Article> {
    this.loadingSubject.next(true);
    
    return this.http.post<BackendArticleResponse>(this.apiUrl, articleData).pipe(
      map(article => this.transformBackendArticle(article)),
      tap(() => this.loadingSubject.next(false)),
      catchError((error) => this.handleError(error))
    );
  }

  // Update article
  updateArticle(id: string, articleData: ArticleUpdateRequest): Observable<Article> {
    this.loadingSubject.next(true);
    
    return this.http.put<BackendArticleResponse>(`${this.apiUrl}/${id}`, articleData).pipe(
      map(article => this.transformBackendArticle(article)),
      tap(() => this.loadingSubject.next(false)),
      catchError((error) => this.handleError(error))
    );
  }

  // Delete article
  deleteArticle(id: string): Observable<{ message: string }> {
    this.loadingSubject.next(true);
    
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`).pipe(
      tap(() => this.loadingSubject.next(false)),
      catchError((error) => this.handleError(error))
    );
  }

  // Search articles
  searchArticles(query: string, tag?: string): Observable<Article[]> {
    this.loadingSubject.next(true);
    
    let params = new HttpParams();
    if (query) params = params.set('q', query);
    if (tag) params = params.set('tag', tag);

    return this.http.get<BackendArticleResponse[]>(`${this.apiUrl}/search`, { params }).pipe(
      map(articles => articles.map(article => this.transformBackendArticle(article))),
      tap(() => this.loadingSubject.next(false)),
      catchError((error) => this.handleError(error))
    );
  }

  // Get popular articles
  getPopularArticles(limit: number = 5): Observable<Article[]> {
    this.loadingSubject.next(true);
    
    return this.http.get<BackendArticleListResponse>(`${this.apiUrl}?limit=${limit}`).pipe(
      map(response => response.articles.map(article => this.transformBackendArticle(article))),
      map(articles => articles.sort((a, b) => b.views - a.views)),
      tap(() => this.loadingSubject.next(false)),
      catchError((error) => this.handleError(error))
    );
  }

  // Get articles by tag
  getArticlesByTag(tag: string, page: number = 1, limit: number = 10): Observable<ArticleListResponse> {
    this.loadingSubject.next(true);
    
    const params = new HttpParams()
      .set('tag', tag)
      .set('page', page.toString())
      .set('limit', limit.toString());

    return this.http.get<BackendArticleResponse[]>(`${this.apiUrl}/search`, { params }).pipe(
      map(articles => {
        const totalCount = articles.length;
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;
        const paginatedArticles = articles.slice(startIndex, endIndex).map(article => this.transformBackendArticle(article));
        
        return {
          articles: paginatedArticles,
          totalCount: totalCount,
          currentPage: page,
          totalPages: Math.ceil(totalCount / limit)
        };
      }),
      tap(() => this.loadingSubject.next(false)),
      catchError((error) => this.handleError(error))
    );
  }

  // Health check
  healthCheck(): Observable<{ status: string }> {
    return this.http.get<{ status: string }>(`${this.apiUrl}/health`);
  }

  // Transform backend response to frontend format
  private transformBackendResponse(response: BackendArticleListResponse): ArticleListResponse {
    return {
      articles: response.articles.map(article => this.transformBackendArticle(article)),
      totalCount: response.pagination.total,
      currentPage: response.pagination.page,
      totalPages: response.pagination.pages
    };
  }

  // Transform single article from backend format
  private transformBackendArticle(backendArticle: BackendArticleResponse): Article {
    return {
      _id: backendArticle._id,
      title: backendArticle.title,
      slug: backendArticle.slug,
      content: backendArticle.content,
      author: backendArticle.author,
      authorName: backendArticle.authorName,
      imageUrl: backendArticle.imageUrl,
      tags: backendArticle.tags,
      views: backendArticle.views,
      likes: backendArticle.likes,
      createdAt: new Date(backendArticle.createdAt),
      updatedAt: new Date(backendArticle.updatedAt)
    };
  }

  // Error handling
  private handleError(error: HttpErrorResponse) {
    try {
      this.loadingSubject.next(false);
    } catch (e) {
      console.warn('Could not update loading state:', e);
    }
    
    let errorMessage = 'An unknown error occurred!';
    
    if (error.error instanceof ErrorEvent) {
      errorMessage = `Error: ${error.error.message}`;
    } else {
      if (error.status === 0) {
        errorMessage = 'Unable to connect to the server. Please check your connection.';
      } else if (error.status === 404) {
        errorMessage = 'Articles not found. The API endpoint might be incorrect.';
      } else if (error.status === 403) {
        errorMessage = 'You do not have permission to perform this action.';
      } else if (error.status === 401) {
        errorMessage = 'Please log in to perform this action.';
      } else if (error.error && error.error.message) {
        errorMessage = error.error.message;
      } else if (error.error && error.error.error) {
        errorMessage = error.error.error;
      } else {
        errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
      }
    }
    
    console.error('ArticleService Error:', errorMessage, error);
    return throwError(() => new Error(errorMessage));
  }
}