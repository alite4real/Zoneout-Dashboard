import { useState } from 'react';
import { Plus, Check, Trash2 } from 'lucide-react';

/**
 * Daily task checklist where every task is automatically persisted to localStorage.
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
    <section className="flex h-full flex-col rounded-2xl border border-[#242c38] bg-[#141921] p-5 sm:p-6">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-medium tracking-wide text-[#e4e9ef]">
            Daily Checklist
          </h2>
          <p className="text-xs text-[#647082]">
            {tasks.length === 0
              ? 'Add a few small wins for today.'
              : `${completedCount} of ${tasks.length} completed`}
          </p>
        </div>

        {completedCount > 0 && (
          <button
            type="button"
            onClick={onClearCompleted}
            className="rounded-lg border border-[#242c38] bg-[#1a202b] px-2.5 py-1 text-xs text-[#8c97a8] transition-colors hover:border-[#323d4e] hover:text-[#e4e9ef]"
          >
            Clear done
          </button>
        )}
      </div>

      {/* Subtle progress bar */}
      {tasks.length > 0 && (
        <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-[#1e2531]">
          <div
            className="h-full rounded-full bg-[#7da39b]/80 transition-all duration-300"
            style={{ width: `${Math.round((completedCount / tasks.length) * 100)}%` }}
          />
        </div>
      )}

      {/* Add task form */}
      <form onSubmit={handleSubmit} className="mb-4 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Write a task and press Enter..."
          aria-label="New task"
          className="flex-1 rounded-xl border border-[#242c38] bg-[#0f1319] px-3.5 py-2.5 text-sm text-[#e4e9ef] placeholder-[#566173] transition-colors focus:border-[#7da39b]/50 focus:outline-none"
        />
        <button
          type="submit"
          disabled={!input.trim()}
          aria-label="Add task"
          className="flex h-10.5 w-10.5 shrink-0 items-center justify-center rounded-xl border border-[#7da39b]/35 bg-[#7da39b]/15 text-[#e4e9ef] transition-colors hover:bg-[#7da39b]/25 disabled:cursor-not-allowed disabled:border-[#242c38] disabled:bg-[#1a202b] disabled:text-[#4e596a]"
        >
          <Plus className="h-4.5 w-4.5" strokeWidth={1.9} />
        </button>
      </form>

      {/* Task list */}
      {tasks.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-[#242c38] bg-[#0f1319]/60 py-10 text-center">
          <p className="text-sm text-[#8c97a8]">Your list is clear.</p>
          <p className="mt-1 text-xs text-[#566173]">
            Check off any task to keep your streak going.
          </p>
        </div>
      ) : (
        <ul className="max-h-72 space-y-2 overflow-y-auto overflow-x-hidden pr-1">
          {tasks.map((task) => (
            <li
              key={task.id}
              className="group flex min-w-0 items-center gap-3 rounded-xl border border-[#242c38] bg-[#0f1319] px-3 py-2.5 transition-colors hover:border-[#2e3847]"
            >
              <button
                type="button"
                onClick={() => onToggleTask(task.id)}
                aria-label={task.completed ? 'Mark task incomplete' : 'Mark task complete'}
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                  task.completed
                    ? 'border-[#7da39b]/60 bg-[#7da39b]/25 text-[#d7e6e2]'
                    : 'border-[#333e4f] bg-transparent hover:border-[#7da39b]/50'
                }`}
              >
                {task.completed && <Check className="h-3.5 w-3.5" strokeWidth={2.4} />}
              </button>

              <button
                type="button"
                onClick={() => onToggleTask(task.id)}
                className={`min-w-0 flex-1 text-left text-sm leading-snug [overflow-wrap:anywhere] transition-colors ${
                  task.completed ? 'text-[#5d6879] line-through' : 'text-[#d8dfe7]'
                }`}
              >
                {task.text}
              </button>

              <button
                type="button"
                onClick={() => onDeleteTask(task.id)}
                aria-label={`Delete task "${task.text}"`}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#7c8899] opacity-85 transition-colors hover:bg-[#1e242e] hover:text-[#b87e7e] sm:opacity-70 sm:group-hover:opacity-100"
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
