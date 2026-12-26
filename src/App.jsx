import { useCallback } from 'react';
import Header from './components/Header';
import PomodoroTimer from './components/PomodoroTimer';
import StreakCounter from './components/StreakCounter';
import TaskChecklist from './components/TaskChecklist';
import Scratchpad from './components/Scratchpad';
import { useLocalStorage } from './hooks/useLocalStorage';
import { getTodayKey } from './utils/date';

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
 * change automatically to browser localStorage.
 */
export default function App() {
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

  const handleAddTask = useCallback(
    (text) => {
      const newTask = {
        id: createTaskId(),
        text,
        completed: false,
        createdDate: getTodayKey(),
        completedDate: null,
      };
      setTasks((prev) => [newTask, ...prev]);
    },
    [setTasks]
  );

  const handleToggleTask = useCallback(
    (taskId) => {
      const target = tasks.find((task) => task.id === taskId);
      if (!target) return;

      const today = getTodayKey();
      const nextCompleted = !target.completed;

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
    [tasks, setTasks, markTodayActive]
  );

  const handleDeleteTask = useCallback(
    (taskId) => {
      setTasks((prev) => prev.filter((task) => task.id !== taskId));
    },
    [setTasks]
  );

  const handleClearCompleted = useCallback(() => {
    setTasks((prev) => prev.filter((task) => !task.completed));
  }, [setTasks]);

  const handleChangeNotes = useCallback(
    (text) => {
      setNotes({
        text,
        updatedAt: new Date().toISOString(),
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
    <div className="min-h-screen bg-[#0e1116] text-[#e4e9ef]">
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
        <Header />

        <main className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-12">
          {/* Top-left: Pomodoro timer */}
          <div className="lg:col-span-7">
            <PomodoroTimer
              settings={timerSettings}
              onUpdateSettings={setTimerSettings}
              onFocusComplete={handleFocusComplete}
              todaySessions={todaySessions}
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
            <Scratchpad notes={notes} onChangeNotes={handleChangeNotes} />
          </div>
        </main>

        <footer className="mt-8 text-center text-[11px] text-[#556070]">
          All tasks, notes, timer settings, and streaks stay privately in this browser.
        </footer>
      </div>
    </div>
  );
}
