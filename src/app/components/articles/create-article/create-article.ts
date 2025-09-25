import { Component, EventEmitter, Output, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { ArticleService } from '../../../core/services/article';
import { ArticleCreateRequest } from '../../../core/models/article';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-create-article',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './create-article.html',
  styleUrls: ['./create-article.css']
})
export class CreateArticle implements OnInit, OnDestroy {
  @Output() articleCreated = new EventEmitter<void>();
  @Output() closeModal = new EventEmitter<void>();

  createForm!: FormGroup;
  loading: boolean = false;
  error: string | null = null;
  success: boolean = false;
  currentTag: string = '';

  private subscriptions: Subscription = new Subscription();

  constructor(
    private fb: FormBuilder,
    private articleService: ArticleService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
  }

  initializeForm(): void {
    this.createForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(200)]],
      content: ['', [Validators.required, Validators.minLength(50)]],
      imageUrl: ['', [Validators.pattern('https?://.+')]],
      tags: this.fb.array([])
    });
  }

  get tags(): FormArray {
    return this.createForm.get('tags') as FormArray;
  }

  addTag(): void {
    const tagValue = this.currentTag.trim().toLowerCase();
    if (tagValue && !this.tags.controls.some(control => control.value === tagValue)) {
      this.tags.push(this.fb.control(tagValue));
      this.currentTag = '';
    }
  }

  removeTag(index: number): void {
    this.tags.removeAt(index);
  }

  onTagKeyPress(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.addTag();
    }
  }

  onSubmit(): void {
    if (this.createForm.valid && this.tags.length > 0) {
      this.loading = true;
      this.error = null;
      this.success = false;

      const articleData: ArticleCreateRequest = {
        title: this.createForm.get('title')?.value,
        content: this.createForm.get('content')?.value,
        imageUrl: this.createForm.get('imageUrl')?.value || undefined,
        tags: this.tags.value
      };

      this.subscriptions.add(
        this.articleService.createArticle(articleData).subscribe({
          next: (article) => {
            this.loading = false;
            this.success = true;
            this.createForm.reset();
            this.tags.clear();
            
            // Emit event immediately and close modal after success message
            this.articleCreated.emit();
            
            // Close modal after 2 seconds to show success message
            setTimeout(() => {
              this.closeModal.emit();
            }, 2000);
          },
          error: (err) => {
            this.loading = false;
            this.error = err.message || 'Failed to create article';
            console.error('Error creating article:', err);
          }
        })
      );
    } else {
      this.markFormGroupTouched();
      if (this.tags.length === 0) {
        this.error = 'Please add at least one tag';
      }
    }
  }

  onClose(): void {
    this.closeModal.emit();
  }

  onBackdropClick(event: Event): void {
    if ((event.target as HTMLElement).classList.contains('modal-backdrop')) {
      this.onClose();
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.createForm.controls).forEach(key => {
      this.createForm.get(key)?.markAsTouched();
    });
  }

  get title() {
    return this.createForm.get('title');
  }

  get content() {
    return this.createForm.get('content');
  }

  get imageUrl() {
    return this.createForm.get('imageUrl');
  }

  get characterCount(): number {
    return this.content?.value?.length || 0;
  }

  get titleCharacterCount(): number {
    return this.title?.value?.length || 0;
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }
}