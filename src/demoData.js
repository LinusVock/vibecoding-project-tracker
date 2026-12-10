const today = new Date();

function demoDay(offset) {
  const date = new Date(today);
  date.setDate(date.getDate() + offset);
  return date;
}

function dateOffset(offset) {
  const date = demoDay(offset);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function yesterdayAt(hour) {
  const date = demoDay(-1);
  date.setHours(hour, 0, 0, 0);
  return date.toISOString();
}

export const DEMO_TASKS = [
  {
    id: 'usability-feedback',
    title: 'Summarize usability feedback',
    description: 'Turn observations from the first test into a short list of fixes.',
    type: 'feature', status: 'todo', assignee: 'Linus', dueDate: dateOffset(5),
  },
  {
    id: 'demo-checklist',
    title: 'Write the demo checklist',
    description: 'List the three interactions to show and the example task for each one.',
    type: 'feature', status: 'todo', assignee: 'Linus', dueDate: dateOffset(3),
  },
  {
    id: 'document-storage',
    title: 'Document browser storage',
    description: 'Explain where tasks, links, and attempt history are kept.',
    type: 'feature', status: 'todo', assignee: 'Codex', dueDate: null,
  },
  {
    id: 'onboarding-flow',
    title: 'Build the onboarding flow',
    description: 'Guide first-time users from the welcome screen to their first project.',
    type: 'feature', status: 'in-progress', assignee: 'Codex', dueDate: dateOffset(0),
  },
  {
    id: 'pitch-slides',
    title: 'Prepare the pitch slides',
    description: 'Use the deadline-color example to introduce the live walkthrough.',
    type: 'feature', status: 'in-progress', assignee: 'Linus', dueDate: dateOffset(0),
  },
  {
    id: 'link-validation',
    title: 'Improve link validation',
    description: 'Keep the last saved deliverable link if a pasted URL is invalid.',
    type: 'bug', status: 'in-progress', assignee: 'Codex', dueDate: dateOffset(4),
  },
  {
    id: 'navigation-bug',
    title: 'Check the mobile menu fix',
    description: 'Verify the menu opens again after following a link and returning to the page.',
    type: 'bug', status: 'review', assignee: 'Linus', dueDate: dateOffset(-1),
  },
  {
    id: 'keyboard-navigation',
    title: 'Review keyboard navigation',
    description: 'Open the editor, change status, and save a task with the keyboard.',
    type: 'feature', status: 'review', assignee: 'Linus', dueDate: dateOffset(1),
  },
  {
    id: 'copy-format-review',
    title: 'Review the briefing format',
    description: 'Check that Markdown headings and code blocks survive copying.',
    type: 'feature', status: 'review', assignee: 'Codex', dueDate: dateOffset(3),
  },
  {
    id: 'completed-card-tint',
    title: 'Keep completed cards neutral',
    description: 'Completed tasks should keep their neutral color after the due date. Open overdue tasks should still turn red.',
    type: 'bug', status: 'done', assignee: 'Linus', dueDate: dateOffset(-1),
    context: '## Background\nDeadline tints help identify open work that needs attention.\n\n## Constraint\nDone takes precedence over every date-based tint.\n\n## Pick up\nWhen changing deadline logic, verify an open and a completed task with the same past due date.',
    contextTool: 'ChatGPT',
    contextUpdatedAt: yesterdayAt(15),
  },
  {
    id: 'project-brief',
    title: 'Draft the project brief',
    description: 'Write down the target audience, the problem, and what the first demo should show.',
    type: 'feature', status: 'done', assignee: 'Linus', dueDate: dateOffset(-2),
  },
  {
    id: 'task-board',
    title: 'Build the four-column board',
    description: 'Show each task in the right column and keep it there after a reload.',
    type: 'feature', status: 'done', assignee: 'Codex', dueDate: dateOffset(-2),
  },
].map((task) => ({ ...task, createdDate: dateOffset(-3) }));

export const DEMO_ATTEMPTS = {
  'completed-card-tint': [
    {
      id: 'status-before-date',
      prompt: 'Check the task status before comparing its due date.\n\nIf it is Done, return the neutral card style. For open tasks, keep the current deadline rules. Verify one Done task and one open task with the same past due date.',
      result: 'The completed task stays neutral. The open task with the same due date still turns red.',
      aiTool: 'Codex',
      model: 'GPT-6.2 Sol',
      reasoningEffort: 'High',
      worked: true,
      createdAt: yesterdayAt(15),
    },
    {
      id: 'compare-date-only',
      prompt: 'Compare each card’s due date with today. Give tasks with a past deadline a red tint.',
      result: 'The deadline tint is visible, but completed cards with older deadlines turn red too.',
      aiTool: 'Codex',
      model: 'GPT-6.2 Sol',
      reasoningEffort: 'High',
      worked: false,
      createdAt: yesterdayAt(14),
    },
  ],
};
