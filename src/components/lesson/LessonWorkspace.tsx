import { useEffect, useRef, useState } from 'react';
import { usePythonRunner } from '../../hooks/usePythonRunner';
import type { LessonSpec } from '../../types/lesson';
import {
  createDefaultProgress,
  loadLessonProgress,
  saveLessonProgress,
  type LessonProgress,
} from '../../utils/progressStore';
import {
  extractWebAudioFrequency,
  playAlarmTone,
} from '../../utils/webAudio';
import type { VfsMode } from '../../workers/protocol';
import { CodeEditor } from '../CodeEditor';
import { TerminalPanel } from '../TerminalPanel';
import { ConceptAndQuizPanel } from './ConceptAndQuizPanel';
import {
  DomSandboxPanel,
  extractHtmlWidgetsFromOutputs,
} from './DomSandboxPanel';
import { FileExplorer } from './FileExplorer';
import { HintAccordion } from './HintAccordion';
import { ParsonsPanel } from './ParsonsPanel';
import { StepVisualizerPanel } from './StepVisualizerPanel';
import { TestResultsPanel } from './TestResultsPanel';
import { ViErrorCard } from './ViErrorCard';

export interface LessonWorkspaceProps {
  lesson: LessonSpec;
}

type LeftTierTab = 'concept' | 'parsons' | 'challenge';
type RightOutputTab = 'terminal' | 'visualizer' | 'dom_sandbox';

export function LessonWorkspace({ lesson }: LessonWorkspaceProps) {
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
  const lastAudioSignatureRef = useRef<string>('');

  const runner = usePythonRunner();

  const vfsMode: VfsMode = lesson.runtimeRequirements.includes('vfs_idbfs')
    ? 'idbfs'
    : 'memfs';
  const supportsWebAudio = lesson.runtimeRequirements.includes('web_audio');
  const supportsDomSandbox = lesson.moduleId === 'm11-gui-track';
  const supportsLivePokeApi = lesson.id === 'm10-p20-pokedex-api';

  // Reload saved progress when switching lessons
  useEffect(() => {
    const loaded = loadLessonProgress(
      lesson.id,
      lesson.codingChallenge.starterFiles,
    );
    setProgress(loaded);
    setActiveFile('main.py');
    setActiveTier('concept');
    setActiveOutputTab('terminal');
    setAudioNotice(null);
    setLivePokeResult(null);
    lastAudioSignatureRef.current = '';
    runner.clearOutput();
    runner.clearResults();
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  // Persist progress automatically to localStorage + IndexedDB
  useEffect(() => {
    saveLessonProgress(progress);
  }, [progress]);

  // Mark codingPassed when grade succeeds
  useEffect(() => {
    if (runner.gradeResult?.passed && !progress.codingPassed) {
      setProgress((prev) => ({ ...prev, codingPassed: true }));
    }
  }, [progress.codingPassed, runner.gradeResult?.passed]);

  const activeFileContent = progress.savedFiles[activeFile] ?? '';
  const mainPyCode = progress.savedFiles['main.py'] ?? '';

  const updateFileContent = (fileName: string, content: string) => {
    setProgress((prev) => ({
      ...prev,
      savedFiles: {
        ...prev.savedFiles,
        [fileName]: content,
      },
    }));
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
    setProgress((prev) => ({
      ...prev,
      savedFiles: { ...lesson.codingChallenge.starterFiles },
    }));
    setActiveFile('main.py');
    runner.clearResults();
    setResetToast('Đã khôi phục toàn bộ tệp về mã khung ban đầu.');
    setTimeout(() => setResetToast(null), 2500);
  };

  const handleRun = () => {
    if (runner.status !== 'ready' || isBusy) return;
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

  const handleGrade = () => {
    setActiveTier('challenge');
    runner.gradeCode(mainPyCode, lesson.codingChallenge, progress.savedFiles);
  };

  const handleTrace = () => {
    setActiveOutputTab('visualizer');
    const firstStdin = lesson.codingChallenge.testCases[0]?.stdinLines ?? [];
    runner.traceCode(mainPyCode, firstStdin);
  };

  const handleTryExampleCode = (exampleCode: string) => {
    updateFileContent('main.py', exampleCode);
    setActiveFile('main.py');
    setActiveTier('challenge');
  };

  const completedTiers = [
    progress.predictPassed,
    lesson.parsonsTask ? progress.parsonsPassed : true,
    progress.codingPassed,
  ].filter(Boolean).length;

  const isBusy = runner.isRunning || runner.isGrading || runner.isTracing;

  return (
    <section
      data-testid="lesson-workspace"
      className="space-y-4"
    >
      {/* Lesson Banner & 4-Tier Progress */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-sky-500/15 px-2 py-0.5 font-mono text-xs text-sky-300 ring-1 ring-sky-500/30">
              {lesson.id}
            </span>
            <span className="text-xs text-slate-400">
              ~{lesson.estimatedMinutes} phút
            </span>
          </div>
          <h2 className="mt-1 text-lg font-bold text-white">
            {lesson.titleVi}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span
            data-testid="lesson-progress-badge"
            className="rounded-full bg-emerald-500/15 px-3 py-1 font-medium text-emerald-300 ring-1 ring-emerald-500/40"
          >
            Tiến độ bài học: {completedTiers}/3 mốc
          </span>
          <button
            type="button"
            onClick={() => {
              setProgress(
                createDefaultProgress(
                  lesson.id,
                  lesson.codingChallenge.starterFiles,
                ),
              );
              runner.clearOutput();
              runner.clearResults();
            }}
            className="rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs text-slate-300 hover:bg-slate-700"
          >
            Làm lại từ đầu
          </button>
        </div>
      </div>

      {/* Split Screen Layout */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* LEFT PANE: 4-Tier Pedagogy */}
        <div className="flex min-w-0 flex-col rounded-xl border border-slate-800 bg-slate-900/75 lg:col-span-5">
          <div
            role="tablist"
            aria-label="Các tầng bài học"
            className="grid grid-cols-3 border-b border-slate-800 bg-slate-950/60 p-1.5 text-xs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTier === 'concept'}
              data-testid="tab-concept"
              onClick={() => setActiveTier('concept')}
              className={`rounded-lg px-2 py-2 font-medium transition ${
                activeTier === 'concept'
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              1. Lý thuyết {progress.predictPassed ? '✔' : ''}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTier === 'parsons'}
              data-testid="tab-parsons"
              disabled={!lesson.parsonsTask}
              onClick={() => setActiveTier('parsons')}
              className={`rounded-lg px-2 py-2 font-medium transition disabled:opacity-40 ${
                activeTier === 'parsons'
                  ? 'bg-violet-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              2. Xếp khối {progress.parsonsPassed ? '✔' : ''}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTier === 'challenge'}
              data-testid="tab-challenge"
              onClick={() => setActiveTier('challenge')}
              className={`rounded-lg px-2 py-2 font-medium transition ${
                activeTier === 'challenge'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              3. Thực hành {progress.codingPassed ? '✔' : ''}
            </button>
          </div>

          <div className="max-h-[760px] flex-1 overflow-y-auto p-4">
            {activeTier === 'concept' && (
              <ConceptAndQuizPanel
                lesson={lesson}
                predictPassed={progress.predictPassed}
                onPredictPassed={() =>
                  setProgress((prev) => ({ ...prev, predictPassed: true }))
                }
                onTryExampleCode={handleTryExampleCode}
                onNextTier={() =>
                  setActiveTier(lesson.parsonsTask ? 'parsons' : 'challenge')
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
                onSwitchToFreeCode={() => setActiveTier('challenge')}
              />
            )}

            {activeTier === 'challenge' && (
              <div className="space-y-4">
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-300 ring-1 ring-emerald-500/30">
                    Tầng 3 — Thử thách gõ mã tự động chấm
                  </span>
                  <div className="mt-2.5 text-sm leading-relaxed whitespace-pre-wrap text-slate-200">
                    {lesson.codingChallenge.promptVi}
                  </div>
                </div>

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

                <TestResultsPanel
                  testCases={lesson.codingChallenge.testCases}
                  gradeResult={runner.gradeResult}
                  isGrading={runner.isGrading}
                />
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANE: Editor + VFS + Toolbar + Terminal / Visualizer */}
        <div className="flex min-w-0 flex-col space-y-4 lg:col-span-7">
          <div className="flex flex-col overflow-hidden rounded-xl border border-slate-800 bg-slate-900/80">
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
                className="border-b border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-200"
              >
                {resetToast}
              </div>
            )}

            <div className="flex flex-col gap-2 border-b border-slate-800 bg-slate-900 px-3 py-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
              <span className="text-xs text-slate-400">
                CodeMirror 6 • Python 3.14{' '}
                <span className="hidden text-slate-500 sm:inline">
                  (Ctrl+Enter để chạy)
                </span>
              </span>
              <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
                <button
                  type="button"
                  data-testid="run-button"
                  title="Chạy thử mã Python (Ctrl + Enter)"
                  disabled={runner.status !== 'ready' || isBusy}
                  onClick={handleRun}
                  className="rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-sky-500 disabled:opacity-45"
                >
                  {runner.isRunning ? 'Đang chạy...' : 'Chạy thử (Ctrl+↵)'}
                </button>
                <button
                  type="button"
                  data-testid="grade-button"
                  disabled={runner.status !== 'ready' || isBusy}
                  onClick={handleGrade}
                  className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-45"
                >
                  {runner.isGrading ? 'Đang chấm...' : 'Chấm bài'}
                </button>
                <button
                  type="button"
                  data-testid="trace-button"
                  disabled={runner.status !== 'ready' || isBusy}
                  onClick={handleTrace}
                  className="rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-violet-500 disabled:opacity-45"
                >
                  Chạy từng dòng
                </button>
                <button
                  type="button"
                  data-testid="stop-button"
                  disabled={!isBusy}
                  onClick={runner.stopExecution}
                  className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-500 disabled:opacity-35"
                >
                  Dừng
                </button>
              </div>
            </div>

            <div className="h-[280px] sm:h-[340px]">
              <CodeEditor
                value={activeFileContent}
                onChange={(val) => updateFileContent(activeFile, val)}
                onRunShortcut={handleRun}
              />
            </div>
          </div>

          {runner.lastViError && <ViErrorCard error={runner.lastViError} />}

          {/* Thanh cầu nối Web Audio API cho M9 P19 */}
          {supportsWebAudio && (
            <div
              data-testid="web-audio-bar"
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-100"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-amber-300">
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
                className="rounded-lg bg-amber-500 px-3 py-1 font-semibold text-slate-950 transition hover:bg-amber-400"
              >
                Thử phát chuông 880Hz
              </button>
            </div>
          )}

          {/* Thanh kiểm tra PokéAPI trực tiếp (HTTPS Live Fetch) cho M10 P20 */}
          {supportsLivePokeApi && (
            <div
              data-testid="live-pokeapi-bar"
              className="space-y-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2.5 text-xs text-emerald-100"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-emerald-300">
                  Kết nối PokéAPI thật (HTTPS CORS — pyvn_http.get_json / fetch):
                </span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    aria-label="Tên Pokémon tra cứu trực tiếp"
                    value={livePokeQuery}
                    onChange={(e) => setLivePokeQuery(e.target.value)}
                    placeholder="eevee, snorlax..."
                    className="w-28 rounded border border-emerald-500/40 bg-slate-950 px-2 py-1 font-mono text-xs text-white focus:outline-none"
                  />
                  <button
                    type="button"
                    data-testid="live-pokeapi-fetch-btn"
                    disabled={isFetchingPoke}
                    onClick={() => void handleLivePokeFetch()}
                    className="rounded-lg bg-emerald-600 px-2.5 py-1 font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50"
                  >
                    {isFetchingPoke ? 'Đang gọi...' : 'Gọi PokéAPI thật'}
                  </button>
                </div>
              </div>
              {livePokeResult && (
                <p
                  data-testid="live-pokeapi-result"
                  className="rounded bg-slate-950/70 px-2.5 py-1.5 font-mono text-[11px] text-emerald-200"
                >
                  {livePokeResult}
                </p>
              )}
            </div>
          )}

          {/* Output Tabs: Terminal vs Step Visualizer vs DOM Sandbox (M11) */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveOutputTab('terminal')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  activeOutputTab === 'terminal'
                    ? 'bg-slate-800 text-white ring-1 ring-slate-600'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Terminal đầu ra
              </button>
              <button
                type="button"
                data-testid="visualizer-tab-btn"
                onClick={() => setActiveOutputTab('visualizer')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  activeOutputTab === 'visualizer'
                    ? 'bg-violet-600/25 text-violet-200 ring-1 ring-violet-500/40'
                    : 'text-slate-400 hover:text-slate-200'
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
                  onClick={() => setActiveOutputTab('dom_sandbox')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    activeOutputTab === 'dom_sandbox'
                      ? 'bg-sky-600/25 text-sky-200 ring-1 ring-sky-500/40'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Khung DOM Sandbox (
                  {extractHtmlWidgetsFromOutputs(runner.outputs).length})
                </button>
              )}
            </div>

            {activeOutputTab === 'terminal' ? (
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
              />
            ) : activeOutputTab === 'dom_sandbox' && supportsDomSandbox ? (
              <DomSandboxPanel outputs={runner.outputs} />
            ) : (
              <StepVisualizerPanel
                sourceCode={mainPyCode}
                traceResult={runner.traceResult}
                isTracing={runner.isTracing}
                onRunTrace={handleTrace}
                canTrace={runner.status === 'ready' && !isBusy}
              />
            )}

            {/* Hiển thị sẵn DOM Sandbox ngay dưới Terminal ở M11 khi đã có thẻ HTML được in ra */}
            {supportsDomSandbox &&
              activeOutputTab === 'terminal' &&
              extractHtmlWidgetsFromOutputs(runner.outputs).length > 0 && (
                <DomSandboxPanel outputs={runner.outputs} />
              )}
          </div>
        </div>
      </div>
    </section>
  );
}
