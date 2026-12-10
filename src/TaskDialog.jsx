import { useEffect, useRef, useState } from 'react';
import AttemptHistory from './AttemptHistory.jsx';
import { contextTemplate, CopyContextButton, copyContextPrompt, copyTaskContext } from './CopyContext.jsx';
import { TaskSelect } from './DisclosureMenu.jsx';
import { TASK_TYPES, TaskTypeLabel } from './TaskType.jsx';

const fieldClass = 'w-full min-w-0 border-2 border-text-primary bg-surface-card px-3 py-2 text-sm font-normal text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary';
const secondaryButtonClass = 'border-2 border-text-primary bg-surface-card px-3 py-2 text-sm font-semibold hover:bg-surface-page focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary';
const primaryButtonClass = 'border-2 border-text-primary bg-brand-primary px-4 py-2 text-sm font-semibold text-white shadow-[3px_3px_0] shadow-text-primary hover:bg-brand-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-primary';

const contextToolOptions = [
  { value: '', label: 'None selected' },
  ...['Claude', 'ChatGPT', 'Cursor', 'Lovable', 'Replit', 'Other'].map((tool) => ({ value: tool, label: tool })),
];
const relativeTime = new Intl.RelativeTimeFormat('en', { numeric: 'auto', style: 'short' });

