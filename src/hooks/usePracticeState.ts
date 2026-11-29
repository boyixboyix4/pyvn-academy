import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CURRICULUM_META_MODULES } from '../content/catalog';
import { loadAllStageBanks } from '../content/practice';
import type { PracticeStageMeta } from '../content/practice/practiceTypes';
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
  stageMetas: PracticeStageMeta[];
  now: Date;
  dueViews: ScheduledEntryView[];
  dueCount: number;
  completions: StageCompletion[];
  refresh: () => void;
}

function computeCompletionsForMetas(
  metas: PracticeStageMeta[],
): StageCompletion[] {
  if (metas.length === 0) return [];
  return computeStageCompletions(
    metas.map((s) => ({ stageId: s.stageId, moduleIds: s.moduleIds })),
    CURRICULUM_META_MODULES,
    loadAllLessonProgress(),
  );
}

/** Theo dõi trạng thái luyện đề, tự quét mọi Chặng hiện có để kích hoạt Active Recall khi học phần hoàn thành. */
export function usePracticeState(): PracticeController {
  const [state, setState] = useState<PracticeState>(() => loadPracticeState());
  const [stageMetas, setStageMetas] = useState<PracticeStageMeta[]>([]);
  const [now, setNow] = useState<Date>(() => new Date());
  const [completions, setCompletions] = useState<StageCompletion[]>([]);
  const stageMetasRef = useRef<PracticeStageMeta[]>([]);

  const syncWithMetas = useCallback((metas: PracticeStageMeta[]) => {
    const nextCompletions = computeCompletionsForMetas(metas);
    setCompletions(nextCompletions);
    if (nextCompletions.length > 0) {
      const synced = mutatePracticeState((current) =>
        syncReviewSchedules(current, nextCompletions),
      );
      setState(synced);
    }
    setNow(new Date());
  }, []);

  const refresh = useCallback(() => {
    syncWithMetas(stageMetasRef.current);
  }, [syncWithMetas]);

  useEffect(() => {
    let cancelled = false;
    void loadAllStageBanks()
      .then((loaded) => {
        if (cancelled) return;
        const metas = loaded.map((s) => s.meta);
        stageMetasRef.current = metas;
        setStageMetas(metas);
        syncWithMetas(metas);
      })
      .catch(() => {
        // Giữ nguyên dữ liệu hiện có nếu không tải được ngân hàng chặng
      });

    const handlePractice = () => setState(loadPracticeState());
    window.addEventListener(PRACTICE_UPDATED_EVENT, handlePractice);
    window.addEventListener(PROGRESS_UPDATED_EVENT, refresh);
    window.addEventListener('storage', refresh);
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => {
      cancelled = true;
      window.removeEventListener(PRACTICE_UPDATED_EVENT, handlePractice);
      window.removeEventListener(PROGRESS_UPDATED_EVENT, refresh);
      window.removeEventListener('storage', refresh);
      window.clearInterval(timer);
    };
  }, [refresh, syncWithMetas]);

  const dueViews = useMemo(() => getDueEntries(state, now), [state, now]);

  return {
    state,
    stageMetas,
    now,
    dueViews,
    dueCount: dueViews.length,
    completions,
    refresh,
  };
}
