import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService, Role } from '../core/auth.service';

@Component({
  selector: 'app-register',
  imports: [FormsModule, RouterLink],
  template: `
    <div class="max-w-md mx-auto mt-16 p-6 bg-white rounded-xl shadow">
      <h1 class="text-2xl font-bold mb-6">Create an account</h1>

      <div class="grid grid-cols-2 gap-2 mb-4">
        <button type="button" (click)="role = 'jobseeker'"
                class="p-2 rounded-lg border"
                [class]="role === 'jobseeker' ? 'bg-blue-600 text-white' : 'bg-white'">
          I'm looking for a job
        </button>
        <button type="button" (click)="role = 'company'"
                class="p-2 rounded-lg border"
                [class]="role === 'company' ? 'bg-blue-600 text-white' : 'bg-white'">
          I'm hiring
        </button>
      </div>

      <form (ngSubmit)="submit()" class="space-y-4">
        <input class="w-full border rounded-lg p-2" name="name"
               [placeholder]="role === 'company' ? 'Company name' : 'Full name'"
               [(ngModel)]="name" required />
        <input class="w-full border rounded-lg p-2" type="email" name="email"
               placeholder="Email" [(ngModel)]="email" required />
        <input class="w-full border rounded-lg p-2" type="password" name="password"
               placeholder="Password (min 6 characters)" [(ngModel)]="password" required />

        @if (error()) {
          <p class="text-red-600 text-sm">{{ error() }}</p>
        }

        <button class="w-full bg-blue-600 text-white rounded-lg p-2 disabled:opacity-50"
                [disabled]="loading()">
          {{ loading() ? 'Creating...' : 'Register' }}
        </button>
      </form>

      <p class="mt-4 text-sm text-gray-600">
        Already registered? <a routerLink="/login" class="text-blue-600 underline">Log in</a>
      </p>
    </div>
  `,
})
export class Register {
  private auth = inject(AuthService);
  private router = inject(Router);

  role: Role = 'jobseeker';
  name = '';
  email = '';
  password = '';
  error = signal('');
  loading = signal(false);

  submit() {
    this.loading.set(true);
    this.error.set('');
    this.auth
      .register({ name: this.name, email: this.email, password: this.password, role: this.role })
      .subscribe({
        next: () => this.router.navigate([this.auth.homeRoute()]),
        error: (e) => {
          this.error.set(e.error?.message ?? 'Cannot reach the server');
          this.loading.set(false);
        },
      });
  }
}