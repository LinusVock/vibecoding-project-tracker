export function moveTask(tasks, id, status, index) {
  const task = tasks.find((item) => item.id === id);
  if (!task) return tasks;

  const remaining = tasks.filter((item) => item.id !== id);
  const destination = remaining.filter((item) => item.status === status);
  const nextTask = destination[index];
  const columnEnd = destination.length ? remaining.indexOf(destination.at(-1)) + 1 : remaining.length;
  const position = nextTask ? remaining.indexOf(nextTask) : columnEnd;

  remaining.splice(position, 0, { ...task, status });
  return remaining;
}
