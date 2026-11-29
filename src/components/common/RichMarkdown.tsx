import { Fragment, useState, type ReactNode } from 'react';

function normalizeMathLatex(raw: string): string {
  let out = raw.trim();
  // Remove enclosing $$ ... $$ or $ ... $
  if (out.startsWith('$$') && out.endsWith('$$')) {
    out = out.slice(2, -2).trim();
  }
  // Repeatedly unwrap \frac{a}{b} -> (a) / (b) or a / b
  for (let i = 0; i < 4; i += 1) {
    const next = out.replace(
      /\\frac\{([^{}]+)\}\{([^{}]+)\}/g,
      '($1 / $2)',
    );
    if (next === out) break;
    out = next;
  }
  out = out
    .replace(/\\text\{([^{}]*)\}/g, '$1')
    .replace(/\\left\(/g, '(')
    .replace(/\\right\)/g, ')')
    .replace(/\\left\[/g, '[')
    .replace(/\\right\]/g, ']')
    .replace(/\\times/g, '×')
    .replace(/\\cdot/g, '·')
    .replace(/\\div/g, '÷')
    .replace(/\\le/g, '≤')
    .replace(/\\ge/g, '≥')
    .replace(/\\neq/g, '≠')
    .replace(/\\approx/g, '≈')
    .replace(/\\_/g, '_')
    .replace(/\\\s+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return out;
}

const INLINE_TOKEN_PATTERN =
  '(`[^`\\n]+`|\\*\\*\\*[^\\n]+?\\*\\*\\*|\\*\\*[^\\n]+?\\*\\*|\\*[^\\s*](?:[^*\\n]*?[^\\s*])?\\*|\\[[^\\]\\n]+\\]\\(https?:\\/\\/[^)\\s]+\\)|\\$\\$[^$\\n]+\\$\\$)';

export interface RichTextInlineProps {
  text: string;
  className?: string;
}

export function renderInlineNodes(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  const re = new RegExp(INLINE_TOKEN_PATTERN, 'g');

  let match: RegExpExecArray | null;
  let keyIdx = 0;
  while ((match = re.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(
        <Fragment key={`t-${keyIdx++}`}>
          {text.slice(lastIndex, match.index)}
        </Fragment>,
      );
    }

    const token = match[0];
    if (token.startsWith('`') && token.endsWith('`') && token.length >= 2) {
      nodes.push(
        <code
          key={`c-${keyIdx++}`}
          className="rounded border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-1.5 py-0.5 font-mono text-[0.9em] text-[var(--accent-colab)]"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (
      token.startsWith('***') &&
      token.endsWith('***') &&
      token.length >= 6
    ) {
      nodes.push(
        <strong
          key={`bi-${keyIdx++}`}
          className="font-semibold italic text-[var(--text-primary)]"
        >
          {renderInlineNodes(token.slice(3, -3))}
        </strong>,
      );
    } else if (
      token.startsWith('**') &&
      token.endsWith('**') &&
      token.length >= 4
    ) {
      nodes.push(
        <strong
          key={`b-${keyIdx++}`}
          className="font-semibold text-[var(--text-primary)]"
        >
          {renderInlineNodes(token.slice(2, -2))}
        </strong>,
      );
    } else if (
      token.startsWith('*') &&
      token.endsWith('*') &&
      token.length >= 2
    ) {
      nodes.push(
        <em key={`i-${keyIdx++}`} className="italic text-[var(--text-primary)]">
          {renderInlineNodes(token.slice(1, -1))}
        </em>,
      );
    } else if (token.startsWith('$$') && token.endsWith('$$')) {
      nodes.push(
        <code
          key={`m-${keyIdx++}`}
          className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[0.9em] text-[var(--accent-primary)]"
        >
          {normalizeMathLatex(token)}
        </code>,
      );
    } else if (token.startsWith('[')) {
      const linkMatch = /^\[([^\]\n]+)\]\((https?:\/\/[^)\s]+)\)$/.exec(token);
      if (linkMatch) {
        nodes.push(
          <a
            key={`a-${keyIdx++}`}
            href={linkMatch[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-[var(--accent-colab)]/60 underline-offset-2 hover:text-[var(--accent-colab)]"
          >
            {linkMatch[1]}
          </a>,
        );
      } else {
        nodes.push(<Fragment key={`t-${keyIdx++}`}>{token}</Fragment>);
      }
    } else {
      nodes.push(<Fragment key={`t-${keyIdx++}`}>{token}</Fragment>);
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(
      <Fragment key={`t-${keyIdx++}`}>{text.slice(lastIndex)}</Fragment>,
    );
  }

  return nodes;
}

export function RichTextInline({ text, className }: RichTextInlineProps) {
  return <span className={className}>{renderInlineNodes(text)}</span>;
}

export interface CodeBlockCardProps {
  code: string;
  language?: string;
  onTryCode?: (code: string) => void;
  compact?: boolean;
}

export function CodeBlockCard({
  code,
  language,
  onTryCode,
  compact = false,
}: CodeBlockCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        void navigator.clipboard.writeText(code);
      }
    } catch {
      // Ignore clipboard permission errors in sandboxed/headless tests
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const langLabel =
    language && language.trim().length > 0
      ? language.trim().toLowerCase() === 'python' ||
        language.trim().toLowerCase() === 'py'
        ? 'Python 3.14'
        : language.trim()
      : 'Mã nguồn';

  return (
    <div className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-code)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5">
        <span className="font-mono text-[11px] font-medium text-[var(--text-secondary)]">
          {langLabel}
        </span>
        <div className="flex items-center gap-1.5">
          {onTryCode && (
            <button
              type="button"
              onClick={() => onTryCode(code)}
              className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--accent-primary)] transition hover:border-[var(--accent-primary)]"
            >
              Nạp vào trình soạn thảo
            </button>
          )}
          <button
            type="button"
            data-testid="copy-code-block-btn"
            onClick={handleCopy}
            className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            {copied ? '✔ Đã sao chép' : 'Sao chép'}
          </button>
        </div>
      </div>
      <pre
        className={`overflow-x-auto font-mono leading-relaxed whitespace-pre-wrap break-words text-[var(--text-primary)] ${
          compact ? 'p-2.5 text-[12px]' : 'p-3.5 text-[13px]'
        }`}
      >
        {code}
      </pre>
    </div>
  );
}

