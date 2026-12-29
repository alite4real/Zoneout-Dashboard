import { useState } from 'react';
import { Check, Eraser } from 'lucide-react';
import { playClick } from '../utils/sound';

/**
 * Tactile Warm Amber Scratchpad card on the Deep Charcoal band.
 * Gently tilted on desktop and straightens smoothly on hover.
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
    <section
      id="notes"
      className="tactile-tilt-right flex h-full flex-col rounded-[28px] border border-[var(--ink-dark)] bg-[var(--surface-amber)] p-6 text-[var(--ink-dark)] shadow-[var(--shadow-card)] sm:rounded-[32px] sm:p-9"
    >
      {/* Header */}
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <p className="eyebrow text-[var(--ink-dark)]/80">Scratchpad</p>
          <h2 className="mt-1 font-editorial text-[28px] leading-[1.12] font-normal text-[var(--ink-dark)] sm:text-[32px]">
            Quick <em className="italic font-normal">thoughts</em>
          </h2>
          <p className="mt-1 text-[13px] text-[var(--ink-dark)]/80">
            Jot links, ideas, or reminders as you go.
          </p>
        </div>

        {notes.text && (
          <button
            type="button"
            onClick={handleClearClick}
            className={`flex shrink-0 items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
              confirmClear
                ? 'border-[var(--ink-dark)] bg-[var(--ink-dark)] text-[var(--surface-cream)]'
                : 'border-[var(--ink-dark)]/30 bg-[var(--surface-amber-inset)] text-[var(--ink-dark)] hover:border-[var(--ink-dark)]'
            }`}
          >
            <Eraser className="h-3 w-3" />
            <span>{confirmClear ? 'Confirm clear' : 'Clear'}</span>
          </button>
        )}
      </div>

      {/* Warm ivory writing surface for comfortable long reading/typing */}
      <textarea
        value={notes.text}
        onChange={(e) => {
          setConfirmClear(false);
          onChangeNotes(e.target.value);
        }}
        placeholder="Jot down anything on your mind..."
        aria-label="Quick scratchpad notes"
        rows={8}
        className="w-full flex-1 resize-none rounded-[20px] border border-[var(--ink-dark)]/20 bg-[var(--surface-amber-inset)] p-4 text-[15px] leading-relaxed text-[var(--ink-dark)] placeholder-[#6c5b3e] transition-colors focus:border-[var(--ink-dark)] focus:outline-none"
      />

      {/* Footer metadata */}
      <div className="mt-4 flex items-center justify-between text-xs font-medium text-[var(--ink-dark)]/85">
        <span className="tabular-nums">
          {wordCount} {wordCount === 1 ? 'word' : 'words'} · {notes.text.length} chars
        </span>
        <span className="flex items-center gap-1">
          <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
          {notes.text.length > 0 && formattedUpdated
            ? `Saved at ${formattedUpdated}`
            : 'Auto-saved locally'}
        </span>
      </div>
    </section>
  );
}
