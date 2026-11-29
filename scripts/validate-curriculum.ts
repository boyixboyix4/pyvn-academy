import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ALL_LESSONS, CURRICULUM_MODULES } from '../src/content';
import { LessonSpecSchema, type LessonSpec } from '../src/types/lesson';
import type { GradeResult } from '../src/workers/protocol';

interface ValidationFailure {
  lessonId: string;
  reasons: string[];
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const GRADER_PY_PATH = path.resolve(__dirname, '../src/python/grader.py');

function detectPythonCommand(): { cmd: string; argsPrefix: string[] } {
  const candidates: Array<{ cmd: string; argsPrefix: string[] }> = [
    { cmd: 'py', argsPrefix: ['-3'] },
    { cmd: 'python3', argsPrefix: [] },
    { cmd: 'python', argsPrefix: [] },
  ];

  for (const candidate of candidates) {
    const probe = spawnSync(candidate.cmd, [...candidate.argsPrefix, '--version'], {
      encoding: 'utf-8',
    });
    if (probe.status === 0) {
      return candidate;
    }
  }

  throw new Error(
    'Không tìm thấy Python 3 (py -3 / python3 / python) để chạy bộ chấm grader.py.',
  );
}

function runPythonGrader(
  pythonCmd: { cmd: string; argsPrefix: string[] },
  userSource: string,
  challenge: LessonSpec['codingChallenge'],
  extraFiles: Record<string, string>,
): GradeResult {
  const payload = JSON.stringify({
    userSource,
    challenge,
    extraFiles,
  });

  const proc = spawnSync(
    pythonCmd.cmd,
    [...pythonCmd.argsPrefix, GRADER_PY_PATH],
    {
      input: payload,
      encoding: 'utf-8',
      env: {
        ...process.env,
        PYTHONIOENCODING: 'utf-8',
        PYTHONUTF8: '1',
      },
    },
  );

  if (proc.status !== 0) {
    throw new Error(
      `grader.py lỗi thực thi (exit ${proc.status}): ${proc.stderr || proc.stdout}`,
    );
  }

  return JSON.parse(proc.stdout) as GradeResult;
}

function validateCurriculum(): void {
  console.log(
    '=== PyVN Academy — Kiểm định giáo trình toàn diện (Zod + Sư phạm + Grader 3 tầng) ===',
  );
  console.log(`Tổng số bài học đã đăng ký: ${ALL_LESSONS.length}\n`);

  if (ALL_LESSONS.length === 0) {
    console.error('Lỗi: Không có bài học nào được đăng ký trong ALL_LESSONS.');
    process.exit(1);
  }

  const pythonCmd = detectPythonCommand();
  const seenIds = new Set<string>();
  const failures: ValidationFailure[] = [];

  // QA Check 0: Verify all lesson files on disk in src/content/modules/* are registered in CURRICULUM_MODULES
  const modulesRoot = path.resolve(__dirname, '../src/content/modules');
  const registeredIds = new Set(ALL_LESSONS.map((l) => l.id));
  for (const modDir of fs.readdirSync(modulesRoot)) {
    const fullModDir = path.join(modulesRoot, modDir);
    if (!fs.statSync(fullModDir).isDirectory()) continue;
    for (const file of fs.readdirSync(fullModDir)) {
      if (!file.endsWith('.ts') || file === 'index.ts') continue;
      const expectedId = file.replace(/\.ts$/, '');
      if (!registeredIds.has(expectedId)) {
        failures.push({
          lessonId: expectedId,
          reasons: [`Tệp ${modDir}/${file} tồn tại trên đĩa nhưng chưa được đăng ký vào index.ts.`],
        });
      }
    }
  }

  // Verify sequential order 1..N within each module
  for (const mod of CURRICULUM_MODULES) {
    mod.lessons.forEach((lesson, idx) => {
      if (lesson.moduleId !== mod.id) {
        failures.push({
          lessonId: lesson.id,
          reasons: [`moduleId (${lesson.moduleId}) không khớp với học phần chứa nó (${mod.id}).`],
        });
      }
      if (lesson.order !== idx + 1) {
        failures.push({
          lessonId: lesson.id,
          reasons: [`Thứ tự order (${lesson.order}) không liên tiếp trong học phần ${mod.id} (kỳ vọng ${idx + 1}).`],
        });
      }
    });
  }

  for (const lesson of ALL_LESSONS) {
    const reasons: string[] = [];

    // 1. Zod schema check
    const parsed = LessonSpecSchema.safeParse(lesson);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        reasons.push(`Zod [${issue.path.join('.')}]: ${issue.message}`);
      }
    }

