import { useState } from 'react';
import { Check, Eraser } from 'lucide-react';

/**
 * A distraction-free scratchpad that saves every keystroke to localStorage.
 */
export default function Scratchpad({ notes, onChangeNotes }) {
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
    if (!confirmClear) {
      setConfirmClear(true);
      window.setTimeout(() => setConfirmClear(false), 3000);
      return;
    }
    onChangeNotes('');
    setConfirmClear(false);
  };

  return (
    <section className="flex h-full flex-col rounded-2xl border border-[#242c38] bg-[#141921] p-5 sm:p-6">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-medium tracking-wide text-[#e4e9ef]">
            Scratchpad
          </h2>
          <p className="text-xs text-[#647082]">
            Quick thoughts, links, or reminders.
          </p>
        </div>

        {notes.text && (
          <button
            type="button"
            onClick={handleClearClick}
            className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs transition-colors ${
              confirmClear
                ? 'border-[#b87e7e]/45 bg-[#b87e7e]/15 text-[#d9b2b2]'
                : 'border-[#242c38] bg-[#1a202b] text-[#8c97a8] hover:border-[#323d4e] hover:text-[#e4e9ef]'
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
        className="w-full flex-1 resize-none rounded-xl border border-[#242c38] bg-[#0f1319] p-3.5 text-sm leading-relaxed text-[#d8dfe7] placeholder-[#566173] transition-colors focus:border-[#7da39b]/50 focus:outline-none"
      />

      {/* Footer metadata */}
      <div className="mt-3 flex items-center justify-between text-[11px] text-[#647082]">
        <span className="tabular-nums">
          {wordCount} {wordCount === 1 ? 'word' : 'words'} · {notes.text.length} chars
        </span>
        <span className="flex items-center gap-1 text-[#7da39b]/90">
          <Check className="h-3 w-3" />
          {formattedUpdated ? `Saved at ${formattedUpdated}` : 'Auto-saved locally'}
        </span>
      </div>
    </section>
  );
}
