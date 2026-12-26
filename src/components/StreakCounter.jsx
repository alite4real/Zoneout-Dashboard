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
    <section className="flex h-full flex-col justify-between rounded-2xl border border-[#242c38] bg-[#141921] p-5 sm:p-6">
      {/* Header */}
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-medium tracking-wide text-[#e4e9ef]">
            Daily Streak
          </h2>
          <p className="text-xs text-[#647082]">
            {doneToday
              ? 'Today is logged — keep it gentle.'
              : 'Finish a task or focus session today.'}
          </p>
        </div>

        <span
          className={`flex h-9 w-9 items-center justify-center rounded-xl border ${
            doneToday
              ? 'border-[#c2a57a]/35 bg-[#c2a57a]/12 text-[#c2a57a]'
              : 'border-[#242c38] bg-[#1a202b] text-[#647082]'
          }`}
        >
          <Flame className="h-4.5 w-4.5" strokeWidth={1.75} />
        </span>
      </div>

      {/* Main streak number */}
      <div className="mb-6 flex items-baseline gap-2.5">
        <span className="text-5xl font-medium tracking-tight text-[#e4e9ef] tabular-nums">
          {currentStreak}
        </span>
        <span className="text-sm text-[#8c97a8]">
          {currentStreak === 1 ? 'day in a row' : 'days in a row'}
        </span>
      </div>

      {/* 7-day activity row */}
      <div className="mb-6">
        <p className="mb-2.5 text-[11px] font-medium uppercase tracking-wider text-[#647082]">
          Last 7 days
        </p>
        <div className="grid grid-cols-7 gap-2">
          {recentDays.map((day) => {
            const active = dateSet.has(day.key);
            return (
              <div key={day.key} className="flex flex-col items-center gap-1.5">
                <span className="text-[11px] text-[#647082]">{day.shortLabel}</span>
                <div
                  title={`${day.key}${active ? ' — Completed' : ' — No activity yet'}`}
                  className={`flex h-8 w-8 items-center justify-center rounded-lg border text-xs tabular-nums transition-colors ${
                    active
                      ? 'border-[#c2a57a]/40 bg-[#c2a57a]/15 text-[#e6d5b8]'
                      : day.isToday
                        ? 'border-[#3a4658] bg-[#1a202b] text-[#aab4c3]'
                        : 'border-[#242c38] bg-[#10141b] text-[#556070]'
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
      <div className="grid grid-cols-3 gap-2.5 border-t border-[#242c38] pt-4">
        <div className="rounded-xl bg-[#0f1319] px-3 py-2.5">
          <div className="flex items-center gap-1 text-[11px] text-[#647082]">
            <Trophy className="h-3 w-3 text-[#c2a57a]/80" />
            <span>Best</span>
          </div>
          <p className="mt-1 text-base font-medium text-[#e4e9ef] tabular-nums">
            {bestStreak}d
          </p>
        </div>

        <div className="rounded-xl bg-[#0f1319] px-3 py-2.5">
          <p className="text-[11px] text-[#647082]">Tasks today</p>
          <p className="mt-1 text-base font-medium text-[#e4e9ef] tabular-nums">
            {completedTasksToday}
          </p>
        </div>

        <div className="rounded-xl bg-[#0f1319] px-3 py-2.5">
          <p className="text-[11px] text-[#647082]">Sessions</p>
          <p className="mt-1 text-base font-medium text-[#e4e9ef] tabular-nums">
            {todaySessions}
          </p>
        </div>
      </div>
    </section>
  );
}
