import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ArticleService } from '../../../core/services/article';
import { Article, ArticleListResponse } from '../../../core/models/article';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-liste-article',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './liste-article.html',
  styleUrls: ['./liste-article.css']
})
export class ListeArticle implements OnInit, OnDestroy {
  articles: Article[] = [];
  loading: boolean = true;
  error: string | null = null;
  currentPage: number = 1;
  totalPages: number = 1;
  totalCount: number = 0;
  itemsPerPage: number = 9;
  
  private subscriptions: Subscription = new Subscription();

  constructor(private articleService: ArticleService) {}

  ngOnInit(): void {
    this.loadArticles();
  }

  loadArticles(page: number = 1): void {
    this.loading = true;
    this.error = null;
    this.currentPage = page;

    this.subscriptions.add(
      this.articleService.getArticles(page, this.itemsPerPage).subscribe({
        next: (response: ArticleListResponse) => {
          this.articles = response.articles;
          this.totalCount = response.totalCount;
          this.currentPage = response.currentPage;
          this.totalPages = response.totalPages;
          this.loading = false;
        },
        error: (err) => {
          this.error = err.message || 'Failed to load articles';
          this.loading = false;
          console.error('Error loading articles:', err);
        }
      })
    );
  }

  getPopularArticles(): void {
    this.loading = true;
    this.error = null;
    
    this.subscriptions.add(
      this.articleService.getPopularArticles(6).subscribe({
        next: (articles: Article[]) => {
          this.articles = articles;
          this.totalCount = articles.length;
          this.currentPage = 1;
          this.totalPages = 1;
          this.loading = false;
        },
        error: (err) => {
          this.error = err.message || 'Failed to load popular articles';
          this.loading = false;
        }
      })
    );
  }

  searchArticles(query: string): void {
    if (!query.trim()) {
      this.loadArticles();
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

  getArticlesByTag(tag: string): void {
    this.loading = true;
    this.error = null;
    
    this.subscriptions.add(
      this.articleService.getArticlesByTag(tag).subscribe({
        next: (response: ArticleListResponse) => {
          this.articles = response.articles;
          this.totalCount = response.totalCount;
          this.currentPage = response.currentPage;
          this.totalPages = response.totalPages;
          this.loading = false;
        },
        error: (err) => {
          this.error = err.message || 'Failed to load articles by tag';
          this.loading = false;
        }
      })
    );
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.loadArticles(this.currentPage + 1);
    }
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.loadArticles(this.currentPage - 1);
    }
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.loadArticles(page);
    }
  }

  getPageNumbers(): number[] {
    const pages = [];
    const maxPages = 5; // Show max 5 page numbers
    let startPage = Math.max(1, this.currentPage - 2);
    let endPage = Math.min(this.totalPages, startPage + maxPages - 1);
    
    // Adjust start page if we're near the end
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

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }
}
