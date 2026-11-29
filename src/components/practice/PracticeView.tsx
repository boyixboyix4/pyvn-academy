import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  getLoadedStageBank,
  loadStageBank,
  type LoadedStageBank,
} from '../../content/practice';
import type { PracticeExercise } from '../../content/practice/practiceTypes';
import type { PracticeController } from '../../hooks/usePracticeState';
import type { ThemeMode } from '../../hooks/useTheme';
import type { NavigationLockState } from '../timers/ExerciseTimebox';
import { PracticeGymHub } from './PracticeGymHub';
import { PracticeWorkspace } from './PracticeWorkspace';

export interface PracticeViewProps {
  theme: ThemeMode;
  practice: PracticeController;
  onNavigationLockChange?: (state: NavigationLockState) => void;
}

interface SelectedTarget {
  stageId: number;
  exerciseId: string;
  sessionId?: string;
}

export function PracticeView({
  theme,
  practice,
  onNavigationLockChange,
}: PracticeViewProps) {
  const [selected, setSelected] = useState<SelectedTarget | null>(null);
  const [loadedStage, setLoadedStage] = useState<LoadedStageBank | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const handleOpenExercise = useCallback(
    (stageId: number, exerciseId: string, sessionId?: string) => {
      setSelected({ stageId, exerciseId, sessionId });
    },
    [],
  );

  const handleBackToHub = useCallback(() => {
    setSelected(null);
    onNavigationLockChange?.({
      locked: false,
      remainingSeconds: 0,
      remainingLabel: '00:00',
      lessonId: '',
    });
  }, [onNavigationLockChange]);

  useEffect(() => {
    if (!selected) {
      setLoadedStage(null);
      setLoadError(null);
      return;
    }
    const cached = getLoadedStageBank(selected.stageId);
    if (cached) {
      setLoadedStage(cached);
      setLoadError(null);
      return;
    }
    let cancelled = false;
    setLoadError(null);
    void loadStageBank(selected.stageId)
      .then((loaded) => {
        if (cancelled) return;
        setLoadedStage(loaded);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setLoadError(
          err instanceof Error ? err.message : 'Không thể tải dữ liệu bài tập.',
        );
      });
    return () => {
      cancelled = true;
    };
  }, [selected]);

  const selectedExercise: PracticeExercise | null = useMemo(() => {
    if (!selected || !loadedStage) return null;
    return loadedStage.bank.find((ex) => ex.id === selected.exerciseId) ?? null;
  }, [loadedStage, selected]);

  const activeSession = useMemo(() => {
    if (!selected?.sessionId) return null;
    return (
      practice.state.reviewQueue.find((e) => e.id === selected.sessionId) ??
      null
    );
  }, [practice.state.reviewQueue, selected?.sessionId]);

  const sessionExercises = useMemo(() => {
    if (!activeSession || !loadedStage) return [];
    return activeSession.exerciseIds
      .map((id) => loadedStage.bank.find((ex) => ex.id === id))
      .filter((ex): ex is PracticeExercise => Boolean(ex));
  }, [activeSession, loadedStage]);

  if (!selected) {
    return (
      <PracticeGymHub
        practice={practice}
        onOpenExercise={handleOpenExercise}
      />
    );
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-2xl space-y-3 p-6 text-xs">
        <p className="rounded-xl border border-[var(--accent-danger)]/45 bg-[var(--accent-danger-soft)] p-4 text-[var(--text-primary)]">
          {loadError}
        </p>
        <button
          type="button"
          onClick={handleBackToHub}
          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-[var(--text-primary)]"
        >
          ← Quay lại Kho Luyện Đề
        </button>
      </div>
    );
  }

  if (!loadedStage || !selectedExercise) {
    return (
      <div className="p-6 text-xs text-[var(--text-secondary)]">
        Đang nạp bài luyện đề...
      </div>
    );
  }

  return (
    <PracticeWorkspace
      exercise={selectedExercise}
      stageMeta={loadedStage.meta}
      theme={theme}
      activeSession={activeSession}
      sessionExercises={sessionExercises}
      onBackToHub={handleBackToHub}
      onSelectExercise={handleOpenExercise}
      onNavigationLockChange={onNavigationLockChange}
    />
  );
}
