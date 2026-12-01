import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService, MyApplication } from '../core/api.service';

@Component({
  selector: 'app-my-applications',
  imports: [DatePipe, RouterLink],
  template: `
    <h1 class="text-2xl font-bold mb-4">My applications</h1>

    @if (!loaded()) {
      <p class="text-gray-500">Loading...</p>
    } @else if (apps().length === 0) {
      <p class="text-gray-500">You haven't applied yet. <a routerLink="/jobs" class="text-blue-600 underline">Browse jobs</a></p>
    }

    <div class="grid gap-3">
      @for (a of apps(); track a._id) {
        <div class="bg-white rounded-xl shadow p-4 flex justify-between items-center">
          <div>
            <a [routerLink]="['/jobs', a.job._id]" class="font-semibold hover:underline">{{ a.job.title }}</a>
            <p class="text-sm text-gray-500">Applied {{ a.createdAt | date: 'mediumDate' }}</p>
            @if (a.status === 'interview' && a.interviewDate) {
              <p class="text-sm text-blue-700">Interview: {{ a.interviewDate | date: 'medium' }}</p>
            }
          </div>
          <span class="text-xs px-3 py-1 rounded-full capitalize" [class]="badge(a.status)">
            {{ a.status }}
          </span>
        </div>
      }
    </div>
  `,
})
export class MyApplications implements OnInit {
  private api = inject(ApiService);
  apps = signal<MyApplication[]>([]);
  loaded = signal(false);

  ngOnInit() {
    this.api.myApplications().subscribe({
      next: (a) => { this.apps.set(a); this.loaded.set(true); },
      error: () => this.loaded.set(true),
    });
  }

  badge(status: string) {
    return {
      pending: 'bg-gray-100 text-gray-700',
      interview: 'bg-blue-100 text-blue-700',
      accepted: 'bg-green-100 text-green-700',
      rejected: 'bg-red-100 text-red-700',
    }[status] ?? '';
  }
}