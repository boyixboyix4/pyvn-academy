import type { PracticeExercise } from '../content/practice/practiceTypes';
import type { LessonSpec } from '../types/lesson';

type GradingChallenge = LessonSpec['codingChallenge'];
type GradingTestCase = GradingChallenge['testCases'][number];

// =====================================================================
// Chuyển bài luyện đề → cấu trúc chấm sẵn có của grader.py (KHÔNG sửa grader.py)
// - So khớp stdout CHÍNH XÁC (bỏ khoảng trắng thừa cuối dòng & dòng trống cuối) bằng pythonAssertCode.
// - forbidNodes / forbidCalls (không có sẵn trong grader) được kiểm tra bằng AST trong cùng pythonAssertCode.
// =====================================================================

function pyStringLiteral(value: string): string {
  return JSON.stringify(value);
}

function pyStringList(values: string[]): string {
  return `[${values.map(pyStringLiteral).join(', ')}]`;
}

export function buildAssertCode(
  exercise: PracticeExercise,
  expectedOutput: string,
  isHidden: boolean,
): string {
  const lines: string[] = [];
  const forbidNodes = exercise.astRules?.forbidNodes ?? [];
  const forbidCalls = exercise.astRules?.forbidCalls ?? [];

  if (forbidNodes.length > 0 || forbidCalls.length > 0) {
    lines.push(
      '_tree = ast.parse(user_source)',
      '_nodes = {type(_n).__name__ for _n in ast.walk(_tree)}',
      '_calls = set()',
      'for _n in ast.walk(_tree):',
      '    if isinstance(_n, ast.Call):',
      '        if isinstance(_n.func, ast.Name):',
      '            _calls.add(_n.func.id)',
      '        elif isinstance(_n.func, ast.Attribute):',
      '            _calls.add(_n.func.attr)',
    );
    if (forbidNodes.length > 0) {
      lines.push(
        `for _name in ${pyStringList(forbidNodes)}:`,
        '    assert _name not in _nodes, f"Đề bài không cho phép dùng cấu trúc `{_name}`."',
      );
    }
    if (forbidCalls.length > 0) {
      lines.push(
        `for _name in ${pyStringList(forbidCalls)}:`,
        '    assert _name not in _calls, f"Đề bài không cho phép gọi hàm `{_name}()` — hãy tự cài đặt logic."',
      );
    }
  }

  lines.push(
    `_expected = ${pyStringLiteral(expectedOutput)}`,
    '_norm = lambda _s: "\\n".join(_l.rstrip() for _l in str(_s).strip().splitlines())',
  );
  const failMessage = isHidden
    ? '"Kết quả in ra chưa khớp với dữ liệu kiểm thử ẩn."'
    : 'f"Kết quả in ra chưa khớp. Mong đợi: {_norm(_expected)!r} — Thực tế: {_norm(stdout)!r}"';
  lines.push(`assert _norm(stdout) == _norm(_expected), ${failMessage}`);
  return lines.join('\n');
}

export function toGradingTestCases(exercise: PracticeExercise): GradingTestCase[] {
  return exercise.testCases.map((tc, idx) => {
    const stdinLines = tc.input.length > 0 ? tc.input.split(/\r?\n/) : [];
    const publicNo = exercise.testCases
      .slice(0, idx + 1)
      .filter((t) => !t.isHidden).length;
    return {
      id: tc.id,
      descriptionVi: tc.isHidden
        ? 'Kiểm thử ẩn (dữ liệu & trường hợp biên)'
        : `Test công khai ${publicNo}${tc.explanation ? ` — ${tc.explanation}` : ''}`,
      isHidden: tc.isHidden,
      stdinLines,
      ...(tc.isHidden
        ? {}
        : { expectedStdoutContains: [tc.expectedOutput.trim()].filter(Boolean) }),
      pythonAssertCode: buildAssertCode(exercise, tc.expectedOutput, tc.isHidden),
    };
  });
}

export function toGradingChallenge(exercise: PracticeExercise): GradingChallenge {
  return {
    promptVi: `${exercise.title} — ${exercise.statementMarkdown}`.slice(0, 4000),
    starterFiles: { 'main.py': exercise.starterCode },
    solutionCode: exercise.solutionCode,
    progressiveHintsVi: exercise.hints,
    astRules: {
      ...(exercise.astRules?.mustUseNodes?.length
        ? { mustUseNodes: exercise.astRules.mustUseNodes }
        : {}),
      ...(exercise.astRules?.forbidHardcodedOutput
        ? { forbidHardcodedOutput: true }
        : {}),
    },
    testCases: toGradingTestCases(exercise),
  };
}

