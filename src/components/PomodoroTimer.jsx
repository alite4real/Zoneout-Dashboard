import { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  CheckCircle2,
  X,
} from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { playSoftChime, playClick } from '../utils/sound';

const MODES = [
  { id: 'focus', label: 'Focus', defaultMinutes: 25, accent: 'var(--accent-focus)' },
  { id: 'shortBreak', label: 'Short Break', defaultMinutes: 5, accent: 'var(--accent-break)' },
  { id: 'longBreak', label: 'Long Break', defaultMinutes: 15, accent: 'var(--accent-long)' },
];

function formatClock(totalSeconds) {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Customizable Pomodoro timer with Focus / Short Break / Long Break modes,
 * editable durations & active countdown saved to localStorage.
 */
export default function PomodoroTimer({
  settings,
  onUpdateSettings,
  onFocusComplete,
  todaySessions,
  soundEnabled,
  onToggleSound,
}) {
  const [savedState, setSavedState] = useLocalStorage('zoneout:timer-state', () => ({
    mode: 'focus',
    secondsLeft: settings.focus * 60,
    isRunning: false,
    endTime: null,
  }));

  const [mode, setMode] = useState(() =>
    MODES.some((m) => m.id === savedState.mode) ? savedState.mode : 'focus'
  );
  const [secondsLeft, setSecondsLeft] = useState(() => {
    if (savedState.isRunning && savedState.endTime) {
      return Math.max(0, Math.round((savedState.endTime - Date.now()) / 1000));
    }
    return typeof savedState.secondsLeft === 'number'
      ? Math.max(0, savedState.secondsLeft)
      : settings.focus * 60;
  });
  const [isRunning, setIsRunning] = useState(() => {
    if (savedState.isRunning && savedState.endTime) {
      return savedState.endTime > Date.now();
    }
    return false;
  });
  const [showSettings, setShowSettings] = useState(false);
  const [notice, setNotice] = useState(() =>
    savedState.isRunning && savedState.endTime && savedState.endTime <= Date.now()
      ? savedState.mode === 'focus'
        ? 'Focus session finished while you were away.'
        : 'Break finished while you were away.'
      : ''
  );

  // Target timestamp avoids timer drift when the browser tab is in the background.
  const endTimeRef = useRef(
    savedState.isRunning && savedState.endTime && savedState.endTime > Date.now()
      ? savedState.endTime
      : null
  );
  const completedRef = useRef(false);
  const handledAwayCompletionRef = useRef(false);

  const activeMode = MODES.find((m) => m.id === mode) || MODES[0];
  const totalSeconds = Math.max(1, (settings[mode] || activeMode.defaultMinutes) * 60);
  const progress = Math.min(1, Math.max(0, 1 - secondsLeft / totalSeconds));

  // If a running focus timer expired while the page was closed/reloading, log it once.
  useEffect(() => {
    if (
      handledAwayCompletionRef.current ||
      !savedState.isRunning ||
      !savedState.endTime ||
      savedState.endTime > Date.now()
    ) {
      return;
    }
    handledAwayCompletionRef.current = true;
    if (savedState.mode === 'focus') {
      onFocusComplete();
    }
    setSavedState({
      mode: savedState.mode,
      secondsLeft: 0,
      isRunning: false,
      endTime: null,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Draft values for the Customize form so typing feels smooth.
  const [draft, setDraft] = useState({
    focus: String(settings.focus),
    shortBreak: String(settings.shortBreak),
    longBreak: String(settings.longBreak),
  });

  useEffect(() => {
    setDraft({
      focus: String(settings.focus),
      shortBreak: String(settings.shortBreak),
      longBreak: String(settings.longBreak),
    });
  }, [settings]);

  // Keep browser tab title updated while running.
  useEffect(() => {
    if (isRunning) {
      document.title = `${formatClock(secondsLeft)} · ${activeMode.label} — Zoneout`;
    } else {
      document.title = 'Zoneout Dashboard';
    }
    return () => {
      document.title = 'Zoneout Dashboard';
    };
  }, [isRunning, secondsLeft, activeMode.label]);

  // Keep latest sound preference & toggle handler in refs to avoid restarting effects.
  const soundEnabledRef = useRef(soundEnabled);
  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const toggleRunRef = useRef(null);

  // Core countdown interval.
  useEffect(() => {
    if (!isRunning) {
      endTimeRef.current = null;
      return;
    }

    completedRef.current = false;
    if (!endTimeRef.current || endTimeRef.current <= Date.now()) {
      endTimeRef.current = Date.now() + secondsLeft * 1000;
    }

    // Save the active target timestamp so refreshing resumes smoothly.
    setSavedState({
      mode,
      secondsLeft,
      isRunning: true,
      endTime: endTimeRef.current,
    });

    const tick = () => {
      const remaining = Math.round((endTimeRef.current - Date.now()) / 1000);
      if (remaining <= 0) {
        if (!completedRef.current) {
          completedRef.current = true;
          setSecondsLeft(0);
          setIsRunning(false);
          endTimeRef.current = null;
          setSavedState({
            mode,
            secondsLeft: 0,
            isRunning: false,
            endTime: null,
          });

          if (soundEnabledRef.current) playSoftChime();

          if (mode === 'focus') {
            onFocusComplete();
            setNotice('Focus session complete. Take a calm break when you are ready.');
          } else {
            setNotice('Break finished. Ready to ease back into focus?');
          }
        }
      } else {
        setSecondsLeft(remaining);
      }
    };

    const interval = window.setInterval(tick, 250);
    return () => window.clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning, mode]);

  const handleModeChange = (nextMode) => {
    if (soundEnabledRef.current && nextMode !== mode) playClick();
    const nextSeconds = (settings[nextMode] || 25) * 60;
    endTimeRef.current = null;
    setMode(nextMode);
    setIsRunning(false);
    setNotice('');
    setSecondsLeft(nextSeconds);
    setSavedState({
      mode: nextMode,
      secondsLeft: nextSeconds,
      isRunning: false,
      endTime: null,
    });
  };

  const handleToggleRun = () => {
    if (soundEnabledRef.current) playClick();
    setNotice('');
    if (isRunning) {
      endTimeRef.current = null;
      setIsRunning(false);
      setSavedState({
        mode,
        secondsLeft,
        isRunning: false,
        endTime: null,
      });
      return;
    }

    const startSeconds = secondsLeft === 0 ? totalSeconds : secondsLeft;
    const nextEndTime = Date.now() + startSeconds * 1000;
    endTimeRef.current = nextEndTime;
    setSecondsLeft(startSeconds);
    setIsRunning(true);
    setSavedState({
      mode,
      secondsLeft: startSeconds,
      isRunning: true,
      endTime: nextEndTime,
    });
  };

  toggleRunRef.current = handleToggleRun;

  // Spacebar shortcut to start/pause/resume when not typing or focused on a control.
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.code !== 'Space' && event.key !== ' ') return;
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;

      const target = event.target;
      if (target instanceof HTMLElement) {
        const tag = target.tagName;
        if (
          tag === 'INPUT' ||
          tag === 'TEXTAREA' ||
          tag === 'SELECT' ||
          tag === 'BUTTON' ||
          tag === 'A' ||
          target.isContentEditable ||
          target.getAttribute('role') === 'button'
        ) {
          return;
        }
      }

      event.preventDefault();
      toggleRunRef.current?.();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleReset = () => {
    if (soundEnabledRef.current) playClick();
    endTimeRef.current = null;
    setIsRunning(false);
    setNotice('');
    setSecondsLeft(totalSeconds);
    setSavedState({
      mode,
      secondsLeft: totalSeconds,
      isRunning: false,
      endTime: null,
    });
  };

  const handleSaveSettings = (event) => {
    event.preventDefault();
    const clamp = (val, min, max, fallback) => {
      const parsed = parseInt(val, 10);
      if (Number.isNaN(parsed)) return fallback;
      return Math.min(max, Math.max(min, parsed));
    };

    const updated = {
      focus: clamp(draft.focus, 1, 180, 25),
      shortBreak: clamp(draft.shortBreak, 1, 60, 5),
      longBreak: clamp(draft.longBreak, 1, 90, 15),
    };

    const nextSeconds = updated[mode] * 60;
    if (soundEnabledRef.current) playClick();
    endTimeRef.current = null;
    onUpdateSettings(updated);
    setIsRunning(false);
    setSecondsLeft(nextSeconds);
    setNotice('');
    setShowSettings(false);
    setSavedState({
      mode,
      secondsLeft: nextSeconds,
      isRunning: false,
      endTime: null,
    });
  };

  // SVG progress ring geometry.
  const radius = 92;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <section className="flex h-full flex-col rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-5 transition-colors sm:p-6">
      {/* Top row: heading + quick actions */}
      <div className="mb-5 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-medium tracking-wide text-[var(--text-primary)]">
            Pomodoro Timer
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            {todaySessions === 1
              ? '1 focus session finished today'
              : `${todaySessions} focus sessions finished today`}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleSound}
            title={soundEnabled ? 'Mute sounds & chime' : 'Enable sounds & chime'}
            aria-label={soundEnabled ? 'Mute sounds & chime' : 'Enable sounds & chime'}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg-control)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4" strokeWidth={1.75} />
            ) : (
              <VolumeX className="h-4 w-4" strokeWidth={1.75} />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              if (soundEnabled) playClick();
              setShowSettings((prev) => !prev);
            }}
            title="Customize timer durations"
            aria-label="Customize timer durations"
            className={`flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors ${
              showSettings
                ? 'border-[var(--accent-focus-border)] bg-[var(--accent-focus-soft-alt)] text-[var(--accent-focus-text)]'
                : 'border-[var(--border)] bg-[var(--bg-control)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span className="hidden sm:inline">Customize</span>
          </button>
        </div>
      </div>

      {/* Mode switcher */}
      <div className="mx-auto mb-6 flex w-full max-w-sm rounded-xl border border-[var(--border)] bg-[var(--bg-inset)] p-1 transition-colors">
        {MODES.map((item) => {
          const isActive = item.id === mode;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleModeChange(item.id)}
              className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors sm:text-[13px] ${
                isActive
                  ? 'bg-[var(--bg-active-tab)] text-[var(--text-primary)] shadow-xs'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-hover)]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Circular countdown */}
      <div className="relative mx-auto mb-6 flex h-52 w-52 items-center justify-center sm:h-56 sm:w-56">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 212 212">
          <circle
            cx="106"
            cy="106"
            r={radius}
            fill="none"
            stroke="var(--ring-track)"
            strokeWidth="6"
          />
          <circle
            cx="106"
            cy="106"
            r={radius}
            fill="none"
            stroke={activeMode.accent}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-[stroke-dashoffset] duration-300 ease-out"
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-4xl font-medium tracking-tight text-[var(--text-primary)] tabular-nums sm:text-5xl">
            {formatClock(secondsLeft)}
          </span>
          <span className="mt-1.5 text-xs tracking-wide text-[var(--text-secondary)]">
            {isRunning ? `${activeMode.label} in progress` : activeMode.label}
          </span>
        </div>
      </div>

      {/* Primary controls */}
      <div className="flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={handleToggleRun}
          className="flex h-11 min-w-[136px] items-center justify-center gap-2 rounded-xl border border-[var(--accent-focus-border)] bg-[var(--accent-focus-soft)] px-5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--accent-focus-hover)]"
        >
          {isRunning ? (
            <>
              <Pause className="h-4 w-4" strokeWidth={1.9} />
              Pause
            </>
          ) : (
            <>
              <Play className="h-4 w-4" strokeWidth={1.9} />
              {secondsLeft < totalSeconds && secondsLeft > 0 ? 'Resume' : 'Start'}
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleReset}
          title="Reset timer"
          aria-label="Reset timer"
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-control)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
        >
          <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
        </button>
      </div>

      {/* Quiet keyboard shortcut hint (desktop) */}
      <p className="mt-3 hidden text-center text-[11px] text-[var(--text-muted)] sm:block">
        Press{' '}
        <kbd className="rounded border border-[var(--border)] bg-[var(--bg-inset)] px-1.5 py-0.5 font-sans text-[10px] text-[var(--text-secondary)]">
          Space
        </kbd>{' '}
        to {isRunning ? 'pause' : secondsLeft < totalSeconds && secondsLeft > 0 ? 'resume' : 'start'}
      </p>

      {/* Gentle session-complete notice */}
      {notice && (
        <div className="mt-5 flex items-center justify-between gap-2 rounded-xl border border-[var(--accent-focus-border)] bg-[var(--accent-focus-soft-alt)] px-3.5 py-2.5 text-xs text-[var(--accent-focus-text)]">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--accent-focus)]" />
            {notice}
          </span>
          <button
            type="button"
            onClick={() => setNotice('')}
            aria-label="Dismiss notification"
            className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Collapsible duration customization panel */}
      {showSettings && (
        <form
          onSubmit={handleSaveSettings}
          className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--bg-inset)] p-4 transition-colors"
        >
          <p className="mb-3 text-xs font-medium text-[var(--text-secondary)]">
            Customize durations (minutes)
          </p>
          <div className="grid grid-cols-3 gap-3">
            <label className="flex flex-col gap-1.5 text-xs text-[var(--text-secondary)]">
              <span>Focus</span>
              <input
                type="number"
                min="1"
                max="180"
                value={draft.focus}
                onChange={(e) => setDraft((d) => ({ ...d, focus: e.target.value }))}
                className="rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-2.5 py-2 text-sm text-[var(--text-primary)] tabular-nums focus:border-[var(--accent-focus-border-strong)] focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-xs text-[var(--text-secondary)]">
              <span>Short</span>
              <input
                type="number"
                min="1"
                max="60"
                value={draft.shortBreak}
                onChange={(e) => setDraft((d) => ({ ...d, shortBreak: e.target.value }))}
                className="rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-2.5 py-2 text-sm text-[var(--text-primary)] tabular-nums focus:border-[var(--accent-focus-border-strong)] focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-xs text-[var(--text-secondary)]">
              <span>Long</span>
              <input
                type="number"
                min="1"
                max="90"
                value={draft.longBreak}
                onChange={(e) => setDraft((d) => ({ ...d, longBreak: e.target.value }))}
                className="rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-2.5 py-2 text-sm text-[var(--text-primary)] tabular-nums focus:border-[var(--accent-focus-border-strong)] focus:outline-none"
              />
            </label>
          </div>
          <div className="mt-3.5 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowSettings(false)}
              className="rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-medium text-[var(--text-body)] transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg border border-[var(--accent-focus-border)] bg-[var(--accent-focus-soft)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--accent-focus-hover)]"
            >
              Save lengths
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
