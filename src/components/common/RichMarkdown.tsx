import { Fragment, useState, type ReactNode } from 'react';
import katex from 'katex';

function normalizeMathLatex(raw: string): string {
  let out = raw.trim();
  if (out.startsWith('$$') && out.endsWith('$$') && out.length >= 4) {
    out = out.slice(2, -2).trim();
  } else if (out.startsWith('$') && out.endsWith('$') && out.length >= 2) {
    out = out.slice(1, -1).trim();
  }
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
    .replace(/\\sqrt\{([a-zA-Z0-9])\}/g, '√$1')
    .replace(/\\sqrt\{([^{}]+)\}/g, '√($1)')
    .replace(/\\left\(/g, '(')
    .replace(/\\right\)/g, ')')
    .replace(/\\left\[/g, '[')
    .replace(/\\right\]/g, ']')
    .replace(/\\rightarrow|\\to\b/g, '→')
    .replace(/\\leftarrow/g, '←')
    .replace(/\\pi\b/g, 'π')
    .replace(/\\times/g, '×')
    .replace(/\\cdot/g, '·')
    .replace(/\\div/g, '÷')
    .replace(/\\le\b/g, '≤')
    .replace(/\\ge\b/g, '≥')
    .replace(/\\neq\b/g, '≠')
    .replace(/\\approx\b/g, '≈')
    .replace(/\^2\b/g, '²')
    .replace(/\^3\b/g, '³')
    .replace(/\\_/g, '_')
    .replace(/\\\s+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return out;
}

function renderKatexHtml(
  rawLatex: string,
  displayMode: boolean,
): { html: string | null; fallback: string } {
  let latex = rawLatex.trim();
  if (latex.startsWith('$$') && latex.endsWith('$$') && latex.length >= 4) {
    latex = latex.slice(2, -2).trim();
  } else if (latex.startsWith('$') && latex.endsWith('$') && latex.length >= 2) {
    latex = latex.slice(1, -1).trim();
  }
  const fallback = normalizeMathLatex(rawLatex);
  if (!latex) {
    return { html: null, fallback };
  }
  try {
    const html = katex.renderToString(latex, {
      displayMode,
      throwOnError: false,
      strict: 'ignore',
      output: 'html',
    });
    return { html, fallback };
  } catch {
    return { html: null, fallback };
  }
}

export interface RichTextInlineProps {
  text: string;
  className?: string;
}

/**
 * Find closing marker (`***`, `**`, `*`) while skipping inline backtick code spans
 * so `*` / `**` inside `code` never splits surrounding bold/italic formatting.
 */
function findClosingRespectingCode(
  text: string,
  fromIndex: number,
  marker: string,
): number {
  let i = fromIndex;
  while (i < text.length) {
    if (text[i] === '`') {
      const endTick = text.indexOf('`', i + 1);
      if (endTick !== -1) {
        i = endTick + 1;
        continue;
      }
    }
    if (text.startsWith(marker, i)) {
      // Single `*` cannot be preceded by whitespace when closing italic
      if (marker === '*' && /\s/.test(text[i - 1] ?? '')) {
        i += 1;
        continue;
      }
      return i;
    }
    i += 1;
  }
  return -1;
}

export function renderInlineNodes(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let plainStart = 0;
  let i = 0;
  let keyIdx = 0;

  const flushPlain = (end: number) => {
    if (end > plainStart) {
      nodes.push(
        <Fragment key={`t-${keyIdx++}`}>{text.slice(plainStart, end)}</Fragment>,
      );
    }
  };

  while (i < text.length) {
    const ch = text[i];

    // 0. Escaped dollar \$
    if (ch === '\\' && text[i + 1] === '$') {
      flushPlain(i);
      nodes.push(<Fragment key={`esc-${keyIdx++}`}>$</Fragment>);
      i += 2;
      plainStart = i;
      continue;
    }

    // 1. Inline code `...`
    if (ch === '`') {
      const endTick = text.indexOf('`', i + 1);
      if (endTick !== -1 && !text.slice(i + 1, endTick).includes('\n')) {
        flushPlain(i);
        nodes.push(
          <code
            key={`c-${keyIdx++}`}
            className="rounded-[5px] bg-[var(--inline-code-bg)] px-1.5 py-[0.12em] font-mono text-[0.875em] font-normal text-[var(--inline-code-text)]"
          >
            {text.slice(i + 1, endTick)}
          </code>,
        );
        i = endTick + 1;
        plainStart = i;
        continue;
      }
    }

    // 2. Bold + Italic ***...***
    if (text.startsWith('***', i)) {
      const endIdx = findClosingRespectingCode(text, i + 3, '***');
      if (endIdx > i + 3) {
        flushPlain(i);
        nodes.push(
          <strong
            key={`bi-${keyIdx++}`}
            className="font-semibold italic text-[var(--text-primary)]"
          >
            {renderInlineNodes(text.slice(i + 3, endIdx))}
          </strong>,
        );
        i = endIdx + 3;
        plainStart = i;
        continue;
      }
    }

    // 3. Bold **...**
    if (text.startsWith('**', i)) {
      const endIdx = findClosingRespectingCode(text, i + 2, '**');
      if (endIdx > i + 2) {
        flushPlain(i);
        nodes.push(
          <strong
            key={`b-${keyIdx++}`}
            className="font-semibold text-[var(--text-primary)]"
          >
            {renderInlineNodes(text.slice(i + 2, endIdx))}
          </strong>,
        );
        i = endIdx + 2;
        plainStart = i;
        continue;
      }
    }

    // 4. Italic *...* (must not start with space, preventing `a * b * c` false matches)
    if (ch === '*' && !/\s/.test(text[i + 1] ?? ' ')) {
      const endIdx = findClosingRespectingCode(text, i + 1, '*');
      if (endIdx > i + 1) {
        flushPlain(i);
        nodes.push(
          <em
            key={`i-${keyIdx++}`}
            className="italic text-[var(--text-primary)]"
          >
            {renderInlineNodes(text.slice(i + 1, endIdx))}
          </em>,
        );
        i = endIdx + 1;
        plainStart = i;
        continue;
      }
    }

    // 5. Display or inline math $$...$$ or $...$ rendered via KaTeX
    if (ch === '$') {
      if (text.startsWith('$$', i)) {
        const endMath = text.indexOf('$$', i + 2);
        if (endMath > i + 2 && !text.slice(i + 2, endMath).includes('\n')) {
          flushPlain(i);
          const { html, fallback } = renderKatexHtml(
            text.slice(i, endMath + 2),
            true,
          );
          nodes.push(
            html ? (
              <span
                key={`md-${keyIdx++}`}
                data-katex="display"
                className="my-1.5 block overflow-x-auto py-0.5"
                aria-label={fallback}
                dangerouslySetInnerHTML={{ __html: html }}
              />
            ) : (
              <span
                key={`md-${keyIdx++}`}
                className="font-mono text-[0.92em] text-[var(--text-primary)]"
              >
                {fallback}
              </span>
            ),
          );
          i = endMath + 2;
          plainStart = i;
          continue;
        }
      } else if (!/\s/.test(text[i + 1] ?? ' ')) {
        const endMath = text.indexOf('$', i + 1);
        if (endMath > i + 1 && !text.slice(i + 1, endMath).includes('\n')) {
          flushPlain(i);
          const { html, fallback } = renderKatexHtml(
            text.slice(i, endMath + 1),
            false,
          );
          nodes.push(
            html ? (
              <span
                key={`m-${keyIdx++}`}
                data-katex="inline"
                className="katex-inline align-baseline"
                aria-label={fallback}
                dangerouslySetInnerHTML={{ __html: html }}
              />
            ) : (
              <span
                key={`m-${keyIdx++}`}
                className="font-mono text-[0.92em] text-[var(--text-primary)]"
              >
                {fallback}
              </span>
            ),
          );
          i = endMath + 1;
          plainStart = i;
          continue;
        }
      }
    }

    // 6. External link [label](https://...)
    if (ch === '[') {
      const linkMatch = /^\[([^\]\n]+)\]\((https?:\/\/[^)\s]+)\)/.exec(
        text.slice(i),
      );
      if (linkMatch && linkMatch[1] && linkMatch[2]) {
        flushPlain(i);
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
        i += linkMatch[0].length;
        plainStart = i;
        continue;
      }
    }

    i += 1;
  }

  flushPlain(text.length);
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

    // Ordered list (supporting indented sub-bullets and formulas under item)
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
          while (i < lines.length) {
            const subRaw = lines[i] ?? '';
            const subTrim = subRaw.trim();
            if (!subTrim) break;
            if (
              /^\d+\.\s+/.test(subTrim) ||
              /^#{1,4}\s+/.test(subTrim) ||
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
  const bodySize = compact
    ? 'text-[13.5px] leading-[1.7]'
    : 'text-[14.5px] leading-[1.75]';

  return (
    <div
      className={`${compact ? 'space-y-2.5' : 'space-y-3.5'} text-[var(--text-primary)] ${className}`}
    >
      {blocks.map((block, idx) => {
        if (block.type === 'heading') {
          const headingCls =
            block.level <= 2
              ? compact
                ? 'pt-1.5 text-[15px] font-semibold tracking-tight text-[var(--text-primary)]'
                : 'pt-2.5 text-[16.5px] font-semibold tracking-tight text-[var(--text-primary)]'
              : block.level === 3
                ? compact
                  ? 'pt-1.5 text-[14px] font-semibold text-[var(--text-primary)]'
                  : 'pt-2 text-[15px] font-semibold text-[var(--text-primary)]'
                : 'pt-1.5 text-[13.5px] font-semibold text-[var(--text-primary)]';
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
          const { html, fallback } = renderKatexHtml(block.formula, true);
          return html ? (
            <div
              key={idx}
              data-katex="display"
              className="my-2 overflow-x-auto py-1"
              aria-label={fallback}
              dangerouslySetInnerHTML={{ __html: html }}
            />
          ) : (
            <div
              key={idx}
              className="my-2 overflow-x-auto py-1 font-mono text-sm text-[var(--text-primary)]"
            >
              {fallback}
            </div>
          );
        }

        if (block.type === 'hr') {
          return (
            <hr
              key={idx}
              className="my-3 border-t border-[var(--doc-divider)]"
            />
          );
        }

        if (block.type === 'blockquote') {
          return (
            <blockquote
              key={idx}
              className="space-y-1.5 rounded-r-lg border-l-2 border-[var(--border-strong)] bg-[var(--doc-code-bg)]/80 px-3.5 py-2.5 text-[13.5px] leading-relaxed text-[var(--text-secondary)]"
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
              className={`list-disc space-y-1.5 pl-5 text-[var(--text-primary)] ${bodySize}`}
            >
              {block.items.map((item, liIdx) => (
                <li key={liIdx}>{renderInlineNodes(item)}</li>
              ))}
            </ul>
          );
        }

        if (block.type === 'ol') {
          const startNum = Number(block.items[0]?.num) || 1;
          return (
            <ol
              key={idx}
              start={startNum}
              className={`list-decimal space-y-2 pl-5 text-[var(--text-primary)] ${bodySize}`}
            >
              {block.items.map((item, liIdx) => (
                <li key={liIdx} className="space-y-1.5">
                  <div>{renderInlineNodes(item.text)}</div>
                  {item.subLines.map((sub, sIdx) => {
                    if (sub.startsWith('$$') && sub.endsWith('$$')) {
                      const { html, fallback } = renderKatexHtml(sub, true);
                      return html ? (
                        <div
                          key={sIdx}
                          data-katex="display"
                          className="my-1 overflow-x-auto py-0.5"
                          aria-label={fallback}
                          dangerouslySetInnerHTML={{ __html: html }}
                        />
                      ) : (
                        <div
                          key={sIdx}
                          className="my-1 overflow-x-auto py-0.5 font-mono text-sm text-[var(--text-primary)]"
                        >
                          {fallback}
                        </div>
                      );
                    }
                    if (/^[-*]\s+/.test(sub)) {
                      return (
                        <div
                          key={sIdx}
                          className="flex items-start gap-2 pl-1.5 text-[13.5px] leading-relaxed text-[var(--text-secondary)]"
                        >
                          <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--text-muted)]" />
                          <span>
                            {renderInlineNodes(sub.replace(/^[-*]\s+/, ''))}
                          </span>
                        </div>
                      );
                    }
                    return (
                      <div key={sIdx} className="text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
                        {renderInlineNodes(sub)}
                      </div>
                    );
                  })}
                </li>
              ))}
            </ol>
          );
        }

        return (
          <p key={idx} className={`text-[var(--text-primary)] ${bodySize}`}>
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
