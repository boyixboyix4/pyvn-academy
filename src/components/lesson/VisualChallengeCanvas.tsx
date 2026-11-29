import { useEffect, useMemo, useState } from 'react';
import type { LessonSpec } from '../../types/lesson';
import type { GradeResult } from '../../workers/protocol';
import { RichMarkdown, RichTextInline } from '../common/RichMarkdown';

export interface VisualChallengeCanvasProps {
  lesson: LessonSpec;
  gradeResult: GradeResult | null;
}

interface ParsedChecklistItem {
  id: string;
  order: number;
  title?: string;
  bodyMd: string;
}

interface ParsedPrompt {
  introMd: string;
  items: ParsedChecklistItem[];
}

interface IoSampleScenario {
  id: string;
  label: string;
  descriptions: string[];
  stdinLines: string[];
  stdoutLines: string[];
}

function parseChallengePrompt(lesson: LessonSpec): ParsedPrompt {
  const raw = lesson.codingChallenge.promptVi.replace(/\r\n/g, '\n').trim();
  const lines = raw.split('\n');

  // Strategy 1: Milestone / ### Section headings (Projects & structured challenges)
  const headingIndices: number[] = [];
  lines.forEach((line, idx) => {
    if (/^###\s+/.test(line.trim())) {
      headingIndices.push(idx);
    }
  });

  if (headingIndices.length >= 2) {
    const firstHeading = headingIndices[0] ?? 0;
    const introMd = lines.slice(0, firstHeading).join('\n').trim();
    const items: ParsedChecklistItem[] = headingIndices.map((startIdx, i) => {
      const endIdx = headingIndices[i + 1] ?? lines.length;
      const headingLine = (lines[startIdx] ?? '').trim().replace(/^###\s+/, '');
      const bodyMd = lines.slice(startIdx + 1, endIdx).join('\n').trim();
      return {
        id: `milestone-${i + 1}`,
        order: i + 1,
        title: headingLine,
        bodyMd,
      };
    });
    return { introMd, items };
  }

  // Strategy 2: Top-level numbered list (1. ... 2. ...) or bullet list (- ... / * ...)
  const listStartIdx = lines.findIndex((line) =>
    /^(?:\d+\.\s+|[-*]\s+)/.test(line),
  );

  if (listStartIdx !== -1) {
    const firstLineIsNumbered = /^\d+\.\s+/.test(lines[listStartIdx] ?? '');
    const itemRe = firstLineIsNumbered ? /^(\d+)\.\s+(.+)$/ : /^[-*]\s+(.+)$/;
    const introMd = lines.slice(0, listStartIdx).join('\n').trim();
    const collected: ParsedChecklistItem[] = [];
    let currentLines: string[] = [];
    let inFence = false;

    const flushItem = () => {
      if (currentLines.length === 0) return;
      collected.push({
        id: `req-${collected.length + 1}`,
        order: collected.length + 1,
        bodyMd: currentLines.join('\n').trim(),
      });
      currentLines = [];
    };

    for (let i = listStartIdx; i < lines.length; i += 1) {
      const line = lines[i] ?? '';
      const trimmed = line.trim();
      if (trimmed.startsWith('```')) {
        inFence = !inFence;
      }
      if (!inFence) {
        const match = itemRe.exec(line);
        if (match) {
          flushItem();
          const itemText = (firstLineIsNumbered ? match[2] : match[1]) ?? '';
          currentLines.push(itemText.trim());
          continue;
        }
      }
      if (currentLines.length > 0) {
        // Dedent nested lines inside checklist card cleanly
        currentLines.push(line.replace(/^\s{2,4}/, ''));
      }
    }
    flushItem();

    if (collected.length > 0) {
      return { introMd, items: collected };
    }
  }

  // Fallback: Context card + public test descriptions as checklist items
  const publicTests = lesson.codingChallenge.testCases.filter((tc) => !tc.isHidden);
  return {
    introMd: raw,
    items: publicTests.map((tc, idx) => ({
      id: tc.id,
      order: idx + 1,
      bodyMd: tc.descriptionVi,
    })),
  };
}

function buildIoScenarios(lesson: LessonSpec): IoSampleScenario[] {
  const publicTests = lesson.codingChallenge.testCases.filter(
    (tc) =>
      !tc.isHidden &&
      ((tc.stdinLines && tc.stdinLines.length > 0) ||
        (tc.expectedStdoutContains && tc.expectedStdoutContains.length > 0)),
  );

  const grouped = new Map<string, IoSampleScenario>();

  for (const tc of publicTests) {
    const stdin = tc.stdinLines ?? [];
    const signature = JSON.stringify(stdin);
    let bucket = grouped.get(signature);
    if (!bucket) {
      bucket = {
        id: `sample-${grouped.size + 1}`,
        label: `Mẫu ${grouped.size + 1}`,
        descriptions: [],
        stdinLines: stdin,
        stdoutLines: [],
      };
      grouped.set(signature, bucket);
    }
    bucket.descriptions.push(tc.descriptionVi);
    for (const line of tc.expectedStdoutContains ?? []) {
      if (!bucket.stdoutLines.includes(line)) {
        bucket.stdoutLines.push(line);
      }
    }
  }

  return Array.from(grouped.values());
}

export function VisualChallengeCanvas({
  lesson,
  gradeResult,
}: VisualChallengeCanvasProps) {
  const isProject = /-p\d{2}-/.test(lesson.id);
  const parsed = useMemo(() => parseChallengePrompt(lesson), [lesson]);
  const scenarios = useMemo(() => buildIoScenarios(lesson), [lesson]);
  const [selectedSampleIdx, setSelectedSampleIdx] = useState(0);

  useEffect(() => {
    setSelectedSampleIdx(0);
  }, [lesson.id]);

  const publicTests = useMemo(
    () => lesson.codingChallenge.testCases.filter((tc) => !tc.isHidden),
    [lesson.codingChallenge.testCases],
  );

  const resultMap = useMemo(
    () => new Map((gradeResult?.results ?? []).map((r) => [r.id, r])),
    [gradeResult?.results],
  );

  const getItemStatus = (
    item: ParsedChecklistItem,
    idx: number,
  ): 'idle' | 'pass' | 'fail' => {
    if (!gradeResult) return 'idle';
    if (gradeResult.passed) return 'pass';

    if (item.title && /milestone\s+\d+/i.test(item.title)) {
      const mMatch = /milestone\s+(\d+)/i.exec(item.title);
      if (mMatch) {
        const num = mMatch[1];
        const related = publicTests.filter(
          (tc) =>
            new RegExp(`milestone\\s*\\d*[^\\d]*${num}\\b`, 'i').test(
              tc.descriptionVi,
            ) || tc.id.includes(`milestone-${num}`),
        );
        if (related.length > 0) {
          const outcomes = related
            .map((tc) => resultMap.get(tc.id))
            .filter((o): o is NonNullable<typeof o> => Boolean(o));
          if (outcomes.length > 0) {
            return outcomes.every((o) => o.passed) ? 'pass' : 'fail';
          }
        }
      }
    }

    const mappedTest = publicTests[idx];
    if (!mappedTest) return 'idle';
    const outcome = resultMap.get(mappedTest.id);
    if (!outcome) return 'idle';
    return outcome.passed ? 'pass' : 'fail';
  };

  const activeSample =
    scenarios[Math.min(selectedSampleIdx, Math.max(0, scenarios.length - 1))] ??
    null;

  return (
    <div data-testid="visual-challenge-canvas" className="space-y-4">
      {/* 1. Context Card */}
      <div
        data-testid="challenge-context-card"
        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
              isProject
                ? 'bg-[var(--accent-colab-soft)] text-[var(--accent-colab)]'
                : 'bg-[var(--accent-success-soft)] text-[var(--accent-success)]'
            }`}
          >
            {isProject
              ? 'Tầng 3 — Dự án Thực chiến'
              : 'Tầng 3 — Thử thách tự động chấm'}
          </span>
          <span className="font-mono text-[11px] text-[var(--text-muted)]">
            {parsed.items.length} yêu cầu cốt lõi
          </span>
        </div>

        {parsed.introMd && (
          <div className="mt-2.5">
            <RichMarkdown content={parsed.introMd} compact />
          </div>
        )}
      </div>

      {/* 2. Dynamic Requirements Checklist */}
      {parsed.items.length > 0 && (
        <div
          data-testid="challenge-checklist"
          className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
        >
          <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Danh sách yêu cầu cần đạt
          </h4>

          <div className="space-y-2">
            {parsed.items.map((item, idx) => {
              const status = getItemStatus(item, idx);
              const cardBorder =
                status === 'pass'
                  ? 'border-[var(--accent-success)]/45 bg-[var(--accent-success-soft)]/55'
                  : status === 'fail'
                    ? 'border-[var(--accent-danger)]/45 bg-[var(--accent-danger-soft)]/45'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]';
              const badgeStyle =
                status === 'pass'
                  ? 'border-[var(--accent-success)]/60 bg-[var(--accent-success-soft)] text-[var(--accent-success)]'
                  : status === 'fail'
                    ? 'border-[var(--accent-danger)]/60 bg-[var(--accent-danger-soft)] text-[var(--accent-danger)]'
                    : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)]';
              const badgeText =
                status === 'pass' ? '✔' : status === 'fail' ? '✘' : item.order;

              return (
                <div
                  key={item.id}
                  data-testid={`challenge-checklist-item-${idx + 1}`}
                  className={`flex items-start gap-2.5 rounded-lg border p-3 transition ${cardBorder}`}
                >
                  <span
                    className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border font-mono text-[11px] font-bold ${badgeStyle}`}
                  >
                    {badgeText}
                  </span>
                  <div className="min-w-0 flex-1 space-y-1">
                    {item.title && (
                      <p className="text-xs font-bold text-[var(--accent-colab)]">
                        <RichTextInline text={item.title} />
                      </p>
                    )}
                    {item.bodyMd && <RichMarkdown content={item.bodyMd} compact />}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. Visual I/O Preview Canvas */}
      {activeSample && (
        <div
          data-testid="visual-io-preview"
          className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-colab)]">
              Minh họa Vào ➔ Ra (I/O Preview)
            </h4>

            {scenarios.length > 1 && (
              <div className="flex flex-wrap items-center gap-1">
                {scenarios.map((scenario, idx) => (
                  <button
                    key={scenario.id}
                    type="button"
                    data-testid={`io-sample-tab-${idx}`}
                    onClick={() => setSelectedSampleIdx(idx)}
                    className={`rounded-md border px-2 py-0.5 text-[11px] font-medium transition ${
                      selectedSampleIdx === idx
                        ? 'border-[var(--accent-colab)] bg-[var(--accent-colab-soft)] text-[var(--accent-colab)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {scenario.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1.4fr)] md:items-stretch">
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-code)] p-3">
              <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Bạn nhập (stdin)
              </p>
              {activeSample.stdinLines.length > 0 ? (
                <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-[var(--accent-amber)]">
                  {activeSample.stdinLines.join('\n')}
                </pre>
              ) : (
                <p className="font-mono text-[11px] italic text-[var(--text-muted)]">
                  (Không cần nhập input())
                </p>
              )}
            </div>

            <div className="hidden items-center justify-center font-mono text-sm font-bold text-[var(--accent-colab)] md:flex">
              ➔
            </div>

            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-code)] p-3">
              <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Chương trình in ra (stdout mong đợi)
              </p>
              <pre className="overflow-x-auto font-mono text-xs leading-relaxed whitespace-pre-wrap break-words text-[var(--accent-success)]">
                {activeSample.stdoutLines.join('\n')}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
