import { useEffect, useState } from 'react';
import WorkspaceLayout from '../components/WorkspaceLayout';
import { careerAssistantApi, careerAssistantHistoryApi } from '../lib/apiClient';
import { useCareerPilot } from '../context/CareerPilotContext';

export default function CareerAssistantPage() {
  const { authUser } = useCareerPilot();
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [busy, setBusy] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [error, setError] = useState('');
  const [failedQuestion, setFailedQuestion] = useState('');
  const [conversationId] = useState(() => `career-${authUser?.uid || 'student'}`);

  useEffect(() => {
    let cancelled = false;
    careerAssistantHistoryApi(conversationId)
      .then((result) => {
        if (!cancelled && Array.isArray(result.messages)) setMessages(result.messages);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setHistoryLoading(false);
      });
    return () => { cancelled = true; };
  }, [conversationId]);

  async function ask(question, appendQuestion = true) {
    if (!question || busy) return;
    if (appendQuestion) setMessages((current) => [...current, { role: 'student', content: question }]);
    setError(''); setFailedQuestion(''); setBusy(true);
    try {
      const result = await careerAssistantApi({ message: question, conversation_id: conversationId });
      setMessages((current) => [...current, { role: 'assistant', content: result.answer }]);
    } catch (err) {
      setError(err.message);
      setFailedQuestion(question);
    }
    finally { setBusy(false); }
  }

  async function submit(event) {
    event.preventDefault();
    const question = message.trim();
    if (!question || busy) return;
    setMessage('');
    await ask(question);
  }

  return <WorkspaceLayout title="Career Assistant">
    <main className="w-full max-w-5xl mx-auto p-gutter-lg flex flex-col gap-gutter-md">
      <section className="rounded-lg border border-outline bg-surface-container p-gutter-lg">
        <h1 className="font-headline text-headline-md">Your student career coach</h1>
        <p className="mt-2 text-body-sm text-on-surface-variant">Answers use your saved CareerPilot profile and records when relevant. Local Ollama must be available for responses.</p>
      </section>
      <section aria-live="polite" className="min-h-64 max-h-[55vh] overflow-y-auto rounded-lg border border-outline bg-surface-container-low p-gutter-lg flex flex-col gap-gutter-md">
        {historyLoading && <p role="status" className="text-body-sm text-on-surface-variant">Loading your recent conversation…</p>}
        {!historyLoading && !messages.length && <p className="text-body-md text-on-surface-variant">Ask about a skill gap, learning plan, project idea, or interview preparation.</p>}
        {messages.map((item, index) => <article key={`${index}-${item.role}`} className={`max-w-3xl rounded-lg border border-outline p-gutter-md ${item.role === 'student' ? 'self-end bg-surface-container' : 'self-start bg-surface'}`}><p className="font-label text-label-sm text-secondary">{item.role === 'student' ? 'You' : 'CareerPilot'}</p><p className="mt-1 whitespace-pre-wrap text-body-md">{item.content}</p></article>)}
        {busy && <p role="status" className="text-body-sm text-on-surface-variant">Thinking with your saved context…</p>}
      </section>
      {error && <div role="alert" className="rounded border border-error bg-error-container p-gutter-md text-on-error-container flex items-center justify-between gap-3"><span>{error}</span>{failedQuestion && <button type="button" disabled={busy} onClick={() => ask(failedQuestion, false)} className="shrink-0 rounded border border-outline bg-surface px-3 py-1 text-label-sm text-on-surface">Retry</button>}</div>}
      <form onSubmit={submit} className="flex gap-gutter-sm">
        <label className="sr-only" htmlFor="assistant-message">Your question</label>
        <textarea id="assistant-message" value={message} onChange={(e) => setMessage(e.target.value)} disabled={busy || historyLoading} maxLength={4000} rows={2} className="min-w-0 flex-1 rounded border border-outline bg-surface-container-low px-gutter-md py-3" placeholder="Ask a career question…" />
        <button disabled={busy || historyLoading || !message.trim()} className="self-end rounded bg-primary px-5 py-3 text-on-primary disabled:opacity-50">Send</button>
      </form>
    </main>
  </WorkspaceLayout>;
}
