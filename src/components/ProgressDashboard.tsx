import { useEffect, useMemo, useState } from 'react';
import {
  CURRICULUM_META_MODULES,
  type ModuleMeta,
} from '../content/catalog';
import { loadAllModulesForExport } from '../content/loader';
import {
  loadAllLessonProgress,
  PROGRESS_UPDATED_EVENT,
  type LessonProgress,
} from '../utils/progressStore';
import {
  computeGlobalTimeSummary,
  formatDurationCompact,
  loadAllLessonNotes,
  loadAllTimeStats,
  STUDY_DATA_UPDATED_EVENT,
  type LessonTimeStats,
} from '../utils/studyDataStore';
import {
  buildLearnerProjectsZip,
  isProjectLesson,
  triggerZipDownload,
} from '../utils/zipExporter';
import { NotesHub } from './NotesHub';

export interface ProgressDashboardProps {
  onOpenLesson: (lessonId: string) => void;
  onOpenBackupModal: () => void;
  canInstallPwa?: boolean;
  onInstallPwa?: () => void;
  activeTab?: 'overview' | 'notes';
  onTabChange?: (tab: 'overview' | 'notes') => void;
}

const CORE_MODULE_REGEX = /^m(0[1-9]|10)-/;

interface ProjectBadgeInfo {
  id: string;
  code: string;
  titleVi: string;
  moduleId: string;
  isCore: boolean;
  passed: boolean;
  inProgress: boolean;
}

function extractProjectCode(lessonId: string): string {
  const match = /-p(\d{2})-/.exec(lessonId);
  return match ? `P${Number(match[1])}` : 'DA';
}

function getModuleStats(
  mod: ModuleMeta,
  progressMap: Record<string, LessonProgress>,
) {
  const total = mod.lessons.length;
  const completed = mod.lessons.filter(
    (lesson) => progressMap[lesson.id]?.codingPassed === true,
  ).length;
  const fastTracked = mod.lessons.filter(
    (lesson) =>
      progressMap[lesson.id]?.codingPassed !== true &&
      progressMap[lesson.id]?.fastTracked === true,
  ).length;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  const nextLesson =
    mod.lessons.find(
      (lesson) =>
        !progressMap[lesson.id]?.codingPassed &&
        !progressMap[lesson.id]?.fastTracked,
    ) ??
    mod.lessons.find((lesson) => !progressMap[lesson.id]?.codingPassed) ??
    mod.lessons[0];
  return { total, completed, fastTracked, percent, nextLesson };
}

