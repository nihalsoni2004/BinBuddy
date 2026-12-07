import { useEffect, useRef, useState } from 'react';
import api from '../api/axios';
import apiClient from '../api/apiClient';

const EXAMPLES = {
  ADMIN: [
    'What was total paid revenue in December 2026?',
    'Summarize bookings by status and point out the backlog.',
    'Which waste categories have the most bookings?',
    'Compare vendor workload and paid revenue.',
  ],
  VENDOR: [
    'What was my paid revenue in December 2026?',
    'How many of my assigned bookings are still open?',
    'Which waste category appears most in my jobs?',
    'Compare booked weight with the weight I collected.',
  ],
  CITIZEN: [
    'Summarize my pickups and payments this month.',
    'How much waste have my completed pickups diverted?',
    'How much did I pay, and for which pickups?',
    'I have batteries and an old phone. Which category should I choose?',
  ],
};

export default function EcoBot({ role }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', text: 'Hi! I’m EcoBot. Ask about your account or get help sorting and booking waste.' },
  ]);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const endRef = useRef(null);
  const examples = EXAMPLES[role] || EXAMPLES.CITIZEN;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  async function send(text = question) {
    const clean = text.trim();
    if (!clean || loading) return;
    const prior = messages.slice(1).slice(-8).map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      text: m.text,
    }));
    setMessages((current) => [...current, { role: 'user', text: clean }]);
    setQuestion('');
    setError('');
    setLoading(true);
    try {
      const client = role === 'ADMIN' ? apiClient : api;
      const path = role === 'ADMIN' ? '/api/ecobot/chat' : '/ecobot/chat';
      const response = await client.post(path, { question: clean, history: prior }, { timeout: 60000 });
      setMessages((current) => [...current, { role: 'assistant', text: response.data.answer }]);
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || 'EcoBot could not answer. Check the backend and Gemini configuration.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-[60]">
      {open && (
        <section
          aria-label="EcoBot assistant"
          className="mb-3 flex h-[min(620px,calc(100dvh-110px))] w-[min(390px,calc(100vw-32px))] flex-col overflow-hidden rounded-2xl border border-surface-border bg-white shadow-lift"
        >
          <header className="bg-mesh-brand px-4 py-3.5 text-white">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="m-0 text-base font-extrabold">EcoBot</h2>
                <p className="mb-0 mt-0.5 text-[11px] text-white/85">{role?.toLowerCase()} assistant</p>
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close EcoBot" className="rounded-lg px-2 py-1 text-lg text-white/90 hover:bg-white/15">×</button>
            </div>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto bg-surface-soft p-3.5">
            {messages.map((message, index) => (
              <div key={`${index}-${message.role}`} className={`max-w-[90%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${message.role === 'user' ? 'ml-auto bg-brand-700 text-white' : 'bg-white text-ink-700 shadow-soft'}`}>
                {message.role === 'assistant' ? formatAssistantText(message.text) : message.text}
              </div>
            ))}
            {loading && <div className="w-fit rounded-2xl bg-white px-3.5 py-2.5 text-[13px] text-ink-400 shadow-soft">Thinking…</div>}
            <div ref={endRef} />
          </div>

          <div className="flex gap-2 overflow-x-auto border-t border-surface-border bg-white px-3 py-2.5">
            {examples.slice(0, 4).map((example) => (
              <button key={example} type="button" onClick={() => send(example)} disabled={loading} className="shrink-0 rounded-full border border-brand-200 px-3 py-1.5 text-left text-[11px] text-brand-800 hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-50">{example}</button>
            ))}
          </div>

          <div className="border-t border-surface-border bg-white p-3">
            <p className="mb-2 text-[10px] leading-relaxed text-ink-400">Account answers use only your authorized records. Your question and scoped data are sent to Google Gemini to generate a reply.</p>
            {error && <p role="alert" className="mb-2 text-xs text-rose-700">{error}</p>}
            <form onSubmit={(event) => { event.preventDefault(); send(); }} className="flex items-end gap-2">
              <textarea
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); send(); } }}
                rows={2}
                maxLength={1200}
                placeholder="Ask EcoBot…"
                aria-label="Ask EcoBot a question"
                className="min-h-[44px] flex-1 resize-none rounded-xl border border-surface-border px-3 py-2 text-[13px] text-ink-800 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
              />
              <button type="submit" disabled={loading || !question.trim()} className="rounded-xl bg-brand-700 px-3.5 py-2.5 text-sm font-bold text-white hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-50">Send</button>
            </form>
          </div>
        </section>
      )}
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label={open ? 'Close EcoBot' : 'Open EcoBot'}
        className="ml-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-700 text-2xl text-white shadow-lift transition hover:-translate-y-0.5 hover:bg-brand-800"
      >
        {open ? '×' : '♻'}
      </button>
    </div>
  );
}

function formatAssistantText(value) {
  const normalized = String(value || '')
    .replace(/&#x20;/gi, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\\([*_`#-])/g, '$1');

  const lines = normalized.split('\n');
  return lines.map((line, lineIndex) => {
    const heading = line.replace(/^\s{0,3}#{1,6}\s+/, '');
    const bullet = heading.match(/^(\s*)[*-]\s+(.*)$/);
    const displayLine = bullet ? `${bullet[1]}• ${bullet[2]}` : heading;
    const fragments = displayLine.split(/(\*\*[^*]+\*\*|__[^_]+__)/g);
    return (
      <span key={`line-${lineIndex}`}>
        {fragments.map((fragment, fragmentIndex) => {
          const bold = (fragment.startsWith('**') && fragment.endsWith('**'))
            || (fragment.startsWith('__') && fragment.endsWith('__'));
          return bold
            ? <strong key={`part-${fragmentIndex}`}>{fragment.slice(2, -2)}</strong>
            : fragment;
        })}
        {lineIndex < lines.length - 1 ? '\n' : ''}
      </span>
    );
  });
}