    // 2. Unique ID check
    if (seenIds.has(lesson.id)) {
      reasons.push(`Trùng mã bài học (id): ${lesson.id}`);
    }
    seenIds.add(lesson.id);

    // 3. Predict quiz correctIndex bounds check
    if (lesson.predictQuiz.correctIndex >= lesson.predictQuiz.options.length) {
      reasons.push(
        `predictQuiz.correctIndex (${lesson.predictQuiz.correctIndex}) vượt quá số phương án (${lesson.predictQuiz.options.length}).`,
      );
    }

    // 4. Transparent grading guardrail (>= 70% public test cases)
    const totalTests = lesson.codingChallenge.testCases.length;
    const publicTests = lesson.codingChallenge.testCases.filter(
      (tc) => !tc.isHidden,
    ).length;
    const publicRatio = totalTests > 0 ? publicTests / totalTests : 0;
    if (publicRatio < 0.7) {
      reasons.push(
        `Tỷ lệ test case công khai phải >= 70% (hiện tại: ${publicTests}/${totalTests} = ${Math.round(publicRatio * 100)}%).`,
      );
    }

    // 5. M1-M3 Parsons guardrail (0 distractors)
    const moduleNumberMatch = /^m(\d{2})-/.exec(lesson.moduleId);
    const moduleNumber = moduleNumberMatch ? Number(moduleNumberMatch[1]) : null;
    if (
      moduleNumber !== null &&
      moduleNumber >= 1 &&
      moduleNumber <= 3 &&
      lesson.parsonsTask &&
      (lesson.parsonsTask.distractors?.length ?? 0) > 0
    ) {
      reasons.push(
        `Học phần M1–M3 không được có dòng gây nhiễu (distractors) trong Parsons (hiện có ${lesson.parsonsTask.distractors?.length}).`,
      );
    }

    // 6. Hint leak guardrail (hint 3 must not be verbatim solutionCode)
    const normalizedHint3 = lesson.codingChallenge.progressiveHintsVi[2].trim();
    const normalizedSolution = lesson.codingChallenge.solutionCode.trim();
    if (normalizedHint3 === normalizedSolution) {
      reasons.push('progressiveHintsVi[2] không được dán nguyên văn solutionCode.');
    }

    // 6b. Concept word count guardrail (< 350 words)
    const wordCount = lesson.conceptMarkdownVi
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;
    if (wordCount >= 350) {
      reasons.push(
        `conceptMarkdownVi vượt quá giới hạn 350 từ (hiện tại: ${wordCount} từ).`,
      );
    }

    // 6c. Faded Parsons 0-based index & substring verification
    if (lesson.parsonsTask?.fadedBlanks) {
      for (const [rawIdx, blankVal] of Object.entries(lesson.parsonsTask.fadedBlanks)) {
        const lineIdx = Number(rawIdx);
        const blockLine = lesson.parsonsTask.blocks[lineIdx];
        if (blockLine === undefined) {
          reasons.push(
            `fadedBlanks[${lineIdx}] vượt ngoài phạm vi blocks (0..${lesson.parsonsTask.blocks.length - 1}).`,
          );
        } else if (!blockLine.includes(blankVal)) {
          reasons.push(
            `fadedBlanks[${lineIdx}] ("${blankVal}") không khớp với nội dung dòng blocks[${lineIdx}] ("${blockLine}").`,
          );
        }
      }
    }

