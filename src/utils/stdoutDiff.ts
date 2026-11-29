export interface DiffCharSegment {
  text: string;
  kind: 'equal' | 'changed';
}

export interface StdoutDiffRow {
  expectedLine: string;
  actualLine: string | null;
  matched: boolean;
  reasonVi: string | null;
  expectedSegments: DiffCharSegment[];
  actualSegments: DiffCharSegment[];
}

function similarityScore(a: string, b: string): number {
  if (a === b) return 1;
  if (!a || !b) return 0;
  const maxLen = Math.max(a.length, b.length);
  // Bounded LCS similarity for lines up to 240 chars
  const s1 = a.slice(0, 240);
  const s2 = b.slice(0, 240);
  const m = s1.length;
  const n = s2.length;
  const prev = new Array<number>(n + 1).fill(0);
  const curr = new Array<number>(n + 1).fill(0);

  for (let i = 1; i <= m; i += 1) {
    curr[0] = 0;
    for (let j = 1; j <= n; j += 1) {
      if (s1[i - 1] === s2[j - 1]) {
        curr[j] = (prev[j - 1] ?? 0) + 1;
      } else {
        curr[j] = Math.max(prev[j] ?? 0, curr[j - 1] ?? 0);
      }
    }
    for (let j = 0; j <= n; j += 1) {
      prev[j] = curr[j] ?? 0;
    }
  }

  return (prev[n] ?? 0) / maxLen;
}

function pushSegment(
  segments: DiffCharSegment[],
  ch: string,
  kind: 'equal' | 'changed',
): void {
  const last = segments[segments.length - 1];
  if (last && last.kind === kind) {
    last.text += ch;
  } else {
    segments.push({ text: ch, kind });
  }
}

function computeCharSegments(
  actual: string,
  expected: string,
): { actualSegments: DiffCharSegment[]; expectedSegments: DiffCharSegment[] } {
  const s1 = actual.slice(0, 240);
  const s2 = expected.slice(0, 240);
  const m = s1.length;
  const n = s2.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    new Array<number>(n + 1).fill(0),
  );

  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      if (s1[i - 1] === s2[j - 1]) {
        dp[i]![j] = (dp[i - 1]![j - 1] ?? 0) + 1;
      } else {
        dp[i]![j] = Math.max(dp[i - 1]![j] ?? 0, dp[i]![j - 1] ?? 0);
      }
    }
  }

  const actualOps: Array<{ ch: string; kind: 'equal' | 'changed' }> = [];
  const expectedOps: Array<{ ch: string; kind: 'equal' | 'changed' }> = [];

  let i = m;
  let j = n;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && s1[i - 1] === s2[j - 1]) {
      actualOps.push({ ch: s1[i - 1]!, kind: 'equal' });
      expectedOps.push({ ch: s2[j - 1]!, kind: 'equal' });
      i -= 1;
      j -= 1;
    } else if (
      j > 0 &&
      (i === 0 || (dp[i]![j - 1] ?? 0) >= (dp[i - 1]![j] ?? 0))
    ) {
      expectedOps.push({ ch: s2[j - 1]!, kind: 'changed' });
      j -= 1;
    } else if (i > 0) {
      actualOps.push({ ch: s1[i - 1]!, kind: 'changed' });
      i -= 1;
    }
  }

  actualOps.reverse();
  expectedOps.reverse();

  const actualSegments: DiffCharSegment[] = [];
  for (const op of actualOps) {
    pushSegment(actualSegments, op.ch, op.kind);
  }
  if (actual.length > 240) {
    pushSegment(actualSegments, actual.slice(240), 'changed');
  }

  const expectedSegments: DiffCharSegment[] = [];
  for (const op of expectedOps) {
    pushSegment(expectedSegments, op.ch, op.kind);
  }
  if (expected.length > 240) {
    pushSegment(expectedSegments, expected.slice(240), 'changed');
  }

  return { actualSegments, expectedSegments };
}

