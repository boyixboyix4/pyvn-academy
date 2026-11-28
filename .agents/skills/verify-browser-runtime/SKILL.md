---
name: verify-browser-runtime
description: Runs live browser E2E verification (/browser) for Pyodide ES Worker loading, COOP/COEP headers, interactive Vietnamese input(), time.sleep(), infinite loop Stop button, virtual filesystem, and mobile layout.
---

# Verify Browser Runtime Skill

Use this skill during Phase 1, Phase 2, and Phase 4 verification loops to confirm real browser behavior via `/browser`:

1. **Pre-Flight Build & Server Check:**
   - Run `npx tsc --noEmit && npm run test` first.
   - Start the Vite dev or preview server and verify `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: credentialless` headers are present.

2. **Core Pyodide Worker Runtime Checks (Phase 1+):**
   - Open the local Playground / Lesson page in `/browser`.
   - Inspect DevTools console: confirm Pyodide 314.x loads cleanly in an ES Module Worker with ZERO uncaught errors or COOP/COEP failures.
   - **Scenario A (Vietnamese UTF-8 `input()`):** Run a script with 2 consecutive `input()` prompts, enter Vietnamese text with diacritics (e.g., `"Phát"`, `"Quy Nhơn"`), and confirm exact output without `EOFError`.
   - **Scenario B (`time.sleep`):** Run a 3-second countdown loop using `time.sleep(1)` and confirm incremental output updates without UI lag.
   - **Scenario C (Infinite Loop Stop):** Run `while True: print("spam")`, wait ~1 second, click the Stop button, and confirm output is capped/batched cleanly, execution halts within `1.5s`, and the UI stays responsive.

3. **Full Learning Flow & Feature Checks (Phase 2 & Phase 4):**
   - Complete M1 Lesson 1 end-to-end: Predict Quiz -> Parsons Drag-and-Drop -> Code Editor -> Run & Grade Pass.
   - Open Step Visualizer (`sys.settrace`) and step forward/backward through variable states.
   - Reload the page and confirm progress persists in `localStorage` / `IndexedDB`.
   - For Phase 4: verify M9 file read/write (`IDBFS`), M10 PokéAPI fetch (`runPythonAsync`), and responsive mobile layout at `390px` width.

4. **Capture Evidence:**
   Save screenshots of key scenarios and summarize console/test status in the Walkthrough Artifact.
