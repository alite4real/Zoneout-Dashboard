import { useState, useEffect, useMemo, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import quotesData from '../data/quotes.json';
import { getReadableToday } from '../utils/date';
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

/**
 * Editorial Warm Cream hero band with oversized Newsreader display typography
 * and the 182-quote carousel rotating smoothly every 30 seconds.
 */
export default function QuoteCarousel({ soundEnabled }) {
  const todayLabel = getReadableToday();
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
      {/* Hero eyebrow + display serif headline */}
      <div className="mb-8 max-w-3xl sm:mb-10">
        <p className="eyebrow mb-4 text-[var(--ink-dark-muted)]">
          {todayLabel} · Private &amp; local-first
        </p>
        <h1 className="font-editorial text-[46px] leading-[1.05] font-normal tracking-[-0.025em] text-[var(--ink-dark)] sm:text-[62px] lg:text-[72px]">
          Make space for{' '}
          <em className="italic font-normal">steady focus.</em>
        </h1>
        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[var(--ink-dark-secondary)] sm:text-[17px]">
          A calm daily workspace with a customizable timer, checklist, scratchpad, and streak tracker — saved quietly inside your browser.
        </p>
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
