import { useState } from 'react';
import WorkspaceLayout from '../components/WorkspaceLayout';
import { evaluateInterviewAnswerApi, generateInterviewQuestionsApi } from '../lib/apiClient';
import { useCareerPilot } from '../context/CareerPilotContext';

export default function InterviewCoachPage() {
  const { profile, latestAnalysis } = useCareerPilot();
  const [category, setCategory] = useState('technical');
  const [questions, setQuestions] = useState([]);
  const [selected, setSelected] = useState('');
  const [answer, setAnswer] = useState('');
  const [evaluation, setEvaluation] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function generate() {
    setBusy(true); setError(''); setEvaluation(null);
    try {
      const result = await generateInterviewQuestionsApi({
        target_role: profile.targetRole || 'Student role',
        current_level: profile.currentLevel || 'Student / Entry Level',
        category,
        skills: [...new Set([
          ...Object.keys(profile.existingSkills || {}),
          ...(latestAnalysis?.items || [])
            .filter((item) => ['Missing', 'Partially matched', 'Not yet verified'].includes(item.category))
            .map((item) => item.skill),
        ])].slice(0, 30),
        avoid_questions: questions.map((item) => item.question),
      });
      setQuestions(result.questions); setSelected(result.questions[0]?.question || '');
      setAnswer('');
    } catch (err) {
      console.error('Interview question generation failed', err);
      setError("We couldn't generate your interview questions right now. Please try again.");
    }
    finally { setBusy(false); }
  }
  async function evaluate(event) {
    event.preventDefault(); setBusy(true); setError('');
    try { setEvaluation((await evaluateInterviewAnswerApi({ question: selected, answer })).evaluation); }
    catch (err) {
      console.error('Interview answer evaluation failed', err);
      setError("We couldn't evaluate your answer right now. Please try again.");
    }
    finally { setBusy(false); }
  }
  return <WorkspaceLayout title="Interview Coach"><main className="w-full max-w-5xl mx-auto p-gutter-lg flex flex-col gap-gutter-md">
    <header><h1 className="font-headline text-headline-md">Practice with a role-aware coach</h1><p className="mt-2 text-body-sm text-on-surface-variant">Prepare for interviews with questions tailored to your career goals.</p></header>
    <div className="flex flex-wrap items-end gap-gutter-md"><label className="flex flex-col gap-2">Interview category<select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded border border-outline bg-surface-container px-3 py-2"><option value="technical">Technical</option><option value="conceptual">Conceptual</option><option value="scenario">Scenario-based</option><option value="project">Project-based</option><option value="hr">HR</option></select></label><button onClick={generate} disabled={busy} className="rounded bg-primary px-4 py-2 text-on-primary disabled:opacity-50">{busy ? 'Generating…' : questions.length ? 'Generate another set' : 'Generate questions'}</button></div>
    {questions.length > 0 && <form onSubmit={evaluate} className="flex flex-col gap-gutter-md rounded-lg border border-outline bg-surface-container p-gutter-lg"><label className="flex flex-col gap-2">Practice question<select value={selected} onChange={(e) => { setSelected(e.target.value); setEvaluation(null); }} className="rounded border border-outline bg-surface-container-low px-3 py-2">{questions.map((q) => <option key={q.question} value={q.question}>{q.question}</option>)}</select></label><label className="flex flex-col gap-2">Your answer<textarea value={answer} onChange={(e) => setAnswer(e.target.value)} rows={6} maxLength={5000} className="rounded border border-outline bg-surface-container-low px-3 py-2" /></label><button disabled={busy || !selected || !answer.trim()} className="self-start rounded bg-primary px-4 py-2 text-on-primary disabled:opacity-50">{busy ? 'Evaluating…' : 'Evaluate my answer'}</button></form>}
    {error && <p role="alert" aria-live="polite" className="rounded border border-error bg-error-container p-gutter-md text-on-error-container">{error}</p>}
    {evaluation && <section className="rounded-lg border border-outline bg-surface-container p-gutter-lg"><h2 className="font-headline text-title-lg">Feedback</h2><div className="mt-3 grid gap-2 sm:grid-cols-2">{Object.entries(evaluation.rubric).map(([key, score]) => <p key={key} className="rounded border border-outline p-3 capitalize">{key.replaceAll('_',' ')}: {score}/5</p>)}</div>{['strengths','mistakes','missing_concepts','revision_topics'].map((key) => <div key={key} className="mt-4"><h3 className="font-label capitalize">{key.replaceAll('_',' ')}</h3><ul className="list-disc pl-5">{evaluation[key].map((item,index) => <li key={`${key}-${index}`}>{item}</li>)}</ul></div>)}<h3 className="mt-4 font-label">Suggested improved answer</h3><p className="mt-1 whitespace-pre-wrap">{evaluation.suggested_answer}</p></section>}
  </main></WorkspaceLayout>;
}
