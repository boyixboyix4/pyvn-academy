"""Bộ phân tích AST Pythonic & PEP 8 nhẹ chạy thuần stdlib trên Python 3.14."""

from __future__ import annotations

import ast
import io
import tokenize
from typing import Any


NESTING_NODES = (
    ast.If,
    ast.For,
    ast.AsyncFor,
    ast.While,
    ast.With,
    ast.AsyncWith,
    ast.Try,
    ast.Match,
)
if hasattr(ast, "TryStar"):
    NESTING_NODES = NESTING_NODES + (ast.TryStar,)  # type: ignore[assignment]

IGNORED_TOKENS = {
    tokenize.NL,
    tokenize.NEWLINE,
    tokenize.INDENT,
    tokenize.DEDENT,
    tokenize.COMMENT,
    tokenize.ENCODING,
    tokenize.ENDMARKER,
}
if hasattr(tokenize, "TYPE_COMMENT"):
    IGNORED_TOKENS.add(tokenize.TYPE_COMMENT)


def count_sloc(source: str) -> int:
    """Đếm số dòng thực thi (SLOC), bỏ qua dòng trống và dòng chỉ chứa chú thích #."""
    if not source or not source.strip():
        return 0
    lines_with_code: set[int] = set()
    try:
        reader = io.StringIO(source).readline
        for tok in tokenize.generate_tokens(reader):
            if tok.type not in IGNORED_TOKENS and tok.string.strip():
                for line_no in range(tok.start[0], tok.end[0] + 1):
                    lines_with_code.add(line_no)
        return len(lines_with_code)
    except (tokenize.TokenError, IndentationError):
        count = 0
        for raw_line in source.splitlines():
            stripped = raw_line.strip()
            if stripped and not stripped.startswith("#"):
                count += 1
        return count


def _is_elif_branch(parent_if: ast.If, child_if: ast.If, lines: list[str]) -> bool:
    idx = child_if.lineno - 1
    if 0 <= idx < len(lines):
        stripped = lines[idx].lstrip()
        if stripped.startswith("elif ") or stripped.startswith("elif:"):
            return True
    return child_if.col_offset == parent_if.col_offset


def compute_max_nesting(tree: ast.AST, source: str) -> int:
    """Đo độ sâu lồng nhau tối đa của If, For, While, With, Try, Match (không cộng dồn elif)."""
    lines = source.splitlines()

    def walk(node: ast.AST, depth: int) -> int:
        best = depth
        if isinstance(node, ast.If):
            cur_depth = depth + 1
            best = max(best, cur_depth)
            for child in node.body:
                best = max(best, walk(child, cur_depth))
            if (
                len(node.orelse) == 1
                and isinstance(node.orelse[0], ast.If)
                and _is_elif_branch(node, node.orelse[0], lines)
            ):
                # elif giữ cùng mức lồng nhau với if cha
                best = max(best, walk_if_at_depth(node.orelse[0], cur_depth))
            else:
                for child in node.orelse:
                    best = max(best, walk(child, cur_depth))
            return best

        if isinstance(node, NESTING_NODES):
            cur_depth = depth + 1
            best = max(best, cur_depth)
            for child in ast.iter_child_nodes(node):
                best = max(best, walk(child, cur_depth))
            return best

        for child in ast.iter_child_nodes(node):
            best = max(best, walk(child, depth))
        return best

    def walk_if_at_depth(node: ast.If, fixed_depth: int) -> int:
        best = fixed_depth
        for child in node.body:
            best = max(best, walk(child, fixed_depth))
        if (
            len(node.orelse) == 1
            and isinstance(node.orelse[0], ast.If)
            and _is_elif_branch(node, node.orelse[0], lines)
        ):
            best = max(best, walk_if_at_depth(node.orelse[0], fixed_depth))
        else:
            for child in node.orelse:
                best = max(best, walk(child, fixed_depth))
        return best

    return walk(tree, 0)


def _line_snippet(lines: list[str], lineno: int | None) -> str:
    if not lineno or lineno < 1 or lineno > len(lines):
        return ""
    return lines[lineno - 1].strip()


