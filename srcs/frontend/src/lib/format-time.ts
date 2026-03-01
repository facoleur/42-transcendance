// written by Claude

function formatMessageTime(date: Date, locale: string): string {
  const isToday = date.toDateString() === new Date().toDateString();
  const opts: Intl.DateTimeFormatOptions = {
    ...(isToday ? {} : { day: "2-digit", month: "short", year: "numeric" }),
    hour: "2-digit",
    minute: "2-digit",
  };
  return date.toLocaleString(locale, opts);
}

export { formatMessageTime };
