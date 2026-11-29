import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import type {
  PracticeCategory,
  PracticeExercise,
  PracticeStageMeta,
} from '../../content/practice/practiceTypes';
import { usePythonRunner } from '../../hooks/usePythonRunner';
import type { ThemeMode } from '../../hooks/useTheme';
import {
  applyAttemptResult,
  applyScoreResult,
  getEntryNextExerciseId,
  MILESTONE_LABEL_VI,
} from '../../utils/activeRecallEngine';
import {
  getPublicSampleStdin,
  parsePracticeStatement,
  toGradingChallenge,
} from '../../utils/practiceGrader';
import {
  createEmptyExerciseRecord,
  loadPracticeState,
  mutatePracticeState,
  saveExerciseCode,
  setExerciseHintLevel,
  type ReviewEntry,
} from '../../utils/practiceStore';
import {
  appendToLessonNote,
  countPythonSloc,
  loadLessonRefactorHistory,
  markPeekedSolutionBeforePass,
  recordFirstPassOrRefactor,
  type LessonRefactorHistory,
} from '../../utils/studyDataStore';
import type { AstReviewTip, ViErrorInfo } from '../../workers/protocol';
import { CodeEditor } from '../CodeEditor';
import { TerminalPanel } from '../TerminalPanel';
import { RichMarkdown, RichTextInline } from '../common/RichMarkdown';
import { AutoHintFailCard } from '../lesson/AutoHintFailCard';
import { HintAccordion } from '../lesson/HintAccordion';
import { QualityScoreCard } from '../lesson/QualityScoreCard';
import { TestResultsPanel } from '../lesson/TestResultsPanel';
import { ViErrorCard } from '../lesson/ViErrorCard';
import {
  ExerciseTimebox,
  type NavigationLockState,
} from '../timers/ExerciseTimebox';

const LazyCodeDiffModal = lazy(() =>
  import('../lesson/CodeDiffModal').then((mod) => ({
    default: mod.CodeDiffModal,
  })),
);

export interface PracticeWorkspaceProps {
  exercise: PracticeExercise;
  stageMeta: PracticeStageMeta;
  theme: ThemeMode;
  activeSession: ReviewEntry | null;
  sessionExercises: PracticeExercise[];
  onBackToHub: () => void;
  onSelectExercise: (
    stageId: number,
    exerciseId: string,
    sessionId?: string,
  ) => void;
  onNavigationLockChange?: (state: NavigationLockState) => void;
}

const CATEGORY_LABEL: Record<PracticeCategory, string> = {
  bugfix: 'Bugfix phản xạ',
  leetcode: 'LeetCode viết từ đầu',
  synthesis: 'Tổng hợp thực chiến',
};

