'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import useSWR, { mutate as mutateGlobal } from 'swr';
import Notice from '@/components/Notice';
import { ME_URL } from '@/hooks/useMe';
import { formatDay, formatTime } from '@/lib/format';
import { sendJson } from '@/lib/submit';

type Message = { id: string; body: string; createdAt: string; senderUserId: string };

export default function Thread({
  conversationId,
  userId,
  otherName,
  initialMessages,
  stopped,
  hint,
}: {
  conversationId: string;
  userId: string;
  otherName: string;
  initialMessages: Message[];
  /** Why nobody can write here right now. */
  stopped: string | null;
  hint?: string;
}) {
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const atBottom = useRef(true);

  const { data: messages = initialMessages, mutate } = useSWR<Message[]>(
    `/api/messages?conversationId=${conversationId}`,
    (url: string) => sendJson<Message[]>(url, 'GET'),
    { fallbackData: initialMessages, refreshInterval: 4000 }
  );

  const lastId = messages[messages.length - 1]?.id;

  // Follow new messages, unless the reader has scrolled up to older ones.
  useLayoutEffect(() => {
    if (atBottom.current && list.current) list.current.scrollTop = list.current.scrollHeight;
  }, [lastId]);

  // Loading messages marks them read, so refresh the badge in the header.
  useEffect(() => {
    const timer = setTimeout(() => mutateGlobal(ME_URL), 800);
    return () => clearTimeout(timer);
  }, [lastId]);

  const send = async () => {
    const body = draft.trim();
    if (!body || sending) return;
    setSending(true);
    setError('');
    try {
      await sendJson('/api/messages', 'POST', { conversationId, body });
      setDraft('');
      atBottom.current = true;
      await mutate();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <div
        ref={list}
        onScroll={(e) => {
          const el = e.currentTarget;
          atBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
        }}
        tabIndex={0}
        role="log"
        aria-label={`Messages with ${otherName}`}
        className="min-h-0 flex-1 overflow-y-auto py-5"
      >
        {messages.length === 0 && (
          <p className="py-10 text-center text-socal-slate">
            Say who you are, your position or team, and what you&apos;re looking for.
          </p>
        )}
        <ol className="space-y-2">
          {messages.map((message, i) => {
            const own = message.senderUserId === userId;
            const day = formatDay(message.createdAt);
            const newDay = i === 0 || formatDay(messages[i - 1].createdAt) !== day;
            return (
              <li key={message.id}>
                {newDay && <p className="py-3 text-center text-sm text-socal-slate">{day}</p>}
                <div className={`flex ${own ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${
                      own ? 'rounded-br-md bg-socal-blue text-white' : 'rounded-bl-md bg-socal-mist'
                    }`}
                  >
                    <span className="sr-only">{own ? 'You' : otherName}: </span>
                    <p className="whitespace-pre-line leading-snug [overflow-wrap:anywhere]">{message.body}</p>
                    <time
                      dateTime={message.createdAt}
                      className={`mt-1 block text-xs ${own ? 'text-white/85' : 'text-socal-slate'}`}
                    >
                      {formatTime(message.createdAt)}
                    </time>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      {error && (
        <div className="pb-3">
          <Notice tone="error">{error}</Notice>
        </div>
      )}
      {hint && !stopped && <p className="border-t border-socal-line py-3 leading-snug text-socal-slate">{hint}</p>}
      {stopped ? (
        <p className="border-t border-socal-line pt-4">{stopped}</p>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
          className="flex items-end gap-3 border-t border-socal-line pt-4"
        >
          <label htmlFor="message" className="sr-only">
            Message {otherName}
          </label>
          <textarea
            id="message"
            rows={2}
            maxLength={5000}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                send();
              }
            }}
            placeholder="Write a message"
            className="field resize-none"
          />
          <button type="submit" disabled={sending || !draft.trim()} className="btn-primary">
            {sending ? 'Sending' : 'Send'}
          </button>
        </form>
      )}
    </>
  );
}