def _detect_techniques(tree: ast.AST, source: str) -> dict[str, str]:
    """Trả về map {technique_id: snippet_line} xuất hiện trong cây AST."""
    lines = source.splitlines()
    found: dict[str, str] = {}

    def record(tech_id: str, node: ast.AST) -> None:
        if tech_id not in found:
            found[tech_id] = _line_snippet(lines, getattr(node, "lineno", None))

    for node in ast.walk(tree):
        if isinstance(node, (ast.ListComp, ast.DictComp, ast.SetComp)):
            record("comprehension", node)
        elif isinstance(node, ast.JoinedStr):
            record("fstring", node)
        elif isinstance(node, ast.IfExp):
            record("ternary", node)
        elif isinstance(node, ast.Match):
            record("match_case", node)
        elif isinstance(node, (ast.With, ast.AsyncWith)):
            for item in node.items:
                if (
                    isinstance(item.context_expr, ast.Call)
                    and isinstance(item.context_expr.func, ast.Name)
                    and item.context_expr.func.id == "open"
                ):
                    record("with_open", node)
        elif isinstance(node, ast.Call):
            if isinstance(node.func, ast.Name):
                if node.func.id == "enumerate":
                    record("enumerate", node)
                elif node.func.id == "zip":
                    record("zip", node)
            elif (
                isinstance(node.func, ast.Attribute)
                and node.func.attr == "get"
            ):
                record("dict_get", node)
        elif isinstance(node, ast.Assign):
            for tgt in node.targets:
                if isinstance(tgt, (ast.Tuple, ast.List)) and len(tgt.elts) >= 2:
                    record("unpacking", node)
        elif isinstance(node, ast.For):
            if isinstance(node.target, (ast.Tuple, ast.List)) and len(node.target.elts) >= 2:
                record("unpacking", node)

    return found


TECHNIQUE_METADATA: list[tuple[str, str, str, str]] = [
    (
        "comprehension",
        "List / Dict / Set Comprehension",
        "Dùng Comprehension cho gọn",
        "Lời giải mẫu dùng Comprehension để tạo tập dữ liệu trên 1 dòng thay cho vòng lặp append.",
    ),
    (
        "enumerate",
        "enumerate()",
        "Dùng enumerate() khi cần chỉ số",
        "Thay vì tự tăng biến đếm hoặc dùng range(len(...)), enumerate() trả về cả chỉ số và giá trị.",
    ),
    (
        "zip",
        "zip()",
        "Dùng zip() để ghép danh sách",
        "Lời giải mẫu ghép song song nhiều chuỗi/danh sách bằng zip() thay vì truy cập theo chỉ mục thủ công.",
    ),
    (
        "fstring",
        "f-string",
        "Dùng f-string định dạng chuỗi",
        "f-string (f\"...\") giúp chèn biến và căn chỉnh biểu thức ngắn gọn, dễ đọc hơn cộng chuỗi.",
    ),
    (
        "with_open",
        "with open()",
        "Mở tệp an toàn với with open()",
        "Khối with open(...) tự động đóng tệp ngay cả khi có ngoại lệ xảy ra.",
    ),
    (
        "dict_get",
        "dict.get()",
        "Tra cứu từ điển bằng dict.get()",
        "Phương thức dict.get(key, mặc_định) giúp lấy giá trị an toàn mà không cần kiểm tra if key in d.",
    ),
    (
        "ternary",
        "Biểu thức 3 ngôi",
        "Rút gọn nhánh đơn giản bằng biểu thức 1 dòng",
        "Biểu thức điều kiện (a if dk else b) giúp gán giá trị ngắn gọn trong 1 dòng.",
    ),
    (
        "match_case",
        "match-case",
        "Phân nhánh sạch với match-case",
        "Cấu trúc match-case (Python 3.10+) giúp rẽ nhánh nhiều giá trị rõ ràng hơn chuỗi elif dài.",
    ),
    (
        "unpacking",
        "Giải nén Tuple / Unpacking",
        "Giải nén trực tiếp (Unpacking)",
        "Có thể gán hoặc duyệt đồng thời nhiều biến (vd: a, b = ... hoặc for k, v in ...) không cần chỉ số.",
    ),
]


