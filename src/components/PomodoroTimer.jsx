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
  { id: 'focus', label: 'Focus', defaultMinutes: 25, accent: '#EEDBFF' },
  { id: 'shortBreak', label: 'Short Break', defaultMinutes: 5, accent: '#FF9F43' },
  { id: 'longBreak', label: 'Long Break', defaultMinutes: 15, accent: '#D8E7E1' },
];

function formatClock(totalSeconds) {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Translucent-bordered Pomodoro Timer bento card rendered on the
 * Deep Forest Green sheet. All state persists cleanly in localStorage.
 */
export default function PomodoroTimer({
  settings,
  onUpdateSettings,
  onFocusComplete,
  todaySessions,
  soundEnabled,
  onToggleSound,
  onTimerSync,
  controlRef,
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

  // Sync running state upward so the floating navbar CTA stays in sync.
  useEffect(() => {
    onTimerSync?.(isRunning);
  }, [isRunning, onTimerSync]);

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

  // Expose lightweight imperative trigger for the floating navbar CTA.
  useEffect(() => {
    if (!controlRef) return;
    controlRef.current = {
      toggle: () => toggleRunRef.current?.(),
    };
  }, [controlRef]);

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
  const radius = 94;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <section className="flex h-full flex-col rounded-[28px] border border-[var(--border-forest)] bg-[var(--surface-forest-card)] p-6 text-[var(--ink-light)] sm:rounded-[32px] sm:p-9">
      {/* Top row: eyebrow + quick actions */}
      <div className="mb-6 flex items-start justify-between gap-3">
        <div>
          <p className="eyebrow text-[var(--ink-light-muted)]">Focus Timer</p>
          <p className="mt-1.5 text-[14px] text-[var(--ink-light-secondary)]">
            {todaySessions === 1
              ? '1 focus session finished today'
              : `${todaySessions} focus sessions finished today`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleSound}
            title={soundEnabled ? 'Mute sounds & chime' : 'Enable sounds & chime'}
            aria-label={soundEnabled ? 'Mute sounds & chime' : 'Enable sounds & chime'}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-forest)] bg-[var(--surface-forest-inset)] text-[var(--ink-light)] transition-colors hover:border-[var(--border-forest-strong)]"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4" strokeWidth={1.8} />
            ) : (
              <VolumeX className="h-4 w-4" strokeWidth={1.8} />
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
            className={`flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium transition-colors ${
              showSettings
                ? 'border-[var(--ink-dark)] bg-[var(--surface-lavender)] text-[var(--ink-dark)]'
                : 'border-[var(--border-forest)] bg-[var(--surface-forest-inset)] text-[var(--ink-light)] hover:border-[var(--border-forest-strong)]'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.8} />
            <span className="hidden sm:inline">Customize</span>
          </button>
        </div>
      </div>

      {/* Rounded-full mode switcher */}
      <div className="mx-auto mb-7 flex w-full max-w-sm rounded-full border border-[var(--border-forest)] bg-[rgba(0,0,0,0.18)] p-1">
        {MODES.map((item) => {
          const isActive = item.id === mode;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleModeChange(item.id)}
              className={`flex-1 rounded-full px-3 py-1.5 text-xs font-medium transition-colors sm:text-[13px] ${
                isActive
                  ? 'bg-[var(--surface-cream)] text-[var(--ink-dark)]'
                  : 'text-[var(--ink-light-secondary)] hover:text-[var(--ink-light)]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Circular countdown with oversized Newsreader serif clock */}
      <div className="relative mx-auto mb-7 flex h-56 w-56 items-center justify-center sm:h-60 sm:w-60">
        {isRunning && (
          <div
            aria-hidden="true"
            className="anim-timer-breathe pointer-events-none absolute inset-2 rounded-full border border-[var(--surface-lavender)]/45 bg-[var(--surface-lavender)]/10"
          />
        )}
        <svg className="relative h-full w-full -rotate-90" viewBox="0 0 216 216">
          <circle
            cx="108"
            cy="108"
            r={radius}
            fill="none"
            stroke="rgba(253,253,244,0.16)"
            strokeWidth="6"
          />
          <circle
            cx="108"
            cy="108"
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
          <span className="font-editorial text-[52px] leading-none font-normal tracking-[-0.02em] text-[var(--ink-light)] tabular-nums sm:text-[62px]">
            {formatClock(secondsLeft)}
          </span>
          <span className="eyebrow mt-2 text-[var(--ink-light-secondary)]">
            {isRunning ? `${activeMode.label} active` : activeMode.label}
          </span>
        </div>
      </div>

      {/* Primary Soft Lavender CTA + Reset */}
      <div className="flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={handleToggleRun}
          className="btn-lavender flex h-12 min-w-[152px] items-center justify-center gap-2 rounded-2xl px-6 text-[15px] font-semibold"
        >
          {isRunning ? (
            <>
              <Pause className="h-4 w-4" strokeWidth={2.1} />
              Pause
            </>
          ) : (
            <>
              <Play className="h-4 w-4" strokeWidth={2.1} />
              {secondsLeft < totalSeconds && secondsLeft > 0 ? 'Resume' : 'Start Focus'}
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleReset}
          title="Reset timer"
          aria-label="Reset timer"
          className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--border-forest)] bg-[var(--surface-forest-inset)] text-[var(--ink-light)] transition-colors hover:border-[var(--border-forest-strong)]"
        >
          <RotateCcw className="h-4 w-4" strokeWidth={1.85} />
        </button>
      </div>

      {/* Quiet keyboard shortcut hint (desktop) */}
      <p className="mt-3.5 hidden text-center text-xs text-[var(--ink-light-secondary)] sm:block">
        Press{' '}
        <kbd className="rounded-md border border-[var(--border-forest)] bg-[rgba(0,0,0,0.18)] px-1.5 py-0.5 font-sans text-[11px] text-[var(--ink-light)]">
          Space
        </kbd>{' '}
        to {isRunning ? 'pause' : secondsLeft < totalSeconds && secondsLeft > 0 ? 'resume' : 'start'}
      </p>

      {/* Gentle session-complete notice */}
      {notice && (
        <div className="mt-5 flex items-center justify-between gap-2 rounded-2xl border border-[var(--ink-dark)] bg-[var(--surface-lavender)] px-4 py-3 text-xs font-medium text-[var(--ink-dark)]">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {notice}
          </span>
          <button
            type="button"
            onClick={() => setNotice('')}
            aria-label="Dismiss notification"
            className="text-[var(--ink-dark-secondary)] hover:text-[var(--ink-dark)]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Collapsible duration customization panel */}
      {showSettings && (
        <form
          onSubmit={handleSaveSettings}
          className="anim-panel mt-6 rounded-[20px] border border-[var(--border-subtle)] bg-[var(--surface-cream)] p-5 text-[var(--ink-dark)]"
        >
          <p className="eyebrow mb-3 text-[var(--ink-dark-muted)]">
            Customize durations (minutes)
          </p>
          <div className="grid grid-cols-3 gap-3">
            <label className="flex flex-col gap-1.5 text-xs font-medium text-[var(--ink-dark-secondary)]">
              <span>Focus</span>
              <input
                type="number"
                min="1"
                max="180"
                value={draft.focus}
                onChange={(e) => setDraft((d) => ({ ...d, focus: e.target.value }))}
                className="rounded-xl border border-[var(--border-subtle)] bg-white px-3 py-2 text-sm font-medium text-[var(--ink-dark)] tabular-nums focus:border-[var(--ink-dark)] focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-xs font-medium text-[var(--ink-dark-secondary)]">
              <span>Short</span>
              <input
                type="number"
                min="1"
                max="60"
                value={draft.shortBreak}
                onChange={(e) => setDraft((d) => ({ ...d, shortBreak: e.target.value }))}
                className="rounded-xl border border-[var(--border-subtle)] bg-white px-3 py-2 text-sm font-medium text-[var(--ink-dark)] tabular-nums focus:border-[var(--ink-dark)] focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-xs font-medium text-[var(--ink-dark-secondary)]">
              <span>Long</span>
              <input
                type="number"
                min="1"
                max="90"
                value={draft.longBreak}
                onChange={(e) => setDraft((d) => ({ ...d, longBreak: e.target.value }))}
                className="rounded-xl border border-[var(--border-subtle)] bg-white px-3 py-2 text-sm font-medium text-[var(--ink-dark)] tabular-nums focus:border-[var(--ink-dark)] focus:outline-none"
              />
            </label>
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowSettings(false)}
              className="rounded-xl border border-[var(--border-subtle)] bg-white px-3.5 py-1.5 text-xs font-medium text-[var(--ink-dark)] transition-colors hover:border-[var(--ink-dark)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-lavender rounded-xl px-4 py-1.5 text-xs font-semibold"
            >
              Save lengths
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
