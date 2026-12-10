import { Bug, Sparkles } from 'lucide-react';

export const TASK_TYPES = {
  feature: { label: 'Feature', Icon: Sparkles, color: 'text-type-feature' },
  bug: { label: 'Bug', Icon: Bug, color: 'text-type-bug' },
};

export function TaskTypeLabel({ type }) {
  const { label, Icon, color } = TASK_TYPES[type];

  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap font-mono text-xs font-medium uppercase ${color}`}>
      <Icon aria-hidden="true" className="size-4 shrink-0" strokeWidth={2.25} />
      {label}
    </span>
  );
}
