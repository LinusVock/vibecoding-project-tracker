import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { CopyContextButton, copyTaskContext } from './CopyContext.jsx';

const actionClass = 'inline-flex min-h-9 items-center justify-center gap-1.5 border-2 border-interaction-line bg-surface-card px-2.5 py-1.5 text-xs font-semibold text-interaction-ink hover:bg-brand-accent/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-interaction-line';
const primaryActionClass = 'border-2 border-text-primary bg-brand-primary px-3 py-2 text-sm font-semibold text-white shadow-[3px_3px_0] shadow-text-primary hover:bg-brand-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-interaction-line';
const inputClass = 'w-full min-w-0 border-2 border-interaction-line bg-surface-card px-3 py-2 font-mono text-sm font-normal text-interaction-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-interaction-line';
const attemptDate = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
const setupFields = [
  { name: 'aiTool', label: 'AI tool', placeholder: 'e.g. Codex' },
  { name: 'model', label: 'Model', placeholder: 'e.g. GPT-6.2 Sol' },
  { name: 'reasoningEffort', label: 'Reasoning effort', placeholder: 'e.g. High' },
];

function readSetup(fields) {
  return Object.fromEntries(setupFields.map(({ name }) => [name, fields.get(name).trim()]));
}

function AttemptSetupFields({ values, focusTool = false }) {
  return (
    <fieldset className="min-w-0">
      <legend className="text-sm font-semibold">AI setup (optional)</legend>
      <div className="mt-2 grid gap-2 sm:grid-cols-3">
        {setupFields.map(({ name, label, placeholder }) => (
          <label key={name} className="grid min-w-0 gap-1 text-xs font-semibold">
            {label}
            <input
              type="text"
              name={name}
              defaultValue={values?.[name] ?? ''}
              placeholder={placeholder}
              autoFocus={focusTool && name === 'aiTool'}
              className={inputClass}
            />
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function AttemptCard({ attempt, task, onToggleWorked, onUpdateSetup }) {
  const [copyFeedback, setCopyFeedback] = useState(null);
  const [editingSetup, setEditingSetup] = useState(false);
  const editSetupRef = useRef(null);
  const savedSetup = setupFields.filter(({ name }) => attempt[name]);

  function stopEditingSetup() {
    setEditingSetup(false);
    editSetupRef.current?.focus();
  }

  function saveSetup(event) {
    event.preventDefault();
    onUpdateSetup(attempt.id, readSetup(new FormData(event.currentTarget)));
    setCopyFeedback(null);
    stopEditingSetup();
  }

  async function copyAttempt() {
    const heading = attempt.worked ? '### Saved AI attempt (worked)' : '### Saved AI attempt';
    const setup = savedSetup.map(({ name, label }) => `- ${label} — ${attempt[name]}`).join('\n');
    const context = [
      heading,
      setup && `#### AI setup\n\n${setup}`,
      `#### Prompt\n\n${attempt.prompt}`,
      `#### Result\n\n${attempt.result}`,
    ].filter(Boolean).join('\n\n');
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
      {savedSetup.length > 0 && (
        <dl aria-label="Saved AI setup" className="flex flex-wrap gap-x-4 gap-y-2 border-b border-text-primary/25 bg-surface-page px-3 py-2.5">
          {savedSetup.map(({ name, label }) => (
            <div key={name} className="min-w-0">
              <dt className="font-mono text-[11px] text-text-muted">{label}</dt>
              <dd className="break-words text-sm font-semibold text-interaction-ink">{attempt[name]}</dd>
            </div>
          ))}
        </dl>
      )}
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
      {editingSetup && (
        <form aria-label="Edit AI setup" onSubmit={saveSetup} className="grid gap-3 border-t border-text-primary/25 bg-surface-page p-3">
          <AttemptSetupFields values={attempt} focusTool />
          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" className={actionClass} onClick={stopEditingSetup}>Cancel</button>
            <button type="submit" className={primaryActionClass}>Save AI setup</button>
          </div>
        </form>
      )}
      <footer className="flex flex-wrap items-center gap-3 border-t border-text-primary/25 px-3 py-2.5">
        <CopyContextButton onClick={copyAttempt} />
        <button ref={editSetupRef} type="button" className={actionClass} aria-expanded={editingSetup} onClick={() => setEditingSetup(!editingSetup)}>
          Edit AI setup
        </button>
        <span role="status" className={`text-xs font-semibold ${copyFeedback?.success ? 'text-type-feature' : 'text-red-800'}`}>
          {copyFeedback?.message}
        </span>
      </footer>
    </article>
  );
}

export default function AttemptHistory({ task, attempts, onAddAttempt, onToggleWorked, onUpdateSetup }) {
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
    onAddAttempt({ prompt, result, ...readSetup(fields) });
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
          <AttemptSetupFields />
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
              <AttemptCard attempt={attempt} task={task} onToggleWorked={onToggleWorked} onUpdateSetup={onUpdateSetup} />
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