    // 6d. Multi-file starterFiles must declare vfs_memfs or vfs_idbfs
    const starterFileKeys = Object.keys(lesson.codingChallenge.starterFiles);
    if (
      starterFileKeys.length > 1 &&
      !lesson.runtimeRequirements.includes('vfs_memfs') &&
      !lesson.runtimeRequirements.includes('vfs_idbfs')
    ) {
      reasons.push(
        `Bài học có nhiều tệp starterFiles (${starterFileKeys.join(', ')}) nhưng chưa khai báo 'vfs_memfs' hoặc 'vfs_idbfs' trong runtimeRequirements.`,
      );
    }

    // 7. Execute grader.py on solutionCode (must pass 100%)
    try {
      const solutionOutcome = runPythonGrader(
        pythonCmd,
        lesson.codingChallenge.solutionCode,
        lesson.codingChallenge,
        lesson.codingChallenge.starterFiles,
      );

      if (!solutionOutcome.passed) {
        const failedTests = solutionOutcome.results
          .filter((r) => !r.passed)
          .map((r) => `${r.id}: ${r.messageVi}`);
        reasons.push(
          `solutionCode KHÔNG vượt qua 100% test (${solutionOutcome.passedCount}/${solutionOutcome.totalCount}). AST: [${solutionOutcome.astErrors.join('; ')}]. Failed: [${failedTests.join(' | ')}]`,
        );
      }

      // 8. Execute grader.py on starterFiles['main.py'] (must fail as expected)
      const starterMain = lesson.codingChallenge.starterFiles['main.py'] ?? '';
      const starterOutcome = runPythonGrader(
        pythonCmd,
        starterMain,
        lesson.codingChallenge,
        lesson.codingChallenge.starterFiles,
      );

      if (starterOutcome.passed) {
        reasons.push(
          'starterFiles["main.py"] lại vượt qua 100% test case (phải thất bại trước khi học viên làm bài).',
        );
      }

      // 9. Optional Guided Steps validation (freeCodeCamp-style M1 pilot)
      if (lesson.codingChallenge.guidedSteps) {
        for (const step of lesson.codingChallenge.guidedSteps) {
          const stepChallenge: LessonSpec['codingChallenge'] = {
            promptVi: step.instructionVi,
            starterFiles: lesson.codingChallenge.starterFiles,
            solutionCode: step.solutionSnippet,
            progressiveHintsVi: [step.hintVi, step.hintVi, step.hintVi],
            astRules: step.astRules,
            testCases: step.testCases,
          };
          const stepOutcome = runPythonGrader(
            pythonCmd,
            step.solutionSnippet,
            stepChallenge,
            lesson.codingChallenge.starterFiles,
          );
          if (!stepOutcome.passed) {
            const failedStepTests = stepOutcome.results
              .filter((r) => !r.passed)
              .map((r) => `${r.id}: ${r.messageVi}`);
            reasons.push(
              `guidedStep "${step.id}" solutionSnippet KHÔNG đạt (${stepOutcome.passedCount}/${stepOutcome.totalCount}). AST: [${stepOutcome.astErrors.join('; ')}]. Failed: [${failedStepTests.join(' | ')}]`,
            );
          }
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      reasons.push(`Lỗi khi chạy grader.py: ${msg}`);
    }

    if (reasons.length > 0) {
      failures.push({ lessonId: lesson.id, reasons });
      console.error(`✘ FAIL  ${lesson.id} — ${lesson.titleVi}`);
      for (const reason of reasons) {
        console.error(`    - ${reason}`);
      }
    } else {
      console.log(
        `✔ PASS  ${lesson.id} — ${lesson.titleVi} (Schema OK | solutionCode ${totalTests}/${totalTests} PASS | starterFiles FAIL đúng kỳ vọng | ${publicTests}/${totalTests} công khai)`,
      );
    }
  }

  if (failures.length > 0) {
    console.error(
      `\nThất bại: ${failures.length}/${ALL_LESSONS.length} bài học không đạt chuẩn.`,
    );
    process.exit(1);
  }

  console.log(
    `\nHoàn tất: ${ALL_LESSONS.length}/${ALL_LESSONS.length} bài học đạt chuẩn 100%.`,
  );
}

validateCurriculum();