export function PracticeWorkspace({
  exercise,
  stageMeta,
  theme,
  activeSession,
  sessionExercises,
  onBackToHub,
  onSelectExercise,
  onNavigationLockChange,
}: PracticeWorkspaceProps) {
  const initialRecord =
    loadPracticeState().exercises[exercise.id] ?? createEmptyExerciseRecord();

  const [code, setCode] = useState<string>(
    () => initialRecord.savedCode ?? exercise.starterCode,
  );
  const [preloadedStdinText, setPreloadedStdinText] = useState<string>(() =>
    getPublicSampleStdin(exercise),
  );
  const [failCount, setFailCount] = useState<number>(
    initialRecord.failedSubmits,
  );
  const [hintLevel, setHintLevel] = useState<number>(initialRecord.hintLevel);
  const [passed, setPassed] = useState<boolean>(initialRecord.passed);
  const [bestScore, setBestScore] = useState<number | null>(
    initialRecord.bestScore,
  );
  const [refactorHistory, setRefactorHistory] =
    useState<LessonRefactorHistory | null>(() =>
      loadLessonRefactorHistory(exercise.id),
    );
  const [diffModalOpen, setDiffModalOpen] = useState<boolean>(false);
  const [earlyUnlockConfirmOpen, setEarlyUnlockConfirmOpen] =
    useState<boolean>(false);
  const [diffUnlockedEarly, setDiffUnlockedEarly] = useState<boolean>(false);
  const [codingPassedNonce, setCodingPassedNonce] = useState<number>(0);
  const [firstTypeNonce, setFirstTypeNonce] = useState<number>(0);
  const [editorFocusNonce, setEditorFocusNonce] = useState<number>(0);

  const hasTypedRef = useRef<boolean>(false);
  const lastGradeRef = useRef<object | null>(null);
  const lastReviewRef = useRef<object | null>(null);
  const runner = usePythonRunner();

  const gradingChallenge = useMemo(
    () => toGradingChallenge(exercise),
    [exercise],
  );
  const statementDoc = useMemo(
    () => parsePracticeStatement(exercise.statementMarkdown),
    [exercise.statementMarkdown],
  );

  // Đồng bộ lại khi chuyển sang bài luyện đề khác
  useEffect(() => {
    const rec =
      loadPracticeState().exercises[exercise.id] ?? createEmptyExerciseRecord();
    setCode(rec.savedCode ?? exercise.starterCode);
    setPreloadedStdinText(getPublicSampleStdin(exercise));
    setFailCount(rec.failedSubmits);
    setHintLevel(rec.hintLevel);
    setPassed(rec.passed);
    setBestScore(rec.bestScore);
    setRefactorHistory(loadLessonRefactorHistory(exercise.id));
    setDiffModalOpen(false);
    setEarlyUnlockConfirmOpen(false);
    setDiffUnlockedEarly(false);
    hasTypedRef.current = false;
    lastGradeRef.current = null;
    lastReviewRef.current = null;
    runner.clearOutput();
    runner.clearResults();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exercise.id]);

  // Xử lý kết quả chấm bài từ Pyodide Worker
  useEffect(() => {
    const grade = runner.gradeResult;
    if (!grade || lastGradeRef.current === grade) return;
    lastGradeRef.current = grade;

    const updated = mutatePracticeState((cur) =>
      applyAttemptResult(cur, {
        exerciseId: exercise.id,
        stageId: exercise.stageId,
        difficulty: exercise.difficulty,
        passed: grade.passed,
      }),
    );

    const rec = updated.exercises[exercise.id];
    if (rec) {
      setFailCount(rec.failedSubmits);
      setPassed(rec.passed);
      if (!grade.passed) {
        const autoHint = rec.failedSubmits === 1 ? 1 : 2;
        if (autoHint > rec.hintLevel) {
          setExerciseHintLevel(exercise.id, autoHint);
          setHintLevel(autoHint);
        }
      }
    }

    if (grade.passed) {
      setCodingPassedNonce((n) => n + 1);
      const nextHistory = recordFirstPassOrRefactor(
        exercise.id,
        code,
        countPythonSloc(code),
        0,
      );
      setRefactorHistory(nextHistory);
      runner.reviewCode(code, exercise.solutionCode, {
        gradePassed: true,
        strictStdout: true,
        passedCount: grade.passedCount,
        totalCount: grade.totalCount,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runner.gradeResult, exercise.id, exercise.stageId, exercise.difficulty]);

  // Lưu điểm 4-3-2-1 cao nhất khi AST review hoàn tất
  useEffect(() => {
    const review = runner.reviewResult;
    if (!review || lastReviewRef.current === review) return;
    lastReviewRef.current = review;
    const total = review.rubricScore?.total;
    if (typeof total !== 'number') return;

    const updated = mutatePracticeState((cur) =>
      applyScoreResult(cur, exercise.id, total),
    );
    const rec = updated.exercises[exercise.id];
    if (rec && typeof rec.bestScore === 'number') {
      setBestScore(rec.bestScore);
    }
    if (passed) {
      const nextHistory = recordFirstPassOrRefactor(
        exercise.id,
        code,
        review.userSloc,
        review.pythonicTips.length + review.pep8Hints.length,
      );
      setRefactorHistory(nextHistory);
    }
  }, [code, exercise.id, passed, runner.reviewResult]);

  const handleCodeChange = (nextCode: string) => {
    setCode(nextCode);
    saveExerciseCode(exercise.id, nextCode);
    if (!hasTypedRef.current) {
      hasTypedRef.current = true;
      setFirstTypeNonce((n) => n + 1);
    }
  };

  const handleRun = () => {
    const stdinLines = preloadedStdinText.length
      ? preloadedStdinText.split(/\r?\n/)
      : [];
    runner.runCode(code, { preloadedStdinLines: stdinLines, vfsMode: 'memfs' });
  };

  const handleGrade = () => {
    runner.gradeCode(code, gradingChallenge);
  };

  const handleResetStarter = () => {
    setCode(exercise.starterCode);
    saveExerciseCode(exercise.id, exercise.starterCode);
    hasTypedRef.current = false;
  };

  const handleOpenDiff = () => {
    setDiffModalOpen(true);
    if (!runner.reviewResult && !runner.isReviewing && runner.status === 'ready') {
      runner.reviewCode(code, exercise.solutionCode, {
        gradePassed: passed,
        strictStdout: true,
        passedCount: runner.gradeResult?.passedCount,
        totalCount: runner.gradeResult?.totalCount,
      });
    }
  };

  const handleSaveErrorToNotes = (err: ViErrorInfo) => {
    const block = [
      `### Lỗi hay gặp (${exercise.id}): ${err.errorType}`,
      `- **Nguyên nhân:** ${err.causeVi}`,
      `- **Cách sửa:** ${err.suggestionVi}`,
    ].join('\n');
    appendToLessonNote(exercise.id, block, ['#bay-hay-gap']);
  };

  const handleSaveTipToNotes = (tip: AstReviewTip) => {
    const block = [
      `### Mẹo Pythonic (${exercise.id}): ${tip.titleVi}`,
      `- ${tip.detailVi}`,
      ...(tip.snippet.trim()
        ? ['```python', tip.snippet.trim(), '```']
        : []),
    ].join('\n');
    appendToLessonNote(exercise.id, block, ['#pythonic']);
  };

  const nextRecallExerciseId = useMemo(() => {
    if (!activeSession) return null;
    return getEntryNextExerciseId(activeSession, exercise.id);
  }, [activeSession, exercise.id]);

  const isSessionDone =
    Boolean(activeSession) &&
    (activeSession?.status === 'completed' ||
      (activeSession?.exerciseIds.every((id) =>
        activeSession.passedIds.includes(id),
      ) ??
        false));

  const isBusy = runner.isRunning || runner.isGrading || runner.isTracing;
  const canExecute = runner.status === 'ready' && !isBusy;

  return (
    <div
      data-testid="practice-workspace"
      className="flex h-[calc(100vh-48px)] flex-col overflow-hidden bg-[var(--bg-canvas)]"
    >
      {/* Header gọn */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="practice-back-hub-btn"
            onClick={onBackToHub}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            ← Kho Luyện Đề
          </button>
          <span className="rounded bg-[var(--accent-colab-soft)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--accent-colab)]">
            {exercise.id}
          </span>
          <span className="text-xs font-semibold text-[var(--text-primary)]">
            {stageMeta.title}
          </span>
          <span className="hidden text-xs text-[var(--text-secondary)] sm:inline">
            · {CATEGORY_LABEL[exercise.category]} · Độ khó {exercise.difficulty}
            /10
          </span>
        </div>

        <div className="flex items-center gap-2">
          <ExerciseTimebox
            lessonId={exercise.id}
            estimatedMinutes={exercise.estimatedMinutes}
            isLessonPassed={passed}
            canLockNavigation={!passed}
            codingPassedSignal={codingPassedNonce}
            firstTypeSignal={firstTypeNonce}
            toggleSignal={0}
            onLockStateChange={onNavigationLockChange}
          />
        </div>
      </div>

      {/* Banner Phiên Active Recall (nếu đang ôn theo cặp) */}
      {activeSession && (
        <div
          data-testid="active-recall-session-bar"
          className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 text-xs"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-[var(--accent-amber-soft)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--accent-amber)]">
              Active Recall ({MILESTONE_LABEL_VI[activeSession.milestone]})
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {sessionExercises.map((ex, idx) => {
                const isCur = ex.id === exercise.id;
                const isDone = activeSession.passedIds.includes(ex.id);
                return (
                  <button
                    key={ex.id}
                    type="button"
                    data-testid={`recall-pair-tab-${idx + 1}`}
                    onClick={() =>
                      onSelectExercise(ex.stageId, ex.id, activeSession.id)
                    }
                    className={`rounded-md border px-2.5 py-0.5 font-medium transition ${
                      isCur
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                        : isDone
                          ? 'border-[var(--accent-success)]/45 bg-[var(--accent-success-soft)] text-[var(--accent-success)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {isDone ? '✔ ' : ''}Bài {idx + 1}: {ex.title}
                  </button>
                );
              })}
            </div>
          </div>

          {passed && nextRecallExerciseId && (
            <button
              type="button"
              data-testid="recall-next-exercise-btn"
              onClick={() => {
                const target = sessionExercises.find(
                  (e) => e.id === nextRecallExerciseId,
                );
                onSelectExercise(
                  target?.stageId ?? exercise.stageId,
                  nextRecallExerciseId,
                  activeSession.id,
                );
              }}
              className="rounded-lg bg-[var(--accent-success-solid)] px-3 py-1 font-semibold text-white transition hover:opacity-90"
            >
              Chuyển sang bài tiếp theo →
            </button>
          )}

          {isSessionDone && (
            <span
              data-testid="recall-session-complete"
              className="rounded-md bg-[var(--accent-success-soft)] px-2.5 py-1 font-semibold text-[var(--accent-success)]"
            >
              ✔ Hoàn tất phiên Active Recall ({activeSession.passedIds.length}/
              {activeSession.exerciseIds.length})
            </span>
          )}
        </div>
      )}

      {/* Split Workspace */}
      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-12">
        {/* Cột trái: Đề bài phẳng LeetCode + Kết quả + Điểm 4-3-2-1 + Gợi ý */}
        <div className="min-h-0 overflow-y-auto border-b border-[var(--border-subtle)] px-5 py-5 lg:col-span-6 lg:border-b-0 lg:border-r lg:px-7">
          <div className="mx-auto max-w-2xl space-y-6">
            <article
              data-testid="practice-statement-doc"
              className="space-y-5"
            >
              <header className="space-y-1.5 border-b border-[var(--doc-divider)] pb-4">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
                  <span>{CATEGORY_LABEL[exercise.category]}</span>
                  <span>·</span>
                  <span className="font-mono">
                    Độ khó {exercise.difficulty}/10
                  </span>
                  <span>·</span>
                  <span>~{exercise.estimatedMinutes} phút</span>
                  {passed && (
                    <span className="rounded bg-[var(--accent-success-soft)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--accent-success)]">
                      Đã Pass
                    </span>
                  )}
                </div>
                <h1 className="text-lg font-bold tracking-tight text-[var(--text-primary)] sm:text-xl">
                  {exercise.title}
                </h1>
              </header>

              {statementDoc.descriptionMd && (
                <section className="space-y-2">
                  <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
                    Mô tả bài toán
                  </h2>
                  <RichMarkdown content={statementDoc.descriptionMd} />
                </section>
              )}

              {(statementDoc.inputMd || statementDoc.outputMd) && (
                <section className="space-y-4 border-t border-[var(--doc-divider)] pt-4">
                  {statementDoc.inputMd && (
                    <div className="space-y-1.5">
                      <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
                        Đầu vào (Input)
                      </h2>
                      <RichMarkdown content={statementDoc.inputMd} />
                    </div>
                  )}
                  {statementDoc.outputMd && (
                    <div className="space-y-1.5">
                      <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
                        Đầu ra (Output)
                      </h2>
                      <RichMarkdown content={statementDoc.outputMd} />
                    </div>
                  )}
                </section>
              )}

              {statementDoc.constraintsMd && (
                <section className="space-y-1.5 border-t border-[var(--doc-divider)] pt-4">
                  <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
                    Ràng buộc (Constraints)
                  </h2>
                  <RichMarkdown content={statementDoc.constraintsMd} />
                </section>
              )}

              {statementDoc.sample && (
                <section className="space-y-3 border-t border-[var(--doc-divider)] pt-4">
                  <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
                    Sample Test Case
                  </h2>
                  <div className="space-y-3 rounded-lg bg-[var(--doc-code-bg)] px-4 py-3 font-mono text-[13px] leading-[1.6] text-[var(--text-primary)]">
                    {statementDoc.sample.input && (
                      <div>
                        <div className="font-sans text-[12px] font-semibold text-[var(--text-secondary)]">
                          Input:
                        </div>
                        <pre className="mt-1 overflow-x-auto whitespace-pre-wrap">
                          {statementDoc.sample.input}
                        </pre>
                      </div>
                    )}
                    {statementDoc.sample.output && (
                      <div>
                        <div className="font-sans text-[12px] font-semibold text-[var(--text-secondary)]">
                          Output:
                        </div>
                        <pre className="mt-1 overflow-x-auto whitespace-pre-wrap">
                          {statementDoc.sample.output}
                        </pre>
                      </div>
                    )}
                  </div>
                  {statementDoc.sample.explanationMd && (
                    <p className="text-[13.5px] leading-[1.65] text-[var(--text-secondary)]">
                      <strong className="font-semibold text-[var(--text-primary)]">
                        Giải thích:{' '}
                      </strong>
                      <RichTextInline text={statementDoc.sample.explanationMd} />
                    </p>
                  )}
                </section>
              )}

              {statementDoc.extras.map((extra) => (
                <section
                  key={extra.title}
                  className="space-y-1.5 border-t border-[var(--doc-divider)] pt-4"
                >
                  <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
                    {extra.title}
                  </h2>
                  <RichMarkdown content={extra.md} />
                </section>
              ))}
            </article>

            {/* Bảng điểm 4-3-2-1 sau khi Pass + nút Code Diff */}
            {(passed || runner.isReviewing || runner.reviewResult?.rubricScore) && (
              <div className="space-y-2 border-t border-[var(--doc-divider)] pt-4">
                <QualityScoreCard
                  rubricScore={runner.reviewResult?.rubricScore ?? null}
                  bestScore={bestScore ?? undefined}
                  isReviewing={runner.isReviewing}
                  onOpenCodeDiff={handleOpenDiff}
                />
                {(passed || diffUnlockedEarly) && (
                  <button
                    type="button"
                    data-testid="practice-open-diff-btn"
                    onClick={handleOpenDiff}
                    className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent-primary)]"
                  >
                    So sánh lời giải chuẩn (Code Diff &amp; AST)
                  </button>
                )}
              </div>
            )}

            {/* Gợi ý tự động khi nộp sai */}
            {runner.gradeResult &&
              !runner.gradeResult.passed &&
              !runner.isGrading && (
                <AutoHintFailCard
                  gradeResult={runner.gradeResult}
                  testCases={gradingChallenge.testCases}
                  hints={exercise.hints}
                  failCount={failCount}
                  unlockedHintLevel={hintLevel}
                  onUnlockHintLevel3={() => {
                    setExerciseHintLevel(exercise.id, 3);
                    setHintLevel(3);
                  }}
                  onSaveErrorToNotes={handleSaveErrorToNotes}
                />
              )}

            {/* Kết quả kiểm thử công khai + ẩn */}
            <TestResultsPanel
              testCases={gradingChallenge.testCases}
              gradeResult={runner.gradeResult}
              isGrading={runner.isGrading}
              codingPassed={passed}
              unlockedHintLevel={hintLevel}
              onOpenCodeDiff={handleOpenDiff}
              onRequestEarlyUnlockDiff={() => setEarlyUnlockConfirmOpen(true)}
            />

            {/* Gợi ý 3 nấc */}
            <HintAccordion
              hints={exercise.hints}
              unlockedLevel={hintLevel}
              onUnlockNext={() => {
                const next = Math.min(3, hintLevel + 1);
                setExerciseHintLevel(exercise.id, next);
                setHintLevel(next);
              }}
            />
          </div>
        </div>

        {/* Cột phải: CodeMirror 6 + Lỗi tiếng Việt + Terminal */}
        <div className="flex min-h-0 flex-col bg-[var(--bg-canvas)] p-3.5 lg:col-span-6">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="practice-run-btn"
                disabled={!canExecute}
                onClick={handleRun}
                className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent-colab)] disabled:opacity-45"
              >
                ▶ Chạy thử
              </button>
              <button
                type="button"
                data-testid="practice-grade-btn"
                disabled={!canExecute}
                onClick={handleGrade}
                className="rounded-lg bg-[var(--accent-success-solid)] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-45"
              >
                {runner.isGrading ? 'Đang chấm...' : 'Chấm bài'}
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
              <button
                type="button"
                data-testid="practice-reset-code-btn"
                onClick={handleResetStarter}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
              >
                Khôi phục mã gốc
              </button>
            </div>

            {runner.lastDurationMs !== null && (
              <span className="rounded-md bg-[var(--inline-code-bg)] px-2 py-1 font-mono text-[11px] text-[var(--text-secondary)]">
                {runner.lastDurationMs} ms
              </span>
            )}
          </div>

          <div className="min-h-[220px] flex-1 overflow-hidden">
            <CodeEditor
              value={code}
              onChange={handleCodeChange}
              theme={theme}
              focusNonce={editorFocusNonce}
              onRunShortcut={handleRun}
              onGradeShortcut={handleGrade}
            />
          </div>

          {runner.lastViError && (
            <div className="mt-2.5">
              <ViErrorCard
                error={runner.lastViError}
                onSaveErrorToNotes={handleSaveErrorToNotes}
              />
            </div>
          )}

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

      {/* Xác nhận mở sớm lời giải */}
      {earlyUnlockConfirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
        >
          <div className="w-full max-w-md space-y-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-5 text-xs shadow-2xl">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              Xem lời giải chuẩn trước khi Pass?
            </h3>
            <p className="leading-relaxed text-[var(--text-secondary)]">
              Bạn vẫn nên tự suy nghĩ thêm từ 3 nấc gợi ý trước khi xem đáp án.
              Nếu mở bây giờ, lịch sử sẽ ghi nhận bạn đã tham khảo lời giải trước
              khi hoàn thành.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEarlyUnlockConfirmOpen(false)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-[var(--text-secondary)]"
              >
                Quay lại tự làm
              </button>
              <button
                type="button"
                onClick={() => {
                  const updated = markPeekedSolutionBeforePass(exercise.id);
                  setRefactorHistory(updated);
                  setDiffUnlockedEarly(true);
                  setEarlyUnlockConfirmOpen(false);
                  handleOpenDiff();
                }}
                className="rounded-lg bg-[var(--accent-colab-solid)] px-3.5 py-1.5 font-semibold text-white"
              >
                Đồng ý mở lời giải
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lazy-loaded Code Diff & AST Review Modal */}
      {diffModalOpen && (
        <Suspense fallback={null}>
          <LazyCodeDiffModal
            isOpen={diffModalOpen}
            lessonTitleVi={`${exercise.id} — ${exercise.title}`}
            userCode={code}
            solutionCode={exercise.solutionCode}
            theme={theme}
            reviewResult={runner.reviewResult}
            isReviewing={runner.isReviewing}
            refactorHistory={refactorHistory}
            peekedBeforePass={Boolean(refactorHistory?.peekedBeforePass)}
            onClose={() => setDiffModalOpen(false)}
            onRefactorFocusEditor={() => setEditorFocusNonce((n) => n + 1)}
            onSaveTipToNotes={handleSaveTipToNotes}
          />
        </Suspense>
      )}
    </div>
  );
}
