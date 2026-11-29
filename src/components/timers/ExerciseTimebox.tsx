import { useEffect, useMemo, useRef, useState } from 'react';
import { getShortcutLabel, isMacPlatform } from '../../config/shortcuts';
import {
  formatDurationCompact,
  loadLessonTimeStats,
  recordExerciseTimeSession,
  STUDY_DATA_UPDATED_EVENT,
  type LessonTimeStats,
} from '../../utils/studyDataStore';
import { playAlarmTone } from '../../utils/webAudio';

export interface NavigationLockState {
  locked: boolean;
  remainingSeconds: number;
  remainingLabel: string;
  lessonId: string;
}

export interface ExerciseTimeboxProps {
  lessonId: string;
  estimatedMinutes: number;
  isLessonPassed: boolean;
  codingPassedSignal: number;
  firstTypeSignal: number;
  toggleSignal: number;
  onLockStateChange?: (state: NavigationLockState) => void;
}

const AUTO_START_KEY = 'pyvn-academy-exercise-timer-autostart';

function formatTimerMMSS(seconds: number): string {
  const abs = Math.max(0, Math.abs(Math.round(seconds)));
  const mins = Math.floor(abs / 60);
  const secs = abs % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function ExerciseTimebox({
  lessonId,
  estimatedMinutes,
  isLessonPassed,
  codingPassedSignal,
  firstTypeSignal,
  toggleSignal,
  onLockStateChange,
}: ExerciseTimeboxProps) {
  const [targetMinutes, setTargetMinutes] = useState<number>(estimatedMinutes);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [strictMode, setStrictMode] = useState<boolean>(true);
  const [strictAlertOpen, setStrictAlertOpen] = useState<boolean>(false);
  const [autoStartOnType, setAutoStartOnType] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(AUTO_START_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [lessonStats, setLessonStats] = useState<LessonTimeStats | null>(() =>
    loadLessonTimeStats(lessonId),
  );

  const isMac = useMemo(() => isMacPlatform(), []);
  const toggleShortcut = getShortcutLabel('toggleExerciseTimer', isMac);

  const lastToggleNonceRef = useRef(toggleSignal);
  const lastTypeNonceRef = useRef(firstTypeSignal);
  const lastPassNonceRef = useRef(codingPassedSignal);
  const elapsedRef = useRef(elapsedSeconds);
  const strictTriggeredRef = useRef(false);
  const sessionCommittedRef = useRef(false);
  const lessonIdRef = useRef(lessonId);

  elapsedRef.current = elapsedSeconds;
  lessonIdRef.current = lessonId;

  const targetSeconds = Math.max(60, targetMinutes * 60);
  const remainingSeconds = targetSeconds - elapsedSeconds;
  const isOvertime = remainingSeconds <= 0 && elapsedSeconds >= targetSeconds;
  const hasActiveAttempt = isRunning || elapsedSeconds > 0;
  const isLocked =
    strictMode &&
    !isLessonPassed &&
    hasActiveAttempt &&
    remainingSeconds > 0;
  const remainingLabel = formatTimerMMSS(remainingSeconds);

  // Notify AppShell of lock state changes
  useEffect(() => {
    onLockStateChange?.({
      locked: isLocked,
      remainingSeconds: Math.max(0, remainingSeconds),
      remainingLabel,
      lessonId,
    });
  }, [isLocked, lessonId, onLockStateChange, remainingLabel, remainingSeconds]);

  useEffect(() => {
    return () => {
      onLockStateChange?.({
        locked: false,
        remainingSeconds: 0,
        remainingLabel: '00:00',
        lessonId: lessonIdRef.current,
      });
    };
  }, [onLockStateChange]);

  // Reset per-lesson timer cleanly and flush unrecorded practice seconds
  useEffect(() => {
    setTargetMinutes(estimatedMinutes);
    setElapsedSeconds(0);
    setIsRunning(false);
    setStrictAlertOpen(false);
    strictTriggeredRef.current = false;
    sessionCommittedRef.current = false;
    setLessonStats(loadLessonTimeStats(lessonId));

    return () => {
      if (elapsedRef.current >= 5 && !sessionCommittedRef.current) {
        recordExerciseTimeSession(lessonIdRef.current, {
          elapsedSeconds: elapsedRef.current,
          didPass: false,
          wentOvertime: elapsedRef.current > estimatedMinutes * 60,
        });
      }
    };
  }, [estimatedMinutes, lessonId]);

  useEffect(() => {
    const refresh = () => setLessonStats(loadLessonTimeStats(lessonId));
    window.addEventListener(STUDY_DATA_UPDATED_EVENT, refresh);
    return () => window.removeEventListener(STUDY_DATA_UPDATED_EVENT, refresh);
  }, [lessonId]);

  // Tick every second while active
  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => {
        const next = prev + 1;
        if (!strictTriggeredRef.current && next >= targetMinutes * 60) {
          strictTriggeredRef.current = true;
          playAlarmTone(784);
          if (strictMode && !isLessonPassed) {
            setStrictAlertOpen(true);
            setIsRunning(false);
          }
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isLessonPassed, isRunning, strictMode, targetMinutes]);

  // Shortcut Alt+B toggle
  useEffect(() => {
    if (toggleSignal === lastToggleNonceRef.current) return;
    lastToggleNonceRef.current = toggleSignal;
    setIsRunning((prev) => !prev);
  }, [toggleSignal]);

  // Auto-start when typing first code line in CodeMirror 6
  useEffect(() => {
    if (firstTypeSignal === lastTypeNonceRef.current) return;
    lastTypeNonceRef.current = firstTypeSignal;
    if (autoStartOnType && !isRunning && elapsedRef.current === 0) {
      setIsRunning(true);
    }
  }, [autoStartOnType, firstTypeSignal, isRunning]);

  // Record solve time and unlock immediately when lesson passes
  useEffect(() => {
    if (codingPassedSignal === lastPassNonceRef.current) return;
    lastPassNonceRef.current = codingPassedSignal;
    setStrictAlertOpen(false);
    if (elapsedRef.current > 0) {
      const updated = recordExerciseTimeSession(lessonId, {
        elapsedSeconds: elapsedRef.current,
        didPass: true,
        wentOvertime: elapsedRef.current > targetSeconds,
      });
      sessionCommittedRef.current = true;
      setLessonStats(updated);
      setIsRunning(false);
    }
  }, [codingPassedSignal, lessonId, targetSeconds]);

  const adjustMinutes = (delta: number) => {
    if (isLocked) return;
    setTargetMinutes((prev) => Math.max(5, Math.min(180, prev + delta)));
    strictTriggeredRef.current = false;
  };

  const toggleAutoStart = (checked: boolean) => {
    setAutoStartOnType(checked);
    try {
      window.localStorage.setItem(AUTO_START_KEY, checked ? '1' : '0');
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <div
      data-testid="exercise-timebox"
      className={`relative flex flex-wrap items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] transition ${
        isLocked
          ? 'border-[var(--accent-amber)]/55 bg-[var(--accent-amber-soft)]/35'
          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
      }`}
    >
      <span
        data-testid="exercise-timer-display"
        className={`font-mono font-bold ${
          isOvertime
            ? 'text-[var(--accent-amber)]'
            : isRunning
              ? 'text-[var(--accent-colab)]'
              : 'text-[var(--text-primary)]'
        }`}
      >
        {remainingSeconds < 0
          ? `+${formatTimerMMSS(Math.abs(remainingSeconds))}`
          : remainingLabel}
      </span>

      <div className="flex items-center gap-0.5">
        <button
          type="button"
          data-testid="exercise-timer-minus-btn"
          disabled={isLocked}
          title={
            isLocked
              ? 'Không thể giảm giờ khi đang trong phiên kỷ luật'
              : 'Giảm 5 phút'
          }
          onClick={() => adjustMinutes(-5)}
          className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-40"
        >
          -5p
        </button>
        <button
          type="button"
          data-testid="exercise-timer-plus-btn"
          disabled={isLocked}
          title={
            isLocked
              ? 'Không thể tăng giờ khi đang trong phiên kỷ luật'
              : 'Tăng 5 phút'
          }
          onClick={() => adjustMinutes(5)}
          className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-40"
        >
          +5p
        </button>
      </div>

      <button
        type="button"
        data-testid="exercise-timer-toggle-btn"
        title={`${isRunning ? 'Tạm dừng' : 'Bắt đầu'} hẹn giờ bài tập (${toggleShortcut})`}
        onClick={() => setIsRunning((prev) => !prev)}
        className={`rounded-md px-2 py-0.5 text-[11px] font-semibold transition ${
          isRunning
            ? 'bg-[var(--accent-colab-soft)] text-[var(--accent-colab)]'
            : 'bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--accent-colab)]'
        }`}
      >
        {isRunning ? 'Tạm dừng' : 'Bắt đầu'}
      </button>

      <label
        className={`flex items-center gap-1 text-[10px] ${
          isLocked
            ? 'cursor-not-allowed text-[var(--accent-amber)] font-semibold'
            : 'cursor-pointer text-[var(--text-secondary)]'
        }`}
        title="Bật chế độ Kỷ luật: khi đồng hồ đang chạy và bài chưa Pass 100%, khóa chuyển bài khác cho đến khi Pass hoặc hết giờ"
      >
        <input
          type="checkbox"
          data-testid="exercise-timer-strict-toggle"
          disabled={isLocked}
          checked={strictMode}
          onChange={(e) => {
            if (isLocked) return;
            setStrictMode(e.target.checked);
            strictTriggeredRef.current = false;
          }}
          className="h-3 w-3 accent-[var(--accent-colab-solid)] disabled:cursor-not-allowed"
        />
        <span>{isLocked ? '🔒 Đang khóa chuyển bài' : 'Khóa kỷ luật'}</span>
      </label>

      <label
        className="hidden cursor-pointer items-center gap-1 text-[10px] text-[var(--text-secondary)] sm:flex"
        title="Tự động bấm giờ khi bạn gõ dòng code đầu tiên"
      >
        <input
          type="checkbox"
          data-testid="exercise-timer-autostart-toggle"
          checked={autoStartOnType}
          onChange={(e) => toggleAutoStart(e.target.checked)}
          className="h-3 w-3 accent-[var(--accent-colab-solid)]"
        />
        <span>Tự bấm khi gõ</span>
      </label>

      {lessonStats?.bestSolveSeconds != null && (
        <span
          data-testid="exercise-best-time"
          className="hidden rounded bg-[var(--accent-success-soft)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--accent-success)] sm:inline"
        >
          Kỷ lục: {formatDurationCompact(lessonStats.bestSolveSeconds)}
        </span>
      )}

      {strictAlertOpen && (
        <div
          data-testid="exercise-strict-summary-modal"
          role="dialog"
          aria-modal="true"
          aria-label="Hết giờ bài tập (Chế độ Kỷ luật)"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
        >
          <div className="w-full max-w-sm space-y-3 rounded-2xl border border-[var(--accent-colab)]/50 bg-[var(--bg-elevated)] p-5 text-xs shadow-2xl">
            <h3 className="text-sm font-bold text-[var(--accent-colab)]">
              Đã hết thời gian quy định ({targetMinutes} phút)!
            </h3>
            <p className="leading-relaxed text-[var(--text-secondary)]">
              Đồng hồ đã chạm <strong>00:00</strong> và hệ thống đã{' '}
              <strong>mở khóa chuyển bài</strong>. Bạn có thể chuyển sang bài khác
              hoặc bấm <strong>Làm tiếp</strong> để hoàn thành bài hiện tại.
            </p>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                data-testid="exercise-strict-stop-btn"
                onClick={() => {
                  recordExerciseTimeSession(lessonId, {
                    elapsedSeconds,
                    didPass: false,
                    wentOvertime: true,
                  });
                  sessionCommittedRef.current = true;
                  setStrictAlertOpen(false);
                }}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                Đóng &amp; mở khóa
              </button>
              <button
                type="button"
                data-testid="exercise-strict-continue-btn"
                onClick={() => {
                  setStrictAlertOpen(false);
                  setIsRunning(true);
                }}
                className="rounded-lg bg-[var(--accent-colab-solid)] px-3.5 py-1.5 font-semibold text-white"
              >
                Làm tiếp
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
