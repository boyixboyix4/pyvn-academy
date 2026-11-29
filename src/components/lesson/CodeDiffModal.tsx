import { useEffect, useRef, useState } from 'react';
import { python } from '@codemirror/lang-python';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { MergeView, unifiedMergeView } from '@codemirror/merge';
import { EditorState, type Extension } from '@codemirror/state';
import { oneDark } from '@codemirror/theme-one-dark';
import { tags } from '@lezer/highlight';
import { basicSetup, EditorView } from 'codemirror';
import type { ThemeMode } from '../../hooks/useTheme';
import type { LessonRefactorHistory } from '../../utils/studyDataStore';
import type { AstReviewResult, AstReviewTip } from '../../workers/protocol';
import { QualityScoreCard } from './QualityScoreCard';

export interface CodeDiffModalProps {
  isOpen: boolean;
  lessonTitleVi: string;
  userCode: string;
  solutionCode: string;
  theme: ThemeMode;
  reviewResult: AstReviewResult | null;
  isReviewing: boolean;
  refactorHistory: LessonRefactorHistory | null;
  peekedBeforePass: boolean;
  onClose: () => void;
  onRefactorFocusEditor: () => void;
  onSaveTipToNotes: (tip: AstReviewTip) => void;
}

type DiffViewMode = 'side-by-side' | 'unified';

const diffDarkExtension: Extension = [
  oneDark,
  syntaxHighlighting(
    HighlightStyle.define([
      {
        tag: [tags.comment, tags.lineComment, tags.blockComment],
        color: '#8B949E',
        fontStyle: 'italic',
      },
    ]),
  ),
  EditorView.theme(
    {
      '&': {
        backgroundColor: '#1E1E1E',
        color: '#E8EAED',
        fontSize: '12.5px',
      },
      '.cm-scroller': {
        fontFamily:
          '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
        lineHeight: '1.55',
      },
      '.cm-gutters': {
        backgroundColor: '#1E1E1E',
        color: '#6E747B',
        borderRight: '1px solid rgba(255, 255, 255, 0.08)',
      },
    },
    { dark: true },
  ),
];

const diffLightExtension: Extension = EditorView.theme(
  {
    '&': {
      backgroundColor: '#F7F8FA',
      color: '#202124',
      fontSize: '12.5px',
    },
    '.cm-scroller': {
      fontFamily:
        '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
      lineHeight: '1.55',
    },
    '.cm-gutters': {
      backgroundColor: '#F1F3F4',
      color: '#5F6368',
      borderRight: '1px solid #DADCE0',
    },
  },
  { dark: false },
);

