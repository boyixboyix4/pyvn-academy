"""Bộ chấm tự động 3 tầng cho PyVN Academy:
1. Tầng AST (ast.parse, mustUseNodes, forbidHardcodedOutput)
2. Tầng Hành vi (mock builtins.input, StringIO stdout, cố định random.seed)
3. Tầng pythonAssertCode (truyền user_source, stdout, ns, ast) + Sơ kiểm PEP 8.
"""

from __future__ import annotations

import ast
import asyncio
import builtins
import io
import json
import os
import random
import sys
import tempfile
import time
from contextlib import redirect_stdout
from typing import Any

from vi_errors import translate_exception


def _check_pep8_light(source: str) -> list[str]:
    warnings: list[str] = []
    lines = source.splitlines()
    has_tab_indent = any(line.startswith("\t") for line in lines)
    if has_tab_indent:
        warnings.append(
            "PEP 8: Nên dùng 4 dấu cách (Space) thay vì ký tự Tab để thụt lề."
        )

    long_lines = [idx + 1 for idx, line in enumerate(lines) if len(line) > 100]
    if long_lines:
        sample = ", ".join(str(n) for n in long_lines[:3])
        warnings.append(
            f"PEP 8: Dòng {sample} dài hơn 100 ký tự — cân nhắc tách dòng để dễ đọc hơn."
        )
    return warnings


def _check_ast_rules(
    tree: ast.AST,
    ast_rules: dict[str, Any] | None,
    test_cases: list[dict[str, Any]],
) -> list[str]:
    errors: list[str] = []
    if not ast_rules:
        return errors

    node_types = {type(node).__name__ for node in ast.walk(tree)}

    must_use = ast_rules.get("mustUseNodes") or []
    for required_node in must_use:
        if required_node not in node_types:
            errors.append(
                f"Mã nguồn cần sử dụng cấu trúc Python `{required_node}` theo yêu cầu đề bài."
            )

    if ast_rules.get("forbidHardcodedOutput") is True:
        has_dynamic_construct = bool(
            node_types.intersection(
                {
                    "BinOp",
                    "JoinedStr",
                    "For",
                    "While",
                    "If",
                    "Match",
                    "FunctionDef",
                    "ClassDef",
                    "ListComp",
                    "DictComp",
                    "SetComp",
                    "AugAssign",
                    "Subscript",
                }
            )
        )
        has_input_call = any(
            isinstance(node, ast.Call)
            and isinstance(node.func, ast.Name)
            and node.func.id == "input"
            for node in ast.walk(tree)
        )
        expects_stdin = any(bool(tc.get("stdinLines")) for tc in test_cases)

        if expects_stdin and not has_input_call:
            errors.append(
                "Đề bài yêu cầu nhận dữ liệu từ người dùng bằng `input()` thay vì gõ cứng kết quả."
            )
        elif not has_dynamic_construct and not has_input_call:
            errors.append(
                "Không được gõ cứng chuỗi kết quả trực tiếp trong `print()`. Hãy dùng biến/phép tính theo yêu cầu bài học."
            )

    return errors


