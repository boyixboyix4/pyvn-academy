import { useCallback, useEffect, useMemo, useState } from 'react';
import { CURRICULUM_META_MODULES } from '../content/catalog';
import { PRACTICE_STAGES } from '../content/practice';
import {
  computeStageCompletions,
  getDueEntries,
  syncReviewSchedules,
  type ScheduledEntryView,
  type StageCompletion,
} from '../utils/activeRecallEngine';
import {
  loadPracticeState,
  mutatePracticeState,
  PRACTICE_UPDATED_EVENT,
  type PracticeState,
} from '../utils/practiceStore';
import {
  loadAllLessonProgress,
  PROGRESS_UPDATED_EVENT,
} from '../utils/progressStore';

export interface PracticeController {
  state: PracticeState;
  now: Date;
  dueViews: ScheduledEntryView[];
  dueCount: number;
  completions: StageCompletion[];
  refresh: () => void;
}

function computeCompletions(): StageCompletion[] {
  return computeStageCompletions(
    PRACTICE_STAGES.map((s) => ({ stageId: s.stageId, moduleIds: s.moduleIds })),
    CURRICULUM_META_MODULES,
    loadAllLessonProgress(),
  );
}

/** Theo dõi trạng thái luyện đề, tự tạo lịch Active Recall khi người học hoàn thành học phần của Chặng. */
export function usePracticeState(): PracticeController {
  const [state, setState] = useState<PracticeState>(() => loadPracticeState());
  const [now, setNow] = useState<Date>(() => new Date());
  const [completions, setCompletions] = useState<StageCompletion[]>(() =>
    computeCompletions(),
  );

  const refresh = useCallback(() => {
    const nextCompletions = computeCompletions();
    setCompletions(nextCompletions);
    const synced = mutatePracticeState((current) =>
      syncReviewSchedules(current, nextCompletions),
    );
    setState(synced);
    setNow(new Date());
  }, []);

  useEffect(() => {
    refresh();
    const handlePractice = () => setState(loadPracticeState());
    window.addEventListener(PRACTICE_UPDATED_EVENT, handlePractice);
    window.addEventListener(PROGRESS_UPDATED_EVENT, refresh);
    window.addEventListener('storage', refresh);
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => {
      window.removeEventListener(PRACTICE_UPDATED_EVENT, handlePractice);
      window.removeEventListener(PROGRESS_UPDATED_EVENT, refresh);
      window.removeEventListener('storage', refresh);
      window.clearInterval(timer);
    };
  }, [refresh]);

  const dueViews = useMemo(() => getDueEntries(state, now), [state, now]);

  return {
    state,
    now,
    dueViews,
    dueCount: dueViews.length,
    completions,
    refresh,
  };
}
