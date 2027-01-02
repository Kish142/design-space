/** The sample data is written around this day, so the pages look the same every time. */
export const today = "2026-10-29";
export const yesterday = "2026-10-28";

const dayMs = 864e5;

export const addDays = (date: string, days: number) => new Date(Date.parse(date) + days * dayMs).toISOString().slice(0, 10);
export const daysLeft = (date: string) => Math.round((Date.parse(date) - Date.parse(today)) / dayMs);
export const dayOfMonth = (date: string) => Number(date.slice(8));

export const formatDate = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Date(date).toLocaleDateString("en-GB", { ...options, timeZone: "UTC" });

/** "Today", "Tomorrow", "Monday" or "12 Nov". */
export function dayName(date: string) {
  const days = daysLeft(date);
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  return formatDate(date, days < 7 ? { weekday: "long" } : { day: "numeric", month: "short" });
}

export function inDays(date: string) {
  const days = daysLeft(date);
  return days === 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days} days`;
}

export function ago(date: string) {
  const days = -daysLeft(date);
  return days === 0 ? "Today" : days === 1 ? "Yesterday" : days < 7 ? `${days} days ago` : formatDate(date, { day: "numeric", month: "short" });
}

/** "16:00" becomes "4:00 PM". */
export function clock(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${hours < 12 ? "AM" : "PM"}`;
}

/** First letter in lower case, but "HR manager" stays as it is. */
export const lower = (text: string) => (/^[A-Z]{2}/.test(text) ? text : text.charAt(0).toLowerCase() + text.slice(1));

export const initials = (text: string) => text.split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase();

/** Seconds as on a stopwatch, such as "1:05". */
export const stopwatch = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
