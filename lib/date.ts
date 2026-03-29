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

export function daysUntil(dateString?: string, fromDate: Date = new Date()) {
  if (!dateString) {
    return 0;
  }
  const target = new Date(dateString);
  if (Number.isNaN(target.getTime())) {
    return 0;
  }

  const startOfToday = new Date(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate());
  const startOfTarget = new Date(
    target.getFullYear(),
    target.getMonth(),
    target.getDate(),
  );
  const diff = startOfTarget.getTime() - startOfToday.getTime();
  return Math.ceil(diff / 86400000);
}

export function exitProgressPercent(
  dateString?: string,
  createdAt?: string,
  nowDate: Date = new Date(),
) {
  if (!dateString || !createdAt) {
    return 0;
  }
  const start = new Date(createdAt);
  const target = new Date(dateString);
  const now = nowDate;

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
