import { Component, ElementRef, OnInit, computed, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MessagesService } from '../core/messages.service';

@Component({
  selector: 'app-messages',
  imports: [FormsModule],
  template: `
    <h1 class="text-2xl font-bold mb-1">Messages</h1>
    <p class="text-xs text-gray-500 mb-3">Demo interface with sample data. Messages are not saved.</p>

    <div class="bg-white rounded-xl shadow flex h-[70vh] overflow-hidden">

      <!-- conversation list -->
      <aside class="w-full md:w-80 border-r overflow-y-auto"
             [class]="selected() ? 'hidden md:block' : 'block'">
        @for (c of svc.conversations(); track c.id) {
          <button type="button" (click)="open(c.id)"
                  class="w-full text-left p-4 flex gap-3 items-center border-b hover:bg-gray-50"
                  [class.bg-blue-50]="c.id === selectedId()">
            <div class="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold shrink-0">
              {{ c.name[0] }}
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex justify-between">
                <span class="font-semibold truncate">{{ c.name }}</span>
                @if (c.unread > 0) {
                  <span class="text-xs bg-blue-600 text-white rounded-full px-2">{{ c.unread }}</span>
                }
              </div>
              <p class="text-xs text-gray-500 truncate">{{ c.subtitle }}</p>
              <p class="text-sm text-gray-600 truncate">{{ c.messages[c.messages.length - 1]?.text }}</p>
            </div>
          </button>
        }
      </aside>

      <!-- chat panel -->
      <section class="flex-1 flex-col min-w-0" [class]="selected() ? 'flex' : 'hidden md:flex'">
        @if (selected(); as c) {
          <header class="p-4 border-b flex items-center gap-3">
            <button type="button" (click)="selectedId.set(null)" class="md:hidden text-blue-600">&larr;</button>
            <div class="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold">
              {{ c.name[0] }}
            </div>
            <div>
              <p class="font-semibold leading-tight">{{ c.name }}</p>
              <p class="text-xs text-gray-500">{{ c.subtitle }}</p>
            </div>
          </header>

          <div #scroller class="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
            @for (m of c.messages; track m.id) {
              <div class="flex" [class]="m.from === 'me' ? 'justify-end' : 'justify-start'">
                <div class="max-w-[75%] px-3 py-2 rounded-2xl text-sm"
                     [class]="m.from === 'me' ? 'bg-blue-600 text-white' : 'bg-white border'">
                  <p>{{ m.text }}</p>
                  <p class="text-[10px] mt-1 opacity-70 text-right">{{ m.time }}</p>
                </div>
              </div>
            }
          </div>

          <footer class="p-3 border-t flex gap-2">
            <input class="flex-1 border rounded-lg p-2" placeholder="Type a message..."
                   [(ngModel)]="draft" (keydown.enter)="send()" />
            <button type="button" (click)="send()" [disabled]="!draft.trim()"
                    class="bg-blue-600 text-white px-4 rounded-lg disabled:opacity-50">Send</button>
          </footer>
        } @else {
          <div class="flex-1 flex items-center justify-center text-gray-400">
            Select a conversation
          </div>
        }
      </section>
    </div>
  `,
})
export class Messages implements OnInit {
  svc = inject(MessagesService);

  selectedId = signal<number | null>(null);
  selected = computed(() => this.svc.conversations().find((c) => c.id === this.selectedId()) ?? null);
  scroller = viewChild<ElementRef<HTMLDivElement>>('scroller');
  draft = '';

  ngOnInit() {
    this.svc.ensureLoaded();
  }

  open(id: number) {
    this.selectedId.set(id);
    this.svc.markRead(id);
    this.scrollDown();
  }

  send() {
    const text = this.draft.trim();
    const id = this.selectedId();
    if (!text || id == null) return;
    this.svc.send(id, text);
    this.draft = '';
    this.scrollDown();
    setTimeout(() => this.scrollDown(), 1600); // after the fake reply
  }

  private scrollDown() {
    setTimeout(() => {
      const el = this.scroller()?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    }, 0);
  }
}