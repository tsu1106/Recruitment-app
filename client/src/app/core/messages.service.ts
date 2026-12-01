import { Injectable, inject, signal } from '@angular/core';
import { AuthService } from './auth.service';

export interface Message { id: number; from: 'me' | 'them'; text: string; time: string; }
export interface Conversation {
  id: number;
  name: string;
  subtitle: string;
  unread: number;
  messages: Message[];
}

const now = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

const REPLIES = [
  'Thanks for your message!',
  'Sounds good to me.',
  'Perfect, talk soon.',
  'Let me check and get back to you.',
];

@Injectable({ providedIn: 'root' })
export class MessagesService {
  private auth = inject(AuthService);
  private loadedFor = '';
  private nextId = 1000;

  conversations = signal<Conversation[]>([]);

  /** Load the sample data once per logged-in user. */
  ensureLoaded() {
    const user = this.auth.user();
    if (!user || this.loadedFor === user.id) return;
    this.loadedFor = user.id;
    this.conversations.set(user.role === 'company' ? this.companySeed() : this.seekerSeed());
  }

  markRead(id: number) {
    this.conversations.update((list) => list.map((c) => (c.id === id ? { ...c, unread: 0 } : c)));
  }

  send(convId: number, text: string) {
    this.push(convId, 'me', text);
    // fake reply to make the demo feel alive
    setTimeout(() => {
      this.push(convId, 'them', REPLIES[Math.floor(Math.random() * REPLIES.length)]);
    }, 1500);
  }

  private push(convId: number, from: 'me' | 'them', text: string) {
    const msg: Message = { id: this.nextId++, from, text, time: now() };
    this.conversations.update((list) =>
      list.map((c) => (c.id === convId ? { ...c, messages: [...c.messages, msg] } : c))
    );
  }

  private companySeed(): Conversation[] {
    return [
      {
        id: 1, name: 'Imen B.', subtitle: 'Junior Angular Developer', unread: 1,
        messages: [
          { id: 1, from: 'them', text: 'Hello! I saw your job post and I am very interested.', time: '09:10' },
          { id: 2, from: 'me', text: 'Hi Imen, thanks for applying. Are you available for an interview this week?', time: '09:25' },
          { id: 3, from: 'them', text: 'Yes, Thursday afternoon works for me.', time: '09:31' },
        ],
      },
      {
        id: 2, name: 'Sara K.', subtitle: 'Junior Angular Developer', unread: 0,
        messages: [
          { id: 4, from: 'them', text: 'Thank you for considering my application.', time: 'Yesterday' },
        ],
      },
    ];
  }

  private seekerSeed(): Conversation[] {
    return [
      {
        id: 1, name: 'Acme Corp', subtitle: 'Junior Angular Developer', unread: 1,
        messages: [
          { id: 1, from: 'them', text: 'Hello! We reviewed your resume and would like to schedule an interview.', time: '10:02' },
        ],
      },
      {
        id: 2, name: 'WebCorp', subtitle: 'Frontend Intern', unread: 0,
        messages: [
          { id: 2, from: 'me', text: 'Hi, I applied yesterday. Is the position still open?', time: 'Yesterday' },
          { id: 3, from: 'them', text: 'Yes, we are still reviewing applications.', time: 'Yesterday' },
        ],
      },
    ];
  }
}