export function CodeDiffModal({
  isOpen,
  lessonTitleVi,
  userCode,
  solutionCode,
  theme,
  reviewResult,
  isReviewing,
  refactorHistory,
  peekedBeforePass,
  onClose,
  onRefactorFocusEditor,
  onSaveTipToNotes,
}: CodeDiffModalProps) {
  const [diffMode, setDiffMode] = useState<DiffViewMode>('side-by-side');
  const [savedTipIds, setSavedTipIds] = useState<Record<string, boolean>>({});
  const diffHostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSavedTipIds({});
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const host = diffHostRef.current;
    if (!host) return;
    host.innerHTML = '';

    const themeExt = theme === 'light' ? diffLightExtension : diffDarkExtension;
    const baseExtensions: Extension[] = [
      basicSetup,
      python(),
      EditorView.lineWrapping,
      EditorState.readOnly.of(true),
      themeExt,
    ];

    if (diffMode === 'side-by-side') {
      const view = new MergeView({
        a: { doc: userCode, extensions: baseExtensions },
        b: { doc: solutionCode, extensions: baseExtensions },
        parent: host,
        gutter: true,
        highlightChanges: true,
      });
      return () => {
        view.destroy();
      };
    }

    const unifiedView = new EditorView({
      state: EditorState.create({
        doc: solutionCode,
        extensions: [
          ...baseExtensions,
          unifiedMergeView({
            original: userCode,
            mergeControls: false,
            gutter: true,
            highlightChanges: true,
          }),
        ],
      }),
      parent: host,
    });
    return () => {
      unifiedView.destroy();
    };
  }, [diffMode, isOpen, solutionCode, theme, userCode]);

  if (!isOpen) return null;

  const firstPass = refactorHistory?.firstPass ?? null;
  const bestRefactor = refactorHistory?.bestRefactor ?? null;

  const handleSaveTip = (tip: AstReviewTip) => {
    onSaveTipToNotes(tip);
    setSavedTipIds((prev) => ({ ...prev, [tip.id]: true }));
  };

  return (
    <div
      data-testid="code-diff-modal"
      role="dialog"
      aria-modal="true"
      aria-label="So sánh lời giải và Đánh giá Pythonic"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-2.5 backdrop-blur-[2px] sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-bold text-[var(--text-primary)]">
                So sánh lời giải (Code Diff) &amp; Đánh giá AST Pythonic
              </h2>
              {peekedBeforePass && (
                <span className="rounded bg-[var(--accent-amber-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-amber)]">
                  Đã xem gợi ý tối đa trước khi Pass
                </span>
              )}
            </div>
            <p className="truncate text-[11px] text-[var(--text-secondary)]">
              {lessonTitleVi}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-0.5 text-[11px]">
              <button
                type="button"
                data-testid="diff-mode-side-btn"
                onClick={() => setDiffMode('side-by-side')}
                className={`rounded-md px-2.5 py-1 font-medium transition ${
                  diffMode === 'side-by-side'
                    ? 'bg-[var(--accent-colab-soft)] text-[var(--accent-colab)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Song song
              </button>
              <button
                type="button"
                data-testid="diff-mode-unified-btn"
                onClick={() => setDiffMode('unified')}
                className={`rounded-md px-2.5 py-1 font-medium transition ${
                  diffMode === 'unified'
                    ? 'bg-[var(--accent-colab-soft)] text-[var(--accent-colab)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Hợp nhất (Unified)
              </button>
            </div>

            <button
              type="button"
              aria-label="Đóng so sánh lời giải"
              onClick={onClose}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              ×
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-4 text-xs">
          {/* 4D Rubric Quality Score */}
          {(isReviewing || reviewResult?.rubricScore) && (
            <div data-testid="diff-rubric-summary">
              <QualityScoreCard
                rubricScore={reviewResult?.rubricScore ?? null}
                isReviewing={isReviewing}
                compact
              />
            </div>
          )}

          {/* AST Metrics + Refactor History */}
          <div className="grid gap-3 lg:grid-cols-4">
            <div
              data-testid="ast-metric-sloc"
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3"
            >
              <p className="text-[11px] text-[var(--text-secondary)]">
                Số dòng thực thi (SLOC)
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-mono text-lg font-bold text-[var(--text-primary)]">
                  {isReviewing ? '...' : (reviewResult?.userSloc ?? '—')}
                </span>
                <span className="text-[11px] text-[var(--text-secondary)]">
                  vs mẫu{' '}
                  <strong className="font-mono text-[var(--accent-colab)]">
                    {isReviewing ? '...' : (reviewResult?.solutionSloc ?? '—')}
                  </strong>
                </span>
              </div>
            </div>

            <div
              data-testid="ast-metric-nesting"
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3"
            >
              <p className="text-[11px] text-[var(--text-secondary)]">
                Độ sâu lồng nhau tối đa
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-mono text-lg font-bold text-[var(--text-primary)]">
                  {isReviewing ? '...' : (reviewResult?.userMaxNesting ?? '—')}
                </span>
                <span className="text-[11px] text-[var(--text-secondary)]">
                  vs mẫu{' '}
                  <strong className="font-mono text-[var(--accent-colab)]">
                    {isReviewing
                      ? '...'
                      : (reviewResult?.solutionMaxNesting ?? '—')}
                  </strong>
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 lg:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <p className="text-[11px] font-semibold text-[var(--text-secondary)]">
                  Lịch sử tối ưu (Refactor)
                </p>
                {refactorHistory && refactorHistory.refactorCount > 0 && (
                  <span className="rounded-full bg-[var(--accent-success-soft)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent-success)]">
                    {refactorHistory.refactorCount} lần cải tiến
                  </span>
                )}
              </div>
              {firstPass ? (
                <div className="mt-1.5 grid gap-2 sm:grid-cols-2">
                  <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5">
                    <span className="text-[10px] text-[var(--text-muted)]">
                      Bản Pass đầu tiên
                    </span>
                    <p className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                      {firstPass.sloc} SLOC • sâu {firstPass.maxNesting}
                    </p>
                  </div>
                  <div className="rounded-lg border border-[var(--accent-success)]/40 bg-[var(--accent-success-soft)] px-2.5 py-1.5">
                    <span className="text-[10px] text-[var(--accent-success)]">
                      Bản Refactor tốt nhất
                    </span>
                    <p className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                      {bestRefactor?.sloc ?? firstPass.sloc} SLOC • sâu{' '}
                      {bestRefactor?.maxNesting ?? firstPass.maxNesting}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="mt-1.5 text-[11px] text-[var(--text-muted)]">
                  Chưa ghi nhận mốc Pass đầu tiên. Hãy tự viết lại và bấm Chấm bài để lưu mốc so sánh.
                </p>
              )}
            </div>
          </div>

          {/* CodeMirror Merge Diff */}
          <div className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-code)]">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-[11px] text-[var(--text-secondary)]">
              <span>
                {diffMode === 'side-by-side'
                  ? 'Trái: Mã của bạn • Phải: Lời giải mẫu PyVN'
                  : 'Unified Diff: Đỏ (-) mã của bạn → Xanh (+) lời giải mẫu'}
              </span>
              <span className="font-mono text-[10px] text-[var(--text-muted)]">
                Chỉ đọc (Read-only)
              </span>
            </div>
            <div
              ref={diffHostRef}
              data-testid="codemirror-diff-container"
              className="max-h-[300px] overflow-auto"
            />
          </div>

          {/* AST Pythonic & PEP 8 Review */}
          <div
            data-testid="ast-review-panel"
            className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--accent-colab)]">
                Đánh giá AST Pythonic &amp; Mẹo tối ưu
              </h3>
              {reviewResult?.matchedTechniques &&
                reviewResult.matchedTechniques.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="text-[11px] text-[var(--text-secondary)]">
                      Đã áp dụng tốt:
                    </span>
                    {reviewResult.matchedTechniques.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full bg-[var(--accent-success-soft)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--accent-success)]"
                      >
                        ✔ {tech}
                      </span>
                    ))}
                  </div>
                )}
            </div>

            {isReviewing ? (
              <p className="text-xs text-[var(--text-secondary)]">
                Đang chạy trình phân tích AST Python 3.14 trên trình duyệt...
              </p>
            ) : reviewResult && !reviewResult.ok ? (
              <p className="rounded-lg border border-[var(--accent-danger)]/40 bg-[var(--accent-danger-soft)] p-3 text-xs text-[var(--text-primary)]">
                {reviewResult.errorVi}
              </p>
            ) : (
              <div className="space-y-2.5">
                {reviewResult?.pythonicTips &&
                reviewResult.pythonicTips.length > 0 ? (
                  reviewResult.pythonicTips.map((tip) => (
                    <div
                      key={tip.id}
                      data-testid={`ast-tip-${tip.id}`}
                      className="flex flex-col justify-between gap-2 rounded-lg border border-[var(--accent-colab)]/35 bg-[var(--bg-canvas)] p-3 sm:flex-row sm:items-start"
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <p className="font-semibold text-[var(--accent-colab)]">
                          {tip.titleVi}
                        </p>
                        <p className="leading-relaxed text-[var(--text-primary)]">
                          {tip.detailVi}
                        </p>
                        {tip.snippet && (
                          <pre className="mt-1 overflow-x-auto rounded bg-[var(--bg-inset)] px-2.5 py-1.5 font-mono text-[11px] text-[var(--accent-success)]">
                            {tip.snippet}
                          </pre>
                        )}
                      </div>
                      <button
                        type="button"
                        data-testid={`diff-save-tip-btn-${tip.id}`}
                        onClick={() => handleSaveTip(tip)}
                        className={`shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                          savedTipIds[tip.id]
                            ? 'border-[var(--accent-success)]/50 bg-[var(--accent-success-soft)] text-[var(--accent-success)]'
                            : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-colab)] hover:text-[var(--accent-colab)]'
                        }`}
                      >
                        {savedTipIds[tip.id] ? '✔ Đã lưu vào sổ' : 'Lưu mẹo vào sổ'}
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--accent-success)]/35 bg-[var(--accent-success-soft)] px-3 py-2.5">
                    <p className="text-xs font-medium text-[var(--text-primary)]">
                      Mã của bạn rất gọn và bám sát phong cách Pythonic của lời giải chuẩn!
                    </p>
                    <button
                      type="button"
                      data-testid="diff-save-tip-btn-summary"
                      onClick={() =>
                        handleSaveTip({
                          id: 'summary',
                          category: 'pythonic',
                          titleVi: 'Đối chiếu lời giải chuẩn thành công',
                          detailVi: `Đạt ${reviewResult?.userSloc ?? 0} SLOC (độ sâu ${reviewResult?.userMaxNesting ?? 0}) theo phong cách Pythonic.`,
                          snippet: solutionCode.split('\n').slice(0, 3).join('\n'),
                        })
                      }
                      className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-primary)] hover:border-[var(--accent-colab)]"
                    >
                      {savedTipIds.summary ? '✔ Đã lưu vào sổ' : 'Lưu mẹo vào sổ'}
                    </button>
                  </div>
                )}

                {reviewResult?.pep8Hints && reviewResult.pep8Hints.length > 0 && (
                  <div className="space-y-2 pt-1">
                    <p className="text-[11px] font-semibold text-[var(--accent-primary)]">
                      Gợi ý gọn gàng (PEP 8 nhẹ):
                    </p>
                    {reviewResult.pep8Hints.map((hint) => (
                      <div
                        key={hint.id}
                        className="flex flex-col justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-[var(--text-primary)]">
                            {hint.titleVi}
                          </p>
                          <p className="text-[11px] text-[var(--text-secondary)]">
                            {hint.detailVi}
                          </p>
                        </div>
                        <button
                          type="button"
                          data-testid={`diff-save-tip-btn-${hint.id}`}
                          onClick={() => handleSaveTip(hint)}
                          className="shrink-0 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:border-[var(--accent-colab)] hover:text-[var(--text-primary)]"
                        >
                          {savedTipIds[hint.id] ? '✔ Đã lưu' : 'Lưu mẹo vào sổ'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
          <span className="text-[11px] text-[var(--text-secondary)]">
            Mẹo: Thử viết lại ngắn hơn và bấm Chấm bài để cập nhật kỷ lục SLOC tốt nhất.
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              Đóng
            </button>
            <button
              type="button"
              data-testid="diff-refactor-btn"
              onClick={() => {
                onClose();
                onRefactorFocusEditor();
              }}
              className="rounded-lg bg-[var(--accent-colab-solid)] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:opacity-90"
            >
              Thử tối ưu lại (Refactor)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
