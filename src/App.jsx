import { useState, useEffect, useRef } from 'react';
import { CollisionPriority } from '@dnd-kit/abstract';
import { DragDropProvider, useDroppable } from '@dnd-kit/react';
import { isSortable, useSortable } from '@dnd-kit/react/sortable';
import { Check, CircleAlert, GripVertical } from 'lucide-react';
import { CopyContextButton, copyTaskContext } from './CopyContext.jsx';
import DeliverableBoard, { DEFAULT_ANCHORS } from './DeliverableBoard.jsx';
import DisclosureMenu from './DisclosureMenu.jsx';
import TaskDialog from './TaskDialog.jsx';
import { TASK_TYPES, TaskTypeLabel } from './TaskType.jsx';
import { DEMO_ATTEMPTS, DEMO_TASKS } from './demoData.js';
import { getDueLabel, getDueState } from './dueStatus.js';
import { moveTask } from './taskOrder.js';

/**
 * Prompt Relay — Vibecoding Project Tracker.
 *
 * Upcoming build milestones:
 */

/**
 * @typedef {Object} Task
 * @property {string} id
 * @property {string} title
 * @property {string} description
 * @property {'feature'|'bug'} type
 * @property {'todo'|'in-progress'|'review'|'done'} status
 * @property {string} assignee
 * @property {string|null} dueDate     ISO 'YYYY-MM-DD'
 * @property {string} createdDate      ISO 'YYYY-MM-DD'
 * @property {string} [context]        Markdown briefing
 * @property {string|null} [contextTool]
 * @property {string|null} [contextUpdatedAt] ISO timestamp for the last briefing change
 */

// The four columns of the board, in render order.
// Use these IDs everywhere — do not invent new ones.
export const STAGES = [
  { id: 'todo',        label: 'To Do' },
  { id: 'in-progress', label: 'In Progress' },
  { id: 'review',      label: 'Review' },
  { id: 'done',        label: 'Done' },
];

const STAGE_HEADER_COLORS = {
  todo: 'bg-surface-card',
  'in-progress': 'bg-brand-accent',
  review: 'bg-stage-review',
  done: 'bg-stage-done',
};

const DUE_APPEARANCE = {
  safe: { surface: 'bg-due-safe', ink: 'text-emerald-950' },
  warning: { surface: 'bg-due-warning', ink: 'text-amber-950' },
  overdue: { surface: 'bg-due-overdue', ink: 'text-red-900' },
  neutral: { surface: 'bg-due-neutral', ink: 'text-text-muted' },
};

// Matches the project owner and AI teammate listed in PRD §8.
export const TEAM = ['Linus', 'Codex'];

const shortDate = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});

/**
 * A tiny localStorage hook — survives reloads, no library needed.
 *
 * Usage:
 *   const [tasks, setTasks] = useLocalStorage('vibetracker.tasks', []);
 */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const raw = window.localStorage.getItem(key);
      return raw != null ? JSON.parse(raw) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* quota or private-mode error — silently ignore for hackathon */
    }
  }, [key, value]);

  return [value, setValue];
}