export function ProgressDashboard({
  onOpenLesson,
  onOpenBackupModal,
  canInstallPwa = false,
  onInstallPwa,
  activeTab: controlledTab,
  onTabChange,
}: ProgressDashboardProps) {
  const [internalTab, setInternalTab] = useState<'overview' | 'notes'>('overview');
  const activeTab = controlledTab ?? internalTab;
  const setActiveTab = (next: 'overview' | 'notes') => {
    setInternalTab(next);
    onTabChange?.(next);
  };

  const [progressMap, setProgressMap] = useState<Record<string, LessonProgress>>(
    () => loadAllLessonProgress(),
  );
  const [timeStatsMap, setTimeStatsMap] = useState<
    Record<string, LessonTimeStats>
  >(() => loadAllTimeStats());
  const [notesCount, setNotesCount] = useState<number>(
    () => Object.keys(loadAllLessonNotes()).length,
  );
  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const [isExportingZip, setIsExportingZip] = useState(false);

  useEffect(() => {
    const refreshProgress = () => setProgressMap(loadAllLessonProgress());
    const refreshStudy = () => {
      setTimeStatsMap(loadAllTimeStats());
      setNotesCount(Object.keys(loadAllLessonNotes()).length);
    };
    window.addEventListener(PROGRESS_UPDATED_EVENT, refreshProgress);
    window.addEventListener(STUDY_DATA_UPDATED_EVENT, refreshStudy);
    window.addEventListener('storage', refreshProgress);
    window.addEventListener('storage', refreshStudy);
    return () => {
      window.removeEventListener(PROGRESS_UPDATED_EVENT, refreshProgress);
      window.removeEventListener(STUDY_DATA_UPDATED_EVENT, refreshStudy);
      window.removeEventListener('storage', refreshProgress);
      window.removeEventListener('storage', refreshStudy);
    };
  }, []);

  const timeSummary = useMemo(
    () => computeGlobalTimeSummary(timeStatsMap),
    [timeStatsMap],
  );

  const {
    coreModules,
    extensionModules,
    coreTotalUnits,
    coreCompletedUnits,
    coreFastTrackedUnits,
    avgBestScore,
    corePercent,
    coreProjectBadges,
    extensionProjectBadges,
  } = useMemo(() => {
    const coreMods = CURRICULUM_META_MODULES.filter((m) =>
      CORE_MODULE_REGEX.test(m.id),
    );
    const extMods = CURRICULUM_META_MODULES.filter(
      (m) => !CORE_MODULE_REGEX.test(m.id),
    );

    const coreLessons = coreMods.flatMap((m) => m.lessons);
    const coreDone = coreLessons.filter(
      (l) => progressMap[l.id]?.codingPassed === true,
    ).length;
    const coreFastTracked = coreLessons.filter(
      (l) =>
        progressMap[l.id]?.codingPassed !== true &&
        progressMap[l.id]?.fastTracked === true,
    ).length;
    const scoredValues = Object.values(progressMap)
      .map((p) => p.bestScore)
      .filter((s): s is number => typeof s === 'number');
    const avgBestScore =
      scoredValues.length > 0
        ? Math.round(
            (scoredValues.reduce((sum, s) => sum + s, 0) / scoredValues.length) *
              10,
          ) / 10
        : null;
    const pct =
      coreLessons.length > 0
        ? Math.round((coreDone / coreLessons.length) * 100)
        : 0;

    const mapBadge = (
      mod: ModuleMeta,
      isCore: boolean,
    ): ProjectBadgeInfo[] =>
      mod.lessons
        .filter((l) => isProjectLesson(l.id))
        .map((l) => {
          const prog = progressMap[l.id];
          const passed = prog?.codingPassed === true;
          const inProgress =
            !passed &&
            Boolean(
              prog &&
                (prog.predictPassed ||
                  prog.parsonsPassed ||
                  Object.keys(prog.savedFiles ?? {}).length > 0),
            );
          return {
            id: l.id,
            code: extractProjectCode(l.id),
            titleVi: l.titleVi.replace(/^Dự án P\d+:\s*/i, ''),
            moduleId: mod.id,
            isCore,
            passed,
            inProgress,
          };
        });

    return {
      coreModules: coreMods,
      extensionModules: extMods,
      coreTotalUnits: coreLessons.length,
      coreCompletedUnits: coreDone,
      coreFastTrackedUnits: coreFastTracked,
      avgBestScore,
      corePercent: pct,
      coreProjectBadges: coreMods.flatMap((m) => mapBadge(m, true)),
      extensionProjectBadges: extMods.flatMap((m) => mapBadge(m, false)),
    };
  }, [progressMap]);

  const unlockedCoreBadges = coreProjectBadges.filter((b) => b.passed).length;
  const unlockedExtBadges = extensionProjectBadges.filter(
    (b) => b.passed,
  ).length;

  const handleExportZip = async () => {
    setIsExportingZip(true);
    try {
      const fullModules = await loadAllModulesForExport();
      const summary = buildLearnerProjectsZip(fullModules, progressMap);
      triggerZipDownload(summary);
      setExportNotice(
        summary.exportedProjectCount > 0
          ? `Đã tải xuống ${summary.fileName} gồm ${summary.exportedProjectCount} dự án bạn đã thực hành (${summary.exportedFileCount} tệp).`
          : `Đã tải xuống ${summary.fileName} kèm bộ khung dự án mẫu (${summary.exportedFileCount} tệp) để luyện tập ngoại tuyến.`,
      );
    } finally {
      setIsExportingZip(false);
    }
  };

  return (
    <section
      data-testid="progress-dashboard"
      className="space-y-6"
      aria-label="Trang Tổng quan tiến độ học tập"
    >
      {/* Dashboard Sub-tabs: Overview / Personal Notes Hub */}
      <div
        role="tablist"
        aria-label="Mục trong Tổng quan"
        className="flex items-center gap-1 border-b border-[var(--border-subtle)]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'overview'}
          data-testid="dashboard-tab-overview"
          onClick={() => setActiveTab('overview')}
          className={`relative px-3.5 py-2.5 text-xs font-semibold transition sm:text-sm ${
            activeTab === 'overview'
              ? 'text-[var(--accent-colab)] after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full after:bg-[var(--accent-colab)]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          Tổng quan tiến độ
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'notes'}
          data-testid="dashboard-tab-notes"
          onClick={() => setActiveTab('notes')}
          className={`relative flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold transition sm:text-sm ${
            activeTab === 'notes'
              ? 'text-[var(--accent-colab)] after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full after:bg-[var(--accent-colab)]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <span>Sổ tay cá nhân</span>
          <span className="rounded-full bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]">
            {notesCount}
          </span>
        </button>
      </div>

      {activeTab === 'notes' ? (
        <NotesHub onOpenLesson={onOpenLesson} />
      ) : (
        <>
          {/* Hero Summary Card */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <span className="inline-flex items-center rounded-full bg-[var(--accent-colab-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent-colab)]">
              Tổng quan tiến độ PyVN Academy
            </span>
            <h2 className="text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
              Lộ trình 10 Học phần Lõi &amp; 21 Dự án Thực chiến
            </h2>
            <p className="text-xs text-[var(--text-secondary)] sm:text-sm">
              Tiến độ và mã nguồn của bạn được lưu tự động ngay trên trình duyệt
              (localStorage + IndexedDB).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="dashboard-backup-btn"
              onClick={onOpenBackupModal}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent-primary)]"
            >
              <span>Sao lưu &amp; Đồng bộ</span>
            </button>

            {canInstallPwa && onInstallPwa && (
              <button
                type="button"
                onClick={onInstallPwa}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--accent-colab)]/50 bg-[var(--accent-colab-soft)] px-3.5 py-2.5 text-xs font-semibold text-[var(--accent-colab)] transition hover:opacity-90"
              >
                <span>Cài đặt App</span>
              </button>
            )}

            <button
              type="button"
              data-testid="export-projects-zip-btn"
              disabled={isExportingZip}
              onClick={() => void handleExportZip()}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent-success-solid)] px-4 py-2.5 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-50 sm:text-sm"
            >
              <span>
                {isExportingZip
                  ? 'Đang đóng gói .zip...'
                  : 'Xuất toàn bộ mã dự án (.zip)'}
              </span>
            </button>
          </div>
        </div>

        {exportNotice && (
          <div
            data-testid="export-zip-notice"
            role="status"
            className="mt-4 rounded-lg border border-[var(--accent-success)]/45 bg-[var(--accent-success-soft)] px-3 py-2 text-xs text-[var(--text-primary)]"
          >
            {exportNotice}
          </div>
        )}

        {/* 4 Key Metrics */}
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <p className="text-xs text-[var(--text-secondary)]">
              Hoàn thành 10 học phần lõi
            </p>
            <div className="mt-1 flex items-baseline justify-between">
              <span
                data-testid="core-completion-percent"
                className="text-2xl font-bold text-[var(--accent-success)]"
              >
                {corePercent}%
              </span>
              <span className="font-mono text-xs text-[var(--text-secondary)]">
                {coreCompletedUnits}/{coreTotalUnits} đơn vị
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-inset)]">
              <div
                className="h-full rounded-full bg-[var(--accent-success)] transition-all duration-300"
                style={{ width: `${corePercent}%` }}
              />
            </div>
            {(coreFastTrackedUnits > 0 || avgBestScore !== null) && (
              <p className="mt-2 text-[11px] text-[var(--text-secondary)]">
                {coreFastTrackedUnits > 0 ? `⚡ ${coreFastTrackedUnits} bài nhảy cấp` : ''}
                {coreFastTrackedUnits > 0 && avgBestScore !== null ? ' · ' : ''}
                {avgBestScore !== null ? `Điểm TB: ${avgBestScore}/10` : ''}
              </p>
            )}
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <p className="text-xs text-[var(--text-secondary)]">
              Huy hiệu 21 dự án lõi
            </p>
            <div className="mt-1 flex items-baseline justify-between">
              <span
                data-testid="core-badges-count"
                className="text-2xl font-bold text-[var(--accent-colab)]"
              >
                {unlockedCoreBadges}/{coreProjectBadges.length}
              </span>
              <span className="text-xs text-[var(--text-secondary)]">
                huy hiệu đã mở
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-inset)]">
              <div
                className="h-full rounded-full bg-[var(--accent-colab)] transition-all duration-300"
                style={{
                  width: `${
                    coreProjectBadges.length > 0
                      ? Math.round(
                          (unlockedCoreBadges / coreProjectBadges.length) * 100,
                        )
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <p className="text-xs text-[var(--text-secondary)]">
              Nhánh mở rộng Giao diện (M11)
            </p>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-2xl font-bold text-[var(--accent-primary)]">
                {unlockedExtBadges}/{extensionProjectBadges.length}
              </span>
              <span className="text-xs text-[var(--text-secondary)]">
                dự án mở rộng
              </span>
            </div>
            <p className="mt-2 text-xs text-[var(--text-secondary)]">
              Web UI DOM (Pyodide FFI) &amp; Lộ trình PyQt5 cục bộ.
            </p>
          </div>

          <div
            data-testid="dashboard-time-stats-card"
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
          >
            <p className="text-xs text-[var(--text-secondary)]">
              Tổng giờ luyện tập &amp; Tốc độ giải bài
            </p>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="font-mono text-2xl font-bold text-[var(--accent-colab)]">
                {formatDurationCompact(timeSummary.totalPracticeSeconds)}
              </span>
              <span className="text-xs text-[var(--text-secondary)]">
                {timeSummary.solvedWithTimeCount} bài bấm giờ
              </span>
            </div>
            <p className="mt-2 text-[11px] text-[var(--text-secondary)]">
              {timeSummary.averageSolveSeconds !== null
                ? `TB ${formatDurationCompact(timeSummary.averageSolveSeconds)}/bài • Nhanh nhất ${formatDurationCompact(timeSummary.fastestSolveSeconds ?? 0)}`
                : 'Bấm Bắt đầu trên Exercise Timebox để đo tốc độ.'}
            </p>
          </div>
        </div>
      </div>

      {/* 10 Core Modules Progress Grid */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-[var(--text-primary)]">
            Tiến độ 10 Học phần Lõi (M1 → M10)
          </h3>
          <span className="text-xs text-[var(--text-secondary)]">
            Nhấn vào học phần để tiếp tục bài học tiếp theo
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {coreModules.map((mod) => {
            const stats = getModuleStats(mod, progressMap);
            return (
              <div
                key={mod.id}
                data-testid={`dashboard-module-${mod.id}`}
                className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition hover:border-[var(--border-strong)]"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-sm font-semibold text-[var(--text-primary)]">
                      {mod.titleVi}
                    </h4>
                    <span className="shrink-0 rounded-full bg-[var(--bg-canvas)] px-2 py-0.5 font-mono text-xs text-[var(--accent-success)]">
                      {stats.percent}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-inset)]">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        stats.percent === 100
                          ? 'bg-[var(--accent-success)]'
                          : 'bg-[var(--accent-primary)]'
                      }`}
                      style={{ width: `${stats.percent}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-[var(--text-secondary)]">
                    Hoàn thành {stats.completed}/{stats.total} bài &amp; dự án
                    {stats.fastTracked > 0 && (
                      <span
                        data-testid={`dashboard-fast-tracked-${mod.id}`}
                        className="ml-1.5 rounded bg-[var(--accent-primary-soft)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent-primary)]"
                      >
                        ⚡ {stats.fastTracked} nhảy cấp
                      </span>
                    )}
                  </span>
                  {stats.nextLesson && (
                    <button
                      type="button"
                      onClick={() => onOpenLesson(stats.nextLesson!.id)}
                      className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 font-medium text-[var(--accent-primary)] transition hover:border-[var(--accent-primary)]"
                    >
                      {stats.completed === stats.total
                        ? 'Ôn lại'
                        : stats.completed > 0
                          ? 'Học tiếp →'
                          : 'Bắt đầu →'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Extension Modules (M11) */}
        {extensionModules.length > 0 && (
          <div className="space-y-2 pt-2">
            <h3 className="text-sm font-semibold text-[var(--accent-primary)]">
              Nhánh Mở rộng Giao diện &amp; Ứng dụng (Tùy chọn)
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {extensionModules.map((mod) => {
                const stats = getModuleStats(mod, progressMap);
                return (
                  <div
                    key={mod.id}
                    data-testid={`dashboard-module-${mod.id}`}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-sm font-semibold text-[var(--text-primary)]">
                          {mod.titleVi}
                        </h4>
                        <span className="shrink-0 rounded-full bg-[var(--accent-primary-soft)] px-2 py-0.5 font-mono text-xs text-[var(--accent-primary)]">
                          {stats.percent}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-inset)]">
                        <div
                          className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-300"
                          style={{ width: `${stats.percent}%` }}
                        />
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-[var(--text-secondary)]">
                        Hoàn thành {stats.completed}/{stats.total} đơn vị
                      </span>
                      {stats.nextLesson && (
                        <button
                          type="button"
                          onClick={() => onOpenLesson(stats.nextLesson!.id)}
                          className="rounded-md bg-[var(--accent-primary-solid)] px-2.5 py-1 font-medium text-white transition hover:opacity-90"
                        >
                          Khám phá M11 →
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 21 Core Project Badges + M11 Extension Badges */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-[var(--text-primary)]">
            Bộ Sưu Tập Huy Hiệu Dự Án Thực Chiến ({coreProjectBadges.length} lõi
            {extensionProjectBadges.length > 0
              ? ` + ${extensionProjectBadges.length} mở rộng`
              : ''}
            )
          </h3>
          <span className="text-xs text-[var(--text-secondary)]">
            Hoàn thành 100% test case dự án để mở khóa huy hiệu vàng
          </span>
        </div>

        <div
          data-testid="project-badges-grid"
          className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {[...coreProjectBadges, ...extensionProjectBadges].map((badge) => (
            <button
              key={badge.id}
              type="button"
              data-testid={`project-badge-${badge.id}`}
              onClick={() => onOpenLesson(badge.id)}
              className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${
                badge.passed
                  ? 'border-[var(--accent-colab)]/55 bg-[var(--accent-colab-soft)]'
                  : badge.inProgress
                    ? 'border-[var(--accent-primary)]/45 bg-[var(--accent-primary-soft)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
              }`}
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                  badge.passed
                    ? 'bg-[var(--accent-colab)] text-slate-950'
                    : badge.inProgress
                      ? 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                      : 'bg-[var(--bg-canvas)] text-[var(--text-muted)]'
                }`}
              >
                {badge.passed ? '★' : badge.code}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-[11px] font-semibold text-[var(--accent-colab)]">
                    {badge.code}
                  </span>
                  {!badge.isCore && (
                    <span className="rounded bg-[var(--accent-primary-soft)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--accent-primary)]">
                      M11
                    </span>
                  )}
                  <span className="ml-auto text-[11px] font-medium text-[var(--text-secondary)]">
                    {badge.passed
                      ? 'Đã mở khóa'
                      : badge.inProgress
                        ? 'Đang làm'
                        : 'Chưa mở'}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs font-medium text-[var(--text-primary)]">
                  {badge.titleVi}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
        </>
      )}
    </section>
  );
}
