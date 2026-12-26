import { MoonStar } from 'lucide-react';
import { getReadableToday } from '../utils/date';

/**
 * Top bar displaying the app title, a quiet tagline, and today's date.
 */
export default function Header() {
  const todayLabel = getReadableToday();

  return (
    <header className="mb-6 flex flex-col gap-2 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#242c38] bg-[#141921] text-[#7da39b]">
          <MoonStar className="h-5 w-5" strokeWidth={1.75} />
        </div>
        <div>
          <h1 className="text-xl font-medium tracking-tight text-[#e4e9ef] sm:text-2xl">
            Zoneout Dashboard
          </h1>
          <p className="text-xs text-[#8c97a8] sm:text-sm">
            A quiet space for steady focus. Saved locally in your browser.
          </p>
        </div>
      </div>

      <p className="text-xs font-medium tracking-wide text-[#8c97a8] sm:text-sm">
        {todayLabel}
      </p>
    </header>
  );
}
