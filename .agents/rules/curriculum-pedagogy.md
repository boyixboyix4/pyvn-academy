---
trigger: model_decision
description: "Apply when creating, editing, or reviewing Python lessons, exercises, Parsons problems, Vietnamese error messages, or auto-grading test suites."
---

# Python Curriculum & Pedagogy Rules

1. **4-Tier Lesson Structure (Strict `LessonSpec` Compliance):**
   Every lesson file must validate against `LessonSpecSchema` (`src/types/lesson.ts`) and include:
   - **Tier 1:** Concise concept explanation (`conceptMarkdownVi` strictly `< 350` words) with a runnable mini-example + a `predictQuiz` MCQ targeting a classic beginner misconception.
   - **Tier 2:** `parsonsTask` (Parsons or Faded Parsons) — optional only for large multi-milestone projects.
   - **Tier 3:** Guided `codingChallenge` with clear `starterFiles` (`# TODO` placeholders), clean `solutionCode`, and 3 progressive Vietnamese hints (`progressiveHintsVi`).
   - **Tier 4:** Transparent 3-layer automated tests (`astRules` + behavioral `testCases` + `pythonAssertCode`).

2. **Progressive Hints Guardrail (No Answer Leaks):**
   - `progressiveHintsVi[0]`: Conceptual/problem-solving direction only.
   - `progressiveHintsVi[1]`: Syntax pattern or Python construct reminder.
   - `progressiveHintsVi[2]`: Fill-in-the-blank skeleton using `...` placeholders — NEVER paste the complete verbatim `solutionCode`.

3. **Parsons Distractor Guardrail:**
   - **Modules M1–M3:** Pure Parsons only, 3–8 lines, `distractors: []` (ZERO distractors to prevent novice confusion).
   - **Modules M4–M10:** Prefer Faded Parsons (`fadedBlanks` with verified 0-based line indices matching `blocks`) over tricky typo distractors. Always allow toggling to free-code mode in the UI.

4. **Transparent & Anti-Cheese Auto-Grading:**
   - Expose at least 70% of test cases (`isHidden: false`) with clear Vietnamese descriptions.
   - Set `forbidHardcodedOutput: false` on pure text-printing lessons (e.g., M1 L1) where printing static strings is the goal; set `forbidHardcodedOutput: true` on input/computation lessons.
   - When a prompt requires specific arguments or constructs (e.g., `sep=`, `end=`, avoiding hardcoded calculation totals like `50000`, using `match-case` or list comprehension), enforce them explicitly via `astRules.mustUseNodes` AND `pythonAssertCode` (which receives `user_source: str` and `stdout: str` in the grader context).
   - For interactive `input()` lessons, provide deterministic `stdinLines`. For `random` lessons, fix `random.seed(...)` in tests.
   - Always follow `@src/content/modules/m01-basics/m01-l01-intro-print.ts` as the golden reference pattern.

5. **Modern Python 3.14 Standards & Legal Originality:**
   - Use PEP 701 f-strings, `match-case` (from M2), `pathlib.Path`, explicit `encoding="utf-8"` in file I/O, Type Hints (from M6), PEP 8 `snake_case` identifiers, and PEP 758 multi-exception syntax when `as` is omitted. Avoid `return`/`break`/`continue` in `finally` (PEP 765).
   - Use original, relatable Vietnamese contexts (VNĐ, quán cà phê/phở, bảng điểm học sinh, thời tiết Việt Nam). Never copy Bro Code text, transcripts, or code verbatim.
   - Never include raw PyQt5 desktop code in M1–M10; place GUI lessons strictly in Module M11 (Web UI DOM / Local Track).
