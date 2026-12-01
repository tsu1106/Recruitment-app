import { Component, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ResumeData } from '../core/api.service';

@Component({
  selector: 'app-resume-preview',
  imports: [DatePipe],
  template: `
    @let r = resume();

    <div class="flex justify-end mb-2 print:hidden">
      <button type="button" (click)="print()"
              class="bg-gray-800 text-white text-sm px-4 py-2 rounded-lg">
        Print / Save as PDF
      </button>
    </div>

    <div class="print-area bg-white rounded-xl shadow p-8 space-y-5">
      <header class="border-b pb-4">
        <h1 class="text-3xl font-bold">{{ name() }}</h1>
        @if (r.headline) { <p class="text-lg text-gray-700">{{ r.headline }}</p> }
        @if (email()) { <p class="text-sm text-gray-500">{{ email() }}</p> }
      </header>

      @if (r.summary) {
        <section>
          <h2 class="text-sm font-bold uppercase tracking-wide text-gray-500 mb-1">Summary</h2>
          <p class="text-gray-800">{{ r.summary }}</p>
        </section>
      }

      @if (r.skills.length) {
        <section>
          <h2 class="text-sm font-bold uppercase tracking-wide text-gray-500 mb-2">Skills</h2>
          <div class="flex flex-wrap gap-2">
            @for (s of r.skills; track s) {
              <span class="text-sm px-2 py-1 bg-gray-100 rounded">{{ s }}</span>
            }
          </div>
        </section>
      }

      @if (r.experience.length) {
        <section>
          <h2 class="text-sm font-bold uppercase tracking-wide text-gray-500 mb-2">Experience</h2>
          @for (e of r.experience; track $index) {
            <div class="mb-3">
              <p class="font-semibold">{{ e.title }}@if (e.company) { · {{ e.company }} }</p>
              @if (e.startDate) {
                <p class="text-xs text-gray-500">
                  {{ e.startDate | date: 'MMM y' }} –
                  {{ e.endDate ? (e.endDate | date: 'MMM y') : 'Present' }}
                </p>
              }
              @if (e.description) { <p class="text-sm text-gray-700 mt-1">{{ e.description }}</p> }
            </div>
          }
        </section>
      }

      @if (r.education.length) {
        <section>
          <h2 class="text-sm font-bold uppercase tracking-wide text-gray-500 mb-2">Education</h2>
          @for (ed of r.education; track $index) {
            <p class="text-sm">
              <span class="font-medium">{{ ed.degree }}</span>, {{ ed.school }}
              @if (ed.year) { ({{ ed.year }}) }
            </p>
          }
        </section>
      }

      @if (r.languages.length) {
        <section>
          <h2 class="text-sm font-bold uppercase tracking-wide text-gray-500 mb-1">Languages</h2>
          <p class="text-sm">{{ r.languages.join(', ') }}</p>
        </section>
      }
    </div>
  `,
})
export class ResumePreview {
  resume = input.required<ResumeData>();
  name = input('');
  email = input('');

  print() {
    window.print();
  }
}