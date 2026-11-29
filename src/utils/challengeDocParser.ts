import type { LessonSpec } from '../types/lesson';

export interface ChallengeSample {
  id: string;
  title: string;
  inputLines: string[];
  outputLines: string[];
  explanationVi: string;
}

export interface ChallengeDocument {
  isProject: boolean;
  titleVi: string;
  estimatedMinutes: number;
  descriptionMd: string;
  inputItems: string[];
  outputItems: string[];
  constraints: string[];
  samples: ChallengeSample[];
}

const AST_CONSTRAINT_LABELS: Record<string, string> = {
  JoinedStr: 'Sử dụng f-string (`f"..."`) để định dạng chuỗi kết quả.',
  ClassDef: 'Định nghĩa lớp bằng từ khóa `class` theo đúng tên và phương thức yêu cầu.',
  FunctionDef: 'Tổ chức mã nguồn bằng hàm `def` theo đúng chữ ký quy định.',
  For: 'Sử dụng vòng lặp `for` để duyệt dữ liệu.',
  While: 'Sử dụng vòng lặp `while` cho luồng lặp có điều kiện.',
  ListComp: 'Áp dụng List Comprehension (`[... for ...]`) thay vì vòng lặp ghép tay.',
  DictComp: 'Áp dụng Dict Comprehension (`{k: v for ...}`).',
  SetComp: 'Áp dụng Set Comprehension (`{... for ...}`).',
  Try: 'Xử lý ngoại lệ an toàn bằng khối `try ... except`.',
  With: 'Mở và quản lý tệp an toàn bằng ngữ cảnh `with open(...)`.',
  Match: 'Sử dụng cấu trúc `match ... case` để rẽ nhánh đa lựa chọn.',
  Lambda: 'Sử dụng hàm ẩn danh `lambda` khi sắp xếp hoặc biến đổi.',
  AsyncFunctionDef: 'Khai báo hàm bất đồng bộ bằng `async def` và chờ với `await`.',
};

