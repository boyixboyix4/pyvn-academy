import { useEffect, useMemo, useRef, useState } from 'react';
import {
  EVOLUTION_CHAINS,
  type EvolutionChainSpec,
  type EvolutionLevelSpec,
} from '../../content/evolution/evolutionProblems';
import type { ThemeMode } from '../../hooks/useTheme';
import { usePythonRunner } from '../../hooks/usePythonRunner';
import {
  EVOLUTION_UPDATED_EVENT,
  loadEvolutionProgress,
  markEvolutionLevelPassed,
  saveEvolutionActiveLevel,
  saveEvolutionChainCode,
  type EvolutionProgressState,
} from '../../utils/evolutionStore';
import { CodeEditor } from '../CodeEditor';
import { TerminalPanel } from '../TerminalPanel';
import { RichMarkdown, RichTextInline } from '../common/RichMarkdown';

export interface EvolutionWorkspaceProps {
  theme: ThemeMode;
}

export function EvolutionWorkspace({ theme }: EvolutionWorkspaceProps) {
  const [evoProgress, setEvoProgress] = useState<EvolutionProgressState>(() =>
    loadEvolutionProgress(),
  );
  const [selectedChainId, setSelectedChainId] = useState<string>(
    EVOLUTION_CHAINS[0]?.id ?? 'evo-range-sum',
  );
  const [preloadedStdinText, setPreloadedStdinText] = useState<string>('');
  const [showHint, setShowHint] = useState<boolean>(false);
  const [justPassedLevelId, setJustPassedLevelId] = useState<string | null>(
    null,
  );
  const [lastBenchDurationMs, setLastBenchDurationMs] = useState<number | null>(
    null,
  );
  const lastProcessedGradeRef = useRef<object | null>(null);
  const runner = usePythonRunner();

  useEffect(() => {
    const refresh = () => setEvoProgress(loadEvolutionProgress());
    window.addEventListener(EVOLUTION_UPDATED_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(EVOLUTION_UPDATED_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const activeChain: EvolutionChainSpec = useMemo(
    () =>
      EVOLUTION_CHAINS.find((c) => c.id === selectedChainId) ??
      EVOLUTION_CHAINS[0]!,
    [selectedChainId],
  );

  const activeLevelIdx = Math.min(
    Math.max(0, evoProgress.activeLevelByChain[activeChain.id] ?? 0),
    activeChain.levels.length - 1,
  );

  const activeLevel: EvolutionLevelSpec =
    activeChain.levels[activeLevelIdx] ?? activeChain.levels[0]!;

  const code =
    evoProgress.savedCodeByChain[activeChain.id] ??
    activeChain.levels[0]?.starterCode ??
    '';

  useEffect(() => {
    setShowHint(false);
    setJustPassedLevelId(null);
    setPreloadedStdinText(activeLevel.sample.inputLines.join('\n'));
    runner.clearOutput();
    runner.clearResults();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLevel.id]);

  // Capture pass & runtime (ms) from worker grading
  useEffect(() => {
    const grade = runner.gradeResult;
    if (!grade || lastProcessedGradeRef.current === grade) return;
    lastProcessedGradeRef.current = grade;

    const runtimeMs = runner.lastDurationMs;
    if (runtimeMs !== null) {
      setLastBenchDurationMs(runtimeMs);
    }
    if (grade.passed) {
      const updated = markEvolutionLevelPassed(activeLevel.id, runtimeMs);
      setEvoProgress(updated);
      setJustPassedLevelId(activeLevel.id);
    } else {
      setJustPassedLevelId(null);
    }
  }, [activeLevel.id, runner.gradeResult, runner.lastDurationMs]);

  const handleCodeChange = (nextCode: string) => {
    const updated = saveEvolutionChainCode(activeChain.id, nextCode);
    setEvoProgress(updated);
  };

  const handleSelectChain = (chainId: string) => {
    setSelectedChainId(chainId);
  };

  const handleSelectLevel = (idx: number) => {
    const updated = saveEvolutionActiveLevel(activeChain.id, idx);
    setEvoProgress(updated);
  };

  const handleRun = () => {
    const stdinLines = preloadedStdinText.length
      ? preloadedStdinText.split(/\r?\n/)
      : [];
    runner.runCode(code, { preloadedStdinLines: stdinLines, vfsMode: 'memfs' });
  };

  const handleGrade = () => {
    setJustPassedLevelId(null);
    runner.gradeCode(code, activeLevel.challenge);
  };

  const handleLoadStarter = () => {
    handleCodeChange(activeLevel.starterCode);
  };

  const handleUpgradeNextLevel = () => {
    const nextIdx = activeLevelIdx + 1;
    if (nextIdx >= activeChain.levels.length) return;
    // Preserve current editor code verbatim so learners upgrade their own algorithm
    handleSelectLevel(nextIdx);
  };

  const levelRecord = evoProgress.passedLevels[activeLevel.id];
  const isCurrentPassed =
    justPassedLevelId === activeLevel.id || Boolean(levelRecord?.passed);
  const displayedRuntimeMs =
    lastBenchDurationMs ??
    runner.lastDurationMs ??
    levelRecord?.bestRuntimeMs ??
    null;
  const isBusy = runner.isRunning || runner.isGrading || runner.isTracing;
  const canExecute = runner.status === 'ready' && !isBusy;

  return (
    <div
      data-testid="evolution-workspace"
      className="flex h-[calc(100vh-48px)] flex-col overflow-hidden bg-[var(--bg-canvas)]"
    >
      {/* Top Chain & Level Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {EVOLUTION_CHAINS.map((chain) => {
            const chainPassedCount = chain.levels.filter(
              (l) => evoProgress.passedLevels[l.id]?.passed,
            ).length;
            const active = chain.id === activeChain.id;

            return (
              <button
                key={chain.id}
                type="button"
                data-testid={`evo-chain-tab-${chain.id}`}
                onClick={() => handleSelectChain(chain.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                  active
                    ? 'border-[var(--accent-colab)] bg-[var(--accent-colab-soft)] text-[var(--accent-colab)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span>{chain.shortTitleVi}</span>
                <span className="font-mono text-[10px] opacity-80">
                  {chainPassedCount}/{chain.levels.length}
                </span>
              </button>
            );
          })}
        </div>

        {/* Level Stepper */}
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="tablist"
          aria-label="Cấp độ tiến hóa bài toán"
        >
          {activeChain.levels.map((lvl, idx) => {
            const passed = Boolean(evoProgress.passedLevels[lvl.id]?.passed);
            const bestMs = evoProgress.passedLevels[lvl.id]?.bestRuntimeMs;
            const active = idx === activeLevelIdx;

            return (
              <button
                key={lvl.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`evo-level-tab-${lvl.levelNumber}`}
                onClick={() => handleSelectLevel(idx)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                    : passed
                      ? 'border-[var(--accent-success)]/45 bg-[var(--accent-success-soft)] text-[var(--accent-success)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span>
                  {passed ? '✔ ' : ''}Cấp {lvl.levelNumber}
                </span>
                <span className="font-mono text-[10px] opacity-80">
                  {lvl.complexityBadge}
                </span>
                {typeof bestMs === 'number' && (
                  <span className="hidden font-mono text-[10px] opacity-75 sm:inline">
                    · {bestMs}ms
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split Area */}
      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-12">
        {/* Left: Flat Gemini Canvas / LeetCode Document */}
        <div className="min-h-0 overflow-y-auto border-b border-[var(--border-subtle)] px-5 py-5 lg:col-span-6 lg:border-b-0 lg:border-r lg:px-7">
          <article
            data-testid="evolution-problem-doc"
            className="mx-auto max-w-2xl space-y-6"
          >
            <header className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-[12px] text-[var(--text-secondary)]">
                <span>{activeChain.titleVi}</span>
                <span>·</span>
                <span>{activeLevel.badgeVi}</span>
                <span>·</span>
                <span className="font-mono">{activeLevel.complexityBadge}</span>
              </div>
              <h2 className="text-[19px] font-semibold tracking-tight text-[var(--text-primary)]">
                <RichTextInline text={activeLevel.titleVi} />
              </h2>
            </header>

            {activeLevel.whyOldFailedVi && (
              <section
                data-testid="evolution-why-old-failed"
                className="space-y-1.5 rounded-r-lg border-l-2 border-[var(--accent-colab)] bg-[var(--doc-code-bg)] px-4 py-3"
              >
                <h3 className="text-[13.5px] font-semibold text-[var(--accent-colab)]">
                  Vì sao cách cũ thất bại?
                </h3>
                <RichMarkdown content={activeLevel.whyOldFailedVi} compact />
              </section>
            )}

            {/* 1. Mô tả bài toán */}
            <section
              data-testid="evolution-doc-description"
              className="space-y-2"
            >
              <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">
                Mô tả bài toán
              </h3>
              <RichMarkdown content={activeLevel.descriptionMd} />
            </section>

            {/* 2 & 3. Đầu vào & Đầu ra */}
            <section
              data-testid="evolution-doc-io"
              className="space-y-4 border-t border-[var(--doc-divider)] pt-5"
            >
              <div className="space-y-1.5">
                <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">
                  Đầu vào (Input)
                </h3>
                <ul className="list-disc space-y-1.5 pl-5 text-[14.5px] leading-[1.7] text-[var(--text-primary)]">
                  {activeLevel.inputItems.map((item, idx) => (
                    <li key={idx}>
                      <RichTextInline text={item} />
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-1.5">
                <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">
                  Đầu ra (Output)
                </h3>
                <ul className="list-disc space-y-1.5 pl-5 text-[14.5px] leading-[1.7] text-[var(--text-primary)]">
                  {activeLevel.outputItems.map((item, idx) => (
                    <li key={idx}>
                      <RichTextInline text={item} />
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* 4. Ràng buộc */}
            <section
              data-testid="evolution-doc-constraints"
              className="space-y-1.5 border-t border-[var(--doc-divider)] pt-5"
            >
              <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">
                Ràng buộc (Constraints)
              </h3>
              <ul className="list-disc space-y-1.5 pl-5 text-[14.5px] leading-[1.7] text-[var(--text-primary)]">
                {activeLevel.constraints.map((item, idx) => (
                  <li key={idx}>
                    <RichTextInline text={item} />
                  </li>
                ))}
              </ul>
            </section>

            {/* 5. Sample Test Case */}
            <section
              data-testid="evolution-doc-sample"
              className="space-y-3 border-t border-[var(--doc-divider)] pt-5"
            >
              <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">
                Sample Test Case
              </h3>

              <div className="space-y-3 rounded-lg bg-[var(--doc-code-bg)] px-4 py-3.5 font-mono text-[13px] leading-[1.65] text-[var(--text-primary)]">
                <div>
                  <div className="font-sans text-[12px] font-semibold text-[var(--text-secondary)]">
                    Input:
                  </div>
                  <pre className="mt-1 overflow-x-auto whitespace-pre-wrap text-[var(--text-primary)]">
                    {activeLevel.sample.inputLines.join('\n')}
                  </pre>
                </div>

                <div>
                  <div className="font-sans text-[12px] font-semibold text-[var(--text-secondary)]">
                    Output:
                  </div>
                  <pre className="mt-1 overflow-x-auto whitespace-pre-wrap text-[var(--text-primary)]">
                    {activeLevel.sample.outputLines.join('\n')}
                  </pre>
                </div>
              </div>

              <p className="text-[13.5px] leading-[1.65] text-[var(--text-secondary)]">
                <strong className="font-semibold text-[var(--text-primary)]">
                  Giải thích:{' '}
                </strong>
                <RichTextInline text={activeLevel.sample.explanationVi} />
              </p>
            </section>

            {/* Collapsible Hint + Grade Summary */}
            <section className="space-y-3 border-t border-[var(--doc-divider)] pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-testid="evo-hint-btn"
                  onClick={() => setShowHint((prev) => !prev)}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
                >
                  {showHint ? 'Ẩn gợi ý tối ưu' : 'Xem gợi ý thuật toán'}
                </button>
                <button
                  type="button"
                  data-testid="evo-load-starter-btn"
                  onClick={handleLoadStarter}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
                >
                  Nạp khung gợi ý cấp này
                </button>
              </div>

              {showHint && (
                <div
                  data-testid="evo-hint-box"
                  className="rounded-lg bg-[var(--doc-code-bg)] px-4 py-3 text-[13.5px] leading-relaxed text-[var(--text-primary)]"
                >
                  <RichTextInline text={activeLevel.hintVi} />
                </div>
              )}

              {isCurrentPassed && (
                <div
                  data-testid="evolution-pass-banner"
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--accent-success)]/50 bg-[var(--accent-success-soft)] px-4 py-3 text-xs"
                >
                  <div className="space-y-0.5">
                    <p className="font-semibold text-[var(--accent-success)]">
                      ✔ Vượt qua Cấp {activeLevel.levelNumber}/
                      {activeChain.levels.length}
                      {displayedRuntimeMs !== null
                        ? ` (${displayedRuntimeMs} ms trên Pyodide)`
                        : ''}
                    </p>
                    <p className="text-[var(--text-secondary)]">
                      {activeLevelIdx < activeChain.levels.length - 1
                        ? 'Code cũ của bạn sẽ được giữ nguyên để bạn trực tiếp nâng cấp cho cấp tiếp theo.'
                        : 'Bạn đã chinh phục trọn vẹn cả chuỗi tiến hóa này!'}
                    </p>
                  </div>

                  {activeLevelIdx < activeChain.levels.length - 1 && (
                    <button
                      type="button"
                      data-testid="evolution-next-level-btn"
                      onClick={handleUpgradeNextLevel}
                      className="rounded-lg bg-[var(--accent-colab-solid)] px-3.5 py-1.5 font-semibold text-white transition hover:opacity-90"
                    >
                      Nâng cấp lên Cấp {activeLevelIdx + 2} →
                    </button>
                  )}
                </div>
              )}

              {runner.gradeResult && (
                <div
                  data-testid="evo-test-results"
                  className="space-y-1.5 pt-1 text-xs"
                >
                  <p className="font-semibold text-[var(--text-secondary)]">
                    Kết quả kiểm thử ({runner.gradeResult.passedCount}/
                    {runner.gradeResult.totalCount})
                  </p>
                  {runner.gradeResult.results.map((tc) => (
                    <div
                      key={tc.id}
                      className={`rounded-lg border px-3 py-2 ${
                        tc.passed
                          ? 'border-[var(--accent-success)]/40 bg-[var(--accent-success-soft)]/50 text-[var(--text-primary)]'
                          : 'border-[var(--accent-danger)]/40 bg-[var(--accent-danger-soft)]/50 text-[var(--text-primary)]'
                      }`}
                    >
                      <span
                        className={`mr-1.5 font-bold ${
                          tc.passed
                            ? 'text-[var(--accent-success)]'
                            : 'text-[var(--accent-danger)]'
                        }`}
                      >
                        {tc.passed ? '✔' : '✘'}
                      </span>
                      <span>
                        {tc.isHidden ? 'Kiểm tra hiệu năng / dữ liệu ẩn' : tc.descriptionVi}
                      </span>
                      {!tc.passed && (
                        <p className="mt-1 text-[11px] text-[var(--accent-danger)]">
                          <RichTextInline text={tc.messageVi} />
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          </article>
        </div>

        {/* Right: CodeMirror 6 Editor + Live Runtime + Terminal */}
        <div className="flex min-h-0 flex-col bg-[var(--bg-canvas)] p-3.5 lg:col-span-6">
          {/* Toolbar */}
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="evo-run-btn"
                disabled={!canExecute}
                onClick={handleRun}
                className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent-colab)] disabled:opacity-45"
              >
                ▶ Chạy thử
              </button>
              <button
                type="button"
                data-testid="evo-grade-btn"
                disabled={!canExecute}
                onClick={handleGrade}
                className="rounded-lg bg-[var(--accent-success-solid)] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-45"
              >
                {runner.isGrading
                  ? 'Đang chấm...'
                  : `Chấm bài Cấp ${activeLevel.levelNumber}`}
              </button>
              {isBusy && (
                <button
                  type="button"
                  onClick={runner.stopExecution}
                  className="rounded-lg bg-[var(--accent-danger-solid)] px-3 py-1.5 text-xs font-semibold text-white"
                >
                  Dừng
                </button>
              )}
            </div>

            <span
              data-testid="evolution-runtime-badge"
              className="rounded-md bg-[var(--inline-code-bg)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--text-primary)]"
            >
              ⏱{' '}
              {displayedRuntimeMs !== null
                ? `${displayedRuntimeMs} ms`
                : 'Chưa đo (ms)'}
            </span>
          </div>

          {/* Code Editor */}
          <div className="min-h-[240px] flex-1 overflow-hidden">
            <CodeEditor
              value={code}
              onChange={handleCodeChange}
              theme={theme}
              onRunShortcut={handleRun}
              onGradeShortcut={handleGrade}
            />
          </div>

          {/* Terminal + preloaded stdin */}
          <div className="mt-2.5">
            <TerminalPanel
              status={runner.status}
              statusMessageVi={runner.statusMessageVi}
              pythonVersion={runner.pythonVersion}
              isRunning={isBusy}
              waitingForInput={runner.waitingForInput}
              isCrossOriginIsolated={runner.isCrossOriginIsolated}
              outputs={runner.outputs}
              lastDurationMs={runner.lastDurationMs}
              preloadedStdinText={preloadedStdinText}
              onPreloadedStdinChange={setPreloadedStdinText}
              onSubmitStdin={runner.submitStdin}
              onClear={runner.clearOutput}
              onRestartWorker={runner.restartWorker}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
