import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService, Job } from '../core/api.service';

@Component({
  selector: 'app-job-detail',
  imports: [RouterLink],
  template: `
    <a routerLink="/jobs" class="text-sm text-blue-600">&larr; Back to jobs</a>

    @if (job(); as j) {
      <div class="bg-white rounded-xl shadow p-6 mt-4">
        <div class="flex justify-between items-start">
          <div>
            <h1 class="text-2xl font-bold">{{ j.title }}</h1>
            <p class="text-gray-600">{{ j.company?.name }} · {{ j.location }}</p>
          </div>
          <span class="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-700 capitalize">
            {{ j.workMode }}
          </span>
        </div>

        @if (j.salary?.min) {
          <p class="mt-3 font-medium">
            {{ j.salary?.min }} - {{ j.salary?.max }} {{ j.salary?.currency }}
          </p>
        }
        @if (j.experienceYears) {
          <p class="text-sm text-gray-600">Experience: {{ j.experienceYears }}+ year(s)</p>
        }

        <h2 class="font-semibold mt-6 mb-1">About the role</h2>
        <p class="text-gray-700">{{ j.description }}</p>

        <h2 class="font-semibold mt-6 mb-1">Tasks</h2>
        <ul class="list-disc ml-6 text-gray-700">
          @for (t of j.tasks ?? []; track t) { <li>{{ t }}</li> }
        </ul>

        <h2 class="font-semibold mt-6 mb-2">Required skills</h2>
        <div class="flex flex-wrap gap-2">
          @for (s of j.requiredSkills ?? []; track s) {
            <span class="text-sm px-2 py-1 bg-gray-100 rounded">{{ s }}</span>
          }
        </div>

        <div class="mt-8">
          @if (applied()) {
                        <p class="text-green-700 font-medium">
              ✓ You applied to this job
              @if (appliedStatus()) {
                · Status: <span class="capitalize">{{ appliedStatus() }}</span>
              }
            </p>
          } @else {
            <button (click)="apply()" [disabled]="applying()"
                    class="bg-blue-600 text-white px-6 py-2 rounded-lg disabled:opacity-50">
              {{ applying() ? 'Sending and analyzing your resume...' : 'Apply now' }}
            </button>
            @if (applying()) {
              <p class="text-sm text-gray-500 mt-2">This can take up to 30 seconds.</p>
            }
          }

          @if (message()) {
            <p class="text-red-600 text-sm mt-3">
              {{ message() }}
              @if (needsResume()) {
                <a routerLink="/resume" class="underline ml-1">Go to my resume</a>
              }
            </p>
          }
        </div>
      </div>
    } @else if (notFound()) {
      <p class="mt-6 text-gray-500">Job not found.</p>
    } @else {
      <p class="mt-6 text-gray-500">Loading...</p>
    }
  `,
})
export class JobDetail implements OnInit {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);
  appliedStatus = signal('');
  job = signal<Job | null>(null);
  notFound = signal(false);
  applying = signal(false);
  applied = signal(false);
  message = signal('');
  needsResume = signal(false);

  private id = this.route.snapshot.paramMap.get('id')!;

    ngOnInit() {
    this.api.getJob(this.id).subscribe({
      next: (j) => this.job.set(j),
      error: () => this.notFound.set(true),
    });

    this.api.myApplications().subscribe((apps) => {
      const mine = apps.find((a) => a.job?._id === this.id);
      if (mine) {
        this.applied.set(true);
        this.appliedStatus.set(mine.status);
      }
    });
  }

  apply() {
    this.applying.set(true);
    this.message.set('');
    this.api.apply(this.id).subscribe({
            next: () => {
        this.applying.set(false);
        this.applied.set(true);
        this.appliedStatus.set('pending');
      },
      error: (e) => {
        const msg: string = e.error?.message ?? 'Something went wrong';
        this.message.set(msg);
        this.needsResume.set(msg.toLowerCase().includes('resume'));
        this.applying.set(false);
      },
    });
  }
}