type MdBlock =
  | { type: 'heading'; level: 1 | 2 | 3 | 4; text: string }
  | { type: 'code'; language: string; code: string }
  | { type: 'math'; formula: string }
  | { type: 'blockquote'; lines: string[] }
  | { type: 'hr' }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: Array<{ num?: string; text: string; subLines: string[] }> }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'paragraph'; text: string };

function isTableSeparatorLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes('|') || !trimmed.includes('-')) return false;
  const cells = trimmed
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim());
  return (
    cells.length > 0 &&
    cells.every((cell) => /^:?-{2,}:?$/.test(cell))
  );
}

function splitTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim());
}

function parseMarkdownBlocks(markdown: string): MdBlock[] {
  const blocks: MdBlock[] = [];
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  let i = 0;

  while (i < lines.length) {
    const raw = lines[i] ?? '';
    const trimmed = raw.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const language = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !(lines[i] ?? '').trim().startsWith('```')) {
        codeLines.push(lines[i] ?? '');
        i += 1;
      }
      if (i < lines.length) i += 1;
      blocks.push({ type: 'code', language, code: codeLines.join('\n') });
      continue;
    }

    // Math display block $$...$$
    if (trimmed.startsWith('$$')) {
      if (trimmed.endsWith('$$') && trimmed.length > 4) {
        blocks.push({ type: 'math', formula: normalizeMathLatex(trimmed) });
        i += 1;
        continue;
      }
      const mathLines = [trimmed];
      i += 1;
      while (i < lines.length) {
        const cur = (lines[i] ?? '').trim();
        mathLines.push(cur);
        i += 1;
        if (cur.endsWith('$$')) break;
      }
      blocks.push({
        type: 'math',
        formula: normalizeMathLatex(mathLines.join(' ')),
      });
      continue;
    }

    // Horizontal rule
    if (/^(?:-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push({ type: 'hr' });
      i += 1;
      continue;
    }

    // Heading #..####
    const headingMatch = /^(#{1,4})\s+(.+)$/.exec(trimmed);
    if (headingMatch && headingMatch[1] && headingMatch[2]) {
      const level = Math.min(4, headingMatch[1].length) as 1 | 2 | 3 | 4;
      blocks.push({ type: 'heading', level, text: headingMatch[2].trim() });
      i += 1;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && (lines[i] ?? '').trim().startsWith('>')) {
        quoteLines.push((lines[i] ?? '').trim().replace(/^>\s?/, ''));
        i += 1;
      }
      blocks.push({ type: 'blockquote', lines: quoteLines });
      continue;
    }

    // Markdown table
    if (
      trimmed.includes('|') &&
      i + 1 < lines.length &&
      isTableSeparatorLine(lines[i + 1] ?? '')
    ) {
      const headers = splitTableRow(trimmed);
      i += 2;
      const rows: string[][] = [];
      while (
        i < lines.length &&
        (lines[i] ?? '').trim().includes('|') &&
        !(lines[i] ?? '').trim().startsWith('```')
      ) {
        rows.push(splitTableRow(lines[i] ?? ''));
        i += 1;
      }
      blocks.push({ type: 'table', headers, rows });
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test((lines[i] ?? '').trim())) {
        items.push((lines[i] ?? '').trim().replace(/^[-*]\s+/, ''));
        i += 1;
      }
      blocks.push({ type: 'ul', items });
      continue;
    }

    // Ordered list (supporting indented formula/sub-lines under item)
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: Array<{ num?: string; text: string; subLines: string[] }> =
        [];
      while (i < lines.length) {
        const curRaw = lines[i] ?? '';
        const curTrim = curRaw.trim();
        const olMatch = /^(\d+)\.\s+(.+)$/.exec(curTrim);
        if (olMatch && olMatch[2]) {
          items.push({ num: olMatch[1], text: olMatch[2], subLines: [] });
          i += 1;
          // Consume indented continuation lines (e.g. math formulas)
          while (i < lines.length) {
            const subRaw = lines[i] ?? '';
            const subTrim = subRaw.trim();
            if (!subTrim) break;
            if (
              /^\d+\.\s+/.test(subTrim) ||
              /^#{1,4}\s+/.test(subTrim) ||
              /^[-*]\s+/.test(subTrim) ||
              subTrim.startsWith('```')
            ) {
              break;
            }
            if (/^\s{2,}/.test(subRaw) || subTrim.startsWith('$$')) {
              items[items.length - 1]?.subLines.push(subTrim);
              i += 1;
            } else {
              break;
            }
          }
        } else {
          break;
        }
      }
      blocks.push({ type: 'ol', items });
      continue;
    }

    // Paragraph (stop before structural tokens)
    const paraLines: string[] = [trimmed];
    i += 1;
    while (i < lines.length) {
      const nextTrim = (lines[i] ?? '').trim();
      if (
        !nextTrim ||
        nextTrim.startsWith('```') ||
        nextTrim.startsWith('$$') ||
        nextTrim.startsWith('>') ||
        /^#{1,4}\s+/.test(nextTrim) ||
        /^[-*]\s+/.test(nextTrim) ||
        /^\d+\.\s+/.test(nextTrim) ||
        /^(?:-{3,}|\*{3,}|_{3,})$/.test(nextTrim)
      ) {
        break;
      }
      if (
        nextTrim.includes('|') &&
        i + 1 < lines.length &&
        isTableSeparatorLine(lines[i + 1] ?? '')
      ) {
        break;
      }
      paraLines.push(nextTrim);
      i += 1;
    }
    blocks.push({ type: 'paragraph', text: paraLines.join(' ') });
  }

  return blocks;
}

