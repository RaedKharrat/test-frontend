import { Component, OnInit, OnDestroy, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommentService } from '../../../core/services/comment';
import { Comment, CommentTree, CommentCreateRequest } from '../../../core/models/comment';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-article-comments',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './article-comments.html',
  styleUrls: ['./article-comments.css']
})
export class ArticleCommentsComponent implements OnInit, OnDestroy {
  @Input() articleId!: string;
  
  comments: CommentTree[] = [];
  loading: boolean = true;
  error: string | null = null;
  commentForm!: FormGroup;
  replyForms: Map<string, FormGroup> = new Map();
  showReplyForms: Set<string> = new Set();
  editingCommentId: string | null = null;
  editForms: Map<string, FormGroup> = new Map();
  
  private subscriptions: Subscription = new Subscription();

  constructor(
    private commentService: CommentService,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    if (this.articleId) {
      this.loadComments();
    }
  }

  ngOnChanges(): void {
    if (this.articleId) {
      this.loadComments();
    }
  }

  initializeForm(): void {
    this.commentForm = this.fb.group({
      content: ['', [Validators.required, Validators.minLength(1), Validators.maxLength(1000)]]
    });
  }

  initializeReplyForm(commentId: string): void {
    if (!this.replyForms.has(commentId)) {
      this.replyForms.set(commentId, this.fb.group({
        content: ['', [Validators.required, Validators.minLength(1), Validators.maxLength(1000)]]
      }));
    }
  }

  initializeEditForm(commentId: string, currentContent: string): void {
    if (!this.editForms.has(commentId)) {
      this.editForms.set(commentId, this.fb.group({
        content: [currentContent, [Validators.required, Validators.minLength(1), Validators.maxLength(1000)]]
      }));
    }
  }

  // In article-comments.ts - update the loadComments method
loadComments(): void {
  if (!this.articleId) {
    this.error = 'Article ID is required';
    this.loading = false;
    return;
  }

  this.loading = true;
  this.error = null;
  
  console.log('🔄 Loading comments for article:', this.articleId);

  this.subscriptions.add(
    this.commentService.getArticleComments(this.articleId).subscribe({
      next: (comments: CommentTree[]) => {
        console.log('✅ Comments loaded successfully:', comments);
        this.comments = Array.isArray(comments) ? comments : [];
        this.loading = false;
        console.log(`📊 Displaying ${this.comments.length} comments`);
      },
      error: (err) => {
        console.error('❌ Error loading comments:', err);
        
        // Handle different error types
        if (err.status === 404) {
          this.error = 'Comments endpoint not found. The article might not exist.';
        } else if (err.status === 304) {
          this.comments = [];
          this.error = null;
          console.log('ℹ️ Comments not modified, using empty array');
        } else if (err.status === 0) {
          this.error = 'Unable to connect to the server. Please check your connection.';
        } else {
          this.error = err.message || 'Failed to load comments';
        }
        
        this.loading = false;
      }
    })
  );
}

  onSubmit(): void {
    if (this.commentForm.valid && this.articleId) {
      const commentData: CommentCreateRequest = {
        articleId: this.articleId, // CHANGED: 'article' to 'articleId'
        content: this.commentForm.get('content')?.value
      };

      console.log('Sending comment data:', commentData); // Add logging

      this.subscriptions.add(
        this.commentService.createComment(commentData).subscribe({
          next: (comment) => {
            this.commentForm.reset();
            this.loadComments();
          },
          error: (err) => {
            this.error = err.message || 'Failed to create comment';
            console.error('Error creating comment:', err);
          }
        })
      );
    }
  }

  onReplySubmit(commentId: string): void {
    const replyForm = this.replyForms.get(commentId);
    if (replyForm?.valid && this.articleId) {
      const replyData: CommentCreateRequest = {
        articleId: this.articleId, // CHANGED: 'article' to 'articleId'
        content: replyForm.get('content')?.value
      };

      console.log('Sending reply data:', replyData); // Add logging

      this.subscriptions.add(
        this.commentService.createReply(commentId, replyData).subscribe({
          next: (reply) => {
            replyForm.reset();
            this.showReplyForms.delete(commentId);
            this.loadComments();
          },
          error: (err) => {
            this.error = err.message || 'Failed to create reply';
            console.error('Error creating reply:', err);
          }
        })
      );
    }
  }

  onEditSubmit(commentId: string): void {
    const editForm = this.editForms.get(commentId);
    if (editForm?.valid) {
      this.subscriptions.add(
        this.commentService.updateComment(commentId, { content: editForm.get('content')?.value }).subscribe({
          next: (updatedComment) => {
            this.editingCommentId = null;
            this.loadComments();
          },
          error: (err) => {
            this.error = err.message || 'Failed to update comment';
            console.error('Error updating comment:', err);
          }
        })
      );
    }
  }

  toggleReplyForm(commentId: string): void {
    this.initializeReplyForm(commentId);
    if (this.showReplyForms.has(commentId)) {
      this.showReplyForms.delete(commentId);
    } else {
      this.showReplyForms.add(commentId);
      this.editingCommentId = null;
    }
  }

  startEditing(commentId: string, currentContent: string): void {
    this.initializeEditForm(commentId, currentContent);
    this.editingCommentId = commentId;
    this.showReplyForms.delete(commentId);
  }

  cancelEditing(): void {
    this.editingCommentId = null;
  }

  deleteComment(commentId: string): void {
    if (confirm('Are you sure you want to delete this comment?')) {
      this.subscriptions.add(
        this.commentService.deleteComment(commentId).subscribe({
          next: () => {
            this.loadComments();
          },
          error: (err) => {
            this.error = err.message || 'Failed to delete comment';
            console.error('Error deleting comment:', err);
          }
        })
      );
    }
  }

  getRepliesCount(commentTree: CommentTree): number {
    if (!commentTree?.replies) return 0;
    
    let count = 0;
    const countReplies = (tree: CommentTree) => {
      count += tree.replies?.length || 0;
      tree.replies?.forEach(reply => countReplies(reply));
    };
    countReplies(commentTree);
    return count;
  }

  formatDate(date: Date | string | undefined): string {
    if (!date) return 'Unknown date';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  isCommentAuthor(comment: Comment): boolean {
    return true;
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }
}