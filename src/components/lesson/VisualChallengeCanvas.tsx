import { useEffect, useMemo, useState } from 'react';
import type { LessonSpec } from '../../types/lesson';
import type { GradeResult } from '../../workers/protocol';
import { parseChallengeDocument } from '../../utils/challengeDocParser';
import { RichMarkdown, RichTextInline } from '../common/RichMarkdown';

export interface VisualChallengeCanvasProps {
  lesson: LessonSpec;
  gradeResult: GradeResult | null;
}

export function VisualChallengeCanvas({
  lesson,
  gradeResult,
}: VisualChallengeCanvasProps) {
  const doc = useMemo(() => parseChallengeDocument(lesson), [lesson]);
  const [selectedSampleIdx, setSelectedSampleIdx] = useState(0);

  useEffect(() => {
    setSelectedSampleIdx(0);
  }, [lesson.id]);

  const activeSample =
    doc.samples[Math.min(selectedSampleIdx, Math.max(0, doc.samples.length - 1))] ??
    null;

  return (
    <article
      data-testid="visual-challenge-canvas"
      className="space-y-6 px-0.5 py-1 sm:px-1.5"
    >
      {/* Flat Document Header */}
      <header className="space-y-1">
        <h2 className="text-[18px] font-semibold leading-snug tracking-tight text-[var(--text-primary)]">
          {doc.titleVi}
        </h2>
        <p className="text-[12.5px] text-[var(--text-secondary)]">
          {doc.isProject ? 'Dự án thực chiến' : 'Bài tập thực hành'} · Ước tính{' '}
          {doc.estimatedMinutes} phút
          {gradeResult?.passed && (
            <span className="ml-2 font-medium text-[var(--accent-success)]">
              · ✔ Đã hoàn thành
            </span>
          )}
        </p>
      </header>

      {/* 1. Mô tả bài toán */}
      <section data-testid="challenge-description" className="space-y-2.5">
        <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">
          Mô tả bài toán
        </h3>
        <RichMarkdown content={doc.descriptionMd} />
      </section>

      {/* 2 & 3. Đầu vào (Input) & Đầu ra (Output) */}
      <section
        data-testid="challenge-io"
        className="space-y-5 border-t border-[var(--doc-divider)] pt-5"
      >
        <div className="space-y-2">
          <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">
            Đầu vào (Input)
          </h3>
          <ul className="list-disc space-y-1.5 pl-5 text-[14.5px] leading-[1.7] text-[var(--text-primary)]">
            {doc.inputItems.map((item, idx) => (
              <li key={idx}>
                <RichTextInline text={item} />
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-2">
          <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">
            Đầu ra (Output)
          </h3>
          <ul className="list-disc space-y-1.5 pl-5 text-[14.5px] leading-[1.7] text-[var(--text-primary)]">
            {doc.outputItems.map((item, idx) => (
              <li key={idx}>
                <RichTextInline text={item} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 4. Ràng buộc (Constraints) */}
      {doc.constraints.length > 0 && (
        <section
          data-testid="challenge-constraints"
          className="space-y-2 border-t border-[var(--doc-divider)] pt-5"
        >
          <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">
            Ràng buộc (Constraints)
          </h3>
          <ul className="list-disc space-y-1.5 pl-5 text-[14.5px] leading-[1.7] text-[var(--text-primary)]">
            {doc.constraints.map((item, idx) => (
              <li key={idx}>
                <RichTextInline text={item} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* 5. Sample Test Case */}
      {activeSample && (
        <section
          data-testid="challenge-samples"
          className="space-y-3 border-t border-[var(--doc-divider)] pt-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">
              Sample Test Case
            </h3>

            {doc.samples.length > 1 && (
              <div className="flex flex-wrap items-center gap-1">
                {doc.samples.map((sample, idx) => (
                  <button
                    key={sample.id}
                    type="button"
                    data-testid={`io-sample-tab-${idx}`}
                    onClick={() => setSelectedSampleIdx(idx)}
                    className={`rounded-md px-2.5 py-1 text-[12px] font-medium transition ${
                      selectedSampleIdx === idx
                        ? 'bg-[var(--inline-code-bg)] text-[var(--text-primary)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--inline-code-bg)]/60 hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {sample.title}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-3 rounded-lg bg-[var(--doc-code-bg)] px-4 py-3.5 font-mono text-[13px] leading-[1.65] text-[var(--text-primary)]">
            {activeSample.inputLines.length > 0 && (
              <div>
                <div className="font-sans text-[12px] font-semibold text-[var(--text-secondary)]">
                  Input:
                </div>
                <pre className="mt-1 overflow-x-auto whitespace-pre-wrap break-words text-[var(--text-primary)]">
                  {activeSample.inputLines.join('\n')}
                </pre>
              </div>
            )}

            <div>
              <div className="font-sans text-[12px] font-semibold text-[var(--text-secondary)]">
                Output:
              </div>
              <pre className="mt-1 overflow-x-auto whitespace-pre-wrap break-words text-[var(--text-primary)]">
                {activeSample.outputLines.join('\n')}
              </pre>
            </div>
          </div>

          <p className="text-[13.5px] leading-[1.65] text-[var(--text-secondary)]">
            <strong className="font-semibold text-[var(--text-primary)]">
              Giải thích:{' '}
            </strong>
            <RichTextInline text={activeSample.explanationVi} />
          </p>
        </section>
      )}
    </article>
  );
}
