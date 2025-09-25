import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { ArticleService } from '../../../core/services/article';
import { Article } from '../../../core/models/article';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { ArticleCommentsComponent } from '../../comments/article-comments/article-comments';

@Component({
  selector: 'app-view-article',
  imports: [CommonModule, ArticleCommentsComponent],
  standalone: true,
  templateUrl: './view-article.html',
  styleUrl: './view-article.css'
})
export class ViewArticle implements OnInit, OnDestroy {
  article: Article | null = null;
  sanitizedContent: SafeHtml | null = null;
  loading: boolean = false;
  error: string = '';
  private routeSub!: Subscription;
  isLiked: boolean = false;
  shareSuccess: boolean = false;
  imageLoaded: boolean = false;
  imageError: boolean = false;
  showComments: boolean = true;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private articleService: ArticleService,
    private sanitizer: DomSanitizer
  ) {}

  ngOnInit(): void {
    this.routeSub = this.route.paramMap.subscribe(params => {
      const articleId = params.get('id');
      if (articleId) {
        this.loadArticle(articleId);
      } else {
        this.error = 'Article ID not found in URL';
      }
    });
  }

  loadArticle(id: string): void {
    this.loading = true;
    this.error = '';
    this.imageLoaded = false;
    this.imageError = false;
    this.sanitizedContent = null;

    this.articleService.getArticleById(id).subscribe({
      next: (article) => {
        this.article = article;
        this.sanitizedContent = this.sanitizeContent(article.content);
        this.loading = false;
        
        if (article.imageUrl) {
          this.preloadImage(article.imageUrl);
        }
      },
      error: (error) => {
        this.error = error.message || 'Failed to load article';
        this.loading = false;
        console.error('Error loading article:', error);
      }
    });
  }

  private sanitizeContent(content: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(content);
  }

  private preloadImage(imageUrl: string): void {
    const img = new Image();
    img.onload = () => {
      this.imageLoaded = true;
      this.imageError = false;
    };
    img.onerror = () => {
      this.imageError = true;
      this.imageLoaded = false;
    };
    img.src = imageUrl;
  }

  handleImageError(event: Event): void {
    this.imageError = true;
    this.imageLoaded = false;
    console.error('Image failed to load:', event);
  }

  handleImageLoad(event: Event): void {
    this.imageLoaded = true;
    this.imageError = false;
  }

  formatDate(date: Date): string {
    if (!date) return 'Unknown date';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  calculateReadTime(content: string): number {
    if (!content) return 0;
    const wordsPerMinute = 200;
    const words = content.split(/\s+/).length;
    return Math.ceil(words / wordsPerMinute);
  }

  navigateBack(): void {
    this.router.navigate(['/articles']);
  }

  async shareArticle(): Promise<void> {
    if (this.article) {
      try {
        if (navigator.share) {
          await navigator.share({
            title: this.article.title,
            text: this.article.content.substring(0, 100) + '...',
            url: window.location.href,
          });
        } else {
          await navigator.clipboard.writeText(window.location.href);
          this.showShareSuccess();
        }
      } catch (error) {
        console.log('Share canceled or failed');
      }
    }
  }

  likeArticle(): void {
    if (this.article) {
      this.isLiked = !this.isLiked;
      
      if (this.article.likes !== undefined) {
        if (this.isLiked) {
          this.article.likes++;
        } else {
          this.article.likes = Math.max(0, this.article.likes - 1);
        }
      }
    }
  }

  toggleComments(): void {
    this.showComments = !this.showComments;
  }

  private showShareSuccess(): void {
    this.shareSuccess = true;
    setTimeout(() => {
      this.shareSuccess = false;
    }, 3000);
  }

  ngOnDestroy(): void {
    if (this.routeSub) {
      this.routeSub.unsubscribe();
    }
  }
}