import { useState } from 'react';
import { Plus, Check, Trash2 } from 'lucide-react';

/**
 * Tactile Warm Cream Daily Checklist card on the Deep Charcoal band.
 * Gently tilted on desktop and straightens smoothly on hover.
 */
export default function TaskChecklist({
  tasks,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onClearCompleted,
}) {
  const [input, setInput] = useState('');

  const completedCount = tasks.filter((task) => task.completed).length;

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    onAddTask(trimmed);
    setInput('');
  };

  return (
    <section className="tactile-tilt-left flex h-full flex-col rounded-[28px] border border-[var(--border-subtle)] bg-[var(--surface-cream)] p-6 text-[var(--ink-dark)] shadow-[var(--shadow-card)] sm:rounded-[32px] sm:p-9">
      {/* Header */}
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <p className="eyebrow text-[var(--ink-dark-muted)]">Daily Checklist</p>
          <h2 className="mt-1 font-editorial text-[28px] leading-[1.12] font-normal text-[var(--ink-dark)] sm:text-[32px]">
            Small <em className="italic font-normal">wins</em> today
          </h2>
          <p className="mt-1 text-[13px] text-[var(--ink-dark-secondary)]">
            {tasks.length === 0
              ? 'Add a few calm priorities to knock out.'
              : `${completedCount} of ${tasks.length} completed`}
          </p>
        </div>

        {completedCount > 0 && (
          <button
            type="button"
            onClick={onClearCompleted}
            className="shrink-0 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-stone)] px-3 py-1.5 text-xs font-medium text-[var(--ink-dark)] transition-colors hover:border-[var(--ink-dark)]"
          >
            Clear done
          </button>
        )}
      </div>

      {/* Progress bar */}
      {tasks.length > 0 && (
        <div className="mb-5 h-2 w-full overflow-hidden rounded-full bg-[var(--surface-stone)]">
          <div
            className="h-full rounded-full bg-[var(--surface-forest)] transition-all duration-300"
            style={{ width: `${Math.round((completedCount / tasks.length) * 100)}%` }}
          />
        </div>
      )}

      {/* Add task form */}
      <form onSubmit={handleSubmit} className="mb-5 flex gap-2.5">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Write a task and press Enter..."
          aria-label="New task"
          className="flex-1 rounded-2xl border border-[var(--border-subtle)] bg-white px-4 py-2.5 text-[15px] text-[var(--ink-dark)] placeholder-[#727267] transition-colors focus:border-[var(--ink-dark)] focus:outline-none"
        />
        <button
          type="submit"
          disabled={!input.trim()}
          aria-label="Add task"
          className="btn-lavender flex h-11.5 w-11.5 shrink-0 items-center justify-center rounded-2xl disabled:cursor-not-allowed disabled:border-[var(--border-subtle)] disabled:bg-[var(--surface-stone)] disabled:text-[#78786e]"
        >
          <Plus className="h-5 w-5" strokeWidth={2} />
        </button>
      </form>

      {/* Task list */}
      {tasks.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-[20px] border border-dashed border-[var(--border-subtle)] bg-[var(--surface-cream-soft)] py-12 text-center">
          <p className="font-editorial text-[20px] italic text-[var(--ink-dark-secondary)]">
            Your list is clear.
          </p>
          <p className="mt-1 text-xs text-[var(--ink-dark-muted)]">
            Check off any task to keep your streak going.
          </p>
        </div>
      ) : (
        <ul className="max-h-72 space-y-2.5 overflow-y-auto overflow-x-hidden pr-1">
          {tasks.map((task) => (
            <li
              key={task.id}
              className="anim-task-pop group flex min-w-0 items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-white px-3.5 py-3 transition-colors hover:border-[var(--ink-dark)]/40"
            >
              <button
                type="button"
                onClick={() => onToggleTask(task.id)}
                aria-label={task.completed ? 'Mark task incomplete' : 'Mark task complete'}
                className={`flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                  task.completed
                    ? 'border-[var(--ink-dark)] bg-[var(--surface-lavender)] text-[var(--ink-dark)]'
                    : 'border-[var(--ink-dark)]/40 bg-transparent hover:border-[var(--ink-dark)]'
                }`}
              >
                {task.completed && (
                  <Check className="anim-check-pop h-3.5 w-3.5" strokeWidth={2.5} />
                )}
              </button>

              <button
                type="button"
                onClick={() => onToggleTask(task.id)}
                className={`min-w-0 flex-1 text-left text-[15px] leading-snug [overflow-wrap:anywhere] transition-colors ${
                  task.completed
                    ? 'text-[var(--ink-dark-muted)] line-through'
                    : 'text-[var(--ink-dark)]'
                }`}
              >
                {task.text}
              </button>

              <button
                type="button"
                onClick={() => onDeleteTask(task.id)}
                aria-label={`Delete task "${task.text}"`}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[var(--ink-dark-muted)] opacity-85 transition-colors hover:bg-[var(--danger-bg)] hover:text-[var(--danger-ink)] sm:opacity-75 sm:group-hover:opacity-100"
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.8} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