function diagnoseLineReason(actual: string | null, expected: string): string | null {
  if (actual === null) {
    return 'Thiếu dòng kết quả này trong đầu ra.';
  }
  if (actual === expected) return null;
  if (actual.trim() === expected.trim()) {
    return 'Thừa hoặc thiếu khoảng trắng ở đầu/cuối dòng.';
  }
  if (actual.replace(/\s+/g, ' ').trim() === expected.replace(/\s+/g, ' ').trim()) {
    return 'Sai số lượng khoảng trắng giữa các từ.';
  }
  if (actual.toLowerCase() === expected.toLowerCase()) {
    return 'Khác chữ hoa / chữ thường (Python phân biệt viết hoa-thường).';
  }
  if (
    actual.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase() ===
    expected.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase()
  ) {
    return 'Khác dấu câu hoặc ký tự ngăn cách (: , - !).';
  }
  return 'Nội dung chưa khớp với mẫu mong đợi.';
}

export function buildStdoutDiff(
  actualStdout: string,
  expectedSnippets: string[],
): StdoutDiffRow[] {
  const normalizedActual = actualStdout.replace(/\r\n/g, '\n');
  const rawLines = normalizedActual.split('\n');
  // Drop trailing empty line caused by final print() newline
  if (rawLines.length > 0 && rawLines[rawLines.length - 1] === '') {
    rawLines.pop();
  }

  const expectedLines: string[] = [];
  for (const snippet of expectedSnippets) {
    for (const part of snippet.replace(/\r\n/g, '\n').split('\n')) {
      expectedLines.push(part);
    }
  }

  const usedIndices = new Set<number>();

  // Pass 1: claim exact matches first
  const exactMatchedAt = new Array<number>(expectedLines.length).fill(-1);
  expectedLines.forEach((expectedLine, idx) => {
    const foundIdx = rawLines.findIndex(
      (line, rIdx) => !usedIndices.has(rIdx) && line === expectedLine,
    );
    if (foundIdx !== -1) {
      usedIndices.add(foundIdx);
      exactMatchedAt[idx] = foundIdx;
    }
  });

  return expectedLines.map((expectedLine, idx) => {
    if (exactMatchedAt[idx] !== -1) {
      return {
        expectedLine,
        actualLine: expectedLine,
        matched: true,
        reasonVi: null,
        expectedSegments: [{ text: expectedLine, kind: 'equal' }],
        actualSegments: [{ text: expectedLine, kind: 'equal' }],
      };
    }

    // Pass 2: pick closest UNUSED line in rawLines if reasonably similar
    let bestIdx = -1;
    let bestScore = 0;
    rawLines.forEach((candidate, rIdx) => {
      if (usedIndices.has(rIdx)) return;
      const score = similarityScore(candidate, expectedLine);
      if (score > bestScore) {
        bestScore = score;
        bestIdx = rIdx;
      }
    });

    if (bestIdx === -1 && idx < rawLines.length && !usedIndices.has(idx)) {
      bestIdx = idx;
      bestScore = similarityScore(rawLines[idx] ?? '', expectedLine);
    }

    const bestLine =
      bestIdx !== -1 && bestScore >= 0.35 ? (rawLines[bestIdx] ?? null) : null;
    if (bestIdx !== -1 && bestLine !== null) {
      usedIndices.add(bestIdx);
    }

    if (bestLine === null) {
      return {
        expectedLine,
        actualLine: null,
        matched: false,
        reasonVi: diagnoseLineReason(null, expectedLine),
        expectedSegments: [{ text: expectedLine, kind: 'changed' }],
        actualSegments: [],
      };
    }

    const { actualSegments, expectedSegments } = computeCharSegments(
      bestLine,
      expectedLine,
    );

    return {
      expectedLine,
      actualLine: bestLine,
      matched: false,
      reasonVi: diagnoseLineReason(bestLine, expectedLine),
      expectedSegments,
      actualSegments,
    };
  });
}

export function formatDiffDisplayText(
  text: string,
  showSpacesAsDots: boolean,
): string {
  if (!showSpacesAsDots) return text;
  return text.replace(/ /g, '·');
}
