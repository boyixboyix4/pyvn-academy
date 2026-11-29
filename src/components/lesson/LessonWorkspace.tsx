import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import {
  getShortcutLabel,
  isMacPlatform,
  type LessonShortcutAction,
} from '../../config/shortcuts';
import type { ThemeMode } from '../../hooks/useTheme';
import type { LayoutMode } from '../../hooks/useWorkspacePrefs';
import { usePythonRunner } from '../../hooks/usePythonRunner';
import type { LessonSpec } from '../../types/lesson';
import {
  applyFastTrackForLessons,
  evaluateFastTrackEligibility,
  type FastTrackOffer,
} from '../../utils/fastTrack';
import {
  createDefaultProgress,
  loadAllLessonProgress,
  loadLessonProgress,
  saveLessonProgress,
  type LessonProgress,
} from '../../utils/progressStore';
import {
  appendToLessonNote,
  countPythonSloc,
  loadLessonRefactorHistory,
  markPeekedSolutionBeforePass,
  recordFirstPassOrRefactor,
  STUDY_DATA_UPDATED_EVENT,
  type LessonRefactorHistory,
} from '../../utils/studyDataStore';
import {
  extractWebAudioFrequency,
  playAlarmTone,
} from '../../utils/webAudio';
import type { AstReviewTip, GradeResult, VfsMode, ViErrorInfo } from '../../workers/protocol';
import { CodeEditor } from '../CodeEditor';
import { TerminalPanel } from '../TerminalPanel';
import {
  ExerciseTimebox,
  type NavigationLockState,
} from '../timers/ExerciseTimebox';
import { AutoHintFailCard } from './AutoHintFailCard';
import { ConceptAndQuizPanel } from './ConceptAndQuizPanel';
import {
  DomSandboxPanel,
  extractHtmlWidgetsFromOutputs,
} from './DomSandboxPanel';
import { FileExplorer } from './FileExplorer';
import { GuidedStepsPanel } from './GuidedStepsPanel';
import { HintAccordion } from './HintAccordion';
import { ParsonsPanel } from './ParsonsPanel';
import { QualityScoreCard } from './QualityScoreCard';
import { StepVisualizerPanel } from './StepVisualizerPanel';
import { TestResultsPanel } from './TestResultsPanel';
import { ViErrorCard } from './ViErrorCard';
import { VisualChallengeCanvas } from './VisualChallengeCanvas';

const LazyCodeDiffModal = lazy(() =>
  import('./CodeDiffModal').then((mod) => ({ default: mod.CodeDiffModal })),
);

export interface LessonWorkspaceProps {
  lesson: LessonSpec;
  theme: ThemeMode;
  layoutMode: LayoutMode;
  splitRatio: number;
  editorHeightPx: number;
  focusMode: boolean;
  onSplitRatioChange: (ratio: number) => void;
  onEditorHeightChange: (heightPx: number) => void;
  onToggleLayout: () => void;
  onSuggestLayoutForTier: (tier: 'concept' | 'parsons' | 'challenge') => void;
  filesDrawerOpen: boolean;
  onCloseFilesDrawer: () => void;
  shortcutAction?: { type: LessonShortcutAction; nonce: number } | null;
  onNavigationLockChange?: (state: NavigationLockState) => void;
  onJumpToLesson?: (lessonId: string) => void;
}

type LeftTierTab = 'concept' | 'parsons' | 'challenge';
type RightOutputTab = 'terminal' | 'visualizer' | 'dom_sandbox';

