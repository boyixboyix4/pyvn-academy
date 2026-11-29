import { useEffect, useMemo, useState } from 'react';
import {
  ALL_LESSON_METAS,
  CURRICULUM_META_MODULES,
} from '../content/catalog';
import {
  loadAllLessonNotes,
  NOTE_QUICK_TAGS,
  STUDY_DATA_UPDATED_EVENT,
  triggerNotesMarkdownDownload,
  type LessonNoteEntry,
} from '../utils/studyDataStore';

export interface NotesHubProps {
  onOpenLesson: (lessonId: string) => void;
}

function normalizeVietnamese(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

export function NotesHub({ onOpenLesson }: NotesHubProps) {
  const [notesMap, setNotesMap] = useState<Record<string, LessonNoteEntry>>(
    () => loadAllLessonNotes(),
  );
  const [query, setQuery] = useState('');
  const [moduleFilter, setModuleFilter] = useState<string>('all');
  const [tagFilter, setTagFilter] = useState<string>('all');
  const [exportToast, setExportToast] = useState<string | null>(null);

  useEffect(() => {
    const refresh = () => setNotesMap(loadAllLessonNotes());
    window.addEventListener(STUDY_DATA_UPDATED_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(STUDY_DATA_UPDATED_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const metaById = useMemo(() => {
    const map = new Map<
      string,
      { titleVi: string; moduleId: string; moduleTitleVi: string }
    >();
    const modTitles = new Map(
      CURRICULUM_META_MODULES.map((m) => [m.id, m.titleVi]),
    );
    for (const lesson of ALL_LESSON_METAS) {
      map.set(lesson.id, {
        titleVi: lesson.titleVi,
        moduleId: lesson.moduleId,
        moduleTitleVi: modTitles.get(lesson.moduleId) ?? lesson.moduleId,
      });
    }
    return map;
  }, []);

  const filteredEntries = useMemo(() => {
    const normalizedQuery = normalizeVietnamese(query.trim());
    return Object.entries(notesMap)
      .map(([lessonId, note]) => ({
        lessonId,
        note,
        meta: metaById.get(lessonId),
      }))
      .filter(({ lessonId, note, meta }) => {
        if (moduleFilter !== 'all' && meta?.moduleId !== moduleFilter) {
          return false;
        }
        if (tagFilter !== 'all' && !note.tags.includes(tagFilter)) {
          return false;
        }
        if (normalizedQuery) {
          const haystack = normalizeVietnamese(
            `${lessonId} ${meta?.titleVi ?? ''} ${meta?.moduleTitleVi ?? ''} ${note.contentMd} ${note.selfCheckQuestion} ${note.tags.join(' ')}`,
          );
          if (!haystack.includes(normalizedQuery)) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) =>
        (b.note.updatedAt || '').localeCompare(a.note.updatedAt || ''),
      );
  }, [metaById, moduleFilter, notesMap, query, tagFilter]);

  const handleExportMarkdown = () => {
    const fileName = triggerNotesMarkdownDownload(
      CURRICULUM_META_MODULES,
      notesMap,
    );
    setExportToast(`Đã tải xuống ${fileName} (${Object.keys(notesMap).length} bài có ghi chú).`);
    window.setTimeout(() => setExportToast(null), 4000);
  };

  return (
    <div data-testid="notes-hub" className="space-y-4">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-[var(--text-primary)]">
              Sổ Tay Cá Nhân (76 Bài Học)
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Tự động gom lỗi vừa gặp, mẹo Pythonic và câu hỏi ôn tập theo từng bài học.
            </p>
          </div>
          <button
            type="button"
            data-testid="notes-export-md-btn"
            onClick={handleExportMarkdown}
            className="rounded-xl bg-[var(--accent-colab-solid)] px-3.5 py-2 text-xs font-semibold text-white transition hover:opacity-90"
          >
            Xuất toàn bộ (.md)
          </button>
        </div>

        {exportToast && (
          <div
            data-testid="notes-export-toast"
            className="mt-3 rounded-lg border border-[var(--accent-success)]/45 bg-[var(--accent-success-soft)] px-3 py-2 text-xs text-[var(--text-primary)]"
          >
            {exportToast}
          </div>
        )}

        {/* Filters */}
        <div className="mt-4 grid gap-2.5 md:grid-cols-3">
          <input
            type="search"
            data-testid="notes-hub-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm trong ghi chú, lỗi, câu hỏi..."
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--accent-colab)] focus:outline-none md:col-span-2"
          />

          <select
            aria-label="Lọc theo học phần"
            data-testid="notes-hub-module-filter"
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-colab)] focus:outline-none"
          >
            <option value="all">Tất cả 11 học phần</option>
            {CURRICULUM_META_MODULES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.titleVi}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setTagFilter('all')}
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition ${
              tagFilter === 'all'
                ? 'border-[var(--accent-colab)] bg-[var(--accent-colab-soft)] text-[var(--accent-colab)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
            }`}
          >
            Tất cả ({Object.keys(notesMap).length})
          </button>
          {NOTE_QUICK_TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              data-testid={`notes-hub-tag-${tag.slice(1)}`}
              onClick={() => setTagFilter(tag)}
              className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] transition ${
                tagFilter === tag
                  ? 'border-[var(--accent-colab)] bg-[var(--accent-colab-soft)] font-semibold text-[var(--accent-colab)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Note Cards */}
      {filteredEntries.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center text-xs text-[var(--text-secondary)]">
          Chưa có ghi chú phù hợp. Bạn có thể bấm nút{' '}
          <strong className="text-[var(--accent-colab)]">Lưu lỗi vào sổ</strong>{' '}
          trên thẻ lỗi, <strong className="text-[var(--accent-colab)]">Lưu mẹo vào sổ</strong>{' '}
          trong Code Diff, hoặc mở <kbd className="rounded border border-[var(--border-subtle)] px-1 font-mono">Alt+N</kbd> trong bài học.
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {filteredEntries.map(({ lessonId, note, meta }) => (
            <div
              key={lessonId}
              data-testid={`notes-hub-card-${lessonId}`}
              className="flex flex-col justify-between gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="rounded bg-[var(--accent-colab-soft)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent-colab)]">
                    {lessonId}
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {note.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenLesson(lessonId)}
                  className="block text-left text-sm font-bold text-[var(--text-primary)] transition hover:text-[var(--accent-colab)]"
                >
                  {meta?.titleVi ?? lessonId} →
                </button>

                {note.contentMd.trim() && (
                  <pre className="max-h-40 overflow-y-auto whitespace-pre-wrap rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 font-mono text-[11px] leading-relaxed text-[var(--text-secondary)]">
                    {note.contentMd.trim()}
                  </pre>
                )}

                {note.selfCheckQuestion.trim() && (
                  <p className="rounded-lg border border-[var(--accent-colab)]/30 bg-[var(--accent-colab-soft)] px-2.5 py-1.5 text-[11px] text-[var(--text-primary)]">
                    <strong className="text-[var(--accent-colab)]">
                      Tự kiểm tra:
                    </strong>{' '}
                    {note.selfCheckQuestion}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