function formatContextAge(timestamp, now) {
  const minutes = Math.floor((now - Date.parse(timestamp)) / 60_000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return relativeTime.format(-minutes, 'minute');
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return relativeTime.format(-hours, 'hour');
  return relativeTime.format(-Math.floor(hours / 24), 'day');
}

function readTaskForm(form) {
  const values = new FormData(form);
  return {
    title: values.get('title').trim(),
    description: values.get('description').trim(),
    type: values.get('type'),
    status: values.get('status'),
    assignee: values.get('assignee'),
    dueDate: values.get('dueDate') || null,
    context: values.get('context'),
    contextTool: values.get('contextTool') || null,
  };
}

export default function TaskDialog({ task, now, attempts, stages, team, onClose, onSave, onDelete, onAddAttempt, onToggleWorked, onUpdateAttemptSetup }) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState(null);
  const [showAttempts, setShowAttempts] = useState(false);
  const dialogRef = useRef(null);
  const titleRef = useRef(null);
  const keepTaskRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  useEffect(() => {
    const focusTarget = confirmingDelete ? keepTaskRef : titleRef;
    focusTarget.current?.focus();
  }, [confirmingDelete]);

  function closeDialog() {
    dialogRef.current.close();
    onClose();
  }

  function openSection(nextShowAttempts) {
    setShowAttempts(nextShowAttempts);
    dialogRef.current.scrollTop = 0;
  }

  function handleCancel(event) {
    event.preventDefault();
    if (confirmingDelete) {
      setConfirmingDelete(false);
    } else {
      closeDialog();
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const fields = readTaskForm(event.currentTarget);
    dialogRef.current.close();
    onSave(fields);
  }

  async function handleCopy(event) {
    if (!titleRef.current.reportValidity()) return;
    const fields = readTaskForm(event.currentTarget.form);
    setCopyFeedback(await copyTaskContext(fields));
  }

  async function handleCopyPrompt(event) {
    const fields = readTaskForm(event.currentTarget.form);
    setCopyFeedback(await copyContextPrompt(fields));
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="task-dialog-title"
      onCancel={handleCancel}
      className="m-auto max-h-[calc(100dvh-2rem)] w-11/12 max-w-xl overflow-y-auto scroll-pb-24 border-[3px] border-text-primary bg-surface-card font-sans text-text-primary shadow-[7px_7px_0] shadow-text-primary backdrop:bg-text-primary/60"
    >
      <div className="sticky top-0 z-30">
        <header className="flex items-center justify-between gap-3 border-b-2 border-text-primary bg-brand-accent px-5 py-3 sm:px-6">
          <h2 id="task-dialog-title" className="font-heading text-3xl font-bold uppercase">
            {task ? 'Edit task' : 'New task'}
          </h2>
          <button type="button" className={secondaryButtonClass} aria-label="Close task dialog" onClick={closeDialog}>
            <span aria-hidden="true">×</span>
          </button>
        </header>
        {task && !confirmingDelete && (
          <div role="group" aria-label="Task sections" className="flex flex-wrap gap-2 border-b-2 border-text-primary bg-surface-page px-5 py-2 sm:px-6">
            <button
              type="button"
              aria-pressed={!showAttempts}
              onClick={() => openSection(false)}
              className="border-2 border-interaction-line px-2.5 py-1.5 text-xs font-semibold text-interaction-ink aria-pressed:bg-brand-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-interaction-line"
            >
              Task details
            </button>
            <button
              type="button"
              aria-pressed={showAttempts}
              onClick={() => openSection(true)}
              className="border-2 border-interaction-line px-2.5 py-1.5 text-xs font-semibold text-interaction-ink aria-pressed:bg-brand-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-interaction-line"
            >
              AI attempts <span className="ml-1 font-mono">{attempts.length}</span>
            </button>
          </div>
        )}
      </div>

      <form hidden={confirmingDelete || showAttempts} onSubmit={handleSubmit} onChange={() => setCopyFeedback(null)}>
        <div className="grid gap-4 p-5 sm:px-6">
          <label className="grid gap-1.5 text-sm font-semibold">
            Title
            <input ref={titleRef} name="title" required pattern={'.*\\S.*'} defaultValue={task?.title ?? ''} className={fieldClass} />
          </label>
          <label className="grid gap-1.5 text-sm font-semibold">
            Description
            <textarea name="description" rows={3} defaultValue={task?.description ?? ''} className={fieldClass} />
          </label>
          <div className="grid items-start gap-4 sm:grid-cols-2">
            <fieldset className="min-w-0">
              <legend className="text-sm font-semibold">Type</legend>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                {Object.entries(TASK_TYPES).map(([type, { color }]) => (
                  <label key={type} className="cursor-pointer">
                    <input type="radio" name="type" value={type} defaultChecked={type === (task?.type ?? 'feature')} className="peer sr-only" />
                    <span className={`flex min-h-10 items-center justify-center gap-1.5 border-2 border-text-muted/50 bg-surface-card px-1.5 peer-checked:border-current peer-checked:bg-surface-page peer-checked:shadow-[2px_2px_0] peer-checked:shadow-current peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-primary ${color}`}>
                      <TaskTypeLabel type={type} />
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <TaskSelect label="Status" name="status" defaultValue={task?.status ?? stages[0].id} options={stages.map(({ id, label }) => ({ value: id, label }))} />
            <TaskSelect label="Assignee" name="assignee" defaultValue={task?.assignee ?? team[0]} options={team.map((name) => ({ value: name, label: name }))} />
            <label className="grid gap-1.5 text-sm font-semibold">
              Due date
              <input type="date" name="dueDate" min="0001-01-01" max="9999-12-31" defaultValue={task?.dueDate ?? ''} className={fieldClass} />
            </label>
          </div>
          {task && (
            <p className="font-mono text-xs text-text-muted">
              Created <time dateTime={task.createdDate}>{task.createdDate}</time>
            </p>
          )}
          <section aria-labelledby="task-context-label" className="grid min-w-0 gap-3 border-t-2 border-text-primary pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label id="task-context-label" htmlFor="task-context" className="font-heading text-2xl font-bold uppercase leading-none">
                Context
              </label>
              <div className="flex flex-wrap gap-2">
                <CopyContextButton label="Copy Prompt" onClick={handleCopyPrompt} />
                <CopyContextButton onClick={handleCopy} />
              </div>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-text-muted">
              <div>
                <p id="context-format">Paste the prompt into your current AI chat, then paste its Markdown reply here.</p>
                <p role="status" className="font-semibold">
                  {copyFeedback && <span className={copyFeedback.success ? 'text-type-feature' : 'text-red-800'}>{copyFeedback.message}</span>}
                </p>
              </div>
              <p className="font-mono">
                {task?.contextUpdatedAt ? (
                  <>Last edited <time dateTime={task.contextUpdatedAt} title={new Date(task.contextUpdatedAt).toLocaleString()}>{formatContextAge(task.contextUpdatedAt, now)}</time></>
                ) : 'No edits yet'}
              </p>
            </div>
            <textarea
              id="task-context"
              name="context"
              aria-describedby="context-format"
              rows={7}
              placeholder={contextTemplate}
              defaultValue={task?.context ?? ''}
              className={`${fieldClass} font-mono`}
            />
            <TaskSelect label="AI tool (optional)" name="contextTool" defaultValue={task?.contextTool ?? ''} options={contextToolOptions} />
          </section>
        </div>
        <footer className="sticky bottom-0 z-20 flex flex-wrap items-center justify-between gap-3 border-t-2 border-text-primary bg-surface-page p-4 sm:px-6">
          {task && (
            <button type="button" onClick={() => setConfirmingDelete(true)} className={secondaryButtonClass}>
              Delete task
            </button>
          )}
          <div className="ml-auto flex flex-wrap items-center gap-3">
            <button type="button" onClick={closeDialog} className={secondaryButtonClass}>Cancel</button>
            <button type="submit" className={primaryButtonClass}>{task ? 'Save changes' : 'Add task'}</button>
          </div>
        </footer>
      </form>

      {task && (
        <div hidden={confirmingDelete || !showAttempts}>
          <AttemptHistory task={task} attempts={attempts} onAddAttempt={onAddAttempt} onToggleWorked={onToggleWorked} onUpdateSetup={onUpdateAttemptSetup} />
        </div>
      )}

      {confirmingDelete && (
        <div className="grid gap-4 p-5 sm:px-6">
          <p role="status" className="text-sm font-semibold">Delete this task? This is permanent.</p>
          <div className="flex flex-wrap justify-end gap-3">
            <button ref={keepTaskRef} type="button" className={secondaryButtonClass} onClick={() => setConfirmingDelete(false)}>
              Keep task
            </button>
            <button
              type="button"
              className="border-2 border-text-primary bg-red-800 px-4 py-2 text-sm font-semibold text-white shadow-[3px_3px_0] shadow-text-primary hover:bg-red-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-primary"
              onClick={() => {
                dialogRef.current.close();
                onDelete();
              }}
            >
              Delete permanently
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