const INPUT_ITEM_RE =
  /^(?:đọc|nhập|nhận|khởi tạo.*input\(|từ bàn phím|yêu cầu người dùng nhập)(?!\p{L})/iu;

const OUTPUT_ITEM_RE =
  /^(?:dòng\s*\d+\s*:|in(?:\s+ra)?|hiển thị|xuất|dùng\s+.*\s+để\s+in|kết quả in ra|sau khi tính.*in)(?!\p{L})/iu;

const CONSTRAINT_LINE_RE =
  /(?:lưu ý|không được|không tự tính|không gõ cứng|phải lớn hơn|chia cho 0|làm tròn|chữ số thập phân|encoding=["']utf-8["']|\\le|\\ge|<=|>=|giới hạn|ràng buộc|bắt buộc)/i;

function cleanTrailingIntroColon(introMd: string): string {
  const lines = introMd.trim().split('\n');
  if (lines.length === 0) return '';
  const last = (lines[lines.length - 1] ?? '').trim();
  if (!last.endsWith(':')) return introMd.trim();

  // Soften a dangling list-intro line like "... theo 3 bước:" or "... 5 yêu cầu sau:"
  const cleanedLast = last
    .replace(
      /\s*(?:đáp ứng đủ|hoàn thiện chương trình theo|theo|với|gồm|đọc \d+ dòng dữ liệu từ `input\(\)`|để in ra đúng \d+ dòng)\s*\d*\s*(?:yêu cầu|bước|mục|quy tắc|thông số)?\s*(?:sau|dưới đây)?\s*:$/iu,
      '.',
    )
    .replace(/:$/, '.');
  lines[lines.length - 1] = cleanedLast;
  return lines.join('\n').trim();
}

function splitItemAndSubLines(blockMd: string): {
  header: string;
  subItems: string[];
  extraLines: string[];
} {
  const lines = blockMd.split('\n');
  const header = (lines[0] ?? '').trim();
  const subItems: string[] = [];
  const extraLines: string[] = [];

  for (let i = 1; i < lines.length; i += 1) {
    const line = (lines[i] ?? '').trim();
    if (!line) continue;
    if (/^[-*]\s+/.test(line)) {
      subItems.push(line.replace(/^[-*]\s+/, '').trim());
    } else {
      extraLines.push(line);
    }
  }
  return { header, subItems, extraLines };
}

function pushUnique(target: string[], candidate: string): void {
  const normalized = candidate.trim();
  if (!normalized) return;
  const key = normalized.toLowerCase();
  if (!target.some((existing) => existing.toLowerCase() === key)) {
    target.push(normalized);
  }
}

function extractConstraintsFromText(text: string): string[] {
  const found: string[] = [];
  for (const rawLine of text.replace(/\r\n/g, '\n').split('\n')) {
    const line = rawLine
      .trim()
      .replace(/^>\s?/, '')
      .replace(/^(?:\d+\.\s+|[-*]\s+)/, '')
      .trim();
    if (!line || line.startsWith('#') || line.startsWith('```') || line.startsWith('$$')) {
      continue;
    }
    if (CONSTRAINT_LINE_RE.test(line) && line.length <= 240) {
      pushUnique(found, line.replace(/:$/, '.'));
    }
  }
  return found;
}

function buildAstConstraints(lesson: LessonSpec): string[] {
  const items: string[] = [];
  const rules = lesson.codingChallenge.astRules;
  if (!rules) return items;

  for (const node of rules.mustUseNodes ?? []) {
    const label = AST_CONSTRAINT_LABELS[node];
    if (label) {
      pushUnique(items, label);
    }
  }

  if (rules.forbidHardcodedOutput) {
    pushUnique(
      items,
      'Không gõ cứng kết quả đầu ra; chương trình phải tự tính toán từ dữ liệu.',
    );
  }

  return items;
}

function buildSamples(lesson: LessonSpec): ChallengeSample[] {
  const publicTests = lesson.codingChallenge.testCases.filter(
    (tc) =>
      !tc.isHidden &&
      ((tc.stdinLines && tc.stdinLines.length > 0) ||
        (tc.expectedStdoutContains && tc.expectedStdoutContains.length > 0)),
  );

  const grouped = new Map<
    string,
    {
      stdinLines: string[];
      stdoutLines: string[];
      descriptions: string[];
    }
  >();

  for (const tc of publicTests) {
    const stdinLines = tc.stdinLines ?? [];
    const key = JSON.stringify(stdinLines);
    let entry = grouped.get(key);
    if (!entry) {
      entry = { stdinLines, stdoutLines: [], descriptions: [] };
      grouped.set(key, entry);
    }
    const cleanDesc = tc.descriptionVi
      .replace(/^Milestone\s+\d+(?:\s*&\s*\d+)?\s*:\s*/i, '')
      .trim();
    if (cleanDesc && !entry.descriptions.includes(cleanDesc)) {
      entry.descriptions.push(cleanDesc);
    }
    for (const line of tc.expectedStdoutContains ?? []) {
      if (!entry.stdoutLines.includes(line)) {
        entry.stdoutLines.push(line);
      }
    }
  }

  return Array.from(grouped.values()).map((bucket, idx) => ({
    id: `sample-${idx + 1}`,
    title: `Ví dụ ${idx + 1}`,
    inputLines: bucket.stdinLines,
    outputLines: bucket.stdoutLines,
    explanationVi:
      bucket.descriptions.slice(0, 2).join('; ') ||
      'Thực thi chương trình theo đúng yêu cầu bài toán.',
  }));
}

function parseNumberedChallenge(lesson: LessonSpec): {
  descriptionMd: string;
  inputItems: string[];
  outputItems: string[];
} {
  const raw = lesson.codingChallenge.promptVi.replace(/\r\n/g, '\n').trim();
  const lines = raw.split('\n');
  const firstListIdx = lines.findIndex((line) => /^(?:\d+\.\s+|[-*]\s+)/.test(line));

  if (firstListIdx === -1) {
    return {
      descriptionMd: raw,
      inputItems: [],
      outputItems: [],
    };
  }

  const firstIsNumbered = /^\d+\.\s+/.test(lines[firstListIdx] ?? '');
  const itemRe = firstIsNumbered ? /^(\d+)\.\s+(.+)$/ : /^[-*]\s+(.+)$/;
  const rawIntro = lines.slice(0, firstListIdx).join('\n').trim();

  const listItems: string[] = [];
  const midParagraphs: string[] = [];
  let current: string[] = [];
  let inFence = false;
  let sawBlankLine = false;

  const flush = () => {
    if (current.length > 0) {
      listItems.push(current.join('\n').trim());
      current = [];
    }
  };

  for (let i = firstListIdx; i < lines.length; i += 1) {
    const line = lines[i] ?? '';
    const trim = line.trim();
    if (!trim) {
      sawBlankLine = true;
      if (current.length > 0) current.push(line);
      continue;
    }
    if (trim.startsWith('```')) {
      inFence = !inFence;
    }
    if (!inFence) {
      const m = itemRe.exec(line);
      if (m) {
        flush();
        sawBlankLine = false;
        const itemHead = (firstIsNumbered ? m[2] : m[1]) ?? '';
        current.push(itemHead.trim());
        continue;
      }
      // Detect an unindented transition paragraph separating multiple lists
      if (
        sawBlankLine &&
        !/^\s{2,}/.test(line) &&
        !/^[-*]\s+/.test(trim) &&
        !trim.startsWith('$$')
      ) {
        flush();
        sawBlankLine = false;
        midParagraphs.push(trim);
        continue;
      }
    }
    sawBlankLine = false;
    if (current.length > 0) {
      current.push(line);
    } else {
      midParagraphs.push(trim);
    }
  }
  flush();

  const descriptionItems: string[] = [];
  const inputItems: string[] = [];
  const outputItems: string[] = [];

  for (const itemMd of listItems) {
    const { header, subItems, extraLines } = splitItemAndSubLines(itemMd);
    const isInput =
      INPUT_ITEM_RE.test(header) ||
      (/`?(?:int|float|str)?\(?input\(\)\)?`?/.test(header) &&
        !OUTPUT_ITEM_RE.test(header));
    const isOutput = !isInput && OUTPUT_ITEM_RE.test(header);

    if (isInput) {
      if (subItems.length > 0) {
        for (const sub of subItems) pushUnique(inputItems, sub);
      } else {
        pushUnique(inputItems, [header, ...extraLines].join(' '));
      }
      continue;
    }

    if (isOutput) {
      if (subItems.length > 0) {
        if (
          /f-string|làm tròn|định dạng/i.test(header) &&
          !/^in\s+ra/iu.test(header)
        ) {
          pushUnique(outputItems, header.replace(/:$/, ''));
        }
        for (const sub of subItems) pushUnique(outputItems, sub);
      } else {
        pushUnique(outputItems, [header, ...extraLines].join(' '));
      }
      continue;
    }

    descriptionItems.push(itemMd);
  }

  const cleanedMid = midParagraphs
    .map((p) => cleanTrailingIntroColon(p))
    .filter(Boolean);

  const introCombined = [rawIntro, ...cleanedMid].filter(Boolean).join('\n\n');

  let descriptionMd = introCombined;
  if (descriptionItems.length > 0) {
    const cleanIntroForItems = [
      rawIntro ? rawIntro : '',
      ...cleanedMid,
    ]
      .filter(Boolean)
      .join('\n\n');
    const formattedDescItems = descriptionItems
      .map((item) => {
        const linesOfItem = item.split('\n');
        const head = `- ${linesOfItem[0]}`;
        const rest = linesOfItem.slice(1).map((l) => `  ${l.trimEnd()}`);
        return [head, ...rest].join('\n');
      })
      .join('\n');
    descriptionMd = cleanIntroForItems
      ? `${cleanIntroForItems}\n\n${formattedDescItems}`
      : formattedDescItems;
  } else {
    const cleanedSections = [rawIntro, ...midParagraphs]
      .filter(Boolean)
      .map((part) => cleanTrailingIntroColon(part));
    descriptionMd = cleanedSections.join('\n\n');
  }

  return { descriptionMd, inputItems, outputItems };
}

function parseMilestoneChallenge(lesson: LessonSpec): {
  descriptionMd: string;
  inputItems: string[];
  outputItems: string[];
} {
  const raw = lesson.codingChallenge.promptVi.replace(/\r\n/g, '\n').trim();
  const lines = raw.split('\n');
  const headingIndices: number[] = [];

  lines.forEach((line, idx) => {
    if (/^###\s+/.test(line.trim())) {
      headingIndices.push(idx);
    }
  });

  const firstHeading = headingIndices[0] ?? 0;
  const intro = lines.slice(0, firstHeading).join('\n').trim();
  const milestoneSections = headingIndices.map((start, idx) => {
    const end = headingIndices[idx + 1] ?? lines.length;
    const title = (lines[start] ?? '').trim().replace(/^###\s+/, '');
    const body = lines.slice(start + 1, end).join('\n').trim();
    return body ? `#### ${title}\n${body}` : `#### ${title}`;
  });

  const descriptionMd = [intro, ...milestoneSections]
    .filter(Boolean)
    .join('\n\n');

  const inputItems: string[] = [];
  const outputItems: string[] = [];

  for (const rawLine of lines) {
    const clean = rawLine
      .trim()
      .replace(/^[-*]\s+/, '')
      .replace(/^\d+\.\s+/, '')
      .trim();
    if (!clean || clean.startsWith('#') || clean.startsWith('```')) continue;
    if (INPUT_ITEM_RE.test(clean) && !OUTPUT_ITEM_RE.test(clean)) {
      pushUnique(inputItems, clean);
    } else if (
      /^(?:dòng\s*\d+\s*:|in\s+ra\b|hiển thị\b)/i.test(clean) &&
      outputItems.length < 5
    ) {
      pushUnique(outputItems, clean);
    }
  }

  return { descriptionMd, inputItems, outputItems };
}

/**
 * Transform any lesson's codingChallenge into a flat 5-section LeetCode /
 * Gemini Canvas document without modifying the underlying curriculum files.
 */
export function parseChallengeDocument(lesson: LessonSpec): ChallengeDocument {
  const isProject = /-p\d{2}-/.test(lesson.id);
  const rawPrompt = lesson.codingChallenge.promptVi.replace(/\r\n/g, '\n').trim();
  const hasMilestones =
    (rawPrompt.match(/^###\s+/gm) ?? []).length >= 2;

  const parsed = hasMilestones
    ? parseMilestoneChallenge(lesson)
    : parseNumberedChallenge(lesson);

  const samples = buildSamples(lesson);
  const maxStdinCount = samples.reduce(
    (max, sample) => Math.max(max, sample.inputLines.length),
    0,
  );

  const inputItems = [...parsed.inputItems];
  if (inputItems.length === 0) {
    if (maxStdinCount > 0) {
      inputItems.push(
        `Đọc ${maxStdinCount} dòng dữ liệu đầu vào qua \`input()\` theo đúng thứ tự trong ví dụ bên dưới.`,
      );
    } else {
      inputItems.push('Không có dữ liệu nhập từ bàn phím.');
    }
  }

  const outputItems = [...parsed.outputItems];
  if (outputItems.length === 0) {
    outputItems.push(
      'In kết quả ra màn hình khớp chính xác với định dạng trong Sample Test Case bên dưới.',
    );
  }

  const constraints: string[] = [];
  for (const c of extractConstraintsFromText(rawPrompt)) {
    pushUnique(constraints, c);
  }
  for (const c of buildAstConstraints(lesson)) {
    pushUnique(constraints, c);
  }

  return {
    isProject,
    titleVi: lesson.titleVi,
    estimatedMinutes: lesson.estimatedMinutes,
    descriptionMd: parsed.descriptionMd || rawPrompt,
    inputItems,
    outputItems,
    constraints,
    samples,
  };
}
