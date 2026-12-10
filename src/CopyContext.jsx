import { Copy } from 'lucide-react';

export async function copyTaskContext({ title, description, context }) {
  const markdown = `# ${title}\n\n## Description\n\n${description ?? ''}\n\n## Context\n\n${context ?? ''}`;

  try {
    await navigator.clipboard.writeText(markdown);
    return { message: 'Context copied.', success: true };
  } catch {
    return { message: 'Could not copy context. Try again.', success: false };
  }
}

export function CopyContextButton({ onClick, taskTitle }) {
  return (
    <button
      type="button"
      aria-label={taskTitle ? `Copy Context (${taskTitle})` : undefined}
      onClick={onClick}
      className="relative z-10 inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 border-2 border-interaction-line bg-surface-card px-2.5 py-1.5 text-xs font-semibold text-interaction-ink hover:bg-brand-accent/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-interaction-line"
    >
      <Copy aria-hidden="true" className="size-4 shrink-0" strokeWidth={2.25} />
      Copy Context
    </button>
  );
}