function TaskCard({ task, index, now, onEdit, onHandoff, onCopy }) {
  const { ref, handleRef, isDragging, isDropTarget } = useSortable({
    id: task.id,
    index,
    group: task.status,
    type: 'task',
    accept: 'task',
  });
  const initials = task.assignee.trim().split(/\s+/).slice(0, 2).map((name) => name[0]).join('').toUpperCase();
  const avatarColor = task.assignee === TEAM[0] ? 'bg-brand-accent' : 'bg-brand-primary text-white';
  const due = DUE_APPEARANCE[getDueState(task, now)];

  return (
    <article ref={ref} data-dragging={isDragging || undefined} className={`group/card relative flex min-h-[11rem] flex-col border-2 border-text-primary shadow-[4px_4px_0] shadow-text-primary hover:border-interaction-line hover:shadow-[8px_8px_0] hover:shadow-interaction-line focus-within:border-interaction-line focus-within:shadow-[8px_8px_0] focus-within:shadow-interaction-line data-[dragging=true]:border-interaction-line data-[dragging=true]:shadow-[8px_8px_0] data-[dragging=true]:shadow-interaction-line ${due?.surface ?? 'bg-surface-card'} ${isDropTarget && !isDragging ? 'outline outline-2 outline-offset-2 outline-interaction-line' : ''}`}>
      <div className={`h-1.5 bg-current ${TASK_TYPES[task.type].color}`} aria-hidden="true" />
      <div className="flex-1 space-y-2 px-4 pb-4 pt-3">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <button
            ref={handleRef}
            type="button"
            aria-label={`Move ${task.title}`}
            title="Drag to move"
            className="relative z-10 inline-flex size-7 shrink-0 cursor-grab touch-none items-center justify-center border border-interaction-line bg-surface-card text-interaction-ink hover:bg-brand-accent active:cursor-grabbing focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-interaction-line"
          >
            <GripVertical aria-hidden="true" className="size-4" strokeWidth={2.25} />
          </button>
          <span className="ml-auto inline-flex border border-text-primary/25 bg-surface-card px-1.5 py-0.5">
            <TaskTypeLabel type={task.type} />
          </span>
        </div>
        <h4 className="break-words font-heading text-2xl font-bold leading-none">
          <button type="button" onClick={() => onEdit(task)} className="group/edit w-full break-words text-left after:absolute after:inset-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-interaction-line">
            <span className="-mx-1 box-decoration-clone px-1 group-hover/card:bg-brand-accent group-hover/card:text-interaction-ink group-focus-visible/edit:bg-brand-accent group-focus-visible/edit:text-interaction-ink">
              {task.title}
            </span>
          </button>
        </h4>
        <p className="break-words text-sm leading-relaxed text-text-muted">{task.description}</p>
      </div>
      <div className="grid gap-3 border-t-2 border-text-primary px-4 py-3 text-xs">
        <div className="flex min-w-0 items-center gap-2">
          <span aria-hidden="true" className={`grid size-8 shrink-0 place-items-center border-2 border-text-primary font-mono font-semibold ${avatarColor}`}>
            {initials}
          </span>
          <span className="min-w-0 break-words text-sm font-semibold">
            <span className="sr-only">Assigned to </span>{task.assignee}
          </span>
        </div>
        <p className={`text-sm font-semibold leading-snug ${due?.ink ?? 'text-text-muted'}`}>
          {getDueLabel(task, now)}
          {task.dueDate && (
            <span className="whitespace-nowrap font-medium text-text-muted">
              {' · '}<time dateTime={task.dueDate}>{shortDate.format(new Date(task.dueDate))}</time>
            </span>
          )}
        </p>
        <div className="flex flex-wrap items-start gap-2">
          <div className="min-w-[7.5rem] flex-1">
            <DisclosureMenu
              label={`Hand off to… (${task.title})`}
              trigger="Hand off to…"
              options={TEAM.filter((name) => name !== task.assignee).map((name) => ({ value: name, label: name }))}
              onSelect={(assignee) => onHandoff(task, assignee)}
            />
          </div>
          <CopyContextButton onClick={() => onCopy(task)} taskTitle={task.title} />
        </div>
      </div>
    </article>
  );
}

function BoardColumn({ stage, tasks, now, onEdit, onHandoff, onCopy }) {
  const headingId = `stage-${stage.id}`;
  const { ref, isDropTarget } = useDroppable({
    id: stage.id,
    type: 'column',
    accept: 'task',
    collisionPriority: CollisionPriority.Low,
  });

  return (
    <section ref={ref} aria-labelledby={headingId} className={`min-w-0 border-2 border-text-primary bg-surface-page shadow-[4px_4px_0] shadow-text-primary ${isDropTarget ? 'ring-2 ring-interaction-line ring-offset-2 ring-offset-surface-page' : ''}`}>
      <div className={`flex items-center justify-between gap-2 border-b-2 border-text-primary px-3 py-3 xl:px-4 ${STAGE_HEADER_COLORS[stage.id]}`}>
        <h3 id={headingId} className="font-heading text-2xl font-bold uppercase leading-none xl:text-[28px]">{stage.label}</h3>
        <span
          className="inline-flex h-7 min-w-7 items-center justify-center bg-text-primary px-1.5 font-mono text-xs text-white"
        >
          {tasks.length}<span className="sr-only"> {tasks.length === 1 ? 'task' : 'tasks'}</span>
        </span>
      </div>
      <div className="grid content-start gap-4 bg-[radial-gradient(#19181724_1px,transparent_1px)] bg-[size:12px_12px] p-3 pr-4 lg:min-h-[18rem] xl:p-4 xl:pr-5">
        {tasks.map((task, index) => (
          <TaskCard key={task.id} task={task} index={index} now={now} onEdit={onEdit} onHandoff={onHandoff} onCopy={onCopy} />
        ))}
        {tasks.length === 0 && (
          <p className="border-2 border-dashed border-text-muted bg-surface-card px-4 py-7 text-center text-sm text-text-muted">
            {isDropTarget ? 'Drop task here.' : 'No tasks here yet.'}
          </p>
        )}
      </div>
    </section>
  );
}