export function getPublicSampleStdin(exercise: PracticeExercise): string {
  const firstPublic = exercise.testCases.find((tc) => !tc.isHidden);
  return firstPublic ? firstPublic.input : '';
}

// =====================================================================
// Phân tích statementMarkdown → các mục phẳng kiểu LeetCode / Gemini Canvas
// =====================================================================

export interface PracticeSample {
  input: string;
  output: string;
  explanationMd: string;
}

export interface PracticeStatementDoc {
  descriptionMd: string;
  inputMd: string;
  outputMd: string;
  constraintsMd: string;
  sample: PracticeSample | null;
  extras: Array<{ title: string; md: string }>;
}

const SECTION_HEADING_RE = /^\*\*\s*([^*]+?)\s*:?\s*\*\*\s*:?\s*$/;

function sectionKey(label: string): string {
  const plain = label.toLowerCase().normalize('NFC');
  if (plain.startsWith('mô tả')) return 'description';
  if (plain.startsWith('đầu vào')) return 'input';
  if (plain.startsWith('đầu ra')) return 'output';
  if (plain.startsWith('ràng buộc')) return 'constraints';
  if (plain.startsWith('sample')) return 'sample';
  return `extra:${label.trim()}`;
}

const SAMPLE_LABEL_RE =
  /^\s*(?:[*-]\s+)?\*\*\s*(Input|Output|Giải thích)\s*:?\s*\*\*\s*:?\s*(.*)$/i;

function stripInlineCode(text: string): string {
  const trimmed = text.trim();
  const m = /^`([\s\S]*)`$/.exec(trimmed);
  return m ? (m[1] ?? '') : trimmed;
}

function parseSample(body: string): PracticeSample | null {
  const lines = body.replace(/\r\n/g, '\n').split('\n');
  type Field = 'input' | 'output' | 'explanation';
  const buckets: Record<Field, string[]> = { input: [], output: [], explanation: [] };
  let current: Field | null = null;

  for (const line of lines) {
    const m = SAMPLE_LABEL_RE.exec(line);
    if (m) {
      const label = (m[1] ?? '').toLowerCase();
      current = label === 'input' ? 'input' : label === 'output' ? 'output' : 'explanation';
      const rest = (m[2] ?? '').trim();
      if (rest) buckets[current].push(rest);
      continue;
    }
    if (current) buckets[current].push(line);
  }

  function extractText(rows: string[]): string {
    const joined = rows.join('\n');
    const fence = /```[a-zA-Z]*\n([\s\S]*?)\n?```/.exec(joined);
    if (fence) return (fence[1] ?? '').replace(/\s+$/, '');
    return stripInlineCode(joined.trim());
  }

  const input = extractText(buckets.input);
  const output = extractText(buckets.output);
  const explanationMd = buckets.explanation.join('\n').trim();
  if (!input && !output) return null;
  return { input, output, explanationMd };
}

export function parsePracticeStatement(markdown: string): PracticeStatementDoc {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const sections: Array<{ key: string; label: string; body: string[] }> = [];
  let current: { key: string; label: string; body: string[] } = {
    key: 'description',
    label: 'Mô tả bài toán',
    body: [],
  };
  let inFence = false;

  for (const line of lines) {
    if (line.trim().startsWith('```')) inFence = !inFence;
    const m = inFence ? null : SECTION_HEADING_RE.exec(line.trim());
    if (m) {
      if (current.body.some((l) => l.trim()) || sections.length > 0) {
        sections.push(current);
      }
      const label = m[1] ?? '';
      current = { key: sectionKey(label), label, body: [] };
      continue;
    }
    current.body.push(line);
  }
  sections.push(current);

  const doc: PracticeStatementDoc = {
    descriptionMd: '',
    inputMd: '',
    outputMd: '',
    constraintsMd: '',
    sample: null,
    extras: [],
  };

  for (const section of sections) {
    const body = section.body.join('\n').trim();
    switch (section.key) {
      case 'description':
        doc.descriptionMd = doc.descriptionMd ? `${doc.descriptionMd}\n\n${body}` : body;
        break;
      case 'input':
        doc.inputMd = body;
        break;
      case 'output':
        doc.outputMd = body;
        break;
      case 'constraints':
        doc.constraintsMd = body;
        break;
      case 'sample':
        doc.sample = parseSample(body);
        if (!doc.sample && body) doc.extras.push({ title: section.label, md: body });
        break;
      default:
        if (body) doc.extras.push({ title: section.label, md: body });
    }
  }
  return doc;
}
