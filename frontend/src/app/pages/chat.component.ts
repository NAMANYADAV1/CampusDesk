import { ChangeDetectorRef, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { marked } from 'marked';
import { StudentChatMessage } from '../models';
import { getApiErrorMessage } from '../shared/api-error';
import { ChatService } from '../services/chat.service';

interface DisplayMessage extends StudentChatMessage {
  formattedContent: string | null;
}

const maxHistoryMessageLength = 8000;

@Component({
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="page-heading">
      <div>
        <div class="eyebrow">STUDENT SUPPORT</div>
        <h1>Ask CampusDesk<span class="heading-period">.</span></h1>
        <p class="page-subtitle">Ask about CampusDesk courses, students, enrollments, and how to use the app.</p>
      </div>
    </div>

    <section class="content-card chat-card" aria-label="Chat with the student assistant">
      <div class="chat-header">
        <span class="chat-avatar"><i class="bi bi-stars"></i></span>
        <div><strong>CampusDesk Assistant</strong><small>Ask a question to get started</small></div>
      </div>

      <div #messageList class="chat-messages" aria-live="polite">
        @for (message of messages; track $index) {
          <div class="chat-row" [class.chat-row-user]="message.role === 'user'">
            @if (message.role === 'assistant') {
              <span class="message-avatar"><i class="bi bi-stars"></i></span>
              <div class="chat-bubble" [innerHTML]="message.formattedContent"></div>
            } @else {
              <p class="chat-bubble chat-bubble-user">{{ message.content }}</p>
            }
          </div>
        }
        @if (pending) {
          <div class="chat-row">
            <span class="message-avatar"><i class="bi bi-stars"></i></span>
            <div class="chat-bubble typing-loader" role="status" aria-label="Assistant is thinking">
              <span></span><span></span><span></span>
            </div>
          </div>
        }
      </div>

      @if (error) {
        <div class="alert alert-danger chat-error" role="alert">{{ error }}</div>
      }

      <form class="chat-form" (ngSubmit)="send()">
        <label class="visually-hidden" for="chat-message">Your question</label>
        <textarea
          id="chat-message"
          class="form-control"
          name="message"
          [(ngModel)]="draft"
          (keydown.enter)="onEnter($event)"
          maxlength="2000"
          rows="2"
          placeholder="Type your question..."
          [disabled]="pending || isTyping"
          required
        ></textarea>
        <button class="btn btn-primary chat-send" type="submit" [disabled]="pending || isTyping || !draft.trim()">
          @if (pending || isTyping) { <span class="spinner-border spinner-border-sm" aria-hidden="true"></span> }
          @else { <i class="bi bi-send-fill"></i> }
          <span class="visually-hidden">Send question</span>
        </button>
      </form>
      <p class="chat-disclaimer">AI responses can be inaccurate. Don’t share passwords or sensitive personal information.</p>
    </section>
  `,
  styles: [`
    .chat-card { max-width: 860px; }
    .chat-header { display: flex; align-items: center; gap: 12px; padding: 18px 22px; border-bottom: 1px solid #eef1f5; }
    .chat-avatar, .message-avatar { display: grid; flex: 0 0 auto; place-items: center; border-radius: 50%; color: #4775e8; background: #edf2ff; }
    .chat-avatar { width: 40px; height: 40px; font-size: 18px; }
    .chat-header strong, .chat-header small { display: block; }
    .chat-header strong { color: #35455c; font-size: 13px; }
    .chat-header small { margin-top: 3px; color: #8a96a7; font-size: 11px; }
    .chat-messages { display: flex; min-height: 300px; max-height: 55vh; flex-direction: column; gap: 16px; overflow-y: auto; padding: 22px; }
    .chat-row { display: flex; align-items: flex-end; gap: 9px; }
    .chat-row-user { justify-content: flex-end; }
    .message-avatar { width: 28px; height: 28px; font-size: 13px; }
    .chat-bubble { max-width: min(78%, 600px); margin: 0; padding: 11px 14px; border: 1px solid #edf0f5; border-radius: 14px 14px 14px 4px; color: #43536a; background: #f8f9fc; font-size: 13px; line-height: 1.6; overflow-wrap: anywhere; }
    .chat-bubble > :first-child { margin-top: 0; }
    .chat-bubble > :last-child { margin-bottom: 0; }
    .chat-bubble p { margin: 0 0 .75em; }
    .chat-bubble ul, .chat-bubble ol { margin: .4em 0 .75em; padding-left: 1.5em; }
    .chat-bubble li + li { margin-top: .2em; }
    .chat-bubble h1, .chat-bubble h2, .chat-bubble h3, .chat-bubble h4 { margin: .8em 0 .35em; color: #35455c; font-size: 1.05em; font-weight: 700; }
    .chat-bubble blockquote { margin: .6em 0; padding-left: .8em; border-left: 3px solid #cbd6ee; color: #718097; }
    .chat-bubble pre { overflow-x: auto; margin: .6em 0; padding: 10px 12px; border-radius: 7px; background: #edf1f7; }
    .chat-bubble code { padding: .12em .3em; border-radius: 4px; background: #edf1f7; font-family: Consolas, monospace; font-size: .92em; }
    .chat-bubble pre code { padding: 0; background: transparent; }
    .chat-bubble a { color: #3764c5; text-decoration: underline; }
    .chat-bubble-user { border-color: #4775e8; border-radius: 14px 14px 4px 14px; color: white; background: #4775e8; white-space: pre-wrap; }
    .typing-loader { display: flex; min-width: 62px; align-items: center; justify-content: center; gap: 5px; }
    .typing-loader span { width: 6px; height: 6px; border-radius: 50%; background: #8a96a7; animation: chat-dot-pulse 1s infinite ease-in-out; }
    .typing-loader span:nth-child(2) { animation-delay: .15s; }
    .typing-loader span:nth-child(3) { animation-delay: .3s; }
    @keyframes chat-dot-pulse { 0%, 60%, 100% { opacity: .35; transform: translateY(0); } 30% { opacity: 1; transform: translateY(-4px); } }
    @media (prefers-reduced-motion: reduce) { .typing-loader span { animation: none; } }
    .chat-error { margin: 0 22px 12px; }
    .chat-form { display: flex; align-items: flex-end; gap: 10px; padding: 15px 20px 8px; border-top: 1px solid #eef1f5; }
    .chat-form textarea { min-height: 48px; max-height: 130px; resize: vertical; }
    .chat-send { display: grid; width: 43px; height: 43px; flex: 0 0 auto; place-items: center; padding: 0; }
    .chat-disclaimer { margin: 0; padding: 0 20px 15px; color: #98a2b1; font-size: 10px; }
    @media (max-width: 600px) {
      .chat-messages { min-height: 260px; padding: 16px; }
      .chat-bubble { max-width: 88%; }
      .chat-form { padding-right: 14px; padding-left: 14px; }
    }
  `],
})
export class ChatComponent implements OnDestroy {
  @ViewChild('messageList') private messageList?: ElementRef<HTMLDivElement>;

  readonly messages: DisplayMessage[] = [
    {
      role: 'assistant',
      content: 'Hi! I’m the CampusDesk assistant. Ask me about courses, student management, enrollments, or using the app.',
      formattedContent: this.formatAssistantMessage(
        'Hi! I’m the CampusDesk assistant. Ask me about courses, student management, enrollments, or using the app.',
      ),
    },
  ];
  draft = '';
  pending = false;
  isTyping = false;
  error = '';
  private typingTimer: number | null = null;

  constructor(
    private readonly chatService: ChatService,
    private readonly changeDetector: ChangeDetectorRef,
  ) {}

  onEnter(event: Event): void {
    if (event instanceof KeyboardEvent && !event.shiftKey) {
      event.preventDefault();
      this.send();
    }
  }

  send(): void {
    const message = this.draft.trim();
    if (!message || this.pending || this.isTyping) {
      return;
    }

    const history = this.messages.slice(1).slice(-12).map(({ role, content }) => ({
      role,
      content: content.slice(-maxHistoryMessageLength),
    }));
    this.messages.push({ role: 'user', content: message, formattedContent: null });
    this.draft = '';
    this.error = '';
    this.pending = true;

    this.chatService.reply({ message, history }).subscribe({
      next: (response) => {
        this.pending = false;
        this.revealReply(response.reply);
        this.changeDetector.markForCheck();
      },
      error: (error: unknown) => {
        this.error = getApiErrorMessage(error);
        this.pending = false;
        this.changeDetector.markForCheck();
      },
    });
  }

  private formatAssistantMessage(content: string): string {
    return marked.parse(content, { async: false, breaks: true, gfm: true });
  }

  ngOnDestroy(): void {
    if (this.typingTimer !== null) {
      window.clearTimeout(this.typingTimer);
    }
  }

  private revealReply(reply: string): void {
    const message: DisplayMessage = {
      role: 'assistant',
      content: '',
      formattedContent: '',
    };
    const words = reply.match(/\S+\s*/g) ?? [];
    this.messages.push(message);
    this.isTyping = words.length > 0;

    let wordIndex = 0;
    const revealNextWord = (): void => {
      message.content += words[wordIndex];
      message.formattedContent = this.formatAssistantMessage(message.content);
      wordIndex += 1;
      this.changeDetector.markForCheck();
      this.scrollToLatest();

      if (wordIndex < words.length) {
        this.typingTimer = window.setTimeout(revealNextWord, 35);
      } else {
        this.isTyping = false;
        this.typingTimer = null;
      }
    };

    if (words.length > 0) {
      revealNextWord();
    }
  }

  private scrollToLatest(): void {
    requestAnimationFrame(() => {
      const messageList = this.messageList?.nativeElement;
      if (messageList) {
        messageList.scrollTop = messageList.scrollHeight;
      }
    });
  }
}
