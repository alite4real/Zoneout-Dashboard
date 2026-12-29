import { Play, Pause } from 'lucide-react';

const NAV_MODES = [
  { id: 'focus', label: 'Focus' },
  { id: 'shortBreak', label: 'Short' },
  { id: 'longBreak', label: 'Long' },
];

/**
 * Detached floating pill navbar styled in Warm Cream with a muted stone
 * segmented switcher and Soft Lavender primary CTA.
 */
export default function Header({
  timerMode,
  isTimerRunning,
  onSelectMode,
  onToggleTimer,
}) {
  const handleCtaClick = () => {
    onToggleTimer();
    const el = document.getElementById('focus');
    if (el && !isTimerRunning) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="sticky top-3 z-40 px-4 pt-3 sm:top-4 sm:px-6 sm:pt-4">
      <header className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-cream)]/95 px-4 py-2.5 shadow-[var(--shadow-nav)] sm:flex-nowrap sm:gap-4 sm:px-5">
        {/* Brand logo */}
        <a
          href="#top"
          aria-label="Zoneout Dashboard home"
          className="flex shrink-0 items-center"
        >
          <img
            src="/logo.png"
            alt="Zoneout Dashboard"
            className="brand-logo h-8 w-auto object-contain sm:h-9"
          />
        </a>

        {/* Clean anchor links (desktop) */}
        <nav
          aria-label="Dashboard sections"
          className="hidden items-center gap-5 text-[14px] font-medium text-[var(--ink-dark-secondary)] md:flex"
        >
          <a href="#focus" className="transition-colors hover:text-[var(--ink-dark)]">
            Focus
          </a>
          <a href="#workspace" className="transition-colors hover:text-[var(--ink-dark)]">
            Tasks
          </a>
          <a href="#notes" className="transition-colors hover:text-[var(--ink-dark)]">
            Notes
          </a>
        </nav>

        {/* Primary Soft Lavender CTA */}
        <div className="flex items-center gap-2 sm:order-last">
          <button
            type="button"
            onClick={handleCtaClick}
            className="btn-lavender flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-[13px] font-semibold whitespace-nowrap"
          >
            {isTimerRunning ? (
              <>
                <Pause className="h-3.5 w-3.5" strokeWidth={2.2} />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" strokeWidth={2.2} />
                <span>Start Focus</span>
              </>
            )}
          </button>
        </div>

        {/* Segmented pill switcher for timer modes */}
        <div
          role="group"
          aria-label="Quick timer mode switcher"
          className="flex w-full items-center rounded-full bg-[var(--surface-stone)] p-1 sm:w-auto"
        >
          {NAV_MODES.map(({ id, label }) => {
            const isActive = timerMode === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectMode(id)}
                aria-pressed={isActive}
                className={`flex-1 rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap transition-all sm:flex-none ${
                  isActive
                    ? 'bg-white text-[var(--ink-dark)] shadow-xs'
                    : 'text-[var(--ink-dark-secondary)] hover:text-[var(--ink-dark)]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </header>
    </div>
  );
}
