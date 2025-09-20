import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { 
  LoginDto, 
  AuthResponseDto,
  RegisterDto,
  CreateOrganizationDto,
} from '@secure-task-management/data';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly API_URL = '/api';
  private readonly TOKEN_KEY = 'auth_token';
  private readonly USER_KEY = 'user_info';
  
  private currentUserSubject = new BehaviorSubject<any>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  
  constructor(private http: HttpClient) {
    this.loadStoredUser();
  }

  private loadStoredUser() {
    // Check if window exists (browser environment)
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem(this.TOKEN_KEY);
      const userInfo = localStorage.getItem(this.USER_KEY);
      
      if (token && userInfo) {
        try {
          const user = JSON.parse(userInfo);
          this.currentUserSubject.next({ ...user, token });
        } catch (error) {
          console.error('Failed to parse stored user info:', error);
          this.logout();
        }
      }
    }
  }
  
  login(credentials: LoginDto): Observable<AuthResponseDto> {
    return this.http.post<AuthResponseDto>(`${this.API_URL}/auth/login`, credentials)
      .pipe(
        tap(response => this.handleAuthResponse(response)),
        catchError(error => {
          console.error('Login failed:', error);
          return throwError(() => new Error('Login failed. Please check your credentials.'));
        })
      );
  }

  register(userData: RegisterDto): Observable<AuthResponseDto> {
    return this.http.post<AuthResponseDto>(`${this.API_URL}/auth/register`, userData)
      .pipe(
        catchError(error => {
          console.error('Registration failed:', error);
          return throwError(() => new Error('Registration failed. Please try again.'));
        })
      );
  }
  
  createOrganization(data: CreateOrganizationDto): Observable<any> {
    return this.http.post(`${this.API_URL}/auth/organization`, data);
  }
  
  logout(): void {
    // Remove user data from localStorage
    if (typeof window !== 'undefined') {
      localStorage.removeItem(this.TOKEN_KEY);
      localStorage.removeItem(this.USER_KEY);
    }
    
    // Update current user subject
    this.currentUserSubject.next(null);
  }
  
  isAuthenticated(): boolean {
    return !!this.currentUserSubject.value;
  }
  
  hasPermission(permission: string): boolean {
    const user = this.currentUserSubject.value;
    if (!user || !user.permissions) {
      return false;
    }
    
    return user.permissions.includes(permission);
  }
  
  hasRole(role: string): boolean {
    const user = this.currentUserSubject.value;
    return user && user.role === role;
  }
  
  getCurrentUser(): any {
    return this.currentUserSubject.value;
  }
  
  getToken(): string | null {
    return this.currentUserSubject.value?.token || null;
  }
  
  private handleAuthResponse(response: AuthResponseDto): void {
    if (response && response.accessToken && response.user) {
      // Store token and user info
      if (typeof window !== 'undefined') {
        localStorage.setItem(this.TOKEN_KEY, response.accessToken);
        localStorage.setItem(this.USER_KEY, JSON.stringify(response.user));
      }
      
      // Update current user
      this.currentUserSubject.next({
        ...response.user,
        token: response.accessToken,
      });
    }
  }
}
