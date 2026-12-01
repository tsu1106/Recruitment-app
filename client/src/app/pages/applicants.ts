import { Component, OnInit, inject, signal,OnDestroy } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService, Applicant, Job } from '../core/api.service';

@Component({
  selector: 'app-applicants',
  imports: [RouterLink, DatePipe],
  template: `
    <a routerLink="/company" class="text-sm text-blue-600">&larr; Back to my jobs</a>

    <h1 class="text-2xl font-bold mt-3 mb-1">Applicants</h1>
    <p class="text-gray-600 mb-4">{{ job()?.title }}</p>

    @if (hiddenCount() > 0 || showLow()) {
      <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4 flex justify-between items-center">
        <p class="text-sm text-yellow-800">
          @if (showLow()) {
            Showing all applicants, including scores below 50%.
          } @else {
            {{ hiddenCount() }} applicant(s) with a score below 50% are hidden.
          }
        </p>
        <button (click)="toggleLow()" class="text-sm text-yellow-900 underline">
          {{ showLow() ? 'Hide low scores' : 'Show them' }}
        </button>
      </div>
    }

    @if (loaded() && applicants().length === 0) {
      <p class="text-gray-500">No applicants to show yet.</p>
    }

    <div class="grid gap-3">
      @for (a of applicants(); track a._id) {
        <div class="bg-white rounded-xl shadow p-4 flex items-center gap-4">

          <div class="w-16 h-16 rounded-full flex items-center justify-center font-bold text-lg shrink-0"
               [class]="scoreClass(a.score)">
            {{ a.score ?? '–' }}
          </div>

          <div class="flex-1 min-w-0">
            <a [routerLink]="['/company/applications', a._id]"
               class="font-semibold hover:underline">{{ a.applicant.name }}</a>
            <p class="text-sm text-gray-500 truncate">{{ a.applicant.email }}</p>
            <p class="text-xs text-gray-400">Applied {{ a.createdAt | date: 'mediumDate' }}</p>
             @if (a.scoringStatus === 'pending') {
              <p class="text-xs text-blue-600 mt-1">Analyzing resume...</p>
            }
            @if (a.scoringStatus === 'failed') {
              <button (click)="rescore(a)" class="text-xs text-red-600 underline mt-1">
                AI scoring failed. Retry
              </button>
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
export class Applicants implements OnInit, OnDestroy {
  private api = inject(ApiService);
  private timer?: ReturnType<typeof setTimeout>;
  private jobId = inject(ActivatedRoute).snapshot.paramMap.get('id')!;

  job = signal<Job | null>(null);
  applicants = signal<Applicant[]>([]);
  hiddenCount = signal(0);
  showLow = signal(false);
  loaded = signal(false);

  ngOnInit() {
    this.api.getJob(this.jobId).subscribe((j) => this.job.set(j));
    this.load();
  }

    load() {
    this.api.jobApplicants(this.jobId, this.showLow()).subscribe({
      next: (r) => {
        this.applicants.set(r.applications);
        this.hiddenCount.set(r.hiddenCount);
        this.loaded.set(true);

        clearTimeout(this.timer);
        if (r.applications.some((a) => a.scoringStatus === 'pending')) {
          this.timer = setTimeout(() => this.load(), 4000);
        }
      },
      error: () => this.loaded.set(true),
    });
  }

  ngOnDestroy() {
    clearTimeout(this.timer);
  }

  toggleLow() {
    this.showLow.set(!this.showLow());
    this.load();
  }

  rescore(a: Applicant) {
    this.api.rescore(a._id).subscribe({ next: () => this.load(), error: () => alert('Still failing, try later') });
  }

  scoreClass(score?: number) {
    if (score == null) return 'bg-gray-100 text-gray-500';
    if (score >= 75) return 'bg-green-100 text-green-700';
    if (score >= 50) return 'bg-yellow-100 text-yellow-700';
    return 'bg-red-100 text-red-700';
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