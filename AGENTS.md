# Project Rules: PyVN Interactive Python Learning Platform

## Mission & Source of Truth
Build a client-side interactive web application teaching beginner Python (Python 3.14) in Vietnamese, inspired by the modular pacing and project-heavy structure of Bro Code's 2024 curriculum while fixing pedagogical gaps and adapting all exercises for browser execution.

Always consult @docs/MASTER_BLUEPRINT.md before making architectural, curriculum, or schema decisions.

## Non-Negotiable Tech Stack & Invariants
- **Frontend:** React + TypeScript (strict mode) + Vite + Tailwind CSS + Zod for schema validation.
- **Code Editor:** CodeMirror 6 (`@codemirror/lang-python`) ONLY. Never install Monaco Editor.
- **Python Runtime:** Pyodide 314.0.x (CPython 3.14.2) running inside an ES Module Web Worker (`{ type: 'module' }`). Classic non-module workers are forbidden.
- **Zero-Cost Client Execution:** All Python execution, AST checking, unit testing, and `sys.settrace` step visualization must run client-side in Pyodide. Do not add Judge0/Piston backend servers.
- **Legal & Content Integrity:** Never copy verbatim text, transcripts, or exact code scripts from Bro Code YouTube videos. All Vietnamese lessons, examples, and test cases must be original.

## Verification & Engineering Workflow
1. Before modifying more than 2 files, outline an Implementation Plan (`/plan`) and wait for user review.
2. After any TypeScript or Worker change, ALWAYS run `npx tsc --noEmit && npm run test` and fix all failures before reporting completion.
3. After any curriculum/lesson change, ALWAYS run `npm run test:curriculum` to validate Zod schemas, verify `solutionCode` passes 100% of test cases, and verify `starterFiles` fails as expected.
4. For UI or Pyodide runtime changes, verify in a live browser (`/browser`) that:
   - Pyodide loads cleanly without COOP/COEP console errors.
   - `input()` works interactively with Vietnamese UTF-8 text.
   - `while True: pass` and `while True: print("spam")` stop cleanly via the Stop button without freezing the UI.
5. Keep all UI strings, error translations, hints, and lesson instructions in clear, natural Vietnamese.
