import { useState, useEffect } from 'react';

/**
 * Prompt Relay — Vibecoding Project Tracker.
 *
 * Upcoming build milestones:
 *   - M5  crud-modal    : add the "+" button modal and the edit-on-click modal.
 *   - M6  tag-style     : feature vs. bug color coding (uses DESIGN.md §2 colors).
 *   - M7  task-owner    : assignee badge (you or an AI teammate) + "Hand off to..." dropdown.
 *   - M8  due-tint      : color cards by due date (uses DESIGN.md §2 due-state colors).
 *   - M9  task-context  : a curated Context briefing field on the modal.
 *   - M10 copy-context  : a button that copies the task and context as a briefing.
 *   - M11 project-deliverables : the Anchor Board above the Kanban.
 *   - M12 secret-sauce  : the one open-ended thing that makes your tracker yours.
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
 */

// The four columns of the board, in render order.
// Use these IDs everywhere — do not invent new ones.
export const STAGES = [
  { id: 'todo',        label: 'To Do' },
  { id: 'in-progress', label: 'In Progress' },
  { id: 'review',      label: 'Review' },
  { id: 'done',        label: 'Done' },
];

// Matches the project owner and AI teammate listed in PRD §8.
export const TEAM = ['Linus', 'Codex'];

/** @type {Task[]} */
const SAMPLE_TASKS = [
  {
    id: 'usability-feedback',
    title: 'Summarize usability feedback',
    description: 'Turn observations from the first test into a short list of fixes.',
    type: 'feature',
    status: 'todo',
    assignee: 'Linus',
    dueDate: '2026-12-16',
    createdDate: '2026-12-10',
  },
  {
    id: 'onboarding-flow',
    title: 'Build the onboarding flow',
    description: 'Guide first-time users from the welcome screen to their first project.',
    type: 'feature',
    status: 'in-progress',
    assignee: 'Codex',
    dueDate: '2026-12-14',
    createdDate: '2026-12-10',
  },
  {
    id: 'navigation-bug',
    title: 'Check the mobile menu fix',
    description: 'Verify the menu opens again after following a link and returning to the page.',
    type: 'bug',
    status: 'review',
    assignee: 'Linus',
    dueDate: '2026-12-11',
    createdDate: '2026-12-10',
  },
  {
    id: 'project-brief',
    title: 'Draft the project brief',
    description: 'Write down the target audience, the problem, and what the first demo should show.',
    type: 'feature',
    status: 'done',
    assignee: 'Linus',
    dueDate: '2026-12-10',
    createdDate: '2026-12-10',
  },
];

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

function TaskCard({ task }) {
  return (
    <article className="flex min-h-[11rem] flex-col border border-text-primary bg-surface-card">
      <div className="flex-1 space-y-2 px-4 py-4">
        <h4 className="break-words text-[15px] font-semibold leading-snug">{task.title}</h4>
        <p className="break-words text-sm leading-relaxed text-text-muted">{task.description}</p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-text-primary/20 px-4 py-3 text-xs">
        <span className="font-semibold"><span className="sr-only">Assigned to </span>{task.assignee}</span>
        {task.dueDate && (
          <time dateTime={task.dueDate} className="font-mono text-text-muted">
            {shortDate.format(new Date(task.dueDate))}
          </time>
        )}
      </div>
    </article>
  );
}

function BoardColumn({ stage, tasks }) {
  const headingId = `stage-${stage.id}`;

  return (
    <section aria-labelledby={headingId} className="min-w-0 bg-surface-page">
      <div className="flex items-center justify-between gap-3 border-b border-text-primary bg-surface-card px-4 py-3">
        <h3 id={headingId} className="font-heading text-[22px] font-bold leading-none">{stage.label}</h3>
        <span
          className="inline-flex h-6 min-w-6 items-center justify-center border border-text-primary bg-brand-accent px-1.5 font-mono text-xs"
        >
          {tasks.length}<span className="sr-only"> {tasks.length === 1 ? 'task' : 'tasks'}</span>
        </span>
      </div>
      <div className="grid content-start gap-3 p-4 lg:min-h-[19rem]">
        {tasks.map((task) => <TaskCard key={task.id} task={task} />)}
        {tasks.length === 0 && (
          <p className="border border-dashed border-text-muted px-4 py-7 text-center text-sm text-text-muted">
            No tasks here yet.
          </p>
        )}
      </div>
    </section>
  );
}

export default function App() {
  const [tasks] = useLocalStorage('vibetracker.tasks', SAMPLE_TASKS);

  return (
    <div className="min-h-screen bg-surface-page font-sans text-text-primary">
      <header className="border-b-2 border-text-primary border-t-[6px] border-t-brand-primary">
        <div className="mx-auto max-w-[90rem] px-5 py-7 sm:px-8 lg:px-12">
          <h1 className="font-heading text-4xl font-bold leading-none">Prompt Relay</h1>
          <p className="mt-2 text-sm text-text-muted">
            Keep your tasks and AI context together so you can pick up where you left off.
          </p>
        </div>
      </header>

      <main aria-labelledby="board-heading" className="mx-auto max-w-[90rem] px-5 pb-12 pt-9 sm:px-8 lg:px-12">
        {/* TODO M11: Render the deliverable anchors above the task board. */}
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="board-heading" className="font-heading text-[28px] font-bold leading-none">Task board</h2>
          <span className="font-mono text-xs text-text-muted">{tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}</span>
        </div>
        {/* TODO M5: Wire up task creation and editing. */}
        <div className="grid gap-px border-2 border-text-primary bg-text-primary shadow-[4px_4px_0] shadow-text-primary sm:grid-cols-2 lg:grid-cols-4">
          {STAGES.map((stage) => (
            <BoardColumn
              key={stage.id}
              stage={stage}
              tasks={tasks.filter((task) => task.status === stage.id)}
            />
          ))}
        </div>
      </main>
    </div>
  );
}