export default function App() {
  const [tasks, setTasks] = useLocalStorage('vibetracker.tasks', DEMO_TASKS);
  const [anchors, setAnchors] = useLocalStorage('vibetracker.anchors', DEFAULT_ANCHORS);
  const [attemptsByTask, setAttemptsByTask] = useLocalStorage('vibetracker.attempts', DEMO_ATTEMPTS);
  const [editor, setEditor] = useState(null);
  const [notice, setNotice] = useState(null);
  const [now, setNow] = useState(Date.now);
  const addTaskButtonRef = useRef(null);
  const completedTasks = tasks.filter((task) => task.status === 'done').length;

  useEffect(() => {
    const refreshClock = () => setNow(Date.now());
    const timer = window.setInterval(refreshClock, 30_000);
    window.addEventListener('focus', refreshClock);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', refreshClock);
    };
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 3000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  function saveTask(fields) {
    const previous = editor.task;
    const contextChanged = fields.context !== (previous?.context ?? '');
    const details = {
      ...fields,
      contextUpdatedAt: contextChanged ? new Date().toISOString() : (previous?.contextUpdatedAt ?? null),
    };

    if (previous) {
      const { id } = previous;
      setTasks((current) => current.map((task) => task.id === id ? { ...task, ...details } : task));
    } else {
      const today = new Date();
      const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60_000);
      const task = { ...details, id: crypto.randomUUID(), createdDate: localDate.toISOString().slice(0, 10) };
      setTasks((current) => [...current, task]);
    }
    setEditor(null);
  }

  function deleteTask() {
    const { id } = editor.task;
    setTasks((current) => current.filter((task) => task.id !== id));
    setAttemptsByTask((current) => {
      if (!current[id]) return current;
      const next = { ...current };
      delete next[id];
      return next;
    });
    setEditor(null);
    addTaskButtonRef.current?.focus();
  }

  function handOffTask(task, assignee) {
    setTasks((current) => current.map((item) => item.id === task.id ? { ...item, assignee } : item));
    setNotice({ title: task.title, message: `Assigned to ${assignee}.`, success: true });
  }

  function finishTaskDrag(event) {
    const { source, target } = event.operation;
    if (event.canceled || !target || !isSortable(source) || source.id === target.id) return;

    const taskTarget = isSortable(target);
    const status = taskTarget ? target.group : target.id;
    const index = taskTarget ? target.index : Infinity;

    const id = source.id;
    setTasks((current) => moveTask(current, id, status, index));
  }

  async function copyBoardContext(task) {
    const result = await copyTaskContext(task);
    setNotice({ title: task.title, ...result });
  }

  function saveDeliverableLink(id, url) {
    setAnchors((current) => current.map((anchor) => anchor.id === id ? { ...anchor, url } : anchor));
  }

  function addAttempt(fields) {
    const taskId = editor.task.id;
    const attempt = { ...fields, id: crypto.randomUUID(), createdAt: new Date().toISOString(), worked: false };
    setAttemptsByTask((current) => ({ ...current, [taskId]: [attempt, ...(current[taskId] ?? [])] }));
  }

  function updateAttempt(attemptId, applyChange) {
    const taskId = editor.task.id;
    setAttemptsByTask((current) => ({
      ...current,
      [taskId]: (current[taskId] ?? []).map((attempt) => (
        attempt.id === attemptId ? applyChange(attempt) : attempt
      )),
    }));
  }

  function toggleAttemptWorked(attemptId) {
    updateAttempt(attemptId, (attempt) => ({ ...attempt, worked: !attempt.worked }));
  }

  function updateAttemptSetup(attemptId, setup) {
    updateAttempt(attemptId, (attempt) => ({ ...attempt, ...setup }));
  }

  return (
    <div className="min-h-screen bg-surface-page px-5 pb-12 pt-6 font-sans text-text-primary sm:px-8 sm:pt-8 lg:px-12">
      <header className="mx-auto grid max-w-[84rem] gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(11rem,0.38fr)] sm:gap-5">
        <div className="flex min-w-0 items-center gap-4 border-2 border-text-primary bg-surface-card px-4 py-4 shadow-[3px_3px_0] shadow-text-primary sm:gap-5 sm:px-6 sm:py-5">
          <span aria-hidden="true" className="grid size-14 shrink-0 place-items-center border-2 border-interaction-ink bg-brand-accent shadow-[2px_2px_0] shadow-interaction-ink sm:size-16">
            <span className="relative block h-9 w-10">
              <span className="absolute left-0 top-0 h-5 w-7 border-2 border-interaction-ink bg-surface-card after:absolute after:-bottom-1 after:left-1 after:size-1.5 after:rotate-45 after:border-b-2 after:border-r-2 after:border-interaction-ink after:bg-surface-card">
                <span className="absolute left-1 top-1.5 h-0.5 w-3.5 bg-interaction-ink" />
              </span>
              <span className="absolute bottom-0 right-0 h-5 w-7 border-2 border-interaction-ink bg-interaction-ink after:absolute after:-bottom-1 after:right-1 after:size-1.5 after:rotate-45 after:bg-interaction-ink">
                <span className="absolute left-1 top-1.5 h-0.5 w-3.5 bg-surface-card" />
              </span>
            </span>
          </span>
          <div className="min-w-0">
            <h1 className="font-heading text-4xl font-bold leading-none tracking-tight text-interaction-ink sm:text-[42px]">Prompt Relay</h1>
            <p className="mt-1 max-w-[33rem] text-sm leading-snug text-text-muted">
              Keep your tasks and AI context together so you can pick up where you left off.
            </p>
          </div>
        </div>
        <div className="flex min-w-0 flex-col justify-center border-2 border-text-primary bg-brand-accent px-4 py-3 text-interaction-ink shadow-[3px_3px_0] shadow-text-primary sm:px-5 sm:py-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm font-semibold">Tasks complete</p>
            <p className="font-heading text-3xl font-bold leading-none tabular-nums">{completedTasks} / {tasks.length}</p>
          </div>
          <progress
            aria-label="Task completion"
            className="mt-2.5 block h-2 w-full appearance-none border border-interaction-line bg-surface-card [&::-moz-progress-bar]:bg-interaction-ink [&::-webkit-progress-bar]:bg-surface-card [&::-webkit-progress-value]:bg-interaction-ink"
            value={completedTasks}
            max={tasks.length || 1}
          />
        </div>
      </header>

      <main className="mx-auto max-w-[84rem] pt-8 sm:pt-9">
        <DeliverableBoard anchors={anchors} onUrlChange={saveDeliverableLink} />
        <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-3">
          <h2 id="board-heading" className="font-heading text-4xl font-bold uppercase leading-none">Task board</h2>
          <div aria-hidden="true" className="h-0.5 min-w-3 flex-1 bg-text-primary" />
          <button
            ref={addTaskButtonRef}
            type="button"
            className="border-2 border-text-primary bg-brand-primary px-3 py-2 text-sm font-semibold text-white shadow-[3px_3px_0] shadow-text-primary hover:bg-brand-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-primary sm:px-4"
            onClick={() => setEditor({ task: null })}
          >
            + New task
          </button>
        </div>
        {/* React owns card placement. Commit the new order only on drop. */}
        <DragDropProvider onDragOver={(event) => event.preventDefault()} onDragEnd={finishTaskDrag}>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STAGES.map((stage) => (
              <BoardColumn
                key={stage.id}
                stage={stage}
                tasks={tasks.filter((task) => task.status === stage.id)}
                now={now}
                onEdit={(task) => setEditor({ task })}
                onHandoff={handOffTask}
                onCopy={copyBoardContext}
              />
            ))}
          </div>
        </DragDropProvider>
      </main>
      <div role="status" aria-atomic="true" className="pointer-events-none fixed inset-x-5 bottom-5 z-20 sm:left-auto sm:right-6">
        {notice && (
          <div className={`flex items-center gap-3 border-2 border-text-primary px-4 py-3 text-sm font-semibold shadow-[4px_4px_0] shadow-text-primary ${notice.success ? 'bg-stage-done' : 'bg-due-overdue'}`}>
            {notice.success ? (
              <Check aria-hidden="true" className="size-5 shrink-0" strokeWidth={2.5} />
            ) : (
              <CircleAlert aria-hidden="true" className="size-5 shrink-0" strokeWidth={2.5} />
            )}
            <span><span className="sr-only">{notice.title}. </span>{notice.message}</span>
          </div>
        )}
      </div>
      {editor && (
        <TaskDialog
          task={editor.task}
          now={now}
          attempts={attemptsByTask[editor.task?.id] ?? []}
          stages={STAGES}
          team={TEAM}
          onClose={() => setEditor(null)}
          onSave={saveTask}
          onDelete={deleteTask}
          onAddAttempt={addAttempt}
          onToggleWorked={toggleAttemptWorked}
          onUpdateAttemptSetup={updateAttemptSetup}
        />
      )}
    </div>
  );
}
