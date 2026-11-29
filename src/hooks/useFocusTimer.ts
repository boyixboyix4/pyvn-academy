import { useCallback, useEffect, useState } from 'react';
import { playAlarmTone } from '../utils/webAudio';

export type FocusPresetId = '50/10' | '25/5' | 'custom';
export type FocusPhase = 'focus' | 'break';

const FOCUS_TIMER_PREFS_KEY = 'pyvn-academy-focus-timer-prefs';

interface FocusTimerPrefs {
  preset: FocusPresetId;
  workMinutes: number;
  breakMinutes: number;
  soundEnabled: boolean;
}

const DEFAULT_PREFS: FocusTimerPrefs = {
  preset: '50/10',
  workMinutes: 50,
  breakMinutes: 10,
  soundEnabled: true,
};

function loadTimerPrefs(): FocusTimerPrefs {
  if (typeof window === 'undefined' || !window.localStorage) {
    return DEFAULT_PREFS;
  }
  try {
    const raw = window.localStorage.getItem(FOCUS_TIMER_PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<FocusTimerPrefs>;
    const preset: FocusPresetId =
      parsed.preset === '25/5' || parsed.preset === 'custom' ? parsed.preset : '50/10';
    return {
      preset,
      workMinutes:
        typeof parsed.workMinutes === 'number' &&
        parsed.workMinutes >= 1 &&
        parsed.workMinutes <= 120
          ? Math.round(parsed.workMinutes)
          : 50,
      breakMinutes:
        typeof parsed.breakMinutes === 'number' &&
        parsed.breakMinutes >= 1 &&
        parsed.breakMinutes <= 60
          ? Math.round(parsed.breakMinutes)
          : 10,
      soundEnabled: parsed.soundEnabled !== false,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function useFocusTimer() {
  const [prefs, setPrefs] = useState<FocusTimerPrefs>(() => loadTimerPrefs());
  const [phase, setPhase] = useState<FocusPhase>('focus');
  const [secondsLeft, setSecondsLeft] = useState<number>(
    () => loadTimerPrefs().workMinutes * 60,
  );
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [phaseNoticeVi, setPhaseNoticeVi] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(FOCUS_TIMER_PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage errors
    }
  }, [prefs]);

  useEffect(() => {
    if (!isRunning) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;

        // Completed current phase -> switch automatically and notify without blocking
        setPhase((curPhase) => {
          const nextPhase: FocusPhase = curPhase === 'focus' ? 'break' : 'focus';
          if (prefs.soundEnabled) {
            playAlarmTone(nextPhase === 'break' ? 660 : 880);
          }
          setPhaseNoticeVi(
            nextPhase === 'break'
              ? `Hoàn thành phiên học ${prefs.workMinutes}p! Hãy nghỉ giải lao ${prefs.breakMinutes} phút.`
              : `Hết giờ nghỉ ${prefs.breakMinutes}p! Bắt đầu phiên tập trung mới (${prefs.workMinutes}p).`,
          );
          const nextSeconds =
            (nextPhase === 'focus' ? prefs.workMinutes : prefs.breakMinutes) *
            60;
          window.setTimeout(() => setSecondsLeft(nextSeconds), 0);
          return nextPhase;
        });
        return 0;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isRunning, prefs.breakMinutes, prefs.soundEnabled, prefs.workMinutes]);

  const toggleRunning = useCallback(() => {
    setPhaseNoticeVi(null);
    setIsRunning((prev) => !prev);
  }, []);

  const resetTimer = useCallback(() => {
    setIsRunning(false);
    setPhase('focus');
    setSecondsLeft(prefs.workMinutes * 60);
    setPhaseNoticeVi(null);
  }, [prefs.workMinutes]);

  const selectPreset = useCallback(
    (preset: FocusPresetId, customWork?: number, customBreak?: number) => {
      const workMinutes =
        preset === '50/10'
          ? 50
          : preset === '25/5'
            ? 25
            : Math.min(120, Math.max(1, Math.round(customWork ?? prefs.workMinutes)));
      const breakMinutes =
        preset === '50/10'
          ? 10
          : preset === '25/5'
            ? 5
            : Math.min(60, Math.max(1, Math.round(customBreak ?? prefs.breakMinutes)));

      setPrefs((prev) => ({
        ...prev,
        preset,
        workMinutes,
        breakMinutes,
      }));
      setIsRunning(false);
      setPhase('focus');
      setSecondsLeft(workMinutes * 60);
      setPhaseNoticeVi(null);
    },
    [prefs.breakMinutes, prefs.workMinutes],
  );

  const toggleSound = useCallback(() => {
    setPrefs((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, []);

  const dismissNotice = useCallback(() => {
    setPhaseNoticeVi(null);
  }, []);

  return {
    preset: prefs.preset,
    workMinutes: prefs.workMinutes,
    breakMinutes: prefs.breakMinutes,
    soundEnabled: prefs.soundEnabled,
    phase,
    secondsLeft,
    isRunning,
    phaseNoticeVi,
    toggleRunning,
    resetTimer,
    selectPreset,
    toggleSound,
    dismissNotice,
  };
}

export type FocusTimerController = ReturnType<typeof useFocusTimer>;
