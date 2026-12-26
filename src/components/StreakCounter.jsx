import { useMemo } from 'react';
import { Flame, Trophy, Check } from 'lucide-react';
import {
  calculateBestStreak,
  calculateCurrentStreak,
  getRecentDays,
  getTodayKey,
} from '../utils/date';

/**
 * Displays the user's daily completion streak, best streak, and last 7 days.
 * A day counts as complete once you finish at least one task or focus session.
 */
export default function StreakCounter({
  completedDates,
  completedTasksToday,
  todaySessions,
}) {
  const todayKey = getTodayKey();
  const dateSet = useMemo(() => new Set(completedDates), [completedDates]);
  const currentStreak = useMemo(
    () => calculateCurrentStreak(completedDates),
    [completedDates]
  );
  const bestStreak = useMemo(
    () => calculateBestStreak(completedDates),
    [completedDates]
  );
  const recentDays = useMemo(() => getRecentDays(7), []);
  const doneToday = dateSet.has(todayKey);

  return (
    <section className="flex h-full flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-5 transition-colors sm:p-6">
      {/* Header */}
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-medium tracking-wide text-[var(--text-primary)]">
            Daily Streak
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            {doneToday
              ? 'Today is logged — keep it gentle.'
              : 'Finish a task or focus session today.'}
          </p>
        </div>

        <span
          className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-colors ${
            doneToday
              ? 'border-[var(--accent-streak-border)] bg-[var(--accent-streak-soft)] text-[var(--accent-streak)]'
              : 'border-[var(--border)] bg-[var(--bg-control)] text-[var(--text-muted)]'
          }`}
        >
          <Flame className="h-4.5 w-4.5" strokeWidth={1.75} />
        </span>
      </div>

      {/* Main streak number */}
      <div className="mb-6 flex items-baseline gap-2.5">
        <span className="text-5xl font-medium tracking-tight text-[var(--text-primary)] tabular-nums">
          {currentStreak}
        </span>
        <span className="text-sm text-[var(--text-secondary)]">
          {currentStreak === 1 ? 'day in a row' : 'days in a row'}
        </span>
      </div>

      {/* 7-day activity row */}
      <div className="mb-6">
        <p className="mb-2.5 text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
          Last 7 days
        </p>
        <div className="grid grid-cols-7 gap-2">
          {recentDays.map((day) => {
            const active = dateSet.has(day.key);
            return (
              <div key={day.key} className="flex flex-col items-center gap-1.5">
                <span className="text-[11px] text-[var(--text-muted)]">
                  {day.shortLabel}
                </span>
                <div
                  title={`${day.key}${active ? ' — Completed' : ' — No activity yet'}`}
                  className={`flex h-8 w-8 items-center justify-center rounded-lg border text-xs tabular-nums transition-colors ${
                    active
                      ? 'border-[var(--accent-streak-border)] bg-[var(--accent-streak-soft)] text-[var(--accent-streak-text)]'
                      : day.isToday
                        ? 'border-[var(--border-today)] bg-[var(--bg-control)] text-[var(--text-hover)]'
                        : 'border-[var(--border)] bg-[var(--bg-inset)] text-[var(--text-faint)]'
                  }`}
                >
                  {active ? (
                    <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
                  ) : (
                    day.dayNumber
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quiet stats footer */}
      <div className="grid grid-cols-3 gap-2.5 border-t border-[var(--border)] pt-4">
        <div className="rounded-xl bg-[var(--bg-inset)] px-3 py-2.5 transition-colors">
          <div className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
            <Trophy className="h-3 w-3 text-[var(--accent-streak)] opacity-85" />
            <span>Best</span>
          </div>
          <p className="mt-1 text-base font-medium text-[var(--text-primary)] tabular-nums">
            {bestStreak}d
          </p>
        </div>

        <div className="rounded-xl bg-[var(--bg-inset)] px-3 py-2.5 transition-colors">
          <p className="text-[11px] text-[var(--text-muted)]">Tasks today</p>
          <p className="mt-1 text-base font-medium text-[var(--text-primary)] tabular-nums">
            {completedTasksToday}
          </p>
        </div>

        <div className="rounded-xl bg-[var(--bg-inset)] px-3 py-2.5 transition-colors">
          <p className="text-[11px] text-[var(--text-muted)]">Sessions</p>
          <p className="mt-1 text-base font-medium text-[var(--text-primary)] tabular-nums">
            {todaySessions}
          </p>
        </div>
      </div>
    </section>
  );
}
