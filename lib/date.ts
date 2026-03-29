export function formatFullDate(dateString?: string) {
  if (!dateString) {
    return "No date set";
  }
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) {
    return "Invalid date";
  }
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

export function daysUntil(dateString?: string) {
  if (!dateString) {
    return 0;
  }
  const target = new Date(dateString);
  if (Number.isNaN(target.getTime())) {
    return 0;
  }

  const today = new Date();
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const startOfTarget = new Date(
    target.getFullYear(),
    target.getMonth(),
    target.getDate(),
  );
  const diff = startOfTarget.getTime() - startOfToday.getTime();
  return Math.ceil(diff / 86400000);
}

export function exitProgressPercent(dateString?: string, createdAt?: string) {
  if (!dateString || !createdAt) {
    return 0;
  }
  const start = new Date(createdAt);
  const target = new Date(dateString);
  const now = new Date();

  if (
    Number.isNaN(start.getTime()) ||
    Number.isNaN(target.getTime()) ||
    target.getTime() <= start.getTime()
  ) {
    return 0;
  }

  const total = target.getTime() - start.getTime();
  const elapsed = Math.min(Math.max(now.getTime() - start.getTime(), 0), total);
  return Math.round((elapsed / total) * 100);
}