def _run_single_test(
    user_source: str,
    compiled_code: Any,
    test_case: dict[str, Any],
    extra_files: dict[str, str] | None = None,
) -> dict[str, Any]:
    tc_id = str(test_case.get("id", "unknown"))
    description_vi = str(test_case.get("descriptionVi", ""))
    is_hidden = bool(test_case.get("isHidden", False))
    stdin_lines = list(test_case.get("stdinLines") or [])
    expected_contains = list(test_case.get("expectedStdoutContains") or [])
    python_assert_code = test_case.get("pythonAssertCode")

    stdout_buf = io.StringIO()
    stdin_iter = iter(stdin_lines)

    def mock_input(prompt: Any = "") -> str:
        if prompt:
            stdout_buf.write(str(prompt))
        try:
            return str(next(stdin_iter))
        except StopIteration as exc:
            raise EOFError(
                "Chương trình gọi input() nhiều lần hơn số dòng đầu vào của test case."
            ) from exc

    original_input = builtins.input
    original_sleep = time.sleep
    original_async_sleep = asyncio.sleep
    original_cwd = os.getcwd()
    user_ns: dict[str, Any] = {"__name__": "__main__"}

    async def _fast_async_sleep(_delay: float = 0, result: Any = None) -> Any:
        return result

    # Always run inside an isolated temporary directory so file I/O lessons
    # never pollute the host workspace and pythonAssertCode can inspect created files.
    temp_dir_obj: tempfile.TemporaryDirectory[str] | None = None
    added_sys_path = False
    try:
        temp_dir_obj = tempfile.TemporaryDirectory()
        if extra_files:
            non_main = {k: v for k, v in extra_files.items() if k != "main.py"}
            for rel_name, content in non_main.items():
                safe_path = os.path.normpath(os.path.join(temp_dir_obj.name, rel_name))
                os.makedirs(os.path.dirname(safe_path), exist_ok=True)
                with open(safe_path, "w", encoding="utf-8") as fh:
                    fh.write(content)
        os.chdir(temp_dir_obj.name)
        sys.path.insert(0, temp_dir_obj.name)
        added_sys_path = True

        try:
            random.seed(42)
            builtins.input = mock_input
            time.sleep = lambda _secs=0: None
            asyncio.sleep = _fast_async_sleep
            with redirect_stdout(stdout_buf):
                exec(compiled_code, user_ns)
        except BaseException as exc:  # noqa: BLE001
            vi_err = translate_exception(exc, user_source)
            return {
                "id": tc_id,
                "descriptionVi": description_vi,
                "isHidden": is_hidden,
                "passed": False,
                "messageVi": f"{vi_err['errorType']} tại {vi_err['locationVi']}: {vi_err['causeVi']}",
                "actualStdout": stdout_buf.getvalue(),
                "viError": vi_err,
            }
        finally:
            builtins.input = original_input
            time.sleep = original_sleep
            asyncio.sleep = original_async_sleep

        actual_stdout = stdout_buf.getvalue()

        for expected_piece in expected_contains:
            if expected_piece not in actual_stdout:
                return {
                    "id": tc_id,
                    "descriptionVi": description_vi,
                    "isHidden": is_hidden,
                    "passed": False,
                    "messageVi": (
                        f"Đầu ra chưa chứa nội dung kỳ vọng: `{expected_piece}`."
                        if not is_hidden
                        else "Đầu ra chưa khớp yêu cầu của bài kiểm tra ẩn."
                    ),
                    "actualStdout": actual_stdout,
                }

        if python_assert_code:
            assert_ns: dict[str, Any] = {
                "user_source": user_source,
                "stdout": actual_stdout,
                "ns": user_ns,
                "ast": ast,
            }
            try:
                with redirect_stdout(io.StringIO()):
                    exec(compile(python_assert_code, f"assert_{tc_id}.py", "exec"), assert_ns)
            except AssertionError as exc:
                detail = str(exc).strip() or "Điều kiện kiểm tra mã nguồn chưa đạt."
                return {
                    "id": tc_id,
                    "descriptionVi": description_vi,
                    "isHidden": is_hidden,
                    "passed": False,
                    "messageVi": detail,
                    "actualStdout": actual_stdout,
                }
            except BaseException as exc:  # noqa: BLE001
                vi_err = translate_exception(exc, user_source)
                return {
                    "id": tc_id,
                    "descriptionVi": description_vi,
                    "isHidden": is_hidden,
                    "passed": False,
                    "messageVi": f"Lỗi khi chấm bài: {vi_err['causeVi']}",
                    "actualStdout": actual_stdout,
                    "viError": vi_err,
                }

        return {
            "id": tc_id,
            "descriptionVi": description_vi,
            "isHidden": is_hidden,
            "passed": True,
            "messageVi": "Đạt yêu cầu.",
            "actualStdout": actual_stdout,
        }
    finally:
        os.chdir(original_cwd)
        if added_sys_path and temp_dir_obj is not None:
            if temp_dir_obj.name in sys.path:
                sys.path.remove(temp_dir_obj.name)
        if temp_dir_obj is not None:
            temp_dir_obj.cleanup()


def grade_submission(
    user_source: str,
    challenge_spec: dict[str, Any],
    extra_files: dict[str, str] | None = None,
) -> dict[str, Any]:
    """Chấm bài 3 tầng và trả kết quả chuẩn JSON-serializable."""
    test_cases = list(challenge_spec.get("testCases") or [])
    ast_rules = challenge_spec.get("astRules")
    pep8_warnings = _check_pep8_light(user_source)

    # Layer 1: Syntax & AST
    try:
        tree = ast.parse(user_source, filename="main.py")
        compiled_code = compile(tree, "main.py", "exec")
    except SyntaxError as exc:
        vi_err = translate_exception(exc, user_source)
        return {
            "passed": False,
            "passedCount": 0,
            "totalCount": len(test_cases),
            "astErrors": [vi_err["causeVi"]],
            "viError": vi_err,
            "results": [
                {
                    "id": str(tc.get("id", "unknown")),
                    "descriptionVi": str(tc.get("descriptionVi", "")),
                    "isHidden": bool(tc.get("isHidden", False)),
                    "passed": False,
                    "messageVi": "Không thể chạy kiểm thử do lỗi cú pháp.",
                    "actualStdout": "",
                }
                for tc in test_cases
            ],
            "pep8Warnings": pep8_warnings,
        }

    ast_errors = _check_ast_rules(tree, ast_rules, test_cases)

    # Layer 2 & 3: Behavioral + pythonAssertCode
    results = [
        _run_single_test(user_source, compiled_code, tc, extra_files=extra_files)
        for tc in test_cases
    ]
    passed_count = sum(1 for item in results if item["passed"])
    all_passed = len(ast_errors) == 0 and passed_count == len(test_cases) and len(test_cases) > 0

    return {
        "passed": all_passed,
        "passedCount": passed_count,
        "totalCount": len(test_cases),
        "astErrors": ast_errors,
        "results": results,
        "pep8Warnings": pep8_warnings,
    }


def _cli_main() -> None:
    if hasattr(sys.stdin, "reconfigure"):
        sys.stdin.reconfigure(encoding="utf-8")
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")

    payload = json.loads(sys.stdin.read())
    result = grade_submission(
        user_source=payload["userSource"],
        challenge_spec=payload["challenge"],
        extra_files=payload.get("extraFiles"),
    )
    sys.stdout.write(json.dumps(result, ensure_ascii=False))


if __name__ == "__main__":
    _cli_main()
