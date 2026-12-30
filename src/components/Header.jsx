import { Play, Pause } from 'lucide-react';

/**
 * Detached floating pill navbar styled in Warm Cream with clean anchor links
 * and the Soft Lavender primary CTA. Single compact row on desktop and phone.
 */
export default function Header({ isTimerRunning, onToggleTimer }) {
  const handleCtaClick = () => {
    onToggleTimer();
    const el = document.getElementById('focus');
    if (el && !isTimerRunning) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="anim-nav sticky top-3 z-40 px-4 pt-3 sm:top-4 sm:px-6 sm:pt-4">
      <header className="mx-auto flex max-w-5xl items-center justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-cream)]/95 px-4 py-2.5 shadow-[var(--shadow-nav)] transition-shadow duration-300 sm:px-5">
        {/* Brand logo */}
        <a
          href="#top"
          aria-label="Zoneout Dashboard home"
          className="flex shrink-0 items-center transition-opacity duration-200 hover:opacity-75"
        >
          <img
            src="/logo.png"
            alt="Zoneout Dashboard"
            className="brand-logo h-7 w-auto object-contain sm:h-8"
          />
        </a>

        {/* Clean anchor links (desktop) */}
        <nav
          aria-label="Dashboard sections"
          className="hidden items-center gap-6 text-[14px] font-medium text-[var(--ink-dark-secondary)] md:flex"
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
        <button
          type="button"
          onClick={handleCtaClick}
          className="btn-lavender flex h-9 shrink-0 items-center gap-1.5 rounded-xl px-3.5 text-[13px] font-semibold whitespace-nowrap"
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
      </header>
    </div>
  );
}
