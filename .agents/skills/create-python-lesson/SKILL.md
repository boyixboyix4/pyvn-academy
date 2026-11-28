---
name: create-python-lesson
description: Scaffolds and verifies a complete interactive Vietnamese Python lesson matching LessonSpec, including Predict-the-Output MCQ, Parsons blocks, starter files, reference solution, and automated Pyodide tests. Use when adding or updating curriculum content.
---

# Create Python Lesson Skill

Follow these exact steps whenever asked to create or update a lesson or project for Module M1–M11:

1. **Consult Blueprint & Schema:**
   - Read the target module row and technical requirements in `@docs/MASTER_BLUEPRINT.md`.
   - Inspect `src/types/lesson.ts` and the golden reference `@src/content/modules/m01-basics/m01-l01-intro-print.ts`.
   - Follow every rule in `@.agents/rules/curriculum-pedagogy.md`.

2. **Draft Original Vietnamese Content:**
   - Write concise `conceptMarkdownVi` (`< 350` words) with original Vietnamese real-world context (zero verbatim copying from Bro Code).
   - Create a `predictQuiz` targeting a real syntax or conceptual misconception.
   - Create `parsonsTask` (M1–M3: `distractors: []`, 3–8 lines; M4–M10: prefer `fadedBlanks` with verified 0-based indices). For multi-milestone projects (`p01`–`p22`), structure `codingChallenge.promptVi` into 3–5 sequential milestones.
   - Write `starterFiles` (with `# TODO` comments that fail tests initially), clean PEP 8 `solutionCode`, and 3 progressive hints where hint #3 is a fill-in-the-blank skeleton (`...`), NEVER verbatim `solutionCode`.

3. **Write 3-Layer Grading Spec:**
   - Configure `astRules` appropriately (`forbidHardcodedOutput: false` for pure static print lessons; `true` for dynamic/computed lessons).
   - Add at least 3–5 `testCases` with `>= 70%` visible (`isHidden: false`), including edge cases (0, negative numbers, empty strings/lists where relevant).
   - Add `pythonAssertCode` checks whenever specific arguments or anti-hardcoding checks are required.
   - Declare accurate `runtimeRequirements` (`core`, `stdin_sync`, `sleep_async`, `vfs_memfs`, `vfs_idbfs`, `http_fetch`, `web_audio`).

4. **Save, Register & Validate Automatically:**
   - Save the file at `src/content/modules/<moduleId>/<lessonId>.ts`.
   - Register and export it in `src/content/modules/<moduleId>/index.ts` (and root module registry if present).
   - Run `npx tsc --noEmit` and `npm run test:curriculum` to verify:
     1. Zod schema validation passes.
     2. `solutionCode` passes 100% of AST + behavioral + `pythonAssertCode` tests.
     3. `starterFiles` fails tests as expected.
   - Fix any failing test or type error immediately before finishing.

5. **Report Summary:**
   Output a concise table of created/updated file paths, test case counts, and verification status.
