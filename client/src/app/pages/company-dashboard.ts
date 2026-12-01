import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService, Job } from '../core/api.service';

const emptyForm = () => ({
  title: '', description: '', tasksText: '', skillsText: '',
  experienceYears: null as number | null,
  salaryMin: null as number | null, salaryMax: null as number | null,
  workMode: 'remote', location: '',
});

@Component({
  selector: 'app-company-dashboard',
  imports: [FormsModule, RouterLink],
  template: `
    <div class="flex justify-between items-center mb-4">
      <h1 class="text-2xl font-bold">My job posts</h1>
      <button (click)="showForm.set(!showForm())"
              class="bg-blue-600 text-white px-4 py-2 rounded-lg">
        {{ showForm() ? 'Cancel' : '+ Post a job' }}
      </button>
    </div>

    @if (showForm()) {
      <div class="bg-white rounded-xl shadow p-6 mb-6 space-y-3">
        <input class="w-full border rounded-lg p-2" placeholder="Job title" [(ngModel)]="form.title" />
        <textarea class="w-full border rounded-lg p-2" rows="3" placeholder="Description"
                  [(ngModel)]="form.description"></textarea>
        <textarea class="w-full border rounded-lg p-2" rows="3"
                  placeholder="Tasks (one per line)" [(ngModel)]="form.tasksText"></textarea>
        <input class="w-full border rounded-lg p-2" placeholder="Required skills (comma separated)"
               [(ngModel)]="form.skillsText" />

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <input class="border rounded-lg p-2" type="number" placeholder="Years of experience"
                 [(ngModel)]="form.experienceYears" />
          <input class="border rounded-lg p-2" type="number" placeholder="Salary min"
                 [(ngModel)]="form.salaryMin" />
          <input class="border rounded-lg p-2" type="number" placeholder="Salary max"
                 [(ngModel)]="form.salaryMax" />
          <select class="border rounded-lg p-2" [(ngModel)]="form.workMode">
            <option value="remote">Remote</option>
            <option value="onsite">On-site</option>
            <option value="hybrid">Hybrid</option>
          </select>
        </div>
        <input class="w-full border rounded-lg p-2" placeholder="Location" [(ngModel)]="form.location" />

        @if (error()) { <p class="text-red-600 text-sm">{{ error() }}</p> }

        <button (click)="create()" [disabled]="saving()"
                class="bg-blue-600 text-white px-6 py-2 rounded-lg disabled:opacity-50">
          {{ saving() ? 'Publishing...' : 'Publish job' }}
        </button>
      </div>
    }

    @if (loaded() && jobs().length === 0) {
      <p class="text-gray-500">You haven't posted any jobs yet.</p>
    }

    <div class="grid gap-4">
      @for (job of jobs(); track job._id) {
        <div class="bg-white rounded-xl shadow p-5">
          <div class="flex justify-between items-start">
            <div>
              <h2 class="text-lg font-semibold">{{ job.title }}</h2>
              <p class="text-sm text-gray-600 capitalize">{{ job.workMode }} · {{ job.location }}</p>
            </div>
            <span class="text-xs px-2 py-1 rounded-full"
                  [class]="job.isOpen ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'">
              {{ job.isOpen ? 'Open' : 'Closed' }}
            </span>
          </div>

          <div class="flex gap-4 mt-4 text-sm">
            <a [routerLink]="['/company/jobs', job._id, 'applicants']"
               class="text-blue-600 font-medium">View applicants</a>
            <button (click)="toggle(job)" class="text-gray-600 underline">
              {{ job.isOpen ? 'Close' : 'Reopen' }}
            </button>
            <button (click)="remove(job)" class="text-red-600 underline">Delete</button>
          </div>
        </div>
      }
    </div>
  `,
})
export class CompanyDashboard implements OnInit {
  private api = inject(ApiService);

  jobs = signal<Job[]>([]);
  loaded = signal(false);
  showForm = signal(false);
  saving = signal(false);
  error = signal('');
  form = emptyForm();

  ngOnInit() {
    this.load();
  }

  load() {
    this.api.myJobs().subscribe({
      next: (jobs) => { this.jobs.set(jobs); this.loaded.set(true); },
      error: () => this.loaded.set(true),
    });
  }

  create() {
    this.saving.set(true);
    this.error.set('');
    const f = this.form;

    const body = {
      title: f.title,
      description: f.description,
      tasks: f.tasksText.split('\n').map((t) => t.trim()).filter(Boolean),
      requiredSkills: f.skillsText.split(',').map((s) => s.trim()).filter(Boolean),
      experienceYears: f.experienceYears ?? undefined,
      salary: { min: f.salaryMin ?? undefined, max: f.salaryMax ?? undefined, currency: 'USD' },
      workMode: f.workMode,
      location: f.location,
    };

    this.api.createJob(body).subscribe({
      next: () => {
        this.form = emptyForm();
        this.showForm.set(false);
        this.saving.set(false);
        this.load();
      },
      error: (e) => {
        this.error.set(e.error?.message ?? 'Could not create the job');
        this.saving.set(false);
      },
    });
  }

  toggle(job: Job) {
    this.api.updateJob(job._id, { isOpen: !job.isOpen }).subscribe(() => this.load());
  }

  remove(job: Job) {
    if (!confirm(`Delete "${job.title}"?`)) return;
    this.api.deleteJob(job._id).subscribe(() => this.load());
  }
}