import { TestBed } from '@angular/core/testing';
import { of, Subject } from 'rxjs';
import { StudentChatRequest } from '../models';
import { ChatService } from '../services/chat.service';
import { ChatComponent } from './chat.component';

describe('ChatComponent', () => {
  it('formats assistant Markdown and sanitizes generated HTML', async () => {
    await TestBed.configureTestingModule({
      imports: [ChatComponent],
      providers: [{
        provide: ChatService,
        useValue: {
          reply: () => of({
            reply: '**Formatted answer**\n\n- First item\n- Second item\n\n<img src=x onerror="alert(1)">',
          }),
        },
      }],
    }).compileComponents();

    const fixture = TestBed.createComponent(ChatComponent);
    fixture.componentInstance.draft = 'How do I use courses?';
    fixture.componentInstance.send();
    await new Promise((resolve) => setTimeout(resolve, 500));
    fixture.detectChanges();

    const bubbles = fixture.nativeElement.querySelectorAll('.chat-bubble') as NodeListOf<HTMLElement>;
    const assistantReply = bubbles[bubbles.length - 1];

    expect(assistantReply.querySelector('strong')?.textContent).toBe('Formatted answer');
    expect(assistantReply.querySelectorAll('li')).toHaveLength(2);
    expect(assistantReply.querySelector('img')?.hasAttribute('onerror')).toBe(false);
  });

  it('shows a waiting loader until the API reply arrives', async () => {
    const response = new Subject<{ reply: string }>();
    await TestBed.configureTestingModule({
      imports: [ChatComponent],
      providers: [{
        provide: ChatService,
        useValue: { reply: () => response },
      }],
    }).compileComponents();

    const fixture = TestBed.createComponent(ChatComponent);
    fixture.componentInstance.draft = 'One question';
    fixture.componentInstance.send();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.typing-loader')).toBeTruthy();

    response.next({ reply: 'Answer received' });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.typing-loader')).toBeFalsy();
    expect(fixture.componentInstance.isTyping).toBe(true);

    fixture.destroy();
    response.complete();
  });

  it('limits previous assistant replies to the API history size limit', async () => {
    let historyLength = 0;
    const response = new Subject<{ reply: string }>();
    await TestBed.configureTestingModule({
      imports: [ChatComponent],
      providers: [{
        provide: ChatService,
        useValue: {
          reply: (request: StudentChatRequest) => {
            historyLength = request.history[0]?.content.length ?? 0;
            return response;
          },
        },
      }],
    }).compileComponents();

    const fixture = TestBed.createComponent(ChatComponent);
    fixture.componentInstance.messages.push({
      role: 'assistant',
      content: 'a'.repeat(9000),
      formattedContent: '',
    });
    fixture.componentInstance.draft = 'Follow-up question';
    fixture.componentInstance.send();

    expect(historyLength).toBe(8000);
    fixture.destroy();
    response.complete();
  });
});
