import { useMemo } from 'react';
import { Flame, Trophy, Check } from 'lucide-react';
import {
  calculateBestStreak,
  calculateCurrentStreak,
  getRecentDays,
  getTodayKey,
} from '../utils/date';

/**
 * High-contrast Warm Cream KPI bento card rendered beside the Pomodoro Timer
 * on the Deep Forest Green band, featuring oversized Newsreader serif numerals.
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
    <section className="flex h-full flex-col justify-between rounded-[28px] border border-[var(--ink-dark)] bg-[var(--surface-cream)] p-6 text-[var(--ink-dark)] shadow-[var(--shadow-card)] sm:rounded-[32px] sm:p-9">
      {/* Eyebrow & status badge */}
      <div className="mb-6 flex items-start justify-between gap-3">
        <div>
          <p className="eyebrow text-[var(--ink-dark-muted)]">Daily Streak</p>
          <p className="mt-1.5 text-[14px] text-[var(--ink-dark-secondary)]">
            {doneToday
              ? 'Today is logged — keep it steady.'
              : 'Finish a task or focus session today.'}
          </p>
        </div>

        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border ${
            doneToday
              ? 'border-[var(--ink-dark)] bg-[var(--surface-amber)] text-[var(--ink-dark)]'
              : 'border-[var(--border-subtle)] bg-[var(--surface-stone)] text-[var(--ink-dark-secondary)]'
          }`}
        >
          <Flame className="h-4.5 w-4.5" strokeWidth={2} />
        </span>
      </div>

      {/* Oversized serif KPI number */}
      <div className="mb-8 flex items-baseline gap-3">
        <span className="font-editorial text-[76px] leading-none font-normal tracking-[-0.04em] text-[var(--ink-dark)] tabular-nums sm:text-[92px]">
          {currentStreak}
        </span>
        <span className="text-[15px] font-medium text-[var(--ink-dark-secondary)]">
          {currentStreak === 1 ? 'day in a row' : 'days in a row'}
        </span>
      </div>

      {/* 7-day history row */}
      <div className="mb-7">
        <p className="eyebrow mb-3 text-[var(--ink-dark-muted)]">Last 7 days</p>
        <div className="grid grid-cols-7 gap-2">
          {recentDays.map((day) => {
            const active = dateSet.has(day.key);
            return (
              <div key={day.key} className="flex flex-col items-center gap-1.5">
                <span className="text-[11px] font-medium text-[var(--ink-dark-muted)]">
                  {day.shortLabel}
                </span>
                <div
                  title={`${day.key}${active ? ' — Completed' : ' — No activity yet'}`}
                  className={`flex h-8.5 w-8.5 items-center justify-center rounded-xl border text-xs font-medium tabular-nums transition-colors ${
                    active
                      ? 'border-[var(--ink-dark)] bg-[var(--surface-amber)] text-[var(--ink-dark)]'
                      : day.isToday
                        ? 'border-[var(--ink-dark)] bg-white text-[var(--ink-dark)]'
                        : 'border-[var(--border-subtle)] bg-[var(--surface-cream-soft)] text-[var(--ink-dark-muted)]'
                  }`}
                >
                  {active ? (
                    <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                  ) : (
                    day.dayNumber
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Crisp KPI footer tiles */}
      <div className="grid grid-cols-3 gap-2.5 border-t border-[var(--border-subtle)] pt-5">
        <div className="rounded-2xl bg-[var(--surface-stone)]/75 px-3 py-3">
          <div className="flex items-center gap-1 text-[11px] font-medium text-[var(--ink-dark-secondary)]">
            <Trophy className="h-3 w-3" />
            <span>Best</span>
          </div>
          <p className="mt-1 font-editorial text-[26px] leading-none font-normal text-[var(--ink-dark)] tabular-nums">
            {bestStreak}d
          </p>
        </div>

        <div className="rounded-2xl bg-[var(--surface-stone)]/75 px-3 py-3">
          <p className="text-[11px] font-medium text-[var(--ink-dark-secondary)]">
            Tasks today
          </p>
          <p className="mt-1 font-editorial text-[26px] leading-none font-normal text-[var(--ink-dark)] tabular-nums">
            {completedTasksToday}
          </p>
        </div>

        <div className="rounded-2xl bg-[var(--surface-stone)]/75 px-3 py-3">
          <p className="text-[11px] font-medium text-[var(--ink-dark-secondary)]">
            Sessions
          </p>
          <p className="mt-1 font-editorial text-[26px] leading-none font-normal text-[var(--ink-dark)] tabular-nums">
            {todaySessions}
          </p>
        </div>
      </div>
    </section>
  );
}
