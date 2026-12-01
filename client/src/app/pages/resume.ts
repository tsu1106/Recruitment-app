import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService, ResumeData } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { ResumePreview } from '../components/resume-preview';


const emptyResume = (): ResumeData => ({
  headline: '', summary: '', skills: [], experience: [], education: [], languages: [],
});

@Component({
  selector: 'app-resume',
  imports: [FormsModule, ResumePreview],
  template: `
        <div class="flex justify-between items-center mb-4">
      <h1 class="text-2xl font-bold">My resume</h1>
      <div class="flex gap-2 text-sm">
        <button type="button" (click)="mode.set('edit')" class="px-3 py-1 rounded-lg border"
                [class]="mode() === 'edit' ? 'bg-blue-600 text-white' : 'bg-white'">Edit</button>
        <button type="button" (click)="showPreview()" class="px-3 py-1 rounded-lg border"
                [class]="mode() === 'preview' ? 'bg-blue-600 text-white' : 'bg-white'">Preview</button>
      </div>
    </div>

    @if (!loaded()) {
      <p class="text-gray-500">Loading...</p>
        } @else if (mode() === 'edit') {
      <div class="bg-white rounded-xl shadow p-6 space-y-6">

        <section class="space-y-3">
          <input class="w-full border rounded-lg p-2" placeholder="Headline (e.g. Junior Full-Stack Developer)"
                 [(ngModel)]="r.headline" />
          <textarea class="w-full border rounded-lg p-2" rows="3" placeholder="Short summary"
                    [(ngModel)]="r.summary"></textarea>
        </section>

        <section>
          <h2 class="font-semibold mb-1">Skills</h2>
          <input class="w-full border rounded-lg p-2" placeholder="Angular, TypeScript, Node.js"
                 [(ngModel)]="skillsText" />
          <p class="text-xs text-gray-500 mt-1">Separate skills with commas.</p>
        </section>

        <section>
          <div class="flex justify-between items-center mb-2">
            <h2 class="font-semibold">Experience</h2>
            <button type="button" (click)="addExperience()" class="text-blue-600 text-sm">+ Add</button>
          </div>
          @for (e of r.experience; track $index) {
            <div class="border rounded-lg p-3 mb-3 space-y-2">
              <div class="grid grid-cols-2 gap-2">
                <input class="border rounded-lg p-2" placeholder="Job title" [(ngModel)]="e.title" />
                <input class="border rounded-lg p-2" placeholder="Company" [(ngModel)]="e.company" />
                <input class="border rounded-lg p-2" type="date" [(ngModel)]="e.startDate" />
                <input class="border rounded-lg p-2" type="date" [(ngModel)]="e.endDate" />
              </div>
              <textarea class="w-full border rounded-lg p-2" rows="2" placeholder="What did you do?"
                        [(ngModel)]="e.description"></textarea>
              <button type="button" (click)="r.experience.splice($index, 1)"
                      class="text-red-600 text-sm">Remove</button>
            </div>
          }
        </section>

        <section>
          <div class="flex justify-between items-center mb-2">
            <h2 class="font-semibold">Education</h2>
            <button type="button" (click)="addEducation()" class="text-blue-600 text-sm">+ Add</button>
          </div>
          @for (ed of r.education; track $index) {
            <div class="border rounded-lg p-3 mb-3">
              <div class="grid grid-cols-3 gap-2">
                <input class="border rounded-lg p-2" placeholder="Degree" [(ngModel)]="ed.degree" />
                <input class="border rounded-lg p-2" placeholder="School" [(ngModel)]="ed.school" />
                <input class="border rounded-lg p-2" type="number" placeholder="Year" [(ngModel)]="ed.year" />
              </div>
              <button type="button" (click)="r.education.splice($index, 1)"
                      class="text-red-600 text-sm mt-2">Remove</button>
            </div>
          }
        </section>

        <section>
          <h2 class="font-semibold mb-1">Languages</h2>
          <input class="w-full border rounded-lg p-2" placeholder="Arabic, French, English"
                 [(ngModel)]="languagesText" />
        </section>

        @if (message()) {
          <p [class]="isError() ? 'text-red-600' : 'text-green-700'" class="text-sm">{{ message() }}</p>
        }

        <button type="button" (click)="save()" [disabled]="saving()"
                class="bg-blue-600 text-white px-6 py-2 rounded-lg disabled:opacity-50">
          {{ saving() ? 'Saving...' : 'Save resume' }}
        </button>
      </div>
    }    @else {
      @if (preview(); as p) {
        <p class="text-xs text-gray-500 mb-2">
          This preview shows what's in the form. Remember to save in the Edit tab.
        </p>
        <app-resume-preview [resume]="p" [name]="auth.user()?.name ?? ''" [email]="auth.user()?.email ?? ''" />
      }
    }
  `,
})
export class Resume implements OnInit {
  private api = inject(ApiService);

  r: ResumeData = emptyResume();
  skillsText = '';
  languagesText = '';

  loaded = signal(false);
  saving = signal(false);
  message = signal('');
  isError = signal(false);

  ngOnInit() {
    this.api.getResume().subscribe({
      next: (data) => {
        this.r = {
          headline: data.headline ?? '',
          summary: data.summary ?? '',
          skills: data.skills ?? [],
          experience: (data.experience ?? []).map((e) => ({
            title: e.title ?? '',
            company: e.company ?? '',
            startDate: e.startDate ? e.startDate.slice(0, 10) : '',
            endDate: e.endDate ? e.endDate.slice(0, 10) : '',
            description: e.description ?? '',
          })),
          education: (data.education ?? []).map((ed) => ({
            degree: ed.degree ?? '', school: ed.school ?? '', year: ed.year ?? null,
          })),
          languages: data.languages ?? [],
        };
        this.skillsText = this.r.skills.join(', ');
        this.languagesText = this.r.languages.join(', ');
        this.loaded.set(true);
      },
      error: () => this.loaded.set(true), // 404 = no resume yet, show empty form
    });
  }

    auth = inject(AuthService);
  mode = signal<'edit' | 'preview'>('edit');
  preview = signal<ResumeData | null>(null);

  showPreview() {
    this.preview.set({
      ...this.r,
      skills: this.split(this.skillsText),
      languages: this.split(this.languagesText),
    });
    this.mode.set('preview');
  }

  addExperience() {
    this.r.experience.push({ title: '', company: '', startDate: '', endDate: '', description: '' });
  }

  addEducation() {
    this.r.education.push({ degree: '', school: '', year: null });
  }

  private split(text: string) {
    return text.split(',').map((s) => s.trim()).filter(Boolean);
  }

  save() {
    this.saving.set(true);
    this.message.set('');

    const payload: ResumeData = {
      ...this.r,
      skills: this.split(this.skillsText),
      languages: this.split(this.languagesText),
      experience: this.r.experience.map((e) => ({
        ...e,
        startDate: e.startDate || (null as any),
        endDate: e.endDate || (null as any),
      })),
    };

    this.api.saveResume(payload).subscribe({
      next: () => {
        this.isError.set(false);
        this.message.set('Resume saved.');
        this.saving.set(false);
      },
      error: (e) => {
        this.isError.set(true);
        this.message.set(e.error?.message ?? 'Could not save');
        this.saving.set(false);
      },
    });
  }
}