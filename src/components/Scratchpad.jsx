import { useState } from 'react';
import { Check, Eraser } from 'lucide-react';
import { playClick } from '../utils/sound';

/**
 * A distraction-free scratchpad that saves every keystroke to localStorage.
 */
export default function Scratchpad({ notes, onChangeNotes, soundEnabled }) {
  const [confirmClear, setConfirmClear] = useState(false);

  const wordCount = notes.text.trim()
    ? notes.text.trim().split(/\s+/).length
    : 0;

  const formattedUpdated = notes.updatedAt
    ? new Date(notes.updatedAt).toLocaleTimeString(undefined, {
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  const handleClearClick = () => {
    if (!notes.text) return;
    if (soundEnabled) playClick();
    if (!confirmClear) {
      setConfirmClear(true);
      window.setTimeout(() => setConfirmClear(false), 3000);
      return;
    }
    onChangeNotes('');
    setConfirmClear(false);
  };

  return (
    <section className="flex h-full flex-col rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-5 transition-colors sm:p-6">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-medium tracking-wide text-[var(--text-primary)]">
            Scratchpad
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            Quick thoughts, links, or reminders.
          </p>
        </div>

        {notes.text && (
          <button
            type="button"
            onClick={handleClearClick}
            className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs transition-colors ${
              confirmClear
                ? 'border-[var(--danger-border)] bg-[var(--danger-soft)] text-[var(--danger-text)]'
                : 'border-[var(--border)] bg-[var(--bg-control)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Eraser className="h-3 w-3" />
            <span>{confirmClear ? 'Click again to clear' : 'Clear'}</span>
          </button>
        )}
      </div>

      {/* Text area */}
      <textarea
        value={notes.text}
        onChange={(e) => {
          setConfirmClear(false);
          onChangeNotes(e.target.value);
        }}
        placeholder="Jot down anything on your mind..."
        aria-label="Quick scratchpad notes"
        rows={9}
        className="w-full flex-1 resize-none rounded-xl border border-[var(--border)] bg-[var(--bg-inset)] p-3.5 text-sm leading-relaxed text-[var(--text-body)] placeholder-[var(--text-placeholder)] transition-colors focus:border-[var(--accent-focus-border-strong)] focus:outline-none"
      />

      {/* Footer metadata */}
      <div className="mt-3 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
        <span className="tabular-nums">
          {wordCount} {wordCount === 1 ? 'word' : 'words'} · {notes.text.length} chars
        </span>
        <span className="flex items-center gap-1 text-[var(--accent-focus)]">
          <Check className="h-3 w-3" />
          {notes.text.length > 0 && formattedUpdated
            ? `Saved at ${formattedUpdated}`
            : 'Auto-saved locally'}
        </span>
      </div>
    </section>
  );
}
