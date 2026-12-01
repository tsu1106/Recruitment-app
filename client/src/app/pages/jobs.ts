import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService, Job } from '../core/api.service';

@Component({
  selector: 'app-jobs',
  imports: [FormsModule, RouterLink],
  template: `
    <h1 class="text-2xl font-bold mb-4">Open positions</h1>

    <div class="flex flex-col sm:flex-row gap-3 mb-6">
      <input class="flex-1 border rounded-lg p-2 bg-white" placeholder="Search by title..."
             [ngModel]="search" (ngModelChange)="search = $event; load()" />
      <select class="border rounded-lg p-2 bg-white"
              [ngModel]="mode" (ngModelChange)="mode = $event; load()">
        <option value="">All work modes</option>
        <option value="remote">Remote</option>
        <option value="onsite">On-site</option>
        <option value="hybrid">Hybrid</option>
      </select>
    </div>

    @if (loading()) {
      <p class="text-gray-500">Loading...</p>
    } @else if (jobs().length === 0) {
      <p class="text-gray-500">No jobs found.</p>
    }

    <div class="grid gap-4">
      @for (job of jobs(); track job._id) {
        <a [routerLink]="['/jobs', job._id]"
           class="block bg-white rounded-xl shadow p-5 hover:shadow-md transition">
          <div class="flex justify-between items-start">
            <div>
              <h2 class="text-lg font-semibold">{{ job.title }}</h2>
              <p class="text-sm text-gray-600">{{ job.company?.name }}</p>
            </div>
                        <div class="flex flex-col items-end gap-1">
              <span class="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-700 capitalize">
                {{ job.workMode }}
              </span>
              @if (applied()[job._id]; as st) {
                <span class="text-xs px-2 py-1 rounded-full bg-green-100 text-green-700">
                  ✓ Applied · <span class="capitalize">{{ st }}</span>
                </span>
              }
            </div>
          </div>

          <div class="flex flex-wrap gap-2 mt-3">
            @for (s of job.requiredSkills ?? []; track s) {
              <span class="text-xs px-2 py-1 bg-gray-100 rounded">{{ s }}</span>
            }
          </div>

          <p class="text-sm text-gray-600 mt-3">
            {{ job.location }}
            @if (job.salary?.min) {
              · {{ job.salary?.min }} - {{ job.salary?.max }} {{ job.salary?.currency }}
            }
          </p>
        </a>
      }
    </div>
  `,
})
export class Jobs implements OnInit {
  private api = inject(ApiService);
  applied = signal<Record<string, string>>({}); // jobId -> status
  jobs = signal<Job[]>([]);
  loading = signal(true);
  search = '';
  mode = '';

   ngOnInit() {
    this.load();
    this.api.myApplications().subscribe((apps) => {
      const map: Record<string, string> = {};
      for (const a of apps) if (a.job) map[a.job._id] = a.status;
      this.applied.set(map);
    });
  }

  load() {
    this.loading.set(true);
    this.api.listJobs(this.search, this.mode).subscribe({
      next: (jobs) => {
        this.jobs.set(jobs);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}