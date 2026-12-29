import { useCallback, useRef, useState } from 'react';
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
 * Main editorial-modern stacked-sheet layout:
 * Cream (Navbar + Hero Quote) -> Forest Green (Timer + Streak Bento)
 * -> Charcoal (Tilted Checklist + Scratchpad) -> Cream (Footer).
 */
export default function App() {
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

  // Synced snapshot from PomodoroTimer so the floating navbar stays live.
  const timerControlRef = useRef(null);
  const [timerView, setTimerView] = useState({ mode: 'focus', isRunning: false });

  const handleTimerSync = useCallback((next) => {
    setTimerView((prev) =>
      prev.mode === next.mode && prev.isRunning === next.isRunning ? prev : next
    );
  }, []);

  const handleNavToggleTimer = useCallback(() => {
    timerControlRef.current?.toggle();
  }, []);

  const handleNavSelectMode = useCallback((nextMode) => {
    timerControlRef.current?.selectMode(nextMode);
  }, []);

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

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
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
    <div className="min-h-screen bg-[var(--surface-cream)] text-[var(--ink-dark)]">
      {/* Sheet 1: Warm Cream — Floating navbar & hero quote carousel */}
      <div className="bg-[var(--surface-cream)]">
        <Header
          timerMode={timerView.mode}
          isTimerRunning={timerView.isRunning}
          onSelectMode={handleNavSelectMode}
          onToggleTimer={handleNavToggleTimer}
        />
        <QuoteCarousel soundEnabled={soundEnabled} />
      </div>

      {/* Sheet 2: Deep Forest Green — Focus Timer & Streak KPI bento grid */}
      <section
        id="focus"
        className="sheet-section z-10 -mt-8 bg-[var(--surface-forest)] pb-20 pt-12 text-[var(--ink-light)] sm:-mt-11 sm:pb-28 sm:pt-16"
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="mb-8 max-w-2xl sm:mb-10">
            <p className="eyebrow text-[var(--ink-light-muted)]">
              Session &amp; Momentum
            </p>
            <h2 className="mt-2 font-editorial text-[36px] leading-[1.08] font-normal tracking-[-0.02em] text-[var(--ink-light)] sm:text-[48px]">
              One session at a time,{' '}
              <em className="italic font-normal">every day.</em>
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:gap-6 min-[900px]:grid-cols-12">
            <div className="min-[900px]:col-span-7">
              <PomodoroTimer
                settings={timerSettings}
                onUpdateSettings={setTimerSettings}
                onFocusComplete={handleFocusComplete}
                todaySessions={todaySessions}
                soundEnabled={soundEnabled}
                onToggleSound={handleToggleSound}
                onTimerSync={handleTimerSync}
                controlRef={timerControlRef}
              />
            </div>

            <div className="min-[900px]:col-span-5">
              <StreakCounter
                completedDates={completedDates}
                completedTasksToday={completedTasksToday}
                todaySessions={todaySessions}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Sheet 3: Deep Charcoal — Tactile Checklist & Scratchpad cards */}
      <section
        id="workspace"
        className="sheet-section z-20 -mt-8 bg-[var(--surface-charcoal)] pb-20 pt-12 text-[var(--ink-light)] sm:-mt-11 sm:pb-28 sm:pt-16"
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="mb-8 max-w-2xl sm:mb-12">
            <p className="eyebrow text-[var(--ink-charcoal-secondary)]">
              Daily Workspace
            </p>
            <h2 className="mt-2 font-editorial text-[36px] leading-[1.08] font-normal tracking-[-0.02em] text-[var(--ink-light)] sm:text-[48px]">
              Capture what matters,{' '}
              <em className="italic font-normal">drop the noise.</em>
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:gap-8 min-[900px]:grid-cols-12">
            <div className="min-[900px]:col-span-7">
              <TaskChecklist
                tasks={tasks}
                onAddTask={handleAddTask}
                onToggleTask={handleToggleTask}
                onDeleteTask={handleDeleteTask}
                onClearCompleted={handleClearCompleted}
              />
            </div>

            <div className="min-[900px]:col-span-5">
              <Scratchpad
                notes={notes}
                onChangeNotes={handleChangeNotes}
                soundEnabled={soundEnabled}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Sheet 4: Warm Cream — Editorial Footer */}
      <footer className="sheet-section z-30 -mt-8 bg-[var(--surface-cream)] pb-14 pt-12 text-[var(--ink-dark)] sm:-mt-11 sm:pb-16 sm:pt-16">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-4 px-4 text-center sm:px-6">
          <p className="eyebrow text-[var(--ink-dark-muted)]">Zoneout Dashboard</p>

          <p className="flex items-center justify-center gap-1.5 text-[15px] text-[var(--ink-dark-secondary)]">
            <span>Made with</span>
            <Heart
              className="h-4 w-4 text-[var(--surface-amber)]"
              strokeWidth={2}
              fill="currentColor"
              aria-hidden="true"
            />
            <span>by</span>
            <span className="font-semibold text-[var(--ink-dark)]">
              alitebydefault
            </span>
          </p>

          <p className="text-[13px] text-[var(--ink-dark-secondary)]">
            Made using Freedom of Code — zero servers harmed, 100% locally brewed vibes.
          </p>

          <p className="text-xs text-[var(--ink-dark-muted)]">
            All tasks, notes, timer settings, and streaks stay privately in this browser.
          </p>
        </div>
      </footer>
    </div>
  );
}
