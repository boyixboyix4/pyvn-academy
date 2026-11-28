import { useEffect, useMemo, useState } from 'react';
import { CURRICULUM_MODULES, type ModuleDefinition } from '../content';
import {
  loadAllLessonProgress,
  PROGRESS_UPDATED_EVENT,
  type LessonProgress,
} from '../utils/progressStore';
import {
  buildLearnerProjectsZip,
  hasEditedFiles,
  isProjectLesson,
  triggerZipDownload,
} from '../utils/zipExporter';

export interface ProgressDashboardProps {
  onOpenLesson: (lessonId: string) => void;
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
  mod: ModuleDefinition,
  progressMap: Record<string, LessonProgress>,
) {
  const total = mod.lessons.length;
  const completed = mod.lessons.filter(
    (lesson) => progressMap[lesson.id]?.codingPassed === true,
  ).length;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  const nextLesson =
    mod.lessons.find((lesson) => !progressMap[lesson.id]?.codingPassed) ??
    mod.lessons[0];
  return { total, completed, percent, nextLesson };
}

export function ProgressDashboard({ onOpenLesson }: ProgressDashboardProps) {
  const [progressMap, setProgressMap] = useState<Record<string, LessonProgress>>(
    () => loadAllLessonProgress(),
  );
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  useEffect(() => {
    const refresh = () => setProgressMap(loadAllLessonProgress());
    window.addEventListener(PROGRESS_UPDATED_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(PROGRESS_UPDATED_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const {
    coreModules,
    extensionModules,
    coreTotalUnits,
    coreCompletedUnits,
    corePercent,
    coreProjectBadges,
    extensionProjectBadges,
  } = useMemo(() => {
    const coreMods = CURRICULUM_MODULES.filter((m) =>
      CORE_MODULE_REGEX.test(m.id),
    );
    const extMods = CURRICULUM_MODULES.filter(
      (m) => !CORE_MODULE_REGEX.test(m.id),
    );

    const coreLessons = coreMods.flatMap((m) => m.lessons);
    const coreDone = coreLessons.filter(
      (l) => progressMap[l.id]?.codingPassed === true,
    ).length;
    const pct =
      coreLessons.length > 0
        ? Math.round((coreDone / coreLessons.length) * 100)
        : 0;

    const mapBadge = (
      mod: ModuleDefinition,
      isCore: boolean,
    ): ProjectBadgeInfo[] =>
      mod.lessons
        .filter((l) => isProjectLesson(l.id))
        .map((l) => {
          const prog = progressMap[l.id];
          const passed = prog?.codingPassed === true;
          const inProgress =
            !passed &&
            (Boolean(prog?.predictPassed) ||
              Boolean(prog?.parsonsPassed) ||
              hasEditedFiles(
                prog?.savedFiles,
                l.codingChallenge.starterFiles,
              ));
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
      corePercent: pct,
      coreProjectBadges: coreMods.flatMap((m) => mapBadge(m, true)),
      extensionProjectBadges: extMods.flatMap((m) => mapBadge(m, false)),
    };
  }, [progressMap]);

  const unlockedCoreBadges = coreProjectBadges.filter((b) => b.passed).length;
  const unlockedExtBadges = extensionProjectBadges.filter(
    (b) => b.passed,
  ).length;

  const handleExportZip = () => {
    const summary = buildLearnerProjectsZip(CURRICULUM_MODULES, progressMap);
    triggerZipDownload(summary);
    setExportNotice(
      summary.exportedProjectCount > 0
        ? `Đã tải xuống ${summary.fileName} gồm ${summary.exportedProjectCount} dự án bạn đã thực hành (${summary.exportedFileCount} tệp).`
        : `Đã tải xuống ${summary.fileName} kèm bộ khung dự án mẫu (${summary.exportedFileCount} tệp) để luyện tập ngoại tuyến.`,
    );
  };

  return (
    <section
      data-testid="progress-dashboard"
      className="space-y-6"
      aria-label="Trang Tổng quan tiến độ học tập"
    >
      {/* Hero Summary Card */}
      <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/30 p-4 sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <span className="inline-flex items-center rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/30">
              Tổng quan tiến độ PyVN Academy
            </span>
            <h2 className="text-xl font-bold text-white sm:text-2xl">
              Lộ trình 10 Học phần Lõi &amp; 21 Dự án Thực chiến
            </h2>
            <p className="text-xs text-slate-400 sm:text-sm">
              Tiến độ và mã nguồn của bạn được lưu tự động ngay trên trình duyệt
              (localStorage + IndexedDB).
            </p>
          </div>

          <button
            type="button"
            data-testid="export-projects-zip-btn"
            onClick={handleExportZip}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-500 active:scale-[0.99]"
          >
            <span>Xuất toàn bộ mã dự án (.zip)</span>
          </button>
        </div>

        {exportNotice && (
          <div
            data-testid="export-zip-notice"
            role="status"
            className="mt-4 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200"
          >
            {exportNotice}
          </div>
        )}

        {/* 3 Key Metrics */}
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <p className="text-xs text-slate-400">Hoàn thành 10 học phần lõi</p>
            <div className="mt-1 flex items-baseline justify-between">
              <span
                data-testid="core-completion-percent"
                className="text-2xl font-bold text-emerald-400"
              >
                {corePercent}%
              </span>
              <span className="font-mono text-xs text-slate-400">
                {coreCompletedUnits}/{coreTotalUnits} đơn vị
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${corePercent}%` }}
              />
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <p className="text-xs text-slate-400">Huy hiệu 21 dự án lõi</p>
            <div className="mt-1 flex items-baseline justify-between">
              <span
                data-testid="core-badges-count"
                className="text-2xl font-bold text-amber-400"
              >
                {unlockedCoreBadges}/{coreProjectBadges.length}
              </span>
              <span className="text-xs text-slate-400">huy hiệu đã mở</span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-amber-400 transition-all duration-300"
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

          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <p className="text-xs text-slate-400">Nhánh mở rộng Giao diện (M11)</p>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-2xl font-bold text-sky-400">
                {unlockedExtBadges}/{extensionProjectBadges.length}
              </span>
              <span className="text-xs text-slate-400">dự án mở rộng</span>
            </div>
            <p className="mt-2 text-xs text-slate-400">
              Web UI DOM (Pyodide FFI) &amp; Lộ trình PyQt5 cục bộ.
            </p>
          </div>
        </div>
      </div>

      {/* 10 Core Modules Progress Grid */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-white">
            Tiến độ 10 Học phần Lõi (M1 → M10)
          </h3>
          <span className="text-xs text-slate-400">
            Nhấn vào học phần để tiếp tục bài học tiếp theo
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-2">
          {coreModules.map((mod) => {
            const stats = getModuleStats(mod, progressMap);
            return (
              <div
                key={mod.id}
                data-testid={`dashboard-module-${mod.id}`}
                className="flex flex-col justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4 transition hover:border-slate-700"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-sm font-semibold text-white">
                      {mod.titleVi}
                    </h4>
                    <span className="shrink-0 rounded-full bg-slate-800 px-2 py-0.5 font-mono text-xs text-emerald-300">
                      {stats.percent}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        stats.percent === 100 ? 'bg-emerald-400' : 'bg-sky-500'
                      }`}
                      style={{ width: `${stats.percent}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-400">
                    Hoàn thành {stats.completed}/{stats.total} bài &amp; dự án
                  </span>
                  {stats.nextLesson && (
                    <button
                      type="button"
                      onClick={() => onOpenLesson(stats.nextLesson!.id)}
                      className="rounded-md bg-slate-800 px-2.5 py-1 font-medium text-sky-300 transition hover:bg-sky-600 hover:text-white"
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
            <h3 className="text-sm font-semibold text-sky-300">
              Nhánh Mở rộng Giao diện &amp; Ứng dụng (Tùy chọn)
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {extensionModules.map((mod) => {
                const stats = getModuleStats(mod, progressMap);
                return (
                  <div
                    key={mod.id}
                    data-testid={`dashboard-module-${mod.id}`}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-sky-500/30 bg-sky-950/20 p-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-sm font-semibold text-white">
                          {mod.titleVi}
                        </h4>
                        <span className="shrink-0 rounded-full bg-sky-500/20 px-2 py-0.5 font-mono text-xs text-sky-300">
                          {stats.percent}%
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-sky-400 transition-all duration-300"
                          style={{ width: `${stats.percent}%` }}
                        />
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-slate-300">
                        Hoàn thành {stats.completed}/{stats.total} đơn vị
                      </span>
                      {stats.nextLesson && (
                        <button
                          type="button"
                          onClick={() => onOpenLesson(stats.nextLesson!.id)}
                          className="rounded-md bg-sky-600/80 px-2.5 py-1 font-medium text-white transition hover:bg-sky-500"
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
          <h3 className="text-base font-bold text-white">
            Bộ Sưu Tập Huy Hiệu Dự Án Thực Chiến ({coreProjectBadges.length} lõi
            {extensionProjectBadges.length > 0
              ? ` + ${extensionProjectBadges.length} mở rộng`
              : ''}
            )
          </h3>
          <span className="text-xs text-slate-400">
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
                  ? 'border-amber-400/50 bg-amber-500/15 hover:bg-amber-500/20'
                  : badge.inProgress
                    ? 'border-sky-500/40 bg-sky-500/10 hover:bg-sky-500/15'
                    : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
              }`}
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                  badge.passed
                    ? 'bg-amber-400 text-slate-950 shadow-sm'
                    : badge.inProgress
                      ? 'bg-sky-500/25 text-sky-300 ring-1 ring-sky-500/40'
                      : 'bg-slate-800 text-slate-400'
                }`}
              >
                {badge.passed ? '★' : badge.code}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-[11px] font-semibold text-amber-300">
                    {badge.code}
                  </span>
                  {!badge.isCore && (
                    <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-medium text-sky-300">
                      M11
                    </span>
                  )}
                  <span className="ml-auto text-[11px] font-medium text-slate-400">
                    {badge.passed
                      ? 'Đã mở khóa'
                      : badge.inProgress
                        ? 'Đang làm'
                        : 'Chưa mở'}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs font-medium text-slate-100">
                  {badge.titleVi}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
