import { Moon, Sun, Flame } from 'lucide-react';
import { getReadableToday } from '../utils/date';

const THEMES = [
  { id: 'slate', label: 'Slate', icon: Moon, iconClass: '' },
  { id: 'honey', label: 'Honey', icon: Sun, iconClass: 'text-[var(--accent-streak)]' },
  { id: 'amber', label: 'Amber', icon: Flame, iconClass: 'text-[var(--accent-focus)]' },
];

/**
 * Top bar displaying the Zoneout Dashboard logo, tagline, today's date,
 * and the 3-way theme switcher (Slate / Honey / Amber).
 */
export default function Header({ theme, onChangeTheme }) {
  const todayLabel = getReadableToday();
  const activeTheme = theme === 'honey' || theme === 'amber' ? theme : 'slate';

  return (
    <header className="mb-6 flex flex-col gap-3 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col gap-1">
        <img
          src="/logo.png"
          alt="Zoneout Dashboard"
          className="brand-logo h-11 w-auto self-start object-contain transition-[filter] duration-200 sm:h-13"
        />
        <p className="text-xs text-[var(--text-secondary)] sm:text-sm">
          A quiet space for steady focus. Saved locally in your browser.
        </p>
      </div>

      {/* Right side: Date + 3-way theme switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 sm:justify-end sm:gap-3">
        <p className="text-xs font-medium tracking-wide text-[var(--text-secondary)] sm:text-sm">
          {todayLabel}
        </p>

        <div
          role="group"
          aria-label="Choose dashboard theme"
          className="inline-flex items-center gap-0.5 rounded-xl border border-[var(--border)] bg-[var(--bg-inset)] p-1 transition-colors"
        >
          {THEMES.map(({ id, label, icon: Icon, iconClass }) => {
            const isActive = activeTheme === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onChangeTheme(id)}
                aria-pressed={isActive}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-[var(--bg-active-tab)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-hover)]'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${iconClass}`} strokeWidth={1.8} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
