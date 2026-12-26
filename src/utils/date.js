/**
 * Small date helpers used by the header, checklist, and streak counter.
 * All dates use your local timezone and the format "YYYY-MM-DD".
 */

/** Turns a Date object into a local "YYYY-MM-DD" string. */
export function formatDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Returns today's local date key, e.g. "2026-12-26". */
export function getTodayKey() {
  return formatDateKey(new Date());
}

/** Returns a date key offset by a number of days (e.g. -1 for yesterday). */
export function getOffsetDateKey(daysOffset) {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  return formatDateKey(date);
}

/** Friendly display date for the header, e.g. "Saturday, Dec 26". */
export function getReadableToday() {
  return new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}

/** Returns the last N days (oldest first) for the mini streak calendar row. */
export function getRecentDays(count = 7) {
  const days = [];
  for (let i = count - 1; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    days.push({
      key: formatDateKey(date),
      shortLabel: date.toLocaleDateString(undefined, { weekday: 'narrow' }),
      dayNumber: date.getDate(),
      isToday: i === 0,
    });
  }
  return days;
}

/**
 * Calculates the current consecutive-day streak.
 * If you haven't finished anything yet today, we still count from yesterday
 * so your streak doesn't disappear before you start your day.
 */
export function calculateCurrentStreak(completedDates) {
  const dateSet = new Set(completedDates);
  const todayKey = getTodayKey();
  const yesterdayKey = getOffsetDateKey(-1);

  if (!dateSet.has(todayKey) && !dateSet.has(yesterdayKey)) {
    return 0;
  }

  let streak = 0;
  let offset = dateSet.has(todayKey) ? 0 : -1;

  while (dateSet.has(getOffsetDateKey(offset))) {
    streak += 1;
    offset -= 1;
  }

  return streak;
}

/** Calculates the longest consecutive-day streak ever recorded. */
export function calculateBestStreak(completedDates) {
  if (!completedDates.length) return 0;

  const uniqueSorted = [...new Set(completedDates)].sort();
  let best = 1;
  let running = 1;

  for (let i = 1; i < uniqueSorted.length; i++) {
    const prev = new Date(`${uniqueSorted[i - 1]}T00:00:00`);
    const curr = new Date(`${uniqueSorted[i]}T00:00:00`);
    const diffDays = Math.round((curr - prev) / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      running += 1;
      if (running > best) best = running;
    } else if (diffDays > 1) {
      running = 1;
    }
  }

  return best;
}
