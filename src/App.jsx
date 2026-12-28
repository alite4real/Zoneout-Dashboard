import { useCallback, useEffect } from 'react';
import { Heart } from 'lucide-react';
import Header from './components/Header';
import QuoteCarousel from './components/QuoteCarousel';
import PomodoroTimer from './components/PomodoroTimer';
import StreakCounter from './components/StreakCounter';
import TaskChecklist from './components/TaskChecklist';
import Scratchpad from './components/Scratchpad';
import { useLocalStorage } from './hooks/useLocalStorage';
import { getTodayKey } from './utils/date';
import { playClick, playCheck } from './utils/sound';

const DEFAULT_TIMER_SETTINGS = {
  focus: 25,
  shortBreak: 5,
  longBreak: 15,
};

const DEFAULT_NOTES = {
  text: '',
  updatedAt: null,
};

/** Generates a simple unique ID for each task. */
function createTaskId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Main dashboard layout that connects all four features and persists every
 * change (including theme and sound preference) automatically to localStorage.
 */
export default function App() {
  const [theme, setTheme] = useLocalStorage('zoneout:theme', 'slate');
  const [soundEnabled, setSoundEnabled] = useLocalStorage('zoneout:sound-enabled', true);
  const [tasks, setTasks] = useLocalStorage('zoneout:tasks', []);
  const [notes, setNotes] = useLocalStorage('zoneout:notes', DEFAULT_NOTES);
  const [timerSettings, setTimerSettings] = useLocalStorage(
    'zoneout:timer-settings',
    DEFAULT_TIMER_SETTINGS
  );
  const [sessionsByDate, setSessionsByDate] = useLocalStorage(
    'zoneout:sessions',
    {}
  );
  const [completedDates, setCompletedDates] = useLocalStorage(
    'zoneout:streak-dates',
    []
  );

  // Sync the chosen theme onto <html> so CSS variables update everywhere.
  useEffect(() => {
    const safeTheme =
      theme === 'honey' || theme === 'amber' ? theme : 'slate';
    document.documentElement.dataset.theme = safeTheme;
  }, [theme]);

  const todayKey = getTodayKey();
  const todaySessions = sessionsByDate[todayKey] || 0;
  const completedTasksToday = tasks.filter(
    (task) => task.completed && task.completedDate === todayKey
  ).length;

  /** Records today as an active day in the streak counter (without duplicates). */
  const markTodayActive = useCallback(() => {
    const today = getTodayKey();
    setCompletedDates((prev) => (prev.includes(today) ? prev : [...prev, today]));
  }, [setCompletedDates]);

  const handleChangeTheme = useCallback(
    (nextTheme) => {
      if (soundEnabled && nextTheme !== theme) playClick();
      setTheme(nextTheme);
    },
    [soundEnabled, theme, setTheme]
  );

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      // Play a gentle confirmation click when turning sound ON.
      if (next) playClick();
      return next;
    });
  }, [setSoundEnabled]);

  const handleAddTask = useCallback(
    (text) => {
      if (soundEnabled) playClick();
      const newTask = {
        id: createTaskId(),
        text,
        completed: false,
        createdDate: getTodayKey(),
        completedDate: null,
      };
      setTasks((prev) => [newTask, ...prev]);
    },
    [soundEnabled, setTasks]
  );

  const handleToggleTask = useCallback(
    (taskId) => {
      const target = tasks.find((task) => task.id === taskId);
      if (!target) return;

      const today = getTodayKey();
      const nextCompleted = !target.completed;

      if (soundEnabled) {
        if (nextCompleted) {
          playCheck();
        } else {
          playClick();
        }
      }

      setTasks((prev) =>
        prev.map((task) =>
          task.id === taskId
            ? {
                ...task,
                completed: nextCompleted,
                completedDate: nextCompleted ? today : null,
              }
            : task
        )
      );

      if (nextCompleted) {
        markTodayActive();
      }
    },
    [tasks, soundEnabled, setTasks, markTodayActive]
  );

  const handleDeleteTask = useCallback(
    (taskId) => {
      if (soundEnabled) playClick();
      setTasks((prev) => prev.filter((task) => task.id !== taskId));
    },
    [soundEnabled, setTasks]
  );

  const handleClearCompleted = useCallback(() => {
    if (soundEnabled) playClick();
    setTasks((prev) => prev.filter((task) => !task.completed));
  }, [soundEnabled, setTasks]);

  const handleChangeNotes = useCallback(
    (text) => {
      setNotes({
        text,
        updatedAt: text.length > 0 ? new Date().toISOString() : null,
      });
    },
    [setNotes]
  );

  const handleFocusComplete = useCallback(() => {
    const today = getTodayKey();
    setSessionsByDate((prev) => ({
      ...prev,
      [today]: (prev[today] || 0) + 1,
    }));
    markTodayActive();
  }, [setSessionsByDate, markTodayActive]);

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)] transition-colors duration-200">
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
        <Header theme={theme} onChangeTheme={handleChangeTheme} />

        <QuoteCarousel soundEnabled={soundEnabled} />

        <main className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-12">
          {/* Top-left: Pomodoro timer */}
          <div className="lg:col-span-7">
            <PomodoroTimer
              settings={timerSettings}
              onUpdateSettings={setTimerSettings}
              onFocusComplete={handleFocusComplete}
              todaySessions={todaySessions}
              soundEnabled={soundEnabled}
              onToggleSound={handleToggleSound}
            />
          </div>

          {/* Top-right: Daily streak counter */}
          <div className="lg:col-span-5">
            <StreakCounter
              completedDates={completedDates}
              completedTasksToday={completedTasksToday}
              todaySessions={todaySessions}
            />
          </div>

          {/* Bottom-left: Daily task checklist */}
          <div className="lg:col-span-7">
            <TaskChecklist
              tasks={tasks}
              onAddTask={handleAddTask}
              onToggleTask={handleToggleTask}
              onDeleteTask={handleDeleteTask}
              onClearCompleted={handleClearCompleted}
            />
          </div>

          {/* Bottom-right: Quick scratchpad */}
          <div className="lg:col-span-5">
            <Scratchpad
              notes={notes}
              onChangeNotes={handleChangeNotes}
              soundEnabled={soundEnabled}
            />
          </div>
        </main>

        <footer className="mt-10 flex flex-col items-center gap-2 border-t border-[var(--border)] pt-6 text-center">
          <div className="space-y-1 text-xs text-[var(--text-secondary)]">
            <p className="flex items-center justify-center gap-1.5">
              <span>Made with</span>
              <Heart
                className="h-3.5 w-3.5 text-[var(--accent-streak)]"
                strokeWidth={2}
                fill="currentColor"
                aria-hidden="true"
              />
              <span>by</span>
              <span className="font-medium text-[var(--text-primary)]">
                alitebydefault
              </span>
            </p>
            <p className="text-[11px] text-[var(--text-muted)]">
              Made using Freedom of Code — zero servers harmed, 100% locally brewed vibes.
            </p>
          </div>

          <p className="text-[11px] text-[var(--text-faint)]">
            All tasks, notes, timer settings, and streaks stay privately in this browser.
          </p>
        </footer>
      </div>
    </div>
  );
}
