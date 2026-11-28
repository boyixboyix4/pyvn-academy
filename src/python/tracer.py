"""Trình trực quan hóa thực thi từng bước bằng sys.settrace (giới hạn an toàn 1.000 bước)."""

from __future__ import annotations

import builtins
import io
import json
import sys
import types
from contextlib import redirect_stdout
from typing import Any

from vi_errors import translate_exception

DEFAULT_MAX_STEPS = 1000
MAX_REPR_LENGTH = 120


class _TraceLimitReached(Exception):
    """Tín hiệu dừng sớm an toàn khi vượt ngưỡng bước trace."""


def _safe_repr(value: Any) -> str:
    try:
        text = repr(value)
    except Exception:  # noqa: BLE001
        text = f"<{type(value).__name__}>"
    if len(text) > MAX_REPR_LENGTH:
        return text[: MAX_REPR_LENGTH - 3] + "..."
    return text


def _snapshot_vars(mapping: dict[str, Any]) -> dict[str, str]:
    snapshot: dict[str, str] = {}
    for key, val in mapping.items():
        if key.startswith("__") and key.endswith("__"):
            continue
        if isinstance(val, types.ModuleType):
            continue
        if isinstance(val, (types.FunctionType, type)):
            snapshot[key] = f"<{type(val).__name__} {getattr(val, '__name__', key)}>"
        else:
            snapshot[key] = _safe_repr(val)
    return snapshot


def _build_call_stack(frame: types.FrameType | None) -> list[str]:
    frames: list[str] = []
    curr = frame
    while curr is not None:
        if curr.f_code.co_filename == "main.py":
            name = curr.f_code.co_name
            frames.append("<chương trình chính>" if name == "<module>" else f"{name}()")
        curr = curr.f_back
    frames.reverse()
    return frames


def trace_execution(
    user_source: str,
    stdin_lines: list[str] | None = None,
    max_steps: int = DEFAULT_MAX_STEPS,
) -> dict[str, Any]:
    """Ghi nhận từng bước chạy của mã Python bằng sys.settrace."""
    safe_limit = max(1, min(int(max_steps), DEFAULT_MAX_STEPS))
    steps: list[dict[str, Any]] = []
    truncated = False
    stdout_buf = io.StringIO()

    try:
        compiled = compile(user_source, "main.py", "exec")
    except SyntaxError as exc:
        return {
            "ok": False,
            "steps": [],
            "truncated": False,
            "error": translate_exception(exc, user_source),
        }

    stdin_iter = iter(stdin_lines or [])

    def mock_input(prompt: Any = "") -> str:
        if prompt:
            stdout_buf.write(str(prompt))
        try:
            value = str(next(stdin_iter))
        except StopIteration:
            value = ""
        stdout_buf.write(f"{value}\n")
        return value

    def tracer_fn(frame: types.FrameType, event: str, arg: Any) -> Any:
        nonlocal truncated
        if frame.f_code.co_filename != "main.py":
            return None

        if event in ("line", "call", "return"):
            if len(steps) >= safe_limit:
                truncated = True
                raise _TraceLimitReached()

            func_name = frame.f_code.co_name
            display_func = (
                "<chương trình chính>" if func_name == "<module>" else f"{func_name}()"
            )
            step_data: dict[str, Any] = {
                "step": len(steps) + 1,
                "line": frame.f_lineno,
                "event": event,
                "funcName": display_func,
                "locals": _snapshot_vars(frame.f_locals),
                "globals": _snapshot_vars(frame.f_globals),
                "callStack": _build_call_stack(frame),
                "stdout": stdout_buf.getvalue(),
            }
            if event == "return" and func_name != "<module>":
                step_data["returnValue"] = _safe_repr(arg)
            steps.append(step_data)

        return tracer_fn

    user_ns: dict[str, Any] = {"__name__": "__main__"}
    original_input = builtins.input
    error_info: dict[str, Any] | None = None

    try:
        builtins.input = mock_input
        with redirect_stdout(stdout_buf):
            sys.settrace(tracer_fn)
            try:
                exec(compiled, user_ns)
            finally:
                sys.settrace(None)
    except _TraceLimitReached:
        truncated = True
    except BaseException as exc:  # noqa: BLE001
        error_info = translate_exception(exc, user_source)
    finally:
        builtins.input = original_input

    return {
        "ok": error_info is None,
        "steps": steps,
        "truncated": truncated,
        "finalStdout": stdout_buf.getvalue(),
        "error": error_info,
    }


def _cli_main() -> None:
    if hasattr(sys.stdin, "reconfigure"):
        sys.stdin.reconfigure(encoding="utf-8")
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")

    payload = json.loads(sys.stdin.read())
    result = trace_execution(
        user_source=payload["userSource"],
        stdin_lines=payload.get("stdinLines"),
        max_steps=payload.get("maxSteps", DEFAULT_MAX_STEPS),
    )
    sys.stdout.write(json.dumps(result, ensure_ascii=False))


if __name__ == "__main__":
    _cli_main()
