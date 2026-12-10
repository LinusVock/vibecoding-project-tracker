import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { CopyContextButton, copyTaskContext } from './CopyContext.jsx';

const actionClass = 'inline-flex min-h-9 items-center justify-center gap-1.5 border-2 border-interaction-line bg-surface-card px-2.5 py-1.5 text-xs font-semibold text-interaction-ink hover:bg-brand-accent/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-interaction-line';
const primaryActionClass = 'border-2 border-text-primary bg-brand-primary px-3 py-2 text-sm font-semibold text-white shadow-[3px_3px_0] shadow-text-primary hover:bg-brand-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-interaction-line';
const inputClass = 'w-full min-w-0 border-2 border-interaction-line bg-surface-card px-3 py-2 font-mono text-sm font-normal text-interaction-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-interaction-line';
const attemptDate = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

function AttemptCard({ attempt, task, onToggleWorked }) {
  const [copyFeedback, setCopyFeedback] = useState(null);

  async function copyAttempt() {
    const heading = attempt.worked ? '### Saved AI attempt (worked)' : '### Saved AI attempt';
    const context = `${heading}\n\n#### Prompt\n\n${attempt.prompt}\n\n#### Result\n\n${attempt.result}`;
    setCopyFeedback(await copyTaskContext({ title: task.title, description: task.description, context }));
  }

  return (
    <article className="min-w-0 border-2 border-text-primary bg-surface-card shadow-[3px_3px_0] shadow-text-primary">
      <header className={`flex flex-wrap items-center justify-between gap-2 border-b-2 border-text-primary px-3 py-2 ${attempt.worked ? 'bg-stage-done' : 'bg-surface-page'}`}>
        <time dateTime={attempt.createdAt} className="font-mono text-xs text-text-muted">
          {attemptDate.format(new Date(attempt.createdAt))}
        </time>
        <button
          type="button"
          aria-label="Mark as worked"
          aria-pressed={attempt.worked}
          onClick={() => onToggleWorked(attempt.id)}
          className={`${actionClass} ${attempt.worked ? 'border-type-feature text-type-feature' : ''}`}
        >
          <Check aria-hidden="true" className="size-4 shrink-0" strokeWidth={2.25} />
          {attempt.worked ? 'Worked' : 'Mark as worked'}
        </button>
      </header>
      <dl className="grid gap-3 p-3 text-sm">
        <div>
          <dt className="mb-1 font-mono text-xs font-semibold uppercase">Prompt</dt>
          <dd className="max-h-40 overflow-auto whitespace-pre-wrap break-words border border-text-primary/25 bg-surface-page p-2.5 font-mono text-xs leading-relaxed">{attempt.prompt}</dd>
        </div>
        <div>
          <dt className="mb-1 font-mono text-xs font-semibold uppercase">Result</dt>
          <dd className="max-h-40 overflow-auto whitespace-pre-wrap break-words leading-relaxed">{attempt.result}</dd>
        </div>
      </dl>
      <footer className="flex flex-wrap items-center gap-3 border-t border-text-primary/25 px-3 py-2.5">
        <CopyContextButton onClick={copyAttempt} />
        <span role="status" className={`text-xs font-semibold ${copyFeedback?.success ? 'text-type-feature' : 'text-red-800'}`}>
          {copyFeedback?.message}
        </span>
      </footer>
    </article>
  );
}

export default function AttemptHistory({ task, attempts, onAddAttempt, onToggleWorked }) {
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');
  const promptRef = useRef(null);
  const addButtonRef = useRef(null);

  useEffect(() => {
    (adding ? promptRef : addButtonRef).current?.focus();
  }, [adding]);

  function handleSubmit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const prompt = fields.get('prompt');
    const result = fields.get('result');
    if (!prompt.trim() || !result.trim()) {
      setError('Enter both a prompt and a result.');
      return;
    }
    onAddAttempt({ prompt, result });
    setAdding(false);
  }

  return (
    <section aria-labelledby="attempt-history-heading" className="grid gap-4 p-5 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h3 id="attempt-history-heading" className="font-heading text-2xl font-bold uppercase leading-none">Attempt history</h3>
          <p className="mt-1 break-words text-sm text-text-muted">{task.title}</p>
        </div>
        {!adding && <button ref={addButtonRef} type="button" className={primaryActionClass} onClick={() => setAdding(true)}>+ New attempt</button>}
      </div>
      {adding ? (
        <form aria-label="New AI attempt" onSubmit={handleSubmit} onChange={() => setError('')} className="grid gap-3 border-2 border-interaction-line bg-surface-page p-3">
          <label className="grid gap-1.5 text-sm font-semibold">
            Prompt
            <textarea name="prompt" ref={promptRef} required rows={4} className={inputClass} />
          </label>
          <label className="grid gap-1.5 text-sm font-semibold">
            Result
            <textarea name="result" required rows={2} className={inputClass} />
          </label>
          {error && <p role="alert" className="text-xs font-semibold text-red-800">{error}</p>}
          <div className="flex flex-wrap justify-end gap-3">
            <button type="button" className={actionClass} onClick={() => { setError(''); setAdding(false); }}>Cancel</button>
            <button type="submit" className={primaryActionClass}>Save attempt</button>
          </div>
        </form>
      ) : attempts.length === 0 && (
        <p className="border-2 border-dashed border-interaction-line p-4 text-sm text-text-muted">No attempts recorded yet.</p>
      )}
      {attempts.length > 0 && (
        <ol className="grid min-w-0 gap-4">
          {attempts.map((attempt) => (
            <li key={attempt.id} className="min-w-0">
              <AttemptCard attempt={attempt} task={task} onToggleWorked={onToggleWorked} />
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