export function LessonWorkspace({
  lesson,
  theme,
  layoutMode,
  splitRatio,
  editorHeightPx,
  focusMode,
  onSplitRatioChange,
  onEditorHeightChange,
  onToggleLayout,
  onSuggestLayoutForTier,
  filesDrawerOpen,
  onCloseFilesDrawer,
  shortcutAction,
  onNavigationLockChange,
  onJumpToLesson,
}: LessonWorkspaceProps) {
  const [progress, setProgress] = useState<LessonProgress>(() =>
    loadLessonProgress(lesson.id, lesson.codingChallenge.starterFiles),
  );
  const [activeTier, setActiveTier] = useState<LeftTierTab>('concept');
  const [activeOutputTab, setActiveOutputTab] =
    useState<RightOutputTab>('terminal');
  const [activeFile, setActiveFile] = useState<string>('main.py');
  const [preloadedStdinText, setPreloadedStdinText] = useState<string>('');
  const [resetToast, setResetToast] = useState<string | null>(null);
  const [audioNotice, setAudioNotice] = useState<string | null>(null);
  const [livePokeQuery, setLivePokeQuery] = useState<string>('eevee');
  const [livePokeResult, setLivePokeResult] = useState<string | null>(null);
  const [isFetchingPoke, setIsFetchingPoke] = useState<boolean>(false);
  const [isDraggingSplit, setIsDraggingSplit] = useState<boolean>(false);
  const [isDraggingEditorHeight, setIsDraggingEditorHeight] =
    useState<boolean>(false);
  const [terminalCollapsed, setTerminalCollapsed] = useState<boolean>(false);
  const [diffModalOpen, setDiffModalOpen] = useState<boolean>(false);
  const [diffUnlockedEarly, setDiffUnlockedEarly] = useState<boolean>(false);
  const [earlyUnlockConfirmOpen, setEarlyUnlockConfirmOpen] =
    useState<boolean>(false);
  const [resetProgressConfirmOpen, setResetProgressConfirmOpen] =
    useState<boolean>(false);
  const [refactorHistory, setRefactorHistory] =
    useState<LessonRefactorHistory | null>(() =>
      loadLessonRefactorHistory(lesson.id),
    );
  const [codingPassedNonce, setCodingPassedNonce] = useState<number>(0);
  const [failCount, setFailCount] = useState<number>(0);
  const [passBannerVisible, setPassBannerVisible] = useState<boolean>(false);
  const [firstTypeNonce, setFirstTypeNonce] = useState<number>(0);
  const [exerciseTimerToggleNonce, setExerciseTimerToggleNonce] =
    useState<number>(0);
  const [editorFocusNonce, setEditorFocusNonce] = useState<number>(0);
  const [challengeMode, setChallengeMode] = useState<'guided' | 'full'>(() => {
    const steps = lesson.codingChallenge.guidedSteps ?? [];
    if (steps.length === 0) return 'full';
    const saved = loadLessonProgress(
      lesson.id,
      lesson.codingChallenge.starterFiles,
    ).challengeMode;
    return saved ?? (/-p\d{2}-/.test(lesson.id) ? 'full' : 'guided');
  });
  const [activeGuidedStepIndex, setActiveGuidedStepIndex] = useState<number>(0);
  const [stepGradeOutcome, setStepGradeOutcome] = useState<{
    stepId: string;
    grade: GradeResult;
  } | null>(null);
  const [fastTrackOffer, setFastTrackOffer] = useState<FastTrackOffer | null>(
    null,
  );

  const lastAudioSignatureRef = useRef<string>('');
  const dismissedFastTrackModulesRef = useRef<Record<string, boolean>>({});
  const gradeAttemptCountRef = useRef<number>(0);
  const splitContainerRef = useRef<HTMLDivElement | null>(null);
  const editorDragStartRef = useRef<{
    startY: number;
    startHeight: number;
  } | null>(null);
  const lastHandledNonceRef = useRef<number>(0);
  const lastTrackedGradeRef = useRef<object | null>(null);
  const lastHandledFailGradeRef = useRef<object | null>(null);
  const typedThisLessonRef = useRef<boolean>(false);
  const pendingGradeTargetRef = useRef<
    { kind: 'full' } | { kind: 'step'; stepIndex: number; stepId: string }
  >({ kind: 'full' });

  const isMac = useMemo(() => isMacPlatform(), []);
  const runShortcut = getShortcutLabel('run', isMac);
  const gradeShortcut = getShortcutLabel('grade', isMac);
  const layoutShortcut = getShortcutLabel('toggleLayout', isMac);

  const runner = usePythonRunner();

  const vfsMode: VfsMode = lesson.runtimeRequirements.includes('vfs_idbfs')
    ? 'idbfs'
    : 'memfs';
  const supportsWebAudio = lesson.runtimeRequirements.includes('web_audio');
  const supportsDomSandbox = lesson.moduleId === 'm11-gui-track';
  const supportsLivePokeApi = lesson.id === 'm10-p20-pokedex-api';
  const guidedSteps = useMemo(
    () => lesson.codingChallenge.guidedSteps ?? [],
    [lesson.codingChallenge.guidedSteps],
  );
  const hasGuidedSteps = guidedSteps.length > 0;
  const effectiveChallengeMode: 'guided' | 'full' = hasGuidedSteps
    ? challengeMode
    : 'full';
  const activeGuidedStep =
    guidedSteps[
      Math.min(
        Math.max(0, activeGuidedStepIndex),
        Math.max(0, guidedSteps.length - 1),
      )
    ] ?? null;

  // Reload saved progress when switching lessons
  useEffect(() => {
    const loaded = loadLessonProgress(
      lesson.id,
      lesson.codingChallenge.starterFiles,
    );
    const steps = lesson.codingChallenge.guidedSteps ?? [];
    const defaultMode: 'guided' | 'full' =
      steps.length === 0
        ? 'full'
        : loaded.challengeMode ??
          (/-p\d{2}-/.test(lesson.id) ? 'full' : 'guided');
    const doneSet = new Set(loaded.completedGuidedSteps ?? []);
    const firstPendingIdx = steps.findIndex((s) => !doneSet.has(s.id));
    const initialStepIdx =
      steps.length === 0
        ? 0
        : firstPendingIdx === -1
          ? steps.length - 1
          : firstPendingIdx;

    // If entering a lesson in guided mode untouched, show focused Step 1 scaffold cleanly
    if (
      steps.length > 0 &&
      defaultMode === 'guided' &&
      steps[0]?.starterCode &&
      loaded.savedFiles['main.py'] === lesson.codingChallenge.starterFiles['main.py']
    ) {
      loaded.savedFiles = {
        ...loaded.savedFiles,
        'main.py': steps[0].starterCode,
      };
    }

    setProgress(loaded);
    setChallengeMode(defaultMode);
    setActiveGuidedStepIndex(initialStepIdx);
    setStepGradeOutcome(null);
    pendingGradeTargetRef.current = { kind: 'full' };
    setActiveFile('main.py');
    setActiveTier('concept');
    setActiveOutputTab('terminal');
    setAudioNotice(null);
    setLivePokeResult(null);
    setDiffModalOpen(false);
    setDiffUnlockedEarly(false);
    setEarlyUnlockConfirmOpen(false);
    setResetProgressConfirmOpen(false);
    setRefactorHistory(loadLessonRefactorHistory(lesson.id));
    setFailCount(0);
    setPassBannerVisible(false);
    setFastTrackOffer(null);
    gradeAttemptCountRef.current = 0;
    typedThisLessonRef.current = false;
    lastTrackedGradeRef.current = null;
    lastHandledFailGradeRef.current = null;
    lastAudioSignatureRef.current = '';
    runner.clearOutput();
    runner.clearResults();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson.id]);

  useEffect(() => {
    const refresh = () => setRefactorHistory(loadLessonRefactorHistory(lesson.id));
    window.addEventListener(STUDY_DATA_UPDATED_EVENT, refresh);
    return () => window.removeEventListener(STUDY_DATA_UPDATED_EVENT, refresh);
  }, [lesson.id]);

  // Tự động phát chuông Web Audio API khi stdout xuất tín hiệu "[WEB AUDIO <freq>Hz]" ở bài M9 P19
  useEffect(() => {
    if (!supportsWebAudio) return;
    const stdoutText = runner.outputs
      .filter((entry) => entry.stream === 'stdout')
      .map((entry) => entry.text)
      .join('');
    const freq = extractWebAudioFrequency(stdoutText);
    if (freq !== null && stdoutText !== lastAudioSignatureRef.current) {
      lastAudioSignatureRef.current = stdoutText;
      const outcome = playAlarmTone(freq);
      setAudioNotice(outcome.messageVi);
    }
  }, [runner.outputs, supportsWebAudio]);

  // Persist progress automatically to localStorage + IndexedDB
  useEffect(() => {
    saveLessonProgress(progress);
  }, [progress]);

  const activeFileContent = progress.savedFiles[activeFile] ?? '';
  const mainPyCode = progress.savedFiles['main.py'] ?? '';
  const isBusy = runner.isRunning || runner.isGrading || runner.isTracing;

  // Route grading outcome to Guided Step state or Full Lesson state cleanly.
  useEffect(() => {
    const grade = runner.gradeResult;
    if (!grade) return;

    const pendingTarget = pendingGradeTargetRef.current;
    if (pendingTarget.kind === 'step') {
      if (lastTrackedGradeRef.current === grade) return;
      lastTrackedGradeRef.current = grade;

      setStepGradeOutcome({ stepId: pendingTarget.stepId, grade });

      if (grade.passed) {
        setProgress((prev) => {
          const prevDone = prev.completedGuidedSteps ?? [];
          if (prevDone.includes(pendingTarget.stepId)) {
            return prev;
          }
          return {
            ...prev,
            completedGuidedSteps: [...prevDone, pendingTarget.stepId],
          };
        });

        // Final guided step passed -> seamlessly verify complete lesson challenge to award full completion
        if (pendingTarget.stepIndex >= guidedSteps.length - 1) {
          pendingGradeTargetRef.current = { kind: 'full' };
          runner.gradeCode(
            mainPyCode,
            lesson.codingChallenge,
            progress.savedFiles,
          );
        }
      }
      return;
    }

    if (!grade.passed) {
      if (lastHandledFailGradeRef.current === grade) return;
      lastHandledFailGradeRef.current = grade;
      setPassBannerVisible(false);
      setFailCount((prevFail) => {
        const nextFail = prevFail + 1;
        const targetHintLevel = nextFail === 1 ? 1 : 2;
        setProgress((prev) =>
          prev.unlockedHintLevel < targetHintLevel
            ? { ...prev, unlockedHintLevel: targetHintLevel }
            : prev,
        );
        return nextFail;
      });
      return;
    }

    if (lastTrackedGradeRef.current === grade) {
      return;
    }
    lastTrackedGradeRef.current = grade;
    const isFirstTryClean =
      !progress.codingPassed &&
      gradeAttemptCountRef.current <= 1 &&
      failCount === 0 &&
      progress.unlockedHintLevel === 0;

    const updatedProgress: LessonProgress = {
      ...progress,
      codingPassed: true,
      fastTracked: false,
      firstTryCleanPass: Boolean(progress.firstTryCleanPass || isFirstTryClean),
    };

    if (
      !progress.codingPassed ||
      progress.fastTracked ||
      (!progress.firstTryCleanPass && isFirstTryClean)
    ) {
      setProgress(updatedProgress);
    }
    setPassBannerVisible(true);
    const updatedHistory = recordFirstPassOrRefactor(
      lesson.id,
      mainPyCode,
      countPythonSloc(mainPyCode),
      0,
    );
    setRefactorHistory(updatedHistory);
    setCodingPassedNonce((prev) => prev + 1);
    runner.reviewCode(mainPyCode, lesson.codingChallenge.solutionCode, {
      gradePassed: true,
      strictStdout: true,
      passedCount: grade.passedCount,
      totalCount: grade.totalCount,
    });

    const latestMap = {
      ...loadAllLessonProgress(),
      [lesson.id]: updatedProgress,
    };
    const offer = evaluateFastTrackEligibility(lesson.id, latestMap);
    if (
      offer.eligible &&
      !dismissedFastTrackModulesRef.current[offer.moduleId]
    ) {
      setFastTrackOffer(offer);
    }
  }, [
    failCount,
    guidedSteps.length,
    lesson.codingChallenge,
    lesson.id,
    mainPyCode,
    progress,
    runner,
  ]);

  // Persist highest 4-dimension quality score achieved for this lesson
  useEffect(() => {
    const score = runner.reviewResult?.rubricScore?.total;
    if (typeof score !== 'number' || !progress.codingPassed) return;
    if (typeof progress.bestScore === 'number' && score <= progress.bestScore) {
      return;
    }
    setProgress((prev) => ({
      ...prev,
      bestScore:
        typeof prev.bestScore === 'number'
          ? Math.max(prev.bestScore, score)
          : score,
    }));
  }, [progress.bestScore, progress.codingPassed, runner.reviewResult?.rubricScore]);

  // Handle click-to-run / core shortcut actions dispatched from App.tsx, GuideHub or ShortcutsModal
  useEffect(() => {
    if (!shortcutAction || shortcutAction.nonce === lastHandledNonceRef.current) {
      return;
    }

    const requiresReadyWorker =
      shortcutAction.type === 'run' ||
      shortcutAction.type === 'grade' ||
      shortcutAction.type === 'openVariables';

    // If freshly mounted from GuideHub/Dashboard while Pyodide Worker is initializing, wait for 'ready'
    if (requiresReadyWorker && (runner.status !== 'ready' || isBusy)) {
      return;
    }

    lastHandledNonceRef.current = shortcutAction.nonce;

    switch (shortcutAction.type) {
      case 'run': {
        setTerminalCollapsed(false);
        setActiveOutputTab('terminal');
        const preloadedLines = preloadedStdinText
          .split(/\r?\n/)
          .filter((line) => line.length > 0);
        runner.runCode(mainPyCode, {
          preloadedStdinLines: preloadedLines,
          files: progress.savedFiles,
          vfsMode,
        });
        break;
      }
      case 'grade': {
        setActiveTier('challenge');
        onSuggestLayoutForTier('challenge');
        if (effectiveChallengeMode === 'guided' && activeGuidedStep) {
          pendingGradeTargetRef.current = {
            kind: 'step',
            stepIndex: activeGuidedStepIndex,
            stepId: activeGuidedStep.id,
          };
          runner.gradeCode(
            mainPyCode,
            {
              promptVi: activeGuidedStep.instructionVi,
              starterFiles: progress.savedFiles,
              solutionCode: activeGuidedStep.solutionSnippet,
              progressiveHintsVi: [
                activeGuidedStep.hintVi,
                activeGuidedStep.hintVi,
                activeGuidedStep.hintVi,
              ],
              astRules: activeGuidedStep.astRules,
              testCases: activeGuidedStep.testCases,
            },
            progress.savedFiles,
          );
        } else {
          pendingGradeTargetRef.current = { kind: 'full' };
          runner.gradeCode(
            mainPyCode,
            lesson.codingChallenge,
            progress.savedFiles,
          );
        }
        break;
      }
      case 'openVariables': {
        setTerminalCollapsed(false);
        setActiveOutputTab('visualizer');
        if (runner.traceResult === null) {
          const firstStdin =
            lesson.codingChallenge.testCases[0]?.stdinLines ?? [];
          runner.traceCode(mainPyCode, firstStdin);
        }
        break;
      }
      case 'openCodeDiff': {
        if (progress.codingPassed || diffUnlockedEarly) {
          runner.reviewCode(mainPyCode, lesson.codingChallenge.solutionCode);
          setDiffModalOpen(true);
        } else if (progress.unlockedHintLevel >= 3) {
          setEarlyUnlockConfirmOpen(true);
        }
        break;
      }
      case 'toggleExerciseTimer': {
        setExerciseTimerToggleNonce((prev) => prev + 1);
        break;
      }
    }
  }, [
    diffUnlockedEarly,
    isBusy,
    lesson.codingChallenge,
    mainPyCode,
    onSuggestLayoutForTier,
    preloadedStdinText,
    progress.codingPassed,
    progress.savedFiles,
    progress.unlockedHintLevel,
    runner,
    shortcutAction,
    vfsMode,
  ]);

  // Resizable split drag listeners
  useEffect(() => {
    if (!isDraggingSplit) return;

    const handlePointerMove = (event: PointerEvent) => {
      const container = splitContainerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0) return;
      const pct = ((event.clientX - rect.left) / rect.width) * 100;
      onSplitRatioChange(pct);
    };

    const handlePointerUp = () => {
      setIsDraggingSplit(false);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [isDraggingSplit, onSplitRatioChange]);

  // Vertical resizable divider between CodeEditor and Terminal
  useEffect(() => {
    if (!isDraggingEditorHeight) return;

    const handlePointerMove = (event: PointerEvent) => {
      const origin = editorDragStartRef.current;
      if (!origin) return;
      const nextHeight = origin.startHeight + (event.clientY - origin.startY);
      onEditorHeightChange(nextHeight);
    };

    const handlePointerUp = () => {
      setIsDraggingEditorHeight(false);
      editorDragStartRef.current = null;
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [isDraggingEditorHeight, onEditorHeightChange]);

  const handleTestWebAudio = () => {
    const outcome = playAlarmTone(880);
    setAudioNotice(outcome.messageVi);
  };

  const handleLivePokeFetch = async () => {
    const cleaned = livePokeQuery.trim().toLowerCase();
    if (!cleaned) return;
    setIsFetchingPoke(true);
    setLivePokeResult(null);
    try {
      const resp = await fetch(
        `https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(cleaned)}`,
        { mode: 'cors', credentials: 'omit' },
      );
      if (!resp.ok) {
        setLivePokeResult(
          `[HTTP ${resp.status}] Không tìm thấy Pokémon '${cleaned}' trên PokéAPI thật.`,
        );
      } else {
        const data = (await resp.json()) as {
          id: number;
          name: string;
          height: number;
          weight: number;
          types: Array<{ type: { name: string } }>;
        };
        const types = data.types.map((t) => t.type.name).join(', ');
        setLivePokeResult(
          `[Live PokéAPI HTTP 200] #${String(data.id).padStart(3, '0')} ${
            data.name.charAt(0).toUpperCase() + data.name.slice(1)
          } | Hệ: ${types} | Cao: ${(data.height / 10).toFixed(1)}m | Nặng: ${(
            data.weight / 10
          ).toFixed(1)}kg`,
        );
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setLivePokeResult(`Không kết nối được PokéAPI trực tiếp (${msg}).`);
    } finally {
      setIsFetchingPoke(false);
    }
  };

  const updateFileContent = (
    fileName: string,
    content: string,
    options?: { isUserTyping?: boolean },
  ) => {
    if (
      options?.isUserTyping === true &&
      activeTier === 'challenge' &&
      !typedThisLessonRef.current
    ) {
      typedThisLessonRef.current = true;
      setFirstTypeNonce((prev) => prev + 1);
    }
    setProgress((prev) => ({
      ...prev,
      savedFiles: {
        ...prev.savedFiles,
        [fileName]: content,
      },
    }));
  };

  const handleOpenCodeDiff = () => {
    runner.reviewCode(mainPyCode, lesson.codingChallenge.solutionCode, {
      gradePassed: progress.codingPassed,
      strictStdout: true,
      passedCount: runner.gradeResult?.passedCount,
      totalCount: runner.gradeResult?.totalCount,
    });
    setDiffModalOpen(true);
  };

  const handleSaveErrorToNotes = (err: ViErrorInfo) => {
    const codeLines = mainPyCode.split(/\r?\n/);
    const lineSnippet =
      err.line && err.line >= 1 && err.line <= codeLines.length
        ? codeLines[err.line - 1]?.trim() ?? ''
        : '';
    const blockLines = [
      `### Bẫy vừa dính: \`${err.errorType}\`${err.line ? ` (Dòng ${err.line})` : ''}`,
      `- **Nguyên nhân:** ${err.causeVi}`,
      `- **Gợi ý sửa:** ${err.suggestionVi}`,
    ];
    if (lineSnippet) {
      blockLines.push('```python', lineSnippet, '```');
    }
    appendToLessonNote(lesson.id, blockLines.join('\n'), ['#bay-hay-gap']);
    setResetToast('Đã lưu lỗi và dòng code vào Sổ ghi chú (#bay-hay-gap).');
    window.setTimeout(() => setResetToast(null), 2600);
  };

  const handleSaveTipToNotes = (tip: AstReviewTip) => {
    const blockLines = [
      `### Mẹo Pythonic: ${tip.titleVi}`,
      `- ${tip.detailVi}`,
    ];
    if (tip.snippet.trim()) {
      blockLines.push('```python', tip.snippet.trim(), '```');
    }
    appendToLessonNote(lesson.id, blockLines.join('\n'), ['#pythonic']);
  };

  const handleCreateFile = (name: string) => {
    setProgress((prev) => ({
      ...prev,
      savedFiles: {
        ...prev.savedFiles,
        [name]: '',
      },
    }));
    setActiveFile(name);
  };

  const handleDeleteFile = (name: string) => {
    if (name === 'main.py') return;
    setProgress((prev) => {
      const nextFiles = { ...prev.savedFiles };
      delete nextFiles[name];
      return { ...prev, savedFiles: nextFiles };
    });
    if (activeFile === name) {
      setActiveFile('main.py');
    }
  };

  const handleResetFiles = () => {
    const starterMain =
      effectiveChallengeMode === 'guided' && guidedSteps[0]?.starterCode
        ? guidedSteps[0].starterCode
        : lesson.codingChallenge.starterFiles['main.py'] ?? '';
    setProgress((prev) => ({
      ...prev,
      savedFiles: {
        ...lesson.codingChallenge.starterFiles,
        'main.py': starterMain,
      },
    }));
    setActiveFile('main.py');
    setActiveGuidedStepIndex(0);
    setStepGradeOutcome(null);
    pendingGradeTargetRef.current = { kind: 'full' };
    runner.clearResults();
    setResetToast(
      effectiveChallengeMode === 'guided'
        ? 'Đã khôi phục khung Bước 1 cho chế độ Từng bước.'
        : 'Đã khôi phục toàn bộ tệp về mã khung ban đầu.',
    );
    setTimeout(() => setResetToast(null), 2500);
  };

  const handleRun = () => {
    if (runner.status !== 'ready' || isBusy) return;
    setTerminalCollapsed(false);
    setActiveOutputTab('terminal');
    const preloadedLines = preloadedStdinText
      .split(/\r?\n/)
      .filter((line) => line.length > 0);
    runner.runCode(mainPyCode, {
      preloadedStdinLines: preloadedLines,
      files: progress.savedFiles,
      vfsMode,
    });
  };

  const gradeCurrentGuidedStep = () => {
    if (!activeGuidedStep || runner.status !== 'ready' || isBusy) return;
    pendingGradeTargetRef.current = {
      kind: 'step',
      stepIndex: activeGuidedStepIndex,
      stepId: activeGuidedStep.id,
    };
    runner.gradeCode(
      mainPyCode,
      {
        promptVi: activeGuidedStep.instructionVi,
        starterFiles: progress.savedFiles,
        solutionCode: activeGuidedStep.solutionSnippet,
        progressiveHintsVi: [
          activeGuidedStep.hintVi,
          activeGuidedStep.hintVi,
          activeGuidedStep.hintVi,
        ],
        astRules: activeGuidedStep.astRules,
        testCases: activeGuidedStep.testCases,
      },
      progress.savedFiles,
    );
  };

  const handleGrade = () => {
    setActiveTier('challenge');
    onSuggestLayoutForTier('challenge');
    if (effectiveChallengeMode === 'guided' && activeGuidedStep) {
      gradeCurrentGuidedStep();
      return;
    }
    gradeAttemptCountRef.current += 1;
    pendingGradeTargetRef.current = { kind: 'full' };
    runner.gradeCode(mainPyCode, lesson.codingChallenge, progress.savedFiles);
  };

  const handleAcceptFastTrack = () => {
    if (!fastTrackOffer?.eligible || !fastTrackOffer.targetLesson) return;
    applyFastTrackForLessons(fastTrackOffer.skippedLessons.map((l) => l.id));
    const targetId = fastTrackOffer.targetLesson.id;
    setFastTrackOffer(null);
    onJumpToLesson?.(targetId);
  };

  const handleDismissFastTrack = () => {
    if (fastTrackOffer?.moduleId) {
      dismissedFastTrackModulesRef.current[fastTrackOffer.moduleId] = true;
    }
    setFastTrackOffer(null);
  };

  const handleSwitchChallengeMode = (nextMode: 'guided' | 'full') => {
    if (!hasGuidedSteps || nextMode === effectiveChallengeMode) return;
    setChallengeMode(nextMode);
    setStepGradeOutcome(null);
    setProgress((prev) => {
      const nextFiles = { ...prev.savedFiles };
      const fullStarter = lesson.codingChallenge.starterFiles['main.py'] ?? '';
      const guidedStarter = guidedSteps[0]?.starterCode ?? '';
      if (
        nextMode === 'guided' &&
        guidedStarter &&
        (prev.savedFiles['main.py'] ?? '').trim() === fullStarter.trim()
      ) {
        nextFiles['main.py'] = guidedStarter;
      } else if (
        nextMode === 'full' &&
        guidedStarter &&
        (prev.savedFiles['main.py'] ?? '').trim() === guidedStarter.trim()
      ) {
        nextFiles['main.py'] = fullStarter;
      }
      return {
        ...prev,
        challengeMode: nextMode,
        savedFiles: nextFiles,
      };
    });
  };

  const handleAdvanceGuidedStep = () => {
    const nextIdx = activeGuidedStepIndex + 1;
    const nextStep = guidedSteps[nextIdx];
    if (!nextStep) return;

    const appendText =
      nextStep.scaffoldAppendCode ??
      (nextStep.focusMarker ? `${nextStep.focusMarker}\n` : '');
    if (
      appendText &&
      nextStep.focusMarker &&
      !mainPyCode.includes(nextStep.focusMarker)
    ) {
      const merged = `${mainPyCode.trimEnd()}\n\n${appendText}`;
      updateFileContent('main.py', merged);
    }

    setStepGradeOutcome(null);
    setActiveGuidedStepIndex(nextIdx);
    setEditorFocusNonce((n) => n + 1);
  };

  const handleResetGuidedStepScaffold = () => {
    if (!activeGuidedStep) return;
    if (activeGuidedStepIndex === 0 && activeGuidedStep.starterCode) {
      if (!mainPyCode.trim()) {
        updateFileContent('main.py', activeGuidedStep.starterCode);
      } else if (
        activeGuidedStep.focusMarker &&
        !mainPyCode.includes(activeGuidedStep.focusMarker)
      ) {
        updateFileContent(
          'main.py',
          `${mainPyCode.trimEnd()}\n\n${activeGuidedStep.focusMarker}\n`,
        );
      }
    } else if (
      activeGuidedStep.focusMarker &&
      !mainPyCode.includes(activeGuidedStep.focusMarker)
    ) {
      const appendText =
        activeGuidedStep.scaffoldAppendCode ??
        `${activeGuidedStep.focusMarker}\n`;
      updateFileContent('main.py', `${mainPyCode.trimEnd()}\n\n${appendText}`);
    }
    setEditorFocusNonce((n) => n + 1);
  };

  const guidedHighlightLine = useMemo(() => {
    if (
      activeTier !== 'challenge' ||
      !hasGuidedSteps ||
      effectiveChallengeMode !== 'guided' ||
      !activeGuidedStep?.focusMarker ||
      activeFile !== 'main.py'
    ) {
      return null;
    }
    const lines = mainPyCode.replace(/\r\n/g, '\n').split('\n');
    const markerIdx = lines.findIndex((line) =>
      line.includes(activeGuidedStep.focusMarker!),
    );
    if (markerIdx === -1) return null;
    return markerIdx + 1 < lines.length ? markerIdx + 2 : markerIdx + 1;
  }, [
    activeFile,
    activeGuidedStep,
    activeTier,
    effectiveChallengeMode,
    hasGuidedSteps,
    mainPyCode,
  ]);

  const handleTrace = () => {
    setTerminalCollapsed(false);
    setActiveOutputTab('visualizer');
    const firstStdin = lesson.codingChallenge.testCases[0]?.stdinLines ?? [];
    runner.traceCode(mainPyCode, firstStdin);
  };

  const handleTryExampleCode = (exampleCode: string) => {
    updateFileContent('main.py', exampleCode, { isUserTyping: false });
    setActiveFile('main.py');
    setResetToast('Đã nạp ví dụ vào trình soạn thảo.');
    window.setTimeout(() => setResetToast(null), 2600);
  };

  const handleSelectTier = (tier: LeftTierTab) => {
    setActiveTier(tier);
    onSuggestLayoutForTier(tier);
  };

  const completedTiers = [
    progress.predictPassed,
    lesson.parsonsTask ? progress.parsonsPassed : true,
    progress.codingPassed,
  ].filter(Boolean).length;

  const lessonHeaderBlock = (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded bg-[var(--accent-colab-soft)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--accent-colab)]">
            {lesson.id}
          </span>
          <span className="text-xs text-[var(--text-secondary)]">
            ~{lesson.estimatedMinutes} phút
          </span>
          <ExerciseTimebox
            lessonId={lesson.id}
            estimatedMinutes={lesson.estimatedMinutes}
            isLessonPassed={progress.codingPassed}
            canLockNavigation={activeTier === 'challenge'}
            codingPassedSignal={codingPassedNonce}
            firstTypeSignal={firstTypeNonce}
            toggleSignal={exerciseTimerToggleNonce}
            onLockStateChange={onNavigationLockChange}
          />
        </div>
        <h2 className="text-lg font-bold tracking-tight text-[var(--text-primary)] sm:text-xl">
          {lesson.titleVi}
        </h2>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span
          data-testid="lesson-progress-badge"
          className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 font-medium text-[var(--text-secondary)]"
        >
          Tiến độ: {completedTiers}/3 mốc
        </span>
        <button
          type="button"
          data-testid="lesson-reset-progress-btn"
          onClick={() => setResetProgressConfirmOpen(true)}
          className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
        >
          Làm lại từ đầu
        </button>
      </div>
    </div>
  );

  const tierTabsBlock = (
    <div
      role="tablist"
      aria-label="Các tầng bài học"
      className="flex items-center gap-1 border-b border-[var(--border-subtle)]"
    >
      <button
        type="button"
        role="tab"
        aria-selected={activeTier === 'concept'}
        data-testid="tab-concept"
        title="Tầng 1: Lý thuyết & Dự đoán"
        onClick={() => handleSelectTier('concept')}
        className={`relative px-3 py-2.5 text-xs font-semibold transition ${
          activeTier === 'concept'
            ? 'text-[var(--accent-colab)] after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full after:bg-[var(--accent-colab)]'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
        }`}
      >
        1. Lý thuyết {progress.predictPassed ? '✔' : ''}
      </button>

      <button
        type="button"
        role="tab"
        aria-selected={activeTier === 'parsons'}
        data-testid="tab-parsons"
        title="Tầng 2: Xếp khối Parsons"
        disabled={!lesson.parsonsTask}
        onClick={() => handleSelectTier('parsons')}
        className={`relative px-3 py-2.5 text-xs font-semibold transition disabled:opacity-35 ${
          activeTier === 'parsons'
            ? 'text-[var(--accent-colab)] after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full after:bg-[var(--accent-colab)]'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
        }`}
      >
        2. Xếp khối {progress.parsonsPassed ? '✔' : ''}
      </button>

      <button
        type="button"
        role="tab"
        aria-selected={activeTier === 'challenge'}
        data-testid="tab-challenge"
        title="Tầng 3: Thực hành chấm tự động"
        onClick={() => handleSelectTier('challenge')}
        className={`relative px-3 py-2.5 text-xs font-semibold transition ${
          activeTier === 'challenge'
            ? 'text-[var(--accent-colab)] after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full after:bg-[var(--accent-colab)]'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
        }`}
      >
        3. Thực hành {progress.codingPassed ? '✔' : ''}
      </button>
    </div>
  );

  const postPassFeedbackBlock = (
    <>
      {passBannerVisible && progress.codingPassed && (
        <div
          data-testid="lesson-pass-celebration"
          role="status"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--accent-success)]/55 bg-[var(--accent-success-soft)] px-4 py-2.5 text-xs text-[var(--text-primary)]"
        >
          <span>
            🎉{' '}
            <strong className="text-[var(--accent-success)]">
              Chúc mừng bạn đã Pass 100%!
            </strong>{' '}
            Đã ghi nhận tiến độ hoàn thành và mở khóa chuyển sang bài tiếp theo.
          </span>
          <button
            type="button"
            onClick={handleOpenCodeDiff}
            className="rounded-md bg-[var(--accent-colab-solid)] px-2.5 py-1 text-[11px] font-semibold text-white transition hover:opacity-90"
          >
            So sánh lời giải
          </button>
        </div>
      )}

      {progress.codingPassed &&
        (runner.isReviewing || runner.reviewResult?.rubricScore) && (
          <QualityScoreCard
            rubricScore={runner.reviewResult?.rubricScore ?? null}
            bestScore={progress.bestScore}
            isReviewing={runner.isReviewing}
            onOpenCodeDiff={handleOpenCodeDiff}
          />
        )}

      {fastTrackOffer?.eligible && fastTrackOffer.targetLesson && (
        <div
          data-testid="fast-track-banner"
          role="region"
          aria-label="Gợi ý Thoát nhanh Fast-Track"
          className="flex flex-col gap-3 rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-primary-soft)]/55 px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="space-y-0.5">
            <p className="font-semibold text-[var(--text-primary)]">
              ⚡ Bạn đã nắm chắc phần cơ bản của học phần này ({fastTrackOffer.streak} bài liên tiếp Pass ngay lần đầu)!
            </p>
            <p className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
              Muốn nhảy thẳng sang{' '}
              <strong className="text-[var(--text-primary)]">
                {fastTrackOffer.targetLesson.titleVi}
              </strong>{' '}
              không? ({fastTrackOffer.skippedLessons.length} bài cơ bản còn lại sẽ được đánh dấu nhảy cấp và bạn vẫn có thể quay lại làm bất cứ lúc nào.)
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              data-testid="fast-track-dismiss-btn"
              onClick={handleDismissFastTrack}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
            >
              Học tuần tự
            </button>
            <button
              type="button"
              data-testid="fast-track-accept-btn"
              onClick={handleAcceptFastTrack}
              className="rounded-lg bg-[var(--accent-primary-solid)] px-3 py-1.5 text-[11px] font-semibold text-white transition hover:opacity-90"
            >
              Nhảy cấp ngay →
            </button>
          </div>
        </div>
      )}
    </>
  );

  const tierContentBlock = (
    <div className="pt-4">
      {activeTier === 'concept' && (
        <ConceptAndQuizPanel
          lesson={lesson}
          predictPassed={progress.predictPassed}
          onPredictPassed={() =>
            setProgress((prev) => ({ ...prev, predictPassed: true }))
          }
          onTryExampleCode={handleTryExampleCode}
          onNextTier={() =>
            handleSelectTier(lesson.parsonsTask ? 'parsons' : 'challenge')
          }
        />
      )}

      {activeTier === 'parsons' && lesson.parsonsTask && (
        <ParsonsPanel
          task={lesson.parsonsTask}
          passed={progress.parsonsPassed}
          onPassed={() =>
            setProgress((prev) => ({ ...prev, parsonsPassed: true }))
          }
          onSwitchToFreeCode={() => handleSelectTier('challenge')}
        />
      )}

      {activeTier === 'challenge' && (
        <div className="space-y-5">
          {hasGuidedSteps && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--doc-divider)] pb-3 text-xs">
              <span className="font-medium text-[var(--text-secondary)]">
                Chế độ thực hành:
              </span>
              <div className="inline-flex rounded-lg bg-[var(--inline-code-bg)] p-0.5">
                <button
                  type="button"
                  data-testid="challenge-mode-guided-btn"
                  onClick={() => handleSwitchChallengeMode('guided')}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                    effectiveChallengeMode === 'guided'
                      ? 'bg-[var(--bg-canvas)] text-[var(--text-primary)] shadow-xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  ✦ Từng bước (freeCodeCamp)
                </button>
                <button
                  type="button"
                  data-testid="challenge-mode-full-btn"
                  onClick={() => handleSwitchChallengeMode('full')}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                    effectiveChallengeMode === 'full'
                      ? 'bg-[var(--bg-canvas)] text-[var(--text-primary)] shadow-xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  ⊞ Làm trọn bài
                </button>
              </div>
            </div>
          )}

          {hasGuidedSteps && effectiveChallengeMode === 'guided' ? (
            <>
              <GuidedStepsPanel
                lessonId={lesson.id}
                steps={guidedSteps}
                activeStepIndex={activeGuidedStepIndex}
                completedStepIds={progress.completedGuidedSteps ?? []}
                highlightLine={guidedHighlightLine}
                canGrade={runner.status === 'ready' && !isBusy}
                isGrading={runner.isGrading}
                isLessonPassed={progress.codingPassed}
                stepGradeResult={
                  stepGradeOutcome &&
                  activeGuidedStep &&
                  stepGradeOutcome.stepId === activeGuidedStep.id
                    ? stepGradeOutcome.grade
                    : null
                }
                onSelectStep={(idx) => {
                  setStepGradeOutcome(null);
                  setActiveGuidedStepIndex(idx);
                }}
                onCheckStep={gradeCurrentGuidedStep}
                onNextStep={handleAdvanceGuidedStep}
                onResetStepScaffold={handleResetGuidedStepScaffold}
                onSaveErrorToNotes={handleSaveErrorToNotes}
                onSwitchToFullMode={() => handleSwitchChallengeMode('full')}
              />

              {postPassFeedbackBlock}
            </>
          ) : (
            <>
              <VisualChallengeCanvas
                lesson={lesson}
                gradeResult={runner.gradeResult}
              />

              {postPassFeedbackBlock}

              {runner.gradeResult && !runner.gradeResult.passed && !runner.isGrading && (
                <AutoHintFailCard
                  gradeResult={runner.gradeResult}
                  testCases={lesson.codingChallenge.testCases}
                  hints={lesson.codingChallenge.progressiveHintsVi}
                  failCount={failCount}
                  unlockedHintLevel={progress.unlockedHintLevel}
                  onUnlockHintLevel3={() =>
                    setProgress((prev) => ({
                      ...prev,
                      unlockedHintLevel: Math.max(prev.unlockedHintLevel, 3),
                    }))
                  }
                  onSaveErrorToNotes={handleSaveErrorToNotes}
                />
              )}

              <TestResultsPanel
                testCases={lesson.codingChallenge.testCases}
                gradeResult={runner.gradeResult}
                isGrading={runner.isGrading}
                codingPassed={progress.codingPassed}
                unlockedHintLevel={progress.unlockedHintLevel}
                onOpenCodeDiff={handleOpenCodeDiff}
                onRequestEarlyUnlockDiff={() => setEarlyUnlockConfirmOpen(true)}
              />

              <HintAccordion
                hints={lesson.codingChallenge.progressiveHintsVi}
                unlockedLevel={progress.unlockedHintLevel}
                onUnlockNext={() =>
                  setProgress((prev) => ({
                    ...prev,
                    unlockedHintLevel: Math.min(3, prev.unlockedHintLevel + 1),
                  }))
                }
              />
            </>
          )}
        </div>
      )}
    </div>
  );

  const codeCellBlock = (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <FileExplorer
          files={progress.savedFiles}
          activeFile={activeFile}
          vfsMode={vfsMode}
          onSelectFile={setActiveFile}
          onCreateFile={handleCreateFile}
          onDeleteFile={handleDeleteFile}
          onResetFiles={handleResetFiles}
        />

        {resetToast && (
          <div
            data-testid="reset-code-toast"
            role="status"
            className="border-b border-[var(--border-subtle)] bg-[var(--accent-amber-soft)] px-3 py-1.5 text-xs text-[var(--accent-amber)]"
          >
            {resetToast}
          </div>
        )}

        {/* Colab Cell Action Bar (restrained colors, circular Play ▶) */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              data-testid="run-button"
              title={`Chạy thử mã Python (${runShortcut})`}
              aria-label={
                runner.isRunning ? 'Đang chạy' : `Chạy thử (${runShortcut})`
              }
              disabled={runner.status !== 'ready' || isBusy}
              onClick={handleRun}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-sm text-[var(--text-primary)] shadow-sm transition hover:border-[var(--accent-colab)] hover:text-[var(--accent-colab)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {runner.isRunning ? '…' : '▶'}
            </button>
            <span className="text-xs text-[var(--text-secondary)]">
              {runner.isRunning ? 'Đang chạy...' : 'Chạy thử'}{' '}
              <span className="hidden font-mono text-[11px] text-[var(--text-muted)] sm:inline">
                ({runShortcut})
              </span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              data-testid="grade-button"
              title={`Chấm bài tự động 3 tầng (${gradeShortcut})`}
              disabled={runner.status !== 'ready' || isBusy}
              onClick={handleGrade}
              className="rounded-lg bg-[var(--accent-success-solid)] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-45"
            >
              {runner.isGrading ? 'Đang chấm...' : 'Chấm bài'}
            </button>
            <button
              type="button"
              data-testid="trace-button"
              title="Chạy từng dòng & xem biến"
              disabled={runner.status !== 'ready' || isBusy}
              onClick={handleTrace}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] disabled:opacity-40"
            >
              Chạy từng dòng
            </button>
            <button
              type="button"
              data-testid="stop-button"
              title="Dừng chương trình đang chạy"
              disabled={!isBusy}
              onClick={runner.stopExecution}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition disabled:opacity-35 ${
                isBusy
                  ? 'border-[var(--accent-danger-solid)] bg-[var(--accent-danger-solid)] text-white hover:opacity-90'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
              }`}
            >
              Dừng
            </button>
            <button
              type="button"
              data-testid="layout-toggle-btn"
              onClick={onToggleLayout}
              title={
                layoutMode === 'notebook'
                  ? `Ghim sang Split IDE 2 cột (${layoutShortcut})`
                  : `Thả về Notebook 1 cột (${layoutShortcut})`
              }
              aria-label={
                layoutMode === 'notebook'
                  ? 'Chuyển sang bố cục Split IDE'
                  : 'Chuyển sang bố cục Notebook'
              }
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                layoutMode === 'split'
                  ? 'border-[var(--accent-colab)]/50 bg-[var(--accent-colab-soft)] text-[var(--accent-colab)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
              }`}
            >
              <span aria-hidden="true">◫</span>
              <span className="hidden sm:inline">
                {layoutMode === 'notebook' ? 'Split IDE' : 'Notebook'}
              </span>
            </button>
          </div>
        </div>

        <div className="overflow-hidden" style={{ height: `${editorHeightPx}px` }}>
          <CodeEditor
            value={activeFileContent}
            onChange={(val) =>
              updateFileContent(activeFile, val, { isUserTyping: true })
            }
            onRunShortcut={handleRun}
            onGradeShortcut={handleGrade}
            theme={theme}
            focusNonce={editorFocusNonce}
            highlightLine={guidedHighlightLine}
          />
        </div>

        {/* Vertical Resizable Divider between CodeEditor & Terminal */}
        <div
          role="separator"
          aria-orientation="horizontal"
          data-testid="editor-terminal-divider"
          aria-label="Kéo để chỉnh chiều cao trình soạn thảo"
          title="Kéo lên/xuống để chỉnh chiều cao khung mã • Nhấp đúp để đặt lại"
          onPointerDown={(event) => {
            editorDragStartRef.current = {
              startY: event.clientY,
              startHeight: editorHeightPx,
            };
            setIsDraggingEditorHeight(true);
          }}
          onDoubleClick={() => onEditorHeightChange(300)}
          className={`relative z-10 flex h-2.5 select-none cursor-row-resize items-center justify-center border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] transition hover:bg-[var(--accent-colab-soft)] ${
            isDraggingEditorHeight ? 'bg-[var(--accent-colab-soft)]' : ''
          }`}
        >
          <span className="h-0.5 w-10 rounded-full bg-[var(--border-strong)]" />
        </div>
      </div>

      {runner.lastViError && (
        <ViErrorCard
          error={runner.lastViError}
          onSaveErrorToNotes={handleSaveErrorToNotes}
        />
      )}

      {supportsWebAudio && (
        <div
          data-testid="web-audio-bar"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--accent-amber-soft)] px-3 py-2 text-xs text-[var(--text-primary)]"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-[var(--accent-amber)]">
              Cầu nối Web Audio API:
            </span>
            <span>
              {audioNotice ??
                'Tự động phát chuông 880Hz khi mã Python in [WEB AUDIO 880Hz].'}
            </span>
          </div>
          <button
            type="button"
            data-testid="web-audio-test-btn"
            onClick={handleTestWebAudio}
            className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-1 font-medium text-[var(--text-primary)] transition hover:border-[var(--accent-colab)]"
          >
            Thử phát chuông 880Hz
          </button>
        </div>
      )}

      {supportsLivePokeApi && (
        <div
          data-testid="live-pokeapi-bar"
          className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-xs text-[var(--text-primary)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-[var(--accent-success)]">
              Kết nối PokéAPI thật (HTTPS CORS — pyvn_http.get_json / fetch):
            </span>
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                aria-label="Tên Pokémon tra cứu trực tiếp"
                value={livePokeQuery}
                onChange={(e) => setLivePokeQuery(e.target.value)}
                placeholder="eevee, snorlax..."
                className="w-28 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1 font-mono text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
              <button
                type="button"
                data-testid="live-pokeapi-fetch-btn"
                disabled={isFetchingPoke}
                onClick={() => void handleLivePokeFetch()}
                className="rounded-lg bg-[var(--accent-primary-solid)] px-2.5 py-1 font-medium text-white transition hover:opacity-90 disabled:opacity-50"
              >
                {isFetchingPoke ? 'Đang gọi...' : 'Gọi PokéAPI thật'}
              </button>
            </div>
          </div>
          {livePokeResult && (
            <p
              data-testid="live-pokeapi-result"
              className="rounded bg-[var(--bg-inset)] px-2.5 py-1.5 font-mono text-[11px] text-[var(--accent-success)]"
            >
              {livePokeResult}
            </p>
          )}
        </div>
      )}

      {/* Output Tabs */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setTerminalCollapsed(false);
                setActiveOutputTab('terminal');
              }}
              className={`rounded-md border px-2.5 py-1 text-xs font-medium transition ${
                activeOutputTab === 'terminal'
                  ? 'border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                  : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Terminal đầu ra
            </button>
            <button
              type="button"
              data-testid="visualizer-tab-btn"
              onClick={() => {
                setTerminalCollapsed(false);
                setActiveOutputTab('visualizer');
              }}
              className={`rounded-md border px-2.5 py-1 text-xs font-medium transition ${
                activeOutputTab === 'visualizer'
                  ? 'border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--accent-colab)]'
                  : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Trực quan hóa từng dòng
              {runner.traceResult
                ? ` (${runner.traceResult.steps.length} bước)`
                : ''}
            </button>
            {supportsDomSandbox && (
              <button
                type="button"
                data-testid="dom-sandbox-tab-btn"
                onClick={() => {
                  setTerminalCollapsed(false);
                  setActiveOutputTab('dom_sandbox');
                }}
                className={`rounded-md border px-2.5 py-1 text-xs font-medium transition ${
                  activeOutputTab === 'dom_sandbox'
                    ? 'border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--accent-colab)]'
                    : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Khung DOM Sandbox (
                {extractHtmlWidgetsFromOutputs(runner.outputs).length})
              </button>
            )}
          </div>

          <button
            type="button"
            data-testid="toggle-terminal-collapse-btn"
            onClick={() => setTerminalCollapsed((prev) => !prev)}
            className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            {terminalCollapsed ? 'Mở rộng Terminal ▾' : 'Thu gọn Terminal ▴'}
          </button>
        </div>

        {!terminalCollapsed &&
          (activeOutputTab === 'terminal' ? (
            <TerminalPanel
              status={runner.status}
              statusMessageVi={runner.statusMessageVi}
              pythonVersion={runner.pythonVersion}
              isRunning={runner.isRunning}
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
          ) : activeOutputTab === 'dom_sandbox' && supportsDomSandbox ? (
            <DomSandboxPanel outputs={runner.outputs} theme={theme} />
          ) : (
            <StepVisualizerPanel
              sourceCode={mainPyCode}
              traceResult={runner.traceResult}
              isTracing={runner.isTracing}
              onRunTrace={handleTrace}
              canTrace={runner.status === 'ready' && !isBusy}
            />
          ))}

        {!terminalCollapsed &&
          supportsDomSandbox &&
          activeOutputTab === 'terminal' &&
          extractHtmlWidgetsFromOutputs(runner.outputs).length > 0 && (
            <DomSandboxPanel outputs={runner.outputs} theme={theme} />
          )}
      </div>
    </div>
  );

  return (
    <section data-testid="lesson-workspace" className="relative h-full">
      {/* Slide-over Virtual Files Drawer from Left Icon Rail */}
      {filesDrawerOpen && (
        <>
          <div
            aria-hidden="true"
            onClick={onCloseFilesDrawer}
            className="fixed inset-0 top-12 z-30 bg-black/40"
          />
          <aside
            data-testid="files-drawer"
            aria-label="Quản lý tệp ảo"
            className="fixed bottom-12 left-0 top-12 z-40 flex w-72 max-w-[85vw] flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl md:bottom-0 md:left-12"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-3.5 py-2.5">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                  Tệp ảo ({vfsMode.toUpperCase()})
                </h3>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  {vfsMode === 'idbfs'
                    ? 'Lưu bền vững trên IndexedDB'
                    : 'Bộ nhớ phiên làm việc MEMFS'}
                </p>
              </div>
              <button
                type="button"
                aria-label="Đóng quản lý tệp"
                onClick={onCloseFilesDrawer}
                className="inline-flex h-7 w-7 items-center justify-center rounded-md text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
              >
                ×
              </button>
            </div>
            <div className="flex-1 space-y-1.5 overflow-y-auto p-3">
              {Object.keys(progress.savedFiles).map((fileName) => {
                const isSelected = fileName === activeFile;
                return (
                  <div
                    key={fileName}
                    className={`flex items-center justify-between rounded-lg border px-2.5 py-2 text-xs ${
                      isSelected
                        ? 'border-[var(--accent-colab)]/55 bg-[var(--accent-colab-soft)] text-[var(--accent-colab)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setActiveFile(fileName);
                        onCloseFilesDrawer();
                      }}
                      className="flex-1 truncate text-left font-mono"
                    >
                      {fileName}
                    </button>
                    {fileName !== 'main.py' && (
                      <button
                        type="button"
                        onClick={() => handleDeleteFile(fileName)}
                        className="ml-2 text-xs text-[var(--text-muted)] hover:text-[var(--accent-danger)]"
                      >
                        ×
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="border-t border-[var(--border-subtle)] p-3">
              <button
                type="button"
                title="Khôi phục toàn bộ tệp về mã khung ban đầu"
                onClick={handleResetFiles}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
              >
                Khôi phục mã gốc
              </button>
            </div>
          </aside>
        </>
      )}

      {layoutMode === 'notebook' ? (
        /* NOTEBOOK MODE: Single natural-scroll centered column */
        <div
          data-testid="workspace-notebook-mode"
          className={`mx-auto max-w-4xl space-y-5 px-3 sm:px-6 ${
            focusMode ? 'pb-8 pt-14' : 'py-5'
          }`}
        >
          {lessonHeaderBlock}
          {tierTabsBlock}
          {tierContentBlock}
          <div className="border-t border-[var(--border-subtle)] pt-5">
            {codeCellBlock}
          </div>
        </div>
      ) : (
        /* SPLIT IDE MODE: Full-height 2-column with draggable resizer */
        <div
          ref={splitContainerRef}
          data-testid="workspace-split-mode"
          style={{ ['--split-ratio' as string]: `${splitRatio}%` }}
          className={`flex min-h-0 flex-col lg:flex-row lg:overflow-hidden ${
            focusMode ? 'h-full lg:h-screen' : 'lg:h-[calc(100vh-48px)]'
          }`}
        >
          {/* Left Pane: Lesson & Tests */}
          <div
            className={`min-h-0 min-w-0 border-b border-[var(--border-subtle)] px-4 pb-4 sm:px-5 lg:h-full lg:w-[var(--split-ratio)] lg:shrink-0 lg:overflow-y-auto lg:border-b-0 ${
              focusMode ? 'pt-12' : 'pt-4'
            }`}
          >
            <div className="space-y-4">
              {lessonHeaderBlock}
              {tierTabsBlock}
              {tierContentBlock}
            </div>
          </div>

          {/* Draggable Vertical Divider */}
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label="Kéo để điều chỉnh tỷ lệ hai khung"
            title="Kéo để chỉnh độ rộng • Nhấp đúp để đặt lại"
            onPointerDown={() => setIsDraggingSplit(true)}
            onDoubleClick={() => onSplitRatioChange(44)}
            className={`hidden w-1.5 shrink-0 cursor-col-resize items-center justify-center border-x border-[var(--border-subtle)] bg-[var(--bg-surface)] transition hover:bg-[var(--accent-primary-soft)] lg:flex ${
              isDraggingSplit ? 'bg-[var(--accent-primary-soft)]' : ''
            }`}
          >
            <span className="h-8 w-0.5 rounded-full bg-[var(--border-strong)]" />
          </div>

          {/* Right Pane: CodeMirror 6 + Terminal / Visualizer / Sandbox */}
          <div
            className={`min-h-0 min-w-0 flex-1 px-4 pb-4 sm:px-5 lg:h-full lg:overflow-y-auto ${
              focusMode ? 'pt-12' : 'pt-4'
            }`}
          >
            {codeCellBlock}
          </div>
        </div>
      )}

      {/* Confirm Reset Progress Modal */}
      {resetProgressConfirmOpen && (
        <div
          data-testid="reset-progress-confirm-modal"
          role="dialog"
          aria-modal="true"
          aria-label="Xác nhận làm lại từ đầu"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setResetProgressConfirmOpen(false);
          }}
        >
          <div className="w-full max-w-sm space-y-3 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-5 text-xs shadow-2xl">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              Làm lại bài học này từ đầu?
            </h3>
            <p className="leading-relaxed text-[var(--text-secondary)]">
              Thao tác này sẽ xóa trạng thái 3 mốc (Lý thuyết, Xếp khối, Thực hành)
              và đưa mã nguồn của bài <strong>{lesson.id}</strong> về khung ban đầu.
            </p>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setResetProgressConfirmOpen(false)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-[var(--text-secondary)]"
              >
                Hủy
              </button>
              <button
                type="button"
                data-testid="confirm-reset-progress-btn"
                onClick={() => {
                  const resetDefault = createDefaultProgress(
                    lesson.id,
                    lesson.codingChallenge.starterFiles,
                  );
                  if (
                    effectiveChallengeMode === 'guided' &&
                    guidedSteps[0]?.starterCode
                  ) {
                    resetDefault.savedFiles = {
                      ...resetDefault.savedFiles,
                      'main.py': guidedSteps[0].starterCode,
                    };
                    resetDefault.challengeMode = 'guided';
                  }
                  setProgress(resetDefault);
                  setActiveGuidedStepIndex(0);
                  setStepGradeOutcome(null);
                  pendingGradeTargetRef.current = { kind: 'full' };
                  runner.clearOutput();
                  runner.clearResults();
                  setFailCount(0);
                  setPassBannerVisible(false);
                  setResetProgressConfirmOpen(false);
                }}
                className="rounded-lg bg-[var(--accent-danger-solid)] px-3.5 py-1.5 font-semibold text-white"
              >
                Xác nhận làm lại
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Early Unlock Solution Modal */}
      {earlyUnlockConfirmOpen && (
        <div
          data-testid="early-unlock-confirm-modal"
          role="dialog"
          aria-modal="true"
          aria-label="Cảnh báo mở sớm lời giải"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setEarlyUnlockConfirmOpen(false);
          }}
        >
          <div className="w-full max-w-md space-y-3 rounded-2xl border border-[var(--accent-amber)]/55 bg-[var(--bg-elevated)] p-5 text-xs shadow-2xl">
            <h3 className="text-sm font-bold text-[var(--accent-amber)]">
              Mở sớm lời giải chuẩn?
            </h3>
            <p className="leading-relaxed text-[var(--text-primary)]">
              Xem lời giải trước sẽ đánh dấu bài này là{' '}
              <strong>&lsquo;Đã xem gợi ý tối đa&rsquo;</strong> và chưa tính Pass cho
              đến khi bạn tự viết lại.
            </p>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setEarlyUnlockConfirmOpen(false)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-[var(--text-secondary)]"
              >
                Tiếp tục tự giải
              </button>
              <button
                type="button"
                data-testid="confirm-early-unlock-diff-btn"
                onClick={() => {
                  const updated = markPeekedSolutionBeforePass(lesson.id);
                  setRefactorHistory(updated);
                  setDiffUnlockedEarly(true);
                  setEarlyUnlockConfirmOpen(false);
                  handleOpenCodeDiff();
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
            lessonTitleVi={`${lesson.id} — ${lesson.titleVi}`}
            userCode={mainPyCode}
            solutionCode={lesson.codingChallenge.solutionCode}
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
    </section>
  );
}
