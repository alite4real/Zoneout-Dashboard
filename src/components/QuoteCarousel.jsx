import { useState, useEffect, useMemo, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, Quote } from 'lucide-react';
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

/**
 * Calm quote carousel placed right below the branding header.
 * Rotates automatically every 30 seconds in Playfair Display serif font.
 */
export default function QuoteCarousel({ soundEnabled }) {
  const deck = useMemo(() => shuffleQuotes(quotesData.quotes || []), []);
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  // Incrementing cycleKey restarts the 30s timer and progress hairline cleanly.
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
      aria-label="Daily motivational quote"
      className="relative mb-5 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] px-5 py-4 transition-colors sm:mb-6 sm:px-6 sm:py-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-5">
        {/* Quote body */}
        <div
          key={`${current.id}-${cycleKey}`}
          className="quote-fade-in flex min-w-0 flex-1 items-start gap-3"
        >
          <Quote
            className="mt-1 h-4 w-4 shrink-0 text-[var(--accent-focus)] opacity-80"
            strokeWidth={1.75}
            aria-hidden="true"
          />

          <div className="min-w-0 flex-1">
            <blockquote className="font-quote text-[17px] leading-relaxed italic text-[var(--text-primary)] sm:text-[19px]">
              “{current.text}”
            </blockquote>

            <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <cite className="font-quote text-sm font-medium not-italic text-[var(--text-secondary)]">
                — {current.author}
              </cite>
              {current.category && (
                <span className="rounded-md border border-[var(--border)] bg-[var(--bg-inset)] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                  {current.category}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Quiet carousel controls */}
        <div className="flex shrink-0 items-center justify-end gap-1.5 self-end sm:self-center">
          <button
            type="button"
            onClick={goPrev}
            title="Previous quote"
            aria-label="Previous quote"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg-control)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />
          </button>

          <button
            type="button"
            onClick={togglePause}
            title={isPaused ? 'Resume 30s rotation' : 'Pause 30s rotation'}
            aria-label={isPaused ? 'Resume 30s rotation' : 'Pause 30s rotation'}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg-control)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
          >
            {isPaused ? (
              <Play className="h-3.5 w-3.5" strokeWidth={1.9} />
            ) : (
              <Pause className="h-3.5 w-3.5" strokeWidth={1.9} />
            )}
          </button>

          <button
            type="button"
            onClick={() => goNext(true)}
            title="Next quote"
            aria-label="Next quote"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg-control)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
          >
            <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
      </div>

      {/* Subtle 30-second progress hairline along bottom edge */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-[var(--ring-track)]/70">
        {!isPaused && (
          <div
            key={cycleKey}
            className="quote-progress-bar h-full w-full bg-[var(--accent-focus)] opacity-75"
            style={{ animationDuration: `${ROTATE_MS}ms` }}
          />
        )}
      </div>
    </section>
  );
}
