---
trigger: glob
globs: "**/workers/**, **/pyodide/**, **/runtime/**, vite.config.*"
description: "Enforce Pyodide 314.x ES Module Worker, SharedArrayBuffer input/sleep, COOP/COEP headers, infinite loop interruption, and Safari fallback patterns."
---

# Pyodide Browser Execution Rules

1. **ES Module Worker Mandatory:**
   Pyodide 314.x uses `pyodide.asm.mjs` and does not support classic non-module workers. Always instantiate workers with:
   `new Worker(new URL('./pyodide.worker.ts', import.meta.url), { type: 'module' })`.

2. **Synchronous `input()` & Progressive Fallback:**
   - Check `self.crossOriginIsolated` at runtime.
   - When `true`: Use `SharedArrayBuffer` + `Int32Array` + `Atomics.wait()` / `Atomics.notify()` with UTF-8 encoding via `pyodide.setStdin`.
   - When `false` (e.g., Safari lacking COEP `credentialless`, or restricted contexts): Fall back gracefully to a Service Worker `sync-message` bridge OR an interactive pre-run stdin input drawer with a clear Vietnamese notice — never throw an unhandled `EOFError`.

3. **Infinite Loop & `time.sleep()` Safety:**
   - Wire `pyodide.setInterruptBuffer()` whenever `SharedArrayBuffer` is available.
   - Batch stdout flushes every `40ms` and cap total output at `2,000` lines per run to prevent main-thread message flooding (`while True: print(...)`).
   - Monkeypatch `time.sleep(seconds)` inside the worker to sleep in `50ms` `Atomics.wait` slices, calling `pyodide.checkInterrupt()` between slices.
   - If the worker fails to stop within `1,500ms` of clicking Stop, call `worker.terminate()` and transparently respawn a clean Pyodide worker.

4. **Virtual Filesystem & Network:**
   - Use `MEMFS` for ephemeral lesson exercises (clean state per run) and `IDBFS` (`autoPersist: true`) for saved multi-file user projects.
   - Execute API lessons via `pyodide.runPythonAsync()` using `urllib3 >= 2.5.0` / `requests` or `pyodide.http.pyfetch`.
   - Pin package allowlist strictly; never expose third-party API keys in client code.

5. **Dev & Production Headers:**
   Configure `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: credentialless` in `vite.config.ts` (`server.headers` and `preview.headers`) as well as production `_headers` / hosting config.