export interface RichMarkdownProps {
  content: string;
  className?: string;
  onTryCode?: (code: string) => void;
  compact?: boolean;
}

export function RichMarkdown({
  content,
  className = '',
  onTryCode,
  compact = false,
}: RichMarkdownProps) {
  const blocks = parseMarkdownBlocks(content);
  const bodySize = compact ? 'text-xs leading-relaxed' : 'text-[14px] leading-7';

  return (
    <div
      className={`${compact ? 'space-y-2' : 'space-y-3'} text-[var(--text-primary)] ${className}`}
    >
      {blocks.map((block, idx) => {
        if (block.type === 'heading') {
          const headingCls =
            block.level <= 2
              ? compact
                ? 'pt-1 text-sm font-bold text-[var(--text-primary)]'
                : 'pt-2 text-base font-bold text-[var(--text-primary)]'
              : block.level === 3
                ? compact
                  ? 'pt-1 text-xs font-bold text-[var(--accent-colab)]'
                  : 'pt-1.5 text-[15px] font-semibold text-[var(--text-primary)]'
                : 'pt-1 text-xs font-semibold uppercase tracking-wide text-[var(--accent-colab)]';
          return (
            <h3 key={idx} className={headingCls}>
              {renderInlineNodes(block.text)}
            </h3>
          );
        }

        if (block.type === 'code') {
          return (
            <CodeBlockCard
              key={idx}
              code={block.code}
              language={block.language}
              onTryCode={onTryCode}
              compact={compact}
            />
          );
        }

        if (block.type === 'math') {
          return (
            <div
              key={idx}
              className="overflow-x-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-xs text-[var(--accent-primary)]"
            >
              {block.formula}
            </div>
          );
        }

        if (block.type === 'hr') {
          return (
            <hr
              key={idx}
              className="border-t border-[var(--border-subtle)] my-2"
            />
          );
        }

        if (block.type === 'blockquote') {
          return (
            <blockquote
              key={idx}
              className="space-y-1 rounded-r-lg border-l-2 border-[var(--accent-colab)] bg-[var(--accent-colab-soft)]/35 px-3 py-2 text-xs leading-relaxed text-[var(--text-secondary)]"
            >
              {block.lines.map((line, qIdx) => (
                <p key={qIdx}>{renderInlineNodes(line)}</p>
              ))}
            </blockquote>
          );
        }

        if (block.type === 'table') {
          return (
            <div
              key={idx}
              className="overflow-x-auto rounded-lg border border-[var(--border-subtle)]"
            >
              <table className="w-full border-collapse text-left text-xs">
                <thead className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                  <tr>
                    {block.headers.map((head, hIdx) => (
                      <th
                        key={hIdx}
                        className="border-b border-[var(--border-subtle)] px-3 py-2 font-semibold"
                      >
                        {renderInlineNodes(head)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]">
                  {block.rows.map((row, rIdx) => (
                    <tr key={rIdx}>
                      {block.headers.map((_, cIdx) => (
                        <td key={cIdx} className="px-3 py-2 align-top">
                          {renderInlineNodes(row[cIdx] ?? '')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        if (block.type === 'ul') {
          return (
            <ul
              key={idx}
              className={`list-disc space-y-1.5 pl-5 text-[var(--text-secondary)] ${bodySize}`}
            >
              {block.items.map((item, liIdx) => (
                <li key={liIdx}>{renderInlineNodes(item)}</li>
              ))}
            </ul>
          );
        }

        if (block.type === 'ol') {
          return (
            <ol
              key={idx}
              className={`list-decimal space-y-1.5 pl-5 text-[var(--text-secondary)] ${bodySize}`}
            >
              {block.items.map((item, liIdx) => (
                <li key={liIdx} className="space-y-1">
                  <div>{renderInlineNodes(item.text)}</div>
                  {item.subLines.map((sub, sIdx) =>
                    sub.startsWith('$$') && sub.endsWith('$$') ? (
                      <div
                        key={sIdx}
                        className="overflow-x-auto rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 font-mono text-xs text-[var(--accent-primary)]"
                      >
                        {normalizeMathLatex(sub)}
                      </div>
                    ) : (
                      <div key={sIdx} className="text-xs text-[var(--text-secondary)]">
                        {renderInlineNodes(sub)}
                      </div>
                    ),
                  )}
                </li>
              ))}
            </ol>
          );
        }

        return (
          <p key={idx} className={`text-[var(--text-secondary)] ${bodySize}`}>
            {renderInlineNodes(block.text)}
          </p>
        );
      })}
    </div>
  );
}

export interface HintTextBlockProps {
  text: string;
  className?: string;
}

export function HintTextBlock({ text, className = '' }: HintTextBlockProps) {
  const normalized = text.replace(/\r\n/g, '\n').trim();
  const firstNewline = normalized.indexOf('\n');

  // Recognize fill-in-the-blank skeleton hints formatted as "Intro line:\n<python skeleton>"
  if (
    firstNewline > 0 &&
    !normalized.includes('```') &&
    normalized.slice(0, firstNewline).trim().endsWith(':')
  ) {
    const intro = normalized.slice(0, firstNewline).trim();
    const rest = normalized.slice(firstNewline + 1).trimEnd();
    if (rest.length > 0) {
      return (
        <div className={`space-y-2 ${className}`}>
          <p className="text-xs leading-relaxed text-[var(--text-primary)]">
            {renderInlineNodes(intro)}
          </p>
          <CodeBlockCard code={rest} language="python" compact />
        </div>
      );
    }
  }

  return <RichMarkdown content={normalized} className={className} compact />;
}
