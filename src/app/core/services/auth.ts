import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { User, AuthResponse } from '../models/user';
import {jwtDecode} from 'jwt-decode'; // npm install jwt-decode

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = environment.apiUrl + '/users';
  private currentUserSubject: BehaviorSubject<User | null>;
  public currentUser: Observable<User | null>;

  constructor(private http: HttpClient, private router: Router) {
    this.currentUserSubject = new BehaviorSubject<User | null>(this.getDecodedUserFromToken());
    this.currentUser = this.currentUserSubject.asObservable();
  }

  public get currentUserValue(): User | null {
    return this.currentUserSubject.value;
  }

  private getDecodedUserFromToken(): User | null {
    try {
      const token = localStorage.getItem('accessToken');
      if (token) {
        const decoded: any = jwtDecode(token);
        return {
          id: decoded.sub,
          email: decoded.email,
          role: decoded.role,
          firstName: decoded.firstName || 'Unknown', // Backend might not send these in token
          lastName: decoded.lastName || 'User'
        };
      }
    } catch (error) {
      console.error('Error decoding token:', error);
      // If token is invalid or expired, clear it
      this.logout();
    }
    return null;
  }

  register(userData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/signup`, userData).pipe(
      catchError(this.handleError)
    );
  }

  login(credentials: any): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, credentials).pipe(
      tap(response => {
        localStorage.setItem('accessToken', response.accessToken);
        const decodedUser = this.getDecodedUserFromToken();
        this.currentUserSubject.next(decodedUser);
      }),
      catchError(this.handleError)
    );
  }

  logout(): Observable<any> {
    return this.http.delete(`${this.apiUrl}/logout`).pipe(
      tap(() => {
        localStorage.removeItem('accessToken');
        this.currentUserSubject.next(null);
        this.router.navigate(['/login']);
      }),
      catchError(this.handleError)
    );
  }

  refreshToken(): Observable<{ accessToken: string }> {
    return this.http.post<{ accessToken: string }>(`${this.apiUrl}/refresh-token`, {}).pipe(
      tap(response => {
        localStorage.setItem('accessToken', response.accessToken);
        const decodedUser = this.getDecodedUserFromToken();
        this.currentUserSubject.next(decodedUser);
      }),
      catchError(this.handleError)
    );
  }

  forgotPassword(email: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/forgot-password`, { email }).pipe(
      catchError(this.handleError)
    );
  }

  verifyOtp(email: string, otp: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/verify-otp`, { email, otp }).pipe(
      catchError(this.handleError)
    );
  }

  resetPassword(email: string, newPassword: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/reset-password`, { email, newPassword }).pipe(
      catchError(this.handleError)
    );
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('accessToken');
  }

  hasRole(requiredRoles: string[]): boolean {
    const user = this.currentUserSubject.value;
    return !!user && requiredRoles.includes(user.role);
  }

  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'An unknown error occurred!';
    if (error.error instanceof ErrorEvent) {
      // Client-side errors
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Server-side errors
      errorMessage = `Error Code: ${error.status}\nMessage: ${error.error.message || JSON.stringify(error.error)}`;
    }
    console.error(errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}