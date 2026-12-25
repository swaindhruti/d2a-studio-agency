export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function euros(amount: number) {
  return `€${amount.toLocaleString("en-IE")}`;
}

function dayAfter(iso: string, days: number) {
  return new Date(Date.parse(`${iso}T12:00:00Z`) + days * 86_400_000);
}

function format(date: Date, options: Intl.DateTimeFormatOptions) {
  return date.toLocaleDateString("en-GB", { ...options, timeZone: "UTC" });
}

/** "14 to 18 Apr 2027", or "28 Apr to 4 May 2027" across months. */
export function dateRange(iso: string, days: number) {
  const start = dayAfter(iso, 0);
  const end = dayAfter(iso, days - 1);
  const sameMonth = start.getUTCMonth() === end.getUTCMonth();
  return `${format(start, sameMonth ? { day: "numeric" } : { day: "numeric", month: "short" })} to ${format(end, { day: "numeric", month: "short", year: "numeric" })}`;
}

/** "14 April 2027" */
export function longDate(iso: string) {
  return format(dayAfter(iso, 0), {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
