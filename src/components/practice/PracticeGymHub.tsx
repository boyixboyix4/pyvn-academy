import { useEffect, useMemo, useState } from 'react';
import {
  loadAllStageBanks,
  PRACTICE_STAGES,
  type LoadedStageBank,
} from '../../content/practice';
import type { PracticeCategory, PracticeExercise } from '../../content/practice/practiceTypes';
import type { PracticeController } from '../../hooks/usePracticeState';
import {
  createManualSession,
  dismissPracticeFastTrack,
  evaluatePracticeFastTrack,
  getExerciseRecord,
  getExerciseStatus,
  getStageMilestoneRow,
  MILESTONE_LABEL_VI,
  startReviewSession,
} from '../../utils/activeRecallEngine';
import { mutatePracticeState } from '../../utils/practiceStore';

export interface PracticeGymHubProps {
  practice: PracticeController;
  onOpenExercise: (
    stageId: number,
    exerciseId: string,
    sessionId?: string,
  ) => void;
}

const CATEGORY_LABEL: Record<PracticeCategory, string> = {
  bugfix: 'Bugfix',
  leetcode: 'LeetCode',
  synthesis: 'Tổng hợp',
};

const CATEGORY_BADGE_CLS: Record<PracticeCategory, string> = {
  bugfix: 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]',
  leetcode: 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]',
  synthesis: 'bg-[var(--accent-colab-soft)] text-[var(--accent-colab)]',
};

type DifficultyBand = 'all' | 'easy' | 'medium' | 'hard';
type StatusFilter = 'all' | 'todo' | 'passed' | 'optimize';

function matchesDifficultyBand(diff: number, band: DifficultyBand): boolean {
  if (band === 'easy') return diff <= 3;
  if (band === 'medium') return diff >= 4 && diff <= 6;
  if (band === 'hard') return diff >= 7;
  return true;
}