def _collect_pep8_hints(tree: ast.AST, source: str) -> list[dict[str, str]]:
    lines = source.splitlines()
    hints: list[dict[str, str]] = []
    seen_ids: set[str] = set()

    def add_hint(hint_id: str, title_vi: str, detail_vi: str, lineno: int | None) -> None:
        if hint_id in seen_ids or len(hints) >= 3:
            return
        seen_ids.add(hint_id)
        hints.append(
            {
                "id": hint_id,
                "category": "pep8",
                "titleVi": title_vi,
                "detailVi": detail_vi,
                "snippet": _line_snippet(lines, lineno),
            }
        )

    # 1. == True / == False / == None checks
    for node in ast.walk(tree):
        if isinstance(node, ast.Compare):
            for op, comp in zip(node.ops, node.comparators):
                if isinstance(op, (ast.Eq, ast.NotEq)) and isinstance(comp, ast.Constant):
                    if comp.value is None:
                        op_text = "is None" if isinstance(op, ast.Eq) else "is not None"
                        add_hint(
                            f"pep8-none-{node.lineno}",
                            "So sánh None nên dùng toán tử đồng nhất",
                            f"Theo chuẩn PEP 8, hãy dùng `{op_text}` thay cho `== None` / `!= None` (dòng {node.lineno}).",
                            node.lineno,
                        )
                    elif isinstance(comp.value, bool):
                        add_hint(
                            f"pep8-bool-{node.lineno}",
                            "Không cần so sánh trực tiếp == True / == False",
                            f"Hãy viết thẳng điều kiện `if bien:` hoặc `if not bien:` cho gọn và đúng chất Python (dòng {node.lineno}).",
                            node.lineno,
                        )

    # 2. Unused assigned variables (module & function scopes, excluding _ prefix)
    def check_scope_unused(body: list[ast.stmt]) -> None:
        stored: list[tuple[str, int]] = []
        loaded: set[str] = set()

        class ScopeVisitor(ast.NodeVisitor):
            def visit_FunctionDef(self, n: ast.FunctionDef) -> None:
                # Default args or decorators outside body could load names; body checked separately
                for dec in n.decorator_list:
                    self.visit(dec)
                check_scope_unused(n.body)

            def visit_AsyncFunctionDef(self, n: ast.AsyncFunctionDef) -> None:
                for dec in n.decorator_list:
                    self.visit(dec)
                check_scope_unused(n.body)

            def visit_ClassDef(self, n: ast.ClassDef) -> None:
                for base in n.bases:
                    self.visit(base)

            def visit_Name(self, n: ast.Name) -> None:
                if isinstance(n.ctx, ast.Store):
                    if not n.id.startswith("_"):
                        stored.append((n.id, n.lineno))
                elif isinstance(n.ctx, (ast.Load, ast.Del)):
                    loaded.add(n.id)

        visitor = ScopeVisitor()
        for stmt in body:
            visitor.visit(stmt)

        for var_name, lineno in stored:
            if var_name not in loaded:
                add_hint(
                    f"pep8-unused-{var_name}",
                    f"Biến `{var_name}` được gán nhưng chưa dùng",
                    f"Biến `{var_name}` tại dòng {lineno} chưa được đọc lại sau khi gán. Nếu cố ý bỏ qua, hãy đặt tên bắt đầu bằng `_`.",
                    lineno,
                )

    if isinstance(tree, ast.Module):
        check_scope_unused(tree.body)

    return hints


def review_code_pythonic(user_source: str, solution_source: str) -> dict[str, Any]:
    """So sánh mã học viên với lời giải chuẩn bằng ast và tokenize."""
    user_sloc = count_sloc(user_source)
    sol_sloc = count_sloc(solution_source)

    try:
        sol_tree = ast.parse(solution_source)
    except SyntaxError:
        sol_tree = ast.parse("")

    sol_nesting = compute_max_nesting(sol_tree, solution_source)
    sol_tech = _detect_techniques(sol_tree, solution_source)

    try:
        user_tree = ast.parse(user_source)
    except SyntaxError as exc:
        return {
            "ok": False,
            "errorVi": f"Mã hiện tại còn lỗi cú pháp tại dòng {exc.lineno or '?'}: {exc.msg}. Hãy sửa lỗi cú pháp trước khi phân tích AST.",
            "userSloc": user_sloc,
            "solutionSloc": sol_sloc,
            "userMaxNesting": 0,
            "solutionMaxNesting": sol_nesting,
            "pythonicTips": [],
            "pep8Hints": [],
            "matchedTechniques": [],
        }

    user_nesting = compute_max_nesting(user_tree, user_source)
    user_tech = _detect_techniques(user_tree, user_source)

    matched_techniques: list[str] = []
    pythonic_tips: list[dict[str, str]] = []

    for tech_id, badge_label, title_vi, detail_vi in TECHNIQUE_METADATA:
        if tech_id in user_tech:
            matched_techniques.append(badge_label)
        elif tech_id in sol_tech and len(pythonic_tips) < 3:
            pythonic_tips.append(
                {
                    "id": f"tip-{tech_id}",
                    "category": "pythonic",
                    "titleVi": title_vi,
                    "detailVi": detail_vi,
                    "snippet": sol_tech[tech_id],
                }
            )

    if len(pythonic_tips) < 3 and user_nesting > sol_nesting and user_nesting >= 2:
        pythonic_tips.append(
            {
                "id": "tip-flatten-nesting",
                "category": "pythonic",
                "titleVi": "Giảm độ sâu lồng nhau (Early Return / Gộp điều kiện)",
                "detailVi": f"Mã của bạn đang lồng tối đa {user_nesting} tầng trong khi lời giải mẫu chỉ {sol_nesting} tầng. Có thể dùng return sớm hoặc elif để code phẳng hơn.",
                "snippet": "",
            }
        )

    pep8_hints = _collect_pep8_hints(user_tree, user_source)

    return {
        "ok": True,
        "errorVi": None,
        "userSloc": user_sloc,
        "solutionSloc": sol_sloc,
        "userMaxNesting": user_nesting,
        "solutionMaxNesting": sol_nesting,
        "pythonicTips": pythonic_tips[:3],
        "pep8Hints": pep8_hints,
        "matchedTechniques": matched_techniques,
    }
