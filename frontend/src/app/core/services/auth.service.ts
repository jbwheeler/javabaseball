import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

interface AuthResponse {
  token: string;
  username: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly base = environment.apiUrl;

  readonly token = signal<string | null>(localStorage.getItem('bp_token'));
  readonly username = signal<string | null>(localStorage.getItem('bp_username'));
  readonly isLoggedIn = computed(() => this.token() !== null);

  login(email: string, password: string) {
    return this.http.post<AuthResponse>(`${this.base}/auth/login`, { email, password }).pipe(
      tap(res => this.storeSession(res))
    );
  }

  register(email: string, username: string, password: string) {
    return this.http.post<AuthResponse>(`${this.base}/auth/register`, { email, username, password }).pipe(
      tap(res => this.storeSession(res))
    );
  }

  logout(): void {
    localStorage.removeItem('bp_token');
    localStorage.removeItem('bp_username');
    localStorage.removeItem('ballpark-trip');
    localStorage.removeItem('ballpark-trip-name');
    this.token.set(null);
    this.username.set(null);
    this.router.navigate(['/login']);
  }

  private storeSession(res: AuthResponse): void {
    localStorage.setItem('bp_token', res.token);
    localStorage.setItem('bp_username', res.username);
    this.token.set(res.token);
    this.username.set(res.username);
  }
}
