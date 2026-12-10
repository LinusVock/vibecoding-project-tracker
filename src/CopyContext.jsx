import { Copy } from 'lucide-react';

const contextSections = [
  ['Background', 'Summarize the goal and the current state of the task.'],
  ['Constraints', 'List requirements, decisions, and relevant files or commands.'],
  ['Tried so far', 'Record the attempts and their outcomes, including errors and what worked.'],
  ['Pick up', 'List concrete next steps and open questions.'],
];

export const contextTemplate = contextSections.map(([heading]) => `## ${heading}`).join('\n\n');

async function copyText(text, label) {
  try {
    await navigator.clipboard.writeText(text);
    return { message: `${label} copied.`, success: true };
  } catch {
    return { message: `Could not copy ${label.toLowerCase()}. Try again.`, success: false };
  }
}

export function copyTaskContext({ title, description, context }) {
  const markdown = `# ${title}\n\n## Description\n\n${description ?? ''}\n\n## Context\n\n${context ?? ''}`;
  return copyText(markdown, 'Context');
}

export function copyContextPrompt({ title, description }) {
  const taskReference = [title, description].filter(Boolean).join('\n\n');
  const sections = contextSections.map(([heading, guidance]) => `## ${heading}\n- ${guidance}`).join('\n\n');
  const prompt = [
    'Create a concise Markdown briefing for the task we have been working on in this chat.',
    taskReference && `Task reference\n\n${taskReference}`,
    'Use facts from this conversation. Write “Unknown” where information is missing. Start with ## Background and use exactly the four headings below, with short bullets under each.',
    sections,
  ].filter(Boolean).join('\n\n');

  return copyText(prompt, 'Prompt');
}

export function CopyContextButton({ onClick, taskTitle, label = 'Copy Context' }) {
  return (
    <button
      type="button"
      aria-label={taskTitle ? `${label} (${taskTitle})` : undefined}
      onClick={onClick}
      className="relative z-10 inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 border-2 border-interaction-line bg-surface-card px-2.5 py-1.5 text-xs font-semibold text-interaction-ink hover:bg-brand-accent/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-interaction-line"
    >
      <Copy aria-hidden="true" className="size-4 shrink-0" strokeWidth={2.25} />
      {label}
    </button>
  );
}
