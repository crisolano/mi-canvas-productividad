export function isDayEmpty(record) {
  if (!record) return true;
  return (
    !record.commitment &&
    (!record.tasks || record.tasks.length === 0) &&
    !record.compliance &&
    !record.reflection &&
    (!record.evidenceIds || record.evidenceIds.length === 0) &&
    !record.reminderTime &&
    !record.focus?.start
  );
}

// 'completed' | 'not-completed' | 'pending' | 'empty'
export function getDayStatus(record) {
  if (isDayEmpty(record)) return "empty";
  if (record.compliance === "yes") return "completed";
  if (record.compliance === "no") return "not-completed";
  return "pending";
}

export function getTaskProgress(record) {
  if (!record || !record.tasks || record.tasks.length === 0) {
    return { done: 0, total: 0, percent: 0 };
  }
  const done = record.tasks.filter((t) => t.done).length;
  const total = record.tasks.length;
  return { done, total, percent: Math.round((done / total) * 100) };
}

export function computeOverallStats(days) {
  const records = Object.values(days || {});
  let completed = 0;
  let notCompleted = 0;
  let pending = 0;
  let registered = 0;
  let evidences = 0;
  let tasksDone = 0;
  let tasksTotal = 0;

  records.forEach((record) => {
    const status = getDayStatus(record);
    if (status === "empty") return;
    registered += 1;
    if (status === "completed") completed += 1;
    if (status === "not-completed") notCompleted += 1;
    if (status === "pending") pending += 1;
    evidences += record.evidenceIds?.length || 0;
    const { done, total } = getTaskProgress(record);
    tasksDone += done;
    tasksTotal += total;
  });

  const decided = completed + notCompleted;
  const percent = decided > 0 ? Math.round((completed / decided) * 100) : 0;

  return {
    percent,
    completed,
    notCompleted,
    pending,
    registered,
    evidences,
    tasksDone,
    tasksTotal,
  };
}
