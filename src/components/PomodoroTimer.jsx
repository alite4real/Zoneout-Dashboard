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

const MODES = [
  { id: 'focus', label: 'Focus', defaultMinutes: 25, accent: '#7da39b' },
  { id: 'shortBreak', label: 'Short Break', defaultMinutes: 5, accent: '#c2a57a' },
  { id: 'longBreak', label: 'Long Break', defaultMinutes: 15, accent: '#8fa3b8' },
];

/** Plays a soft, calm chime using the browser's built-in audio engine. */
function playSoftChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const notes = [392.0, 493.88]; // G4 -> B4 gentle interval

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.22);

      gain.gain.setValueAtTime(0.001, now + idx * 0.22);
      gain.gain.exponentialRampToValueAtTime(0.06, now + idx * 0.22 + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.22 + 1.1);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.22);
      osc.stop(now + idx * 0.22 + 1.15);
    });

    // Release the audio context once the gentle chime finishes fading out.
    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1500);
  } catch {
    // Ignore audio errors if the browser blocks autoplay.
  }
}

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
}) {
  const [savedState, setSavedState] = useLocalStorage('zoneout:timer-state', () => ({
    mode: 'focus',
    secondsLeft: settings.focus * 60,
    isRunning: false,
    endTime: null,
  }));
  const [soundEnabled, setSoundEnabled] = useLocalStorage('zoneout:sound-enabled', true);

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
    <section className="flex h-full flex-col rounded-2xl border border-[#242c38] bg-[#141921] p-5 sm:p-6">
      {/* Top row: heading + quick actions */}
      <div className="mb-5 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-medium tracking-wide text-[#e4e9ef]">
            Pomodoro Timer
          </h2>
          <p className="text-xs text-[#647082]">
            {todaySessions === 1
              ? '1 focus session finished today'
              : `${todaySessions} focus sessions finished today`}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSoundEnabled((prev) => !prev)}
            title={soundEnabled ? 'Mute gentle chime' : 'Enable gentle chime'}
            aria-label={soundEnabled ? 'Mute gentle chime' : 'Enable gentle chime'}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#242c38] bg-[#1a202b] text-[#8c97a8] transition-colors hover:border-[#323d4e] hover:text-[#e4e9ef]"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4" strokeWidth={1.75} />
            ) : (
              <VolumeX className="h-4 w-4" strokeWidth={1.75} />
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowSettings((prev) => !prev)}
            title="Customize timer durations"
            aria-label="Customize timer durations"
            className={`flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors ${
              showSettings
                ? 'border-[#7da39b]/40 bg-[#7da39b]/10 text-[#d4e3df]'
                : 'border-[#242c38] bg-[#1a202b] text-[#8c97a8] hover:border-[#323d4e] hover:text-[#e4e9ef]'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span className="hidden sm:inline">Customize</span>
          </button>
        </div>
      </div>

      {/* Mode switcher */}
      <div className="mx-auto mb-6 flex w-full max-w-sm rounded-xl border border-[#242c38] bg-[#0f1319] p-1">
        {MODES.map((item) => {
          const isActive = item.id === mode;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleModeChange(item.id)}
              className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors sm:text-[13px] ${
                isActive
                  ? 'bg-[#1c2330] text-[#e4e9ef] shadow-xs'
                  : 'text-[#647082] hover:text-[#aab4c3]'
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
            stroke="#1e2531"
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
          <span className="font-mono text-4xl font-medium tracking-tight text-[#e4e9ef] tabular-nums sm:text-5xl">
            {formatClock(secondsLeft)}
          </span>
          <span className="mt-1.5 text-xs tracking-wide text-[#8c97a8]">
            {isRunning ? `${activeMode.label} in progress` : activeMode.label}
          </span>
        </div>
      </div>

      {/* Primary controls */}
      <div className="flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={handleToggleRun}
          className="flex h-11 min-w-[136px] items-center justify-center gap-2 rounded-xl border border-[#7da39b]/35 bg-[#7da39b]/15 px-5 text-sm font-medium text-[#e4e9ef] transition-colors hover:bg-[#7da39b]/25"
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
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#242c38] bg-[#1a202b] text-[#8c97a8] transition-colors hover:border-[#323d4e] hover:text-[#e4e9ef]"
        >
          <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
        </button>
      </div>

      {/* Quiet keyboard shortcut hint (desktop) */}
      <p className="mt-3 hidden text-center text-[11px] text-[#566173] sm:block">
        Press{' '}
        <kbd className="rounded border border-[#242c38] bg-[#0f1319] px-1.5 py-0.5 font-sans text-[10px] text-[#8c97a8]">
          Space
        </kbd>{' '}
        to {isRunning ? 'pause' : 'start'}
      </p>

      {/* Gentle session-complete notice */}
      {notice && (
        <div className="mt-5 flex items-center justify-between gap-2 rounded-xl border border-[#7da39b]/25 bg-[#7da39b]/10 px-3.5 py-2.5 text-xs text-[#d6e4e0]">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#7da39b]" />
            {notice}
          </span>
          <button
            type="button"
            onClick={() => setNotice('')}
            aria-label="Dismiss notification"
            className="text-[#8c97a8] hover:text-[#e4e9ef]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Collapsible duration customization panel */}
      {showSettings && (
        <form
          onSubmit={handleSaveSettings}
          className="mt-5 rounded-xl border border-[#242c38] bg-[#0f1319] p-4"
        >
          <p className="mb-3 text-xs font-medium text-[#8c97a8]">
            Customize durations (minutes)
          </p>
          <div className="grid grid-cols-3 gap-3">
            <label className="flex flex-col gap-1.5 text-xs text-[#8c97a8]">
              <span>Focus</span>
              <input
                type="number"
                min="1"
                max="180"
                value={draft.focus}
                onChange={(e) => setDraft((d) => ({ ...d, focus: e.target.value }))}
                className="rounded-lg border border-[#242c38] bg-[#141921] px-2.5 py-2 text-sm text-[#e4e9ef] tabular-nums focus:border-[#7da39b]/60 focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-xs text-[#8c97a8]">
              <span>Short</span>
              <input
                type="number"
                min="1"
                max="60"
                value={draft.shortBreak}
                onChange={(e) => setDraft((d) => ({ ...d, shortBreak: e.target.value }))}
                className="rounded-lg border border-[#242c38] bg-[#141921] px-2.5 py-2 text-sm text-[#e4e9ef] tabular-nums focus:border-[#7da39b]/60 focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-xs text-[#8c97a8]">
              <span>Long</span>
              <input
                type="number"
                min="1"
                max="90"
                value={draft.longBreak}
                onChange={(e) => setDraft((d) => ({ ...d, longBreak: e.target.value }))}
                className="rounded-lg border border-[#242c38] bg-[#141921] px-2.5 py-2 text-sm text-[#e4e9ef] tabular-nums focus:border-[#7da39b]/60 focus:outline-none"
              />
            </label>
          </div>
          <div className="mt-3.5 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowSettings(false)}
              className="rounded-lg border border-[#242c38] px-3 py-1.5 text-xs text-[#8c97a8] transition-colors hover:text-[#e4e9ef]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg border border-[#7da39b]/35 bg-[#7da39b]/15 px-3 py-1.5 text-xs font-medium text-[#e4e9ef] transition-colors hover:bg-[#7da39b]/25"
            >
              Save lengths
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
