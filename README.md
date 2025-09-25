# Angular Blog Application

A modern blog application built with Angular featuring article management, user authentication, and comment system.

## Features

- **User Authentication** - Login and registration system
- **Article Management** - Create, read, update, and delete articles
- **Comments System** - Nested comments with replies
- **Responsive Design** - Mobile-friendly interface
- **Search & Filtering** - Search articles by title, content, or tags
- **Tag System** - Categorize articles with tags

## Project Structure

## Key Components

### Articles
- `liste-article` - Article listing with pagination and search
- `create-article` - Modal-based article creation
- `view-article` - Article detail view with comments
- `my-article` - User's article management

### Authentication
- `login` - User login form
- `register` - User registration form

### Comments
- `article-comments` - Nested comment system with replies

## Services

- `ArticleService` - Article CRUD operations
- `AuthService` - Authentication management
- `CommentService` - Comment operations
- `LayoutService` - UI layout control

## Development

```bash
# Install dependencies
npm install

# Start development server
ng serve

# Build for production
ng build
Technologies
Angular 17+ (Standalone Components)

TypeScript

Reactive Forms

RxJS

CSS3 with modern features

Features in Detail
Modal-based article creation with live preview

Real-time search and filtering

Pagination for article lists

Image error handling with fallbacks

Loading states and error handling

Responsive grid layouts

Form validation with user feedback