export function PracticeGymHub({
  practice,
  onOpenExercise,
}: PracticeGymHubProps) {
  const [loadedStages, setLoadedStages] = useState<LoadedStageBank[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [selectedStageId, setSelectedStageId] = useState<number | 'all'>('all');
  const [selectedCategory, setSelectedCategory] = useState<
    PracticeCategory | 'all'
  >('all');
  const [difficultyBand, setDifficultyBand] = useState<DifficultyBand>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [manualStageId, setManualStageId] = useState<number>(
    PRACTICE_STAGES[0]?.stageId ?? 1,
  );

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError(null);
    void loadAllStageBanks()
      .then((stages) => {
        if (cancelled) return;
        setLoadedStages(stages);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setLoadError(
          err instanceof Error
            ? err.message
            : 'Không thể tải kho bài luyện đề.',
        );
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const allExercises = useMemo(
    () => loadedStages.flatMap((s) => s.bank),
    [loadedStages],
  );

  const exerciseMap = useMemo(() => {
    const map = new Map<string, PracticeExercise>();
    for (const ex of allExercises) map.set(ex.id, ex);
    return map;
  }, [allExercises]);

  const stats = useMemo(() => {
    let passedCount = 0;
    let optimizeCount = 0;
    let scoreSum = 0;
    let scoredCount = 0;
    for (const ex of allExercises) {
      const rec = getExerciseRecord(practice.state, ex.id);
      const st = getExerciseStatus(rec);
      if (rec.passed) passedCount += 1;
      if (st === 'optimize') optimizeCount += 1;
      if (typeof rec.bestScore === 'number') {
        scoreSum += rec.bestScore;
        scoredCount += 1;
      }
    }
    const avgScore = scoredCount > 0 ? scoreSum / scoredCount : null;
    return {
      total: allExercises.length,
      passedCount,
      optimizeCount,
      avgScore,
    };
  }, [allExercises, practice.state]);

  const fastTrackOffer = useMemo(() => {
    for (const stage of loadedStages) {
      if (
        selectedStageId !== 'all' &&
        stage.meta.stageId !== selectedStageId
      ) {
        continue;
      }
      const offer = evaluatePracticeFastTrack(
        practice.state,
        stage.meta.stageId,
        stage.bank,
      );
      if (offer) return offer;
    }
    return null;
  }, [loadedStages, practice.state, selectedStageId]);

  const filteredExercises = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allExercises.filter((ex) => {
      if (selectedStageId !== 'all' && ex.stageId !== selectedStageId) {
        return false;
      }
      if (selectedCategory !== 'all' && ex.category !== selectedCategory) {
        return false;
      }
      if (!matchesDifficultyBand(ex.difficulty, difficultyBand)) {
        return false;
      }
      const rec = getExerciseRecord(practice.state, ex.id);
      const st = getExerciseStatus(rec);
      if (statusFilter !== 'all' && st !== statusFilter) {
        return false;
      }
      if (q) {
        const hay = `${ex.id} ${ex.title} ${ex.tags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    allExercises,
    difficultyBand,
    practice.state,
    searchQuery,
    selectedCategory,
    selectedStageId,
    statusFilter,
  ]);

  const handleStartDueSession = (entryId: string, stageId: number) => {
    const stage = loadedStages.find((s) => s.meta.stageId === stageId);
    if (!stage) return;
    const comp = practice.completions.find((c) => c.stageId === stageId);
    const updated = mutatePracticeState((cur) =>
      startReviewSession(cur, entryId, stage.bank, {
        completedModuleIds: comp?.completedModuleIds,
      }),
    );
    const entry = updated.reviewQueue.find((e) => e.id === entryId);
    const firstId =
      entry?.exerciseIds.find((id) => !entry.passedIds.includes(id)) ??
      entry?.exerciseIds[0];
    if (firstId) {
      onOpenExercise(stageId, firstId, entryId);
    }
  };

  const handleCreateManualRecall = () => {
    const stage = loadedStages.find((s) => s.meta.stageId === manualStageId);
    if (!stage) return;
    const comp = practice.completions.find(
      (c) => c.stageId === manualStageId,
    );
    let createdEntryId: string | null = null;
    const updated = mutatePracticeState((cur) => {
      const res = createManualSession(cur, manualStageId, stage.bank, {
        completedModuleIds: comp?.completedModuleIds,
      });
      createdEntryId = res.entryId;
      return res.state;
    });
    if (!createdEntryId) return;
    const entry = updated.reviewQueue.find((e) => e.id === createdEntryId);
    const firstId =
      entry?.exerciseIds.find((id) => !entry.passedIds.includes(id)) ??
      entry?.exerciseIds[0];
    if (firstId) {
      onOpenExercise(manualStageId, firstId, createdEntryId);
    }
  };

  return (
    <div
      data-testid="practice-gym-hub"
      className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6"
    >
      {/* Tiêu đề & Chỉ số nhanh */}
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div className="space-y-1">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-colab)]">
            Active Recall &amp; LeetCode Gym
          </p>
          <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
            Kho Luyện Đề &amp; Ôn tập Ngắt quãng
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">
            1 ngân hàng — 2 chế độ: Tự chọn theo Chặng hoặc ôn theo chu kỳ trí
            nhớ 24 giờ → 3 ngày → 7 ngày → 28 ngày.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5">
            <span className="text-[var(--text-secondary)]">Đã Pass: </span>
            <strong
              data-testid="practice-passed-count"
              className="font-mono text-[var(--accent-success)]"
            >
              {stats.passedCount}/{stats.total}
            </strong>
          </div>
          {stats.optimizeCount > 0 && (
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5">
              <span className="text-[var(--text-secondary)]">Cần tối ưu: </span>
              <strong className="font-mono text-[var(--accent-amber)]">
                {stats.optimizeCount}
              </strong>
            </div>
          )}
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5">
            <span className="text-[var(--text-secondary)]">Điểm TB: </span>
            <strong className="font-mono text-[var(--text-primary)]">
              {stats.avgScore !== null ? `${stats.avgScore.toFixed(1)}/10` : '—'}
            </strong>
          </div>
        </div>
      </header>

      {/* KHU VỰC 1: PHIÊN ACTIVE RECALL HÔM NAY */}
      <section
        data-testid="active-recall-panel"
        className="space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-[var(--text-primary)] sm:text-base">
                Phiên Active Recall hôm nay
              </h2>
              {practice.dueCount > 0 ? (
                <span className="rounded-full bg-[var(--accent-amber-soft)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--accent-amber)]">
                  {practice.dueCount} đợt đến hạn
                </span>
              ) : (
                <span className="rounded-full bg-[var(--accent-success-soft)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--accent-success)]">
                  Chưa có bài trễ hạn
                </span>
              )}
            </div>
            <p className="text-[11px] text-[var(--text-secondary)]">
              Mỗi đợt giao đúng 1 cặp: 1 bài Bugfix (phản xạ nhanh) + 1 bài
              LeetCode/Tổng hợp (viết từ đầu). Giới hạn tối đa 2–3 bài/ngày để
              tránh quá tải.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Chọn Chặng để tạo phiên Active Recall"
              data-testid="manual-recall-stage-select"
              value={manualStageId}
              onChange={(e) => setManualStageId(Number(e.target.value))}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            >
              {PRACTICE_STAGES.map((s) => {
                const loaded = loadedStages.find(
                  (ls) => ls.meta.stageId === s.stageId,
                );
                return (
                  <option key={s.stageId} value={s.stageId}>
                    {loaded?.meta.title ?? `Chặng ${s.stageId}`}
                  </option>
                );
              })}
            </select>
            <button
              type="button"
              data-testid="create-manual-recall-btn"
              disabled={loadedStages.length === 0}
              onClick={handleCreateManualRecall}
              className="rounded-lg bg-[var(--accent-colab-solid)] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-45"
            >
              + Tạo phiên Active Recall ngay
            </button>
          </div>
        </div>

        {/* Danh sách các đợt đến hạn */}
        {practice.dueViews.length > 0 && (
          <div className="grid gap-3 md:grid-cols-2">
            {practice.dueViews.map((view, idx) => {
              const { entry, postponed } = view;
              const stageMeta = loadedStages.find(
                (s) => s.meta.stageId === entry.stageId,
              )?.meta;
              const isStarted =
                entry.status === 'active' && entry.exerciseIds.length > 0;
              return (
                <div
                  key={entry.id}
                  data-testid={`due-review-card-${entry.id}`}
                  className="flex flex-col justify-between gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold text-[var(--accent-colab)]">
                        {stageMeta?.title ?? `Chặng ${entry.stageId}`}
                      </span>
                      <span className="rounded bg-[var(--accent-amber-soft)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent-amber)]">
                        Mốc {MILESTONE_LABEL_VI[entry.milestone]}
                      </span>
                    </div>

                    {isStarted ? (
                      <div className="space-y-1 text-xs">
                        <p className="text-[var(--text-secondary)]">
                          Tiến độ cặp bài:{' '}
                          <strong className="font-mono text-[var(--text-primary)]">
                            {entry.passedIds.length}/{entry.exerciseIds.length}
                          </strong>
                        </p>
                        <ul className="space-y-0.5 text-[11px] text-[var(--text-secondary)]">
                          {entry.exerciseIds.map((exId) => {
                            const ex = exerciseMap.get(exId);
                            const done = entry.passedIds.includes(exId);
                            return (
                              <li key={exId} className="flex items-center gap-1.5">
                                <span
                                  className={
                                    done
                                      ? 'text-[var(--accent-success)]'
                                      : 'text-[var(--text-muted)]'
                                  }
                                >
                                  {done ? '✔' : '○'}
                                </span>
                                <span className="truncate text-[var(--text-primary)]">
                                  {ex ? `${ex.id} — ${ex.title}` : exId}
                                </span>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ) : (
                      <p className="text-xs text-[var(--text-secondary)]">
                        Sẵn sàng giao cặp 2 bài (1 Bugfix + 1 LeetCode/Tổng hợp)
                        ưu tiên điểm yếu.
                        {postponed ? ' (Đã tự giãn lịch tránh quá tải)' : ''}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    data-testid={
                      idx === 0
                        ? 'start-due-review-btn'
                        : `start-due-review-btn-${entry.id}`
                    }
                    disabled={loadedStages.length === 0}
                    onClick={() =>
                      handleStartDueSession(entry.id, entry.stageId)
                    }
                    className="w-full rounded-lg bg-[var(--accent-primary-solid)] px-3 py-1.5 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-45"
                  >
                    {isStarted ? 'Tiếp tục phiên ôn →' : 'Bắt đầu ôn ngay →'}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Chu kỳ 24h -> 3d -> 7d -> 28d của từng Chặng */}
        <div className="grid gap-2.5 border-t border-[var(--border-subtle)] pt-3 sm:grid-cols-2">
          {PRACTICE_STAGES.map((stage) => {
            const loaded = loadedStages.find(
              (s) => s.meta.stageId === stage.stageId,
            );
            const row = getStageMilestoneRow(
              practice.state,
              stage.stageId,
              practice.now,
            );
            const isActivated = Boolean(
              practice.state.stageAnchors[String(stage.stageId)],
            );

            return (
              <div
                key={stage.stageId}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-[11px]"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-[var(--text-primary)]">
                    {loaded?.meta.title ?? `Chặng ${stage.stageId}`}
                  </p>
                  <p className="text-[10px] text-[var(--text-muted)]">
                    {isActivated
                      ? 'Đã kích hoạt chu kỳ nhắc ôn'
                      : `Tự mở khi hoàn thành ${stage.moduleIds
                          .map((m) => m.split('-')[0]?.toUpperCase())
                          .join(' hoặc ')}`}
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  {row.map((cell) => {
                    const pillCls =
                      cell.status === 'done'
                        ? 'border-[var(--accent-success)]/45 bg-[var(--accent-success-soft)] text-[var(--accent-success)]'
                        : cell.status === 'due'
                          ? 'border-[var(--accent-amber)]/60 bg-[var(--accent-amber-soft)] text-[var(--accent-amber)] font-semibold'
                          : cell.status === 'upcoming'
                            ? 'border-[var(--accent-primary)]/40 bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                            : 'border-[var(--border-subtle)] text-[var(--text-muted)]';
                    return (
                      <span
                        key={cell.milestone.key}
                        title={
                          cell.effectiveDate
                            ? `Dự kiến: ${cell.effectiveDate}`
                            : cell.milestone.labelVi
                        }
                        className={`rounded border px-1.5 py-0.5 font-mono text-[10px] ${pillCls}`}
                      >
                        {cell.status === 'done' ? '✔' : ''}
                        {cell.milestone.key}
                      </span>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* KHU VỰC 2: KHO LUYỆN ĐỀ THEO CHẶNG */}
      <section data-testid="practice-bank-section" className="space-y-4">
        {/* Gợi ý Thoát nhanh (Fast-Track) khi Pass lần đầu 3 bài dễ liên tiếp */}
        {fastTrackOffer && (
          <div
            data-testid="practice-fast-track-banner"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--accent-colab)]/55 bg-[var(--accent-colab-soft)] px-4 py-3 text-xs"
          >
            <p className="text-[var(--text-primary)]">
              ⚡ Bạn đã Pass ngay lần đầu{' '}
              <strong>{fastTrackOffer.streak} bài dễ liên tiếp</strong> ở
              Chặng {fastTrackOffer.stageId} — muốn lọc sang các bài thử thách
              hơn (độ khó ≥ {fastTrackOffer.minDifficultyTarget}) không?
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                data-testid="practice-fast-track-dismiss"
                onClick={() =>
                  mutatePracticeState((cur) =>
                    dismissPracticeFastTrack(
                      cur,
                      fastTrackOffer.stageId,
                      false,
                    ),
                  )
                }
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                Ở lại
              </button>
              <button
                type="button"
                data-testid="practice-fast-track-accept"
                onClick={() => {
                  mutatePracticeState((cur) =>
                    dismissPracticeFastTrack(cur, fastTrackOffer.stageId, true),
                  );
                  setSelectedStageId(fastTrackOffer.stageId);
                  setDifficultyBand('medium');
                }}
                className="rounded-lg bg-[var(--accent-colab-solid)] px-3 py-1 font-semibold text-white hover:opacity-90"
              >
                Lọc bài nâng cao →
              </button>
            </div>
          </div>
        )}

        {/* Bộ lọc gọn */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            {/* Chặng */}
            <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-0.5">
              <button
                type="button"
                data-testid="filter-stage-all"
                onClick={() => setSelectedStageId('all')}
                className={`rounded-md px-2.5 py-1 font-medium transition ${
                  selectedStageId === 'all'
                    ? 'bg-[var(--accent-colab-soft)] text-[var(--accent-colab)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Tất cả ({stats.total})
              </button>
              {loadedStages.map((s) => (
                <button
                  key={s.meta.stageId}
                  type="button"
                  data-testid={`filter-stage-${s.meta.stageId}`}
                  onClick={() => setSelectedStageId(s.meta.stageId)}
                  className={`rounded-md px-2.5 py-1 font-medium transition ${
                    selectedStageId === s.meta.stageId
                      ? 'bg-[var(--accent-colab-soft)] text-[var(--accent-colab)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  Chặng {s.meta.stageId} ({s.bank.length})
                </button>
              ))}
            </div>

            {/* Nhóm bài */}
            <select
              aria-label="Lọc theo nhóm bài"
              data-testid="filter-category-select"
              value={selectedCategory}
              onChange={(e) =>
                setSelectedCategory(
                  e.target.value as PracticeCategory | 'all',
                )
              }
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
            >
              <option value="all">Nhóm: Tất cả</option>
              <option value="bugfix">Bugfix phản xạ</option>
              <option value="leetcode">LeetCode viết từ đầu</option>
              <option value="synthesis">Tổng hợp thực chiến</option>
            </select>

            {/* Độ khó */}
            <select
              aria-label="Lọc theo độ khó"
              data-testid="filter-difficulty-select"
              value={difficultyBand}
              onChange={(e) =>
                setDifficultyBand(e.target.value as DifficultyBand)
              }
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
            >
              <option value="all">Độ khó: 1–10</option>
              <option value="easy">Dễ (1–3)</option>
              <option value="medium">Trung bình (4–6)</option>
              <option value="hard">Khó (7–10)</option>
            </select>

            {/* Trạng thái */}
            <select
              aria-label="Lọc theo trạng thái"
              data-testid="filter-status-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
            >
              <option value="all">Trạng thái: Tất cả</option>
              <option value="todo">Chưa làm</option>
              <option value="passed">Đã Pass</option>
              <option value="optimize">Cần tối ưu (&lt; 8đ)</option>
            </select>
          </div>

          <input
            type="search"
            data-testid="practice-search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm theo tên, tag hoặc mã bài (vd: ar-c2-05)..."
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none sm:w-64"
          />
        </div>

        {/* Trạng thái tải hoặc danh sách bài */}
        {loading ? (
          <div className="space-y-2 py-4">
            <div className="h-12 animate-pulse rounded-lg bg-[var(--bg-surface)]" />
            <div className="h-12 animate-pulse rounded-lg bg-[var(--bg-surface)]" />
          </div>
        ) : loadError ? (
          <div className="rounded-xl border border-[var(--accent-danger)]/45 bg-[var(--accent-danger-soft)] p-4 text-xs text-[var(--text-primary)]">
            {loadError}
          </div>
        ) : filteredExercises.length === 0 ? (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center text-xs text-[var(--text-secondary)]">
            Không có bài nào khớp bộ lọc hiện tại. Hãy nới lỏng điều kiện lọc.
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <div className="divide-y divide-[var(--border-subtle)]">
              {filteredExercises.map((ex) => {
                const rec = getExerciseRecord(practice.state, ex.id);
                const status = getExerciseStatus(rec);
                return (
                  <button
                    key={ex.id}
                    type="button"
                    data-testid={`practice-card-${ex.id}`}
                    onClick={() => onOpenExercise(ex.stageId, ex.id)}
                    className="flex w-full flex-wrap items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-[var(--bg-hover)]"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <span
                        aria-hidden="true"
                        className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                          status === 'passed'
                            ? 'bg-[var(--accent-success-soft)] text-[var(--accent-success)]'
                            : status === 'optimize'
                              ? 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                              : 'border border-[var(--border-strong)] text-[var(--text-muted)]'
                        }`}
                      >
                        {status === 'passed'
                          ? '✓'
                          : status === 'optimize'
                            ? '!'
                            : ''}
                      </span>

                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[11px] text-[var(--text-muted)]">
                            {ex.id}
                          </span>
                          <span className="truncate text-sm font-medium text-[var(--text-primary)]">
                            {ex.title}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--text-secondary)]">
                          <span>Chặng {ex.stageId}</span>
                          <span>·</span>
                          <span>~{ex.estimatedMinutes} phút</span>
                          {ex.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="rounded bg-[var(--inline-code-bg)] px-1.5 py-0.2 font-mono text-[10px] text-[var(--text-secondary)]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 text-xs">
                      <span
                        className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-medium ${CATEGORY_BADGE_CLS[ex.category]}`}
                      >
                        {CATEGORY_LABEL[ex.category]}
                      </span>
                      <span className="rounded-md bg-[var(--bg-canvas)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
                        Độ khó {ex.difficulty}/10
                      </span>
                      {typeof rec.bestScore === 'number' && (
                        <span
                          className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold ${
                            rec.bestScore >= 8
                              ? 'bg-[var(--accent-success-soft)] text-[var(--accent-success)]'
                              : 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                          }`}
                        >
                          {Number.isInteger(rec.bestScore)
                            ? rec.bestScore.toFixed(0)
                            : rec.bestScore.toFixed(1)}
                          /10
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
