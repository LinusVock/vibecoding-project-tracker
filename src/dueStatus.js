const DAY_MS = 24 * 60 * 60 * 1000;

export function getDueState(task, now) {
  if (task.status === 'done') return 'neutral';
  if (!task.dueDate) return null;

  // A date-only deadline lasts until the next midnight in the browser's time zone.
  const deadline = new Date(`${task.dueDate}T00:00:00`);
  deadline.setDate(deadline.getDate() + 1);
  const remaining = deadline.getTime() - now;

  if (remaining <= 0) return 'overdue';
  if (remaining <= DAY_MS) return 'warning';
  if (remaining > 2 * DAY_MS) return 'safe';
  return null;
}
