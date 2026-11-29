import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  extractSelfCheckFromMarkdown,
  loadLessonNote,
  NOTE_QUICK_TAGS,
  saveLessonNote,
} from '../../utils/studyDataStore';

export interface LessonNotesDrawerProps {
  isOpen: boolean;
  lessonId: string;
  lessonTitleVi: string;
  onClose: () => void;
}

const THREE_PART_TEMPLATE = `### Bẫy vừa dính
- 

### Mẹo / Cú pháp cốt lõi
- 

### Câu hỏi tự kiểm tra
- `;

function renderSimpleMarkdown(md: string) {
  const lines = md.split(/\r?\n/);
  const elements: ReactNode[] = [];
  let inCodeBlock = false;
  let codeLines: string[] = [];

  const formatInline = (text: string) => {
    const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
        return (
          <code
            key={idx}
            className="rounded bg-[var(--bg-inset)] px-1 py-0.5 font-mono text-[11px] text-[var(--accent-colab)]"
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
        return (
          <strong key={idx} className="font-semibold text-[var(--text-primary)]">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return <span key={idx}>{part}</span>;
    });
  };

  lines.forEach((rawLine, idx) => {
    const trimmed = rawLine.trim();
    if (trimmed.startsWith('```')) {
      if (inCodeBlock) {
        elements.push(
          <pre
            key={`code-${idx}`}
            className="my-2 overflow-x-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-2.5 font-mono text-[11px] text-[var(--text-primary)]"
          >
            {codeLines.join('\n')}
          </pre>,
        );
        codeLines = [];
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
      }
      return;
    }

    if (inCodeBlock) {
      codeLines.push(rawLine);
      return;
    }

    if (!trimmed) {
      elements.push(<div key={`sp-${idx}`} className="h-2" />);
      return;
    }

    if (trimmed.startsWith('### ')) {
      elements.push(
        <h4
          key={`h3-${idx}`}
          className="mt-2.5 text-xs font-bold text-[var(--accent-colab)]"
        >
          {trimmed.slice(4)}
        </h4>,
      );
      return;
    }

    if (trimmed.startsWith('## ') || trimmed.startsWith('# ')) {
      const text = trimmed.replace(/^#+\s*/, '');
      elements.push(
        <h3
          key={`h2-${idx}`}
          className="mt-2 text-sm font-bold text-[var(--text-primary)]"
        >
          {text}
        </h3>,
      );
      return;
    }

    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      elements.push(
        <li
          key={`li-${idx}`}
          className="ml-4 list-disc text-xs leading-relaxed text-[var(--text-primary)]"
        >
          {formatInline(trimmed.slice(2))}
        </li>,
      );
      return;
    }

    elements.push(
      <p
        key={`p-${idx}`}
        className="text-xs leading-relaxed text-[var(--text-primary)]"
      >
        {formatInline(rawLine)}
      </p>,
    );
  });

  return elements;
}

