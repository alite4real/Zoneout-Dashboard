import { useState, useEffect, useMemo, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import quotesData from '../data/quotes.json';
import { playClick } from '../utils/sound';

const ROTATE_MS = 30000;

/** Shuffles quotes once per visit (Fisher–Yates) so every session feels fresh. */
function shuffleQuotes(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Returns local date pieces for the standalone editorial date box. */
function getTodayParts() {
  const now = new Date();
  return {
    dayNumber: now.getDate(),
    weekday: now.toLocaleDateString(undefined, { weekday: 'long' }),
    monthShort: now.toLocaleDateString(undefined, { month: 'short' }),
    fullLabel: now.toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    }),
  };
}

/**
 * Editorial Warm Cream hero band with oversized Newsreader display typography,
 * a standalone tactile date box, and the 182-quote carousel rotating every 30s.
 */
export default function QuoteCarousel({ soundEnabled }) {
  const today = useMemo(() => getTodayParts(), []);
  const deck = useMemo(() => shuffleQuotes(quotesData.quotes || []), []);
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [cycleKey, setCycleKey] = useState(0);

  const total = deck.length;
  const current = total > 0 ? deck[index % total] : null;

  const goNext = useCallback(
    (playSound = false) => {
      if (!total) return;
      if (playSound && soundEnabled) playClick();
      setIndex((prev) => (prev + 1) % total);
      setCycleKey((k) => k + 1);
    },
    [total, soundEnabled]
  );

  const goPrev = useCallback(() => {
    if (!total) return;
    if (soundEnabled) playClick();
    setIndex((prev) => (prev - 1 + total) % total);
    setCycleKey((k) => k + 1);
  }, [total, soundEnabled]);

  const togglePause = useCallback(() => {
    if (soundEnabled) playClick();
    setIsPaused((prev) => !prev);
  }, [soundEnabled]);

  // Auto-advance every 30 seconds unless paused.
  useEffect(() => {
    if (!total || isPaused) return;
    const timeout = window.setTimeout(() => {
      setIndex((prev) => (prev + 1) % total);
      setCycleKey((k) => k + 1);
    }, ROTATE_MS);
    return () => window.clearTimeout(timeout);
  }, [index, isPaused, cycleKey, total]);

  if (!current) return null;

  return (
    <section
      id="top"
      aria-label="Hero and daily motivational quote"
      className="mx-auto max-w-5xl px-4 pb-16 pt-10 sm:px-6 sm:pb-24 sm:pt-14"
    >
      {/* Hero row: display serif headline + standalone editorial date box */}
      <div className="mb-8 flex flex-col gap-6 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="eyebrow mb-4 text-[var(--ink-dark-muted)]">
            Private &amp; local-first
          </p>
          <h1 className="font-editorial text-[46px] leading-[1.05] font-normal tracking-[-0.025em] text-[var(--ink-dark)] sm:text-[62px] lg:text-[72px]">
            Make space for{' '}
            <em className="italic font-normal">steady focus.</em>
          </h1>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[var(--ink-dark-secondary)] sm:text-[17px]">
            A calm daily workspace with a customizable timer, checklist, scratchpad, and streak tracker — saved quietly inside your browser.
          </p>
        </div>

        {/* Standalone editorial date box */}
        <aside
          aria-label={`Today is ${today.fullLabel}`}
          className="inline-flex shrink-0 items-center gap-4 self-start rounded-[22px] border border-[var(--ink-dark)] bg-white/95 px-5 py-3.5 shadow-[0_12px_26px_-18px_rgba(20,20,20,0.25)] sm:self-end sm:flex-col sm:items-center sm:gap-1 sm:px-7 sm:py-4 sm:text-center"
        >
          <span className="eyebrow text-[var(--ink-dark-muted)] sm:mb-0.5">
            Today
          </span>
          <span className="font-editorial text-[40px] leading-none font-normal tracking-[-0.03em] text-[var(--ink-dark)] tabular-nums sm:text-[52px]">
            {today.dayNumber}
          </span>
          <div className="flex flex-col leading-tight sm:mt-0.5">
            <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--ink-dark)]">
              {today.monthShort}
            </span>
            <span className="text-[12px] text-[var(--ink-dark-secondary)]">
              {today.weekday}
            </span>
          </div>
        </aside>
      </div>

      {/* Editorial pull-quote carousel card */}
      <article
        aria-label="Daily motivational quote"
        className="relative overflow-hidden rounded-[24px] border border-[var(--border-subtle)] bg-white/80 p-6 sm:rounded-[30px] sm:p-9"
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
          <div
            key={`${current.id}-${cycleKey}`}
            className="quote-fade-in min-w-0 flex-1"
          >
            <div className="mb-3 flex flex-wrap items-center gap-2.5">
              <span className="eyebrow text-[var(--ink-dark-muted)]">
                Daily Quote
              </span>
              {current.category && (
                <span className="rounded-full bg-[var(--surface-stone)] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-dark)]">
                  {current.category}
                </span>
              )}
            </div>

            <blockquote className="font-editorial text-[22px] leading-[1.3] italic text-[var(--ink-dark)] sm:text-[28px]">
              “{current.text}”
            </blockquote>

            <cite className="mt-3 block font-editorial text-[16px] font-medium not-italic text-[var(--ink-dark-secondary)] sm:text-[17px]">
              — {current.author}
            </cite>
          </div>

          {/* Quiet carousel controls */}
          <div className="flex shrink-0 items-center justify-end gap-1.5 self-end sm:self-end">
            <button
              type="button"
              onClick={goPrev}
              title="Previous quote"
              aria-label="Previous quote"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--surface-cream)] text-[var(--ink-dark)] transition-colors hover:border-[var(--ink-dark)] hover:bg-white"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={1.8} />
            </button>

            <button
              type="button"
              onClick={togglePause}
              title={isPaused ? 'Resume 30s rotation' : 'Pause 30s rotation'}
              aria-label={isPaused ? 'Resume 30s rotation' : 'Pause 30s rotation'}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--surface-cream)] text-[var(--ink-dark)] transition-colors hover:border-[var(--ink-dark)] hover:bg-white"
            >
              {isPaused ? (
                <Play className="h-3.5 w-3.5" strokeWidth={2} />
              ) : (
                <Pause className="h-3.5 w-3.5" strokeWidth={2} />
              )}
            </button>

            <button
              type="button"
              onClick={() => goNext(true)}
              title="Next quote"
              aria-label="Next quote"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--surface-cream)] text-[var(--ink-dark)] transition-colors hover:border-[var(--ink-dark)] hover:bg-white"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={1.8} />
            </button>
          </div>
        </div>

        {/* Subtle 30-second progress hairline */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-[var(--surface-stone)]">
          {!isPaused && (
            <div
              key={cycleKey}
              className="quote-progress-bar h-full w-full bg-[var(--surface-forest)]"
              style={{ animationDuration: `${ROTATE_MS}ms` }}
            />
          )}
        </div>
      </article>
    </section>
  );
}
