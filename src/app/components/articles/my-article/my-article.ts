import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router'; // Add Router import
import { ArticleService } from '../../../core/services/article';
import { Article, ArticleListResponse } from '../../../core/models/article';
import { Subscription } from 'rxjs';
import { CreateArticle } from '../create-article/create-article';

@Component({
  selector: 'app-my-article',
  standalone: true,
  imports: [CommonModule, RouterModule, CreateArticle],
  templateUrl: './my-article.html',
  styleUrls: ['./my-article.css']
})
export class MyArticle implements OnInit, OnDestroy {
  articles: Article[] = [];
  loading: boolean = true;
  error: string | null = null;
  currentPage: number = 1;
  totalPages: number = 1;
  totalCount: number = 0;
  itemsPerPage: number = 9;
  showCreateModal: boolean = false; // Move this to the top
  
  private subscriptions: Subscription = new Subscription();

  constructor(
    private articleService: ArticleService,
    private router: Router // Inject Router
  ) {}

  ngOnInit(): void {
    this.loadMyArticles();
  }

  loadMyArticles(page: number = 1): void {
    this.loading = true;
    this.error = null;
    this.currentPage = page;

    this.subscriptions.add(
      this.articleService.getUserArticles(page, this.itemsPerPage).subscribe({
        next: (response: ArticleListResponse) => {
          this.articles = response.articles;
          this.totalCount = response.totalCount;
          this.currentPage = response.currentPage;
          this.totalPages = response.totalPages;
          this.loading = false;
        },
        error: (err) => {
          this.error = err.message || 'Failed to load your articles';
          this.loading = false;
          console.error('Error loading your articles:', err);
        }
      })
    );
  }

  // Modal control methods
  openCreateModal(): void {
    this.showCreateModal = true;
  }

  closeCreateModal(): void {
    this.showCreateModal = false;
  }

  onArticleCreated(): void {
    // Refresh the articles list and redirect to /my-articles
    this.loadMyArticles();
    this.closeCreateModal();
    // The page is already on /my-articles, so we don't need to navigate
  }

  searchMyArticles(query: string): void {
    if (!query.trim()) {
      this.loadMyArticles();
      return;
    }

    this.loading = true;
    this.error = null;
    
    this.subscriptions.add(
      this.articleService.searchArticles(query).subscribe({
        next: (articles: Article[]) => {
          this.articles = articles;
          this.totalCount = articles.length;
          this.currentPage = 1;
          this.totalPages = 1;
          this.loading = false;
        },
        error: (err) => {
          this.error = err.message || 'Failed to search articles';
          this.loading = false;
        }
      })
    );
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.loadMyArticles(this.currentPage + 1);
    }
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.loadMyArticles(this.currentPage - 1);
    }
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.loadMyArticles(page);
    }
  }

  getPageNumbers(): number[] {
    const pages = [];
    const maxPages = 5;
    let startPage = Math.max(1, this.currentPage - 2);
    let endPage = Math.min(this.totalPages, startPage + maxPages - 1);
    
    if (endPage - startPage + 1 < maxPages) {
      startPage = Math.max(1, endPage - maxPages + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    return pages;
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  truncateContent(content: string, maxLength: number = 150): string {
    if (!content) return '';
    if (content.length <= maxLength) return content;
    return content.substring(0, maxLength) + '...';
  }

  deleteArticle(articleId: string): void {
    if (confirm('Are you sure you want to delete this article?')) {
      this.subscriptions.add(
        this.articleService.deleteArticle(articleId).subscribe({
          next: () => {
            this.articles = this.articles.filter(article => article._id !== articleId);
            this.totalCount--;
            
            if (this.articles.length === 0 && this.currentPage > 1) {
              this.loadMyArticles(this.currentPage - 1);
            }
          },
          error: (err) => {
            this.error = err.message || 'Failed to delete article';
            console.error('Error deleting article:', err);
          }
        })
      );
    }
  }

  getTotalViews(): number {
    return this.articles.reduce((total, article) => total + article.views, 0);
  }

  getTotalLikes(): number {
    return this.articles.reduce((total, article) => total + article.likes, 0);
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }
}