export function LessonNotesDrawer({
  isOpen,
  lessonId,
  lessonTitleVi,
  onClose,
}: LessonNotesDrawerProps) {
  const [contentMd, setContentMd] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [selfCheckQuestion, setSelfCheckQuestion] = useState('');
  const [mode, setMode] = useState<'write' | 'preview'>('write');
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');

  const dirtyRef = useRef(false);
  const latestDraftRef = useRef({
    lessonId,
    contentMd: '',
    tags: [] as string[],
    selfCheckQuestion: '',
  });

  latestDraftRef.current = {
    lessonId,
    contentMd,
    tags,
    selfCheckQuestion,
  };

  useEffect(() => {
    const loaded = loadLessonNote(lessonId);
    setContentMd(loaded.contentMd);
    setTags(loaded.tags);
    setSelfCheckQuestion(loaded.selfCheckQuestion);
    dirtyRef.current = false;
    setSaveStatus('saved');

    return () => {
      if (dirtyRef.current) {
        const snap = latestDraftRef.current;
        saveLessonNote(snap.lessonId, {
          contentMd: snap.contentMd,
          tags: snap.tags,
          selfCheckQuestion: snap.selfCheckQuestion,
        });
        dirtyRef.current = false;
      }
    };
  }, [lessonId]);

  useEffect(() => {
    if (!isOpen) return;
    const loaded = loadLessonNote(lessonId);
    if (!dirtyRef.current) {
      setContentMd(loaded.contentMd);
      setTags(loaded.tags);
      setSelfCheckQuestion(loaded.selfCheckQuestion);
    }
  }, [isOpen, lessonId]);

  useEffect(() => {
    if (!dirtyRef.current) return;
    setSaveStatus('saving');
    const timer = window.setTimeout(() => {
      saveLessonNote(lessonId, {
        contentMd,
        tags,
        selfCheckQuestion,
      });
      dirtyRef.current = false;
      setSaveStatus('saved');
    }, 600);

    return () => window.clearTimeout(timer);
  }, [contentMd, lessonId, selfCheckQuestion, tags]);

  if (!isOpen) return null;

  const markChanged = (
    nextMd: string,
    nextTags: string[],
    nextQuestion: string,
  ) => {
    dirtyRef.current = true;
    setContentMd(nextMd);
    setTags(nextTags);
    setSelfCheckQuestion(nextQuestion);
  };

  const toggleTag = (tag: string) => {
    const nextTags = tags.includes(tag)
      ? tags.filter((t) => t !== tag)
      : [...tags, tag];
    markChanged(contentMd, nextTags, selfCheckQuestion);
  };

  const handleInsertTemplate = () => {
    const nextMd = contentMd.trim()
      ? `${contentMd.trimEnd()}\n\n${THREE_PART_TEMPLATE}`
      : THREE_PART_TEMPLATE;
    markChanged(
      nextMd,
      tags,
      selfCheckQuestion || extractSelfCheckFromMarkdown(nextMd),
    );
    setMode('write');
  };

  return (
    <>
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 top-12 z-30 bg-black/40 backdrop-blur-[1px]"
      />
      <aside
        data-testid="lesson-notes-drawer"
        aria-label="Sổ ghi chú bài học"
        className="fixed bottom-12 right-0 top-12 z-40 flex w-[420px] max-w-[94vw] flex-col border-l border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl md:bottom-0"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-2 border-b border-[var(--border-subtle)] px-4 py-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--accent-colab)]">
                Sổ ghi chú bài học
              </h2>
              <span className="font-mono text-[10px] text-[var(--text-muted)]">
                {saveStatus === 'saving' ? 'Đang lưu...' : 'Đã lưu tự động'}
              </span>
            </div>
            <p className="mt-0.5 truncate text-xs font-medium text-[var(--text-primary)]">
              {lessonId} — {lessonTitleVi}
            </p>
          </div>

          <button
            type="button"
            aria-label="Đóng sổ ghi chú"
            onClick={onClose}
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
          >
            ×
          </button>
        </div>

        {/* Toolbar: Write/Preview + 3-part template */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2">
          <div className="inline-flex rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 text-[11px]">
            <button
              type="button"
              data-testid="notes-tab-write"
              onClick={() => setMode('write')}
              className={`rounded px-2.5 py-1 font-medium transition ${
                mode === 'write'
                  ? 'bg-[var(--accent-colab-soft)] text-[var(--accent-colab)]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Viết
            </button>
            <button
              type="button"
              data-testid="notes-tab-preview"
              onClick={() => setMode('preview')}
              className={`rounded px-2.5 py-1 font-medium transition ${
                mode === 'preview'
                  ? 'bg-[var(--accent-colab-soft)] text-[var(--accent-colab)]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Xem trước
            </button>
          </div>

          <button
            type="button"
            data-testid="notes-insert-template-btn"
            onClick={handleInsertTemplate}
            className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] transition hover:border-[var(--accent-colab)] hover:text-[var(--accent-colab)]"
          >
            + Khung tư duy 3 mục
          </button>
        </div>

        {/* Quick Tags */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-[var(--border-subtle)] px-4 py-2">
          <span className="text-[11px] text-[var(--text-secondary)]">Thẻ:</span>
          {NOTE_QUICK_TAGS.map((tag) => {
            const active = tags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                data-testid={`notes-tag-${tag.slice(1)}`}
                onClick={() => toggleTag(tag)}
                className={`rounded-full border px-2 py-0.5 font-mono text-[11px] transition ${
                  active
                    ? 'border-[var(--accent-colab)] bg-[var(--accent-colab-soft)] font-semibold text-[var(--accent-colab)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>

        {/* Editor / Preview Body */}
        <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
          {mode === 'write' ? (
            <textarea
              data-testid="notes-markdown-textarea"
              value={contentMd}
              onChange={(e) => {
                const next = e.target.value;
                const extracted = extractSelfCheckFromMarkdown(next);
                markChanged(
                  next,
                  tags,
                  extracted || selfCheckQuestion,
                );
              }}
              placeholder="Ghi lại bẫy vừa gặp, mẹo Pythonic hoặc câu hỏi ôn tập bằng Markdown..."
              className="min-h-[260px] w-full flex-1 resize-y rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 font-mono text-xs leading-relaxed text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--accent-colab)] focus:outline-none"
            />
          ) : (
            <div
              data-testid="notes-markdown-preview"
              className="min-h-[260px] flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5"
            >
              {contentMd.trim() ? (
                <div className="space-y-1">{renderSimpleMarkdown(contentMd)}</div>
              ) : (
                <p className="text-xs text-[var(--text-muted)]">
                  Chưa có nội dung ghi chú cho bài học này.
                </p>
              )}
            </div>
          )}

          {/* Structured Self-check Question for future Active Recall */}
          <div className="space-y-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
            <label
              htmlFor="notes-self-check-input"
              className="block text-[11px] font-semibold text-[var(--accent-colab)]"
            >
              Câu hỏi tự kiểm tra (Active Recall sau này)
            </label>
            <input
              id="notes-self-check-input"
              data-testid="notes-self-check-input"
              type="text"
              value={selfCheckQuestion}
              onChange={(e) =>
                markChanged(contentMd, tags, e.target.value)
              }
              placeholder="Vd: Khi nào cần dùng is None thay vì == None?"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--accent-colab)] focus:outline-none"
            />
          </div>
        </div>
      </aside>
    </>
  );
}
