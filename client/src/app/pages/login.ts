import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  template: `
    <div class="max-w-md mx-auto mt-16 p-6 bg-white rounded-xl shadow">
      <h1 class="text-2xl font-bold mb-6">Log in</h1>

      <form (ngSubmit)="submit()" class="space-y-4">
        <input class="w-full border rounded-lg p-2" type="email" name="email"
               placeholder="Email" [(ngModel)]="email" required />
        <input class="w-full border rounded-lg p-2" type="password" name="password"
               placeholder="Password" [(ngModel)]="password" required />

        @if (error()) {
          <p class="text-red-600 text-sm">{{ error() }}</p>
        }

        <button class="w-full bg-blue-600 text-white rounded-lg p-2 disabled:opacity-50"
                [disabled]="loading()">
          {{ loading() ? 'Logging in...' : 'Log in' }}
        </button>
      </form>

      <p class="mt-4 text-sm text-gray-600">
        No account? <a routerLink="/register" class="text-blue-600 underline">Register</a>
      </p>
    </div>
  `,
})
export class Login {
  private auth = inject(AuthService);
  private router = inject(Router);

  email = '';
  password = '';
  error = signal('');
  loading = signal(false);

  submit() {
    this.loading.set(true);
    this.error.set('');
    this.auth.login(this.email, this.password).subscribe({
      next: () => this.router.navigate([this.auth.homeRoute()]),
      error: (e) => {
        this.error.set(e.error?.message ?? 'Cannot reach the server');
        this.loading.set(false);
      },
    });
  }
}