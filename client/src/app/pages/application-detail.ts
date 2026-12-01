import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService, AppStatus, ApplicationDetail } from '../core/api.service';
import { ResumePreview } from '../components/resume-preview';

@Component({
  selector: 'app-application-detail',
  imports: [DatePipe, FormsModule, RouterLink, ResumePreview],
  template: `
    @if (app(); as a) {
      <a [routerLink]="['/company/jobs', a.job._id, 'applicants']" class="text-sm text-blue-600">
        &larr; Back to applicants
      </a>

      <div class="bg-white rounded-xl shadow p-6 mt-3">
        <div class="flex justify-between items-start">
          <div>
            <h1 class="text-2xl font-bold">{{ a.applicant.name }}</h1>
            <p class="text-gray-600">{{ a.applicant.email }}</p>
            <p class="text-sm text-gray-500 mt-1">Applied for: {{ a.job.title }}</p>
          </div>
          <div class="text-center">
            <div class="text-4xl font-bold" [class]="scoreColor(a.score)">{{ a.score ?? '–' }}</div>
            <div class="text-xs text-gray-500">AI score</div>
          </div>
        </div>

        @if (a.aiAnalysis) {
          <div class="mt-6">
            <h2 class="font-semibold mb-1">AI summary</h2>
            <p class="text-gray-700">{{ a.aiAnalysis.summary }}</p>

            <div class="grid sm:grid-cols-2 gap-4 mt-4">
              <div class="bg-green-50 rounded-lg p-3">
                <h3 class="font-medium text-green-800 mb-1">Strengths</h3>
                <ul class="list-disc ml-5 text-sm text-green-900">
                  @for (s of a.aiAnalysis.strengths; track s) { <li>{{ s }}</li> }
                </ul>
              </div>
              <div class="bg-red-50 rounded-lg p-3">
                <h3 class="font-medium text-red-800 mb-1">Gaps</h3>
                <ul class="list-disc ml-5 text-sm text-red-900">
                  @for (g of a.aiAnalysis.gaps; track g) { <li>{{ g }}</li> }
                </ul>
              </div>
            </div>
          </div>
        } @else {
          <p class="mt-6 text-sm text-gray-500">No AI analysis available (scoring {{ a.scoringStatus }}).</p>
        }

        <div class="mt-6 border-t pt-4">
          <p class="text-sm mb-2">
            Current status: <span class="font-semibold capitalize">{{ a.status }}</span>
            @if (a.status === 'interview' && a.interviewDate) {
              · {{ a.interviewDate | date: 'medium' }}
            }
          </p>

          <div class="flex flex-wrap items-center gap-2">
            <input type="datetime-local" class="border rounded-lg p-2 text-sm" [(ngModel)]="interviewAt" />
            <button (click)="interview()" [disabled]="busy()"
                    class="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm disabled:opacity-50">
              Schedule interview
            </button>
            <button (click)="change('accepted')" [disabled]="busy()"
                    class="bg-green-600 text-white px-4 py-2 rounded-lg text-sm disabled:opacity-50">Accept</button>
            <button (click)="change('rejected')" [disabled]="busy()"
                    class="bg-red-600 text-white px-4 py-2 rounded-lg text-sm disabled:opacity-50">Reject</button>
          </div>
          @if (error()) { <p class="text-red-600 text-sm mt-2">{{ error() }}</p> }
        </div>
      </div>

      @if (a.resumeSnapshot; as r) {
        <div class="flex justify-between items-center mt-6 mb-2">
          <h2 class="text-xl font-bold">Resume</h2>
          <button (click)="showResume.set(!showResume())" class="text-sm text-blue-600 underline">
            {{ showResume() ? 'Hide resume' : 'View resume' }}
          </button>
        </div>
        @if (showResume()) {
          <app-resume-preview [resume]="r" [name]="a.applicant.name" [email]="a.applicant.email" />
        }
      }
    } @else if (notFound()) {
      <p class="text-gray-500">Application not found.</p>
    } @else {
      <p class="text-gray-500">Loading...</p>
    }
  `,
})
export class ApplicationDetailPage implements OnInit {
  private api = inject(ApiService);
  private id = inject(ActivatedRoute).snapshot.paramMap.get('id')!;

  app = signal<ApplicationDetail | null>(null);
  notFound = signal(false);
  busy = signal(false);
  error = signal('');
  showResume = signal(true);
  interviewAt = '';

  ngOnInit() {
    this.api.getApplication(this.id).subscribe({
      next: (a) => this.app.set(a),
      error: () => this.notFound.set(true),
    });
  }

  interview() {
    if (!this.interviewAt) {
      this.error.set('Pick a date and time first');
      return;
    }
    this.change('interview', new Date(this.interviewAt).toISOString());
  }

  change(status: AppStatus, interviewDate?: string) {
    this.busy.set(true);
    this.error.set('');
    this.api.setStatus(this.id, status, interviewDate).subscribe({
      next: (updated) => {
        this.app.update((a) => (a ? { ...a, status: updated.status, interviewDate: updated.interviewDate } : a));
        this.busy.set(false);
      },
      error: (e) => {
        this.error.set(e.error?.message ?? 'Could not update');
        this.busy.set(false);
      },
    });
  }

  scoreColor(score?: number) {
    if (score == null) return 'text-gray-400';
    if (score >= 75) return 'text-green-600';
    if (score >= 50) return 'text-yellow-600';
    return 'text-red-600';
  }
}