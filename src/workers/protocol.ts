import type { LessonSpec } from '../types/lesson';

export type PyodideStatus = 'loading' | 'ready' | 'error';

export type OutputStreamType = 'stdout' | 'stderr' | 'stdin' | 'system';

export type VfsMode = 'memfs' | 'idbfs';

export interface OutputEntry {
  stream: OutputStreamType;
  text: string;
}

export interface ViErrorInfo {
  errorType: string;
  line: number | null;
  locationVi: string;
  causeVi: string;
  suggestionVi: string;
  rawMessage: string;
  traceback: string;
}

export interface TestCaseResult {
  id: string;
  descriptionVi: string;
  isHidden: boolean;
  passed: boolean;
  messageVi: string;
  actualStdout: string;
  viError?: ViErrorInfo;
}

export interface GradeResult {
  passed: boolean;
  passedCount: number;
  totalCount: number;
  astErrors: string[];
  viError?: ViErrorInfo;
  results: TestCaseResult[];
  pep8Warnings: string[];
}

export interface TraceStep {
  step: number;
  line: number;
  event: 'call' | 'line' | 'return';
  funcName: string;
  locals: Record<string, string>;
  globals: Record<string, string>;
  callStack: string[];
  stdout: string;
  returnValue?: string;
}

export interface TraceResult {
  ok: boolean;
  steps: TraceStep[];
  truncated: boolean;
  finalStdout?: string;
  error: ViErrorInfo | null;
}

export interface AstReviewTip {
  id: string;
  category: 'pythonic' | 'pep8';
  titleVi: string;
  detailVi: string;
  snippet: string;
}

export interface RubricDimensionScore {
  id: 'correctness' | 'logic' | 'style' | 'ux';
  labelVi: string;
  score: number;
  maxScore: number;
  summaryVi: string;
}

export interface QualityRubricScore {
  total: number;
  maxTotal: number;
  dimensions: RubricDimensionScore[];
  actionableTipsVi: string[];
}

export interface AstReviewResult {
  ok: boolean;
  errorVi?: string | null;
  userSloc: number;
  solutionSloc: number;
  userMaxNesting: number;
  solutionMaxNesting: number;
  pythonicTips: AstReviewTip[];
  pep8Hints: AstReviewTip[];
  matchedTechniques: string[];
  rubricScore?: QualityRubricScore;
}

export const PYODIDE_VERSION = '314.0.7';
export const PYODIDE_INDEX_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;
export const PYODIDE_MJS_URL = `${PYODIDE_INDEX_URL}pyodide.mjs`;

export const STDIN_CTRL_IDLE = 0;
export const STDIN_CTRL_READY = 1;
export const STDIN_CTRL_CANCELLED = 2;

export const SIGINT_SIGNAL = 2;
export const STDIN_DATA_BYTES = 65536;
export const STDOUT_FLUSH_INTERVAL_MS = 40;
export const MAX_STDOUT_LINES = 2000;
export const SLEEP_SLICE_MS = 50;
export const STOP_FORCE_TERMINATE_MS = 1500;
export const DEFAULT_TRACE_MAX_STEPS = 1000;

export type MainToWorkerMessage =
  | {
      type: 'init';
      isCrossOriginIsolated: boolean;
      interruptBuffer?: SharedArrayBuffer;
      stdinControlBuffer?: SharedArrayBuffer;
      stdinDataBuffer?: SharedArrayBuffer;
    }
  | {
      type: 'run';
      runId: number;
      code: string;
      preloadedStdinLines?: string[];
      files?: Record<string, string>;
      vfsMode?: VfsMode;
    }
  | {
      type: 'grade';
      runId: number;
      code: string;
      files?: Record<string, string>;
      challenge: LessonSpec['codingChallenge'];
    }
  | {
      type: 'trace';
      runId: number;
      code: string;
      stdinLines?: string[];
      maxSteps?: number;
    }
  | {
      type: 'review';
      runId: number;
      userCode: string;
      solutionCode: string;
      meta?: {
        gradePassed?: boolean;
        strictStdout?: boolean;
        passedCount?: number;
        totalCount?: number;
      };
    };

export type WorkerToMainMessage =
  | {
      type: 'status';
      status: PyodideStatus;
      messageVi: string;
      pythonVersion?: string;
    }
  | {
      type: 'output';
      runId: number;
      entries: OutputEntry[];
      truncated?: boolean;
    }
  | {
      type: 'stdin_request';
      runId: number;
    }
  | {
      type: 'done';
      runId: number;
      durationMs: number;
      interrupted?: boolean;
      error?: string;
      viError?: ViErrorInfo;
    }
  | {
      type: 'grade_result';
      runId: number;
      durationMs: number;
      result: GradeResult;
    }
  | {
      type: 'trace_result';
      runId: number;
      durationMs: number;
      result: TraceResult;
    }
  | {
      type: 'review_result';
      runId: number;
      durationMs: number;
      result: AstReviewResult;
    };
