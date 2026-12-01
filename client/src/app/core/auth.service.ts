import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { API_URL } from './api.config';

export type Role = 'company' | 'jobseeker';
export interface User { id: string; name: string; email: string; role: Role; }
interface AuthResponse { token: string; user: User; }

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  user = signal<User | null>(JSON.parse(localStorage.getItem('user') ?? 'null'));
  isLoggedIn = computed(() => !!this.user());
  role = computed(() => this.user()?.role);

  login(email: string, password: string) {
    return this.http
      .post<AuthResponse>(`${API_URL}/auth/login`, { email, password })
      .pipe(tap((r) => this.save(r)));
  }

  register(data: { name: string; email: string; password: string; role: Role }) {
    return this.http
      .post<AuthResponse>(`${API_URL}/auth/register`, data)
      .pipe(tap((r) => this.save(r)));
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.user.set(null);
    this.router.navigate(['/login']);
  }

  homeRoute() {
    return this.role() === 'company' ? '/company' : '/jobs';
  }

  private save(r: AuthResponse) {
    localStorage.setItem('token', r.token);
    localStorage.setItem('user', JSON.stringify(r.user));
    this.user.set(r.user);
  }
}