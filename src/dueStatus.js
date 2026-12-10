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

export function getDueLabel(task, now) {
  if (task.status === 'done') return 'Done';
  if (!task.dueDate) return 'No due date';

  // Compare calendar dates so the label stays right on 23- and 25-hour days.
  const today = new Date(now);
  const localDateAsUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const days = (Date.parse(`${task.dueDate}T00:00:00Z`) - localDateAsUtc) / DAY_MS;
  if (days === 0) return 'Due today';

  const amount = Math.abs(days);
  const duration = `${amount} ${amount === 1 ? 'day' : 'days'}`;
  return days < 0 ? `Overdue by ${duration}` : `Due in ${duration}`;
}
