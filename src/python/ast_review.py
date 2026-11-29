"""Bộ phân tích AST Pythonic & PEP 8 nhẹ chạy thuần stdlib trên Python 3.14."""

from __future__ import annotations

import ast
import io
import re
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


_CAMEL_CASE_RE = re.compile(r"^[a-z]+[A-Z][a-zA-Z0-9]*$")


def _round_half(value: float) -> float:
    return round(value * 2.0) / 2.0


def _find_camel_case_names(tree: ast.AST) -> list[str]:
    found: list[str] = []
    for node in ast.walk(tree):
        candidate: str | None = None
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
            candidate = node.name
        elif isinstance(node, ast.Name) and isinstance(node.ctx, ast.Store):
            candidate = node.id
        elif isinstance(node, ast.arg):
            candidate = node.arg
        if (
            candidate
            and not candidate.startswith("_")
            and _CAMEL_CASE_RE.match(candidate)
            and candidate not in found
        ):
            found.append(candidate)
    return found


def _has_redundant_branch(tree: ast.AST) -> bool:
    for node in ast.walk(tree):
        if isinstance(node, ast.If):
            # if cond: return True else: return False
            if (
                len(node.body) == 1
                and len(node.orelse) == 1
                and isinstance(node.body[0], ast.Return)
                and isinstance(node.orelse[0], ast.Return)
                and isinstance(node.body[0].value, ast.Constant)
                and isinstance(node.orelse[0].value, ast.Constant)
                and isinstance(node.body[0].value.value, bool)
                and isinstance(node.orelse[0].value.value, bool)
            ):
                return True
            # else: pass
            if len(node.orelse) == 1 and isinstance(node.orelse[0], ast.Pass):
                return True
            # if True: / if False:
            if isinstance(node.test, ast.Constant) and isinstance(node.test.value, bool):
                return True
    return False


def _uses_int_over_div_instead_of_floordiv(
    user_tree: ast.AST,
    sol_tree: ast.AST,
) -> bool:
    sol_has_floordiv = any(
        isinstance(n, ast.FloorDiv)
        or (isinstance(n, ast.AugAssign) and isinstance(n.op, ast.FloorDiv))
        for n in ast.walk(sol_tree)
    )
    if not sol_has_floordiv:
        return False
    for node in ast.walk(user_tree):
        if (
            isinstance(node, ast.Call)
            and isinstance(node.func, ast.Name)
            and node.func.id == "int"
            and len(node.args) == 1
            and isinstance(node.args[0], ast.BinOp)
            and isinstance(node.args[0].op, ast.Div)
        ):
            return True
    return False


def _has_string_concat(tree: ast.AST) -> bool:
    for node in ast.walk(tree):
        if isinstance(node, ast.BinOp) and isinstance(node.op, ast.Add):
            for side in (node.left, node.right):
                if isinstance(side, ast.Constant) and isinstance(side.value, str):
                    return True
                if (
                    isinstance(side, ast.Call)
                    and isinstance(side.func, ast.Name)
                    and side.func.id == "str"
                ):
                    return True
    return False


def _has_cramped_assignment_spacing(source: str) -> bool:
    for raw_line in source.splitlines():
        stripped = raw_line.strip()
        if not stripped or stripped.startswith("#"):
            continue
        # Only inspect top-level/block simple assignments before '(' to avoid kwarg `sep="-"`
        head = stripped.split("#", 1)[0]
        if "(" in head:
            continue
        if re.search(r"[a-zA-Z0-9_]=|=[a-zA-Z0-9_\"'\[{]", head):
            # Ignore ==, !=, <=, >=, +=, -=, *=, /=, //=, %=
            if not re.search(r"(?:==|!=|<=|>=|\+=|-=|\*=|/=|//=|%=|:=)", head):
                return True
    return False


def _has_debug_print(tree: ast.AST) -> bool:
    for node in ast.walk(tree):
        if (
            isinstance(node, ast.Call)
            and isinstance(node.func, ast.Name)
            and node.func.id == "print"
            and node.args
        ):
            first = node.args[0]
            if isinstance(first, ast.Constant) and isinstance(first.value, str):
                low = first.value.strip().lower()
                if low.startswith("debug") or low.startswith("[debug"):
                    return True
    return False


def _has_bare_input_calls(tree: ast.AST) -> bool:
    for node in ast.walk(tree):
        if (
            isinstance(node, ast.Call)
            and isinstance(node.func, ast.Name)
            and node.func.id == "input"
            and len(node.args) == 0
        ):
            return True
    return False


def compute_rubric_score(
    *,
    user_source: str,
    solution_source: str,
    user_tree: ast.AST | None,
    sol_tree: ast.AST,
    user_sloc: int,
    sol_sloc: int,
    user_nesting: int,
    sol_nesting: int,
    user_tech: dict[str, str],
    sol_tech: dict[str, str],
    pep8_hints: list[dict[str, str]],
    grade_passed: bool = True,
    strict_stdout: bool = True,
    passed_count: int | None = None,
    total_count: int | None = None,
) -> dict[str, Any]:
    """Chấm điểm chất lượng mã 4 chiều theo thang 10 (4 - 3 - 2 - 1) bằng AST thuần client."""
    tips: list[str] = []

    def push_tip(msg: str) -> None:
        if msg not in tips and len(tips) < 3:
            tips.append(msg)

    if user_tree is None:
        return {
            "total": 0.0,
            "maxTotal": 10.0,
            "dimensions": [
                {
                    "id": "correctness",
                    "labelVi": "Tính chính xác",
                    "score": 0.0,
                    "maxScore": 4.0,
                    "summaryVi": "Còn lỗi cú pháp nên chưa thể chạy kiểm thử.",
                },
                {
                    "id": "logic",
                    "labelVi": "Tư duy Logic & Thuật toán",
                    "score": 0.0,
                    "maxScore": 3.0,
                    "summaryVi": "Cần sửa lỗi cú pháp trước khi đánh giá cấu trúc.",
                },
                {
                    "id": "style",
                    "labelVi": "Phong cách & Code sạch",
                    "score": 0.0,
                    "maxScore": 2.0,
                    "summaryVi": "Cần sửa lỗi cú pháp trước khi đánh giá phong cách.",
                },
                {
                    "id": "ux",
                    "labelVi": "Trải nghiệm vào/ra (UX)",
                    "score": 0.0,
                    "maxScore": 1.0,
                    "summaryVi": "Chưa thể đánh giá đầu ra.",
                },
            ],
            "actionableTipsVi": ["Kiểm tra lại dấu ngoặc, dấu hai chấm `:` và thụt lề để hết lỗi cú pháp."],
        }

    # 1. Tính chính xác (4.0 điểm)
    if grade_passed:
        correctness_score = 4.0
        correctness_summary = "Chạy mượt không lỗi, vượt qua 100% test case (kể cả test biên)."
    elif total_count and total_count > 0 and passed_count is not None:
        raw_ratio = (passed_count / total_count) * 4.0
        correctness_score = min(3.5, _round_half(raw_ratio))
        correctness_summary = f"Đạt {passed_count}/{total_count} test case, cần rà lại test biên còn thiếu."
        push_tip("Hoàn thiện các test case còn sót (đặc biệt là trường hợp biên) để đạt trọn 4.0/4 điểm.")
    else:
        correctness_score = 1.5
        correctness_summary = "Chưa vượt qua toàn bộ kiểm thử tự động."
        push_tip("Chạy kiểm thử và kiểm tra lại điều kiện biên để đạt 4.0/4 điểm chính xác.")

    # 2. Tư duy Logic & Thuật toán (3.0 điểm)
    logic_score = 3.0
    logic_notes: list[str] = []

    if user_nesting > sol_nesting + 1 and user_nesting >= 3:
        logic_score -= 0.5
        logic_notes.append("lồng nhánh hơi sâu")
        push_tip(
            f"Giảm độ sâu lồng nhau từ {user_nesting} xuống {sol_nesting} tầng bằng `elif` hoặc `return` sớm."
        )

    if _has_redundant_branch(user_tree):
        logic_score -= 0.5
        logic_notes.append("còn nhánh điều kiện thừa")
        push_tip("Bỏ nhánh thừa như `else: pass` hoặc trả về trực tiếp biểu thức boolean.")

    if sol_sloc > 0 and user_sloc > max(int(sol_sloc * 1.8), sol_sloc + 8):
        logic_score -= 0.5
        logic_notes.append("câu lệnh dài hơn mức cần thiết")
        push_tip(f"Thử rút gọn cách xử lý ({user_sloc} dòng so với {sol_sloc} dòng mẫu).")

    if _uses_int_over_div_instead_of_floordiv(user_tree, sol_tree):
        logic_score -= 0.5
        logic_notes.append("có thể dùng toán tử //")
        push_tip("Dùng chia lấy nguyên `//` thay cho `int(a / b)` để rõ nghĩa và chuẩn Python hơn.")
    else:
        missing_algo = [
            (tid, title_vi)
            for tid, _, title_vi, _ in TECHNIQUE_METADATA
            if tid in ("comprehension", "enumerate", "zip", "dict_get", "match_case")
            and tid in sol_tech
            and tid not in user_tech
        ]
        if missing_algo:
            logic_score -= 0.5
            logic_notes.append("chưa tận dụng cấu trúc Pythonic")
            push_tip(f"Áp dụng {missing_algo[0][1]} như lời giải mẫu để thuật toán gọn hơn.")

    if grade_passed:
        logic_score = max(1.0, logic_score)
    else:
        logic_score = max(0.5, logic_score)
    logic_summary = (
        "Cấu trúc rẽ nhánh/vòng lặp gọn gàng, chọn toán tử và thuật toán hợp lý."
        if logic_score >= 3.0
        else "Logic chạy đúng; có thể tối ưu thêm vì " + ", ".join(logic_notes) + "."
    )

    # 3. Phong cách & Code sạch (2.0 điểm)
    style_score = 2.0
    style_notes: list[str] = []

    camel_names = _find_camel_case_names(user_tree)
    if camel_names:
        style_score -= 0.5
        style_notes.append(f"tên biến `{camel_names[0]}` chưa theo snake_case")
        push_tip(f"Đổi tên `{camel_names[0]}` sang chuẩn `snake_case` (dùng gạch dưới `_`).")

    if _has_string_concat(user_tree) and "fstring" in sol_tech and "fstring" not in user_tech:
        style_score -= 0.5
        style_notes.append("đang cộng chuỗi thủ công")
        push_tip("Thay phép ghép chuỗi `+` bằng `f-string` (`f\"...\"`) để code thoáng và dễ đọc hơn.")

    if pep8_hints or _has_cramped_assignment_spacing(user_source):
        style_score -= 0.5
        if pep8_hints:
            style_notes.append("còn vài nhắc nhở PEP 8 nhỏ")
            push_tip(pep8_hints[0]["detailVi"])
        else:
            style_notes.append("khoảng trắng quanh toán tử còn sát")
            push_tip("Thêm khoảng trắng hai bên dấu `=` (ví dụ `tong = a + b`) cho dễ đọc.")

    style_score = max(0.5 if grade_passed else 0.0, style_score)
    style_summary = (
        "Đặt tên snake_case rõ nghĩa, định dạng chuỗi và khoảng trắng sạch chuẩn PEP 8."
        if style_score >= 2.0
        else "Code sạch ở mức khá; lưu ý " + ", ".join(style_notes) + "."
    )

    # 4. Trải nghiệm đầu vào/đầu ra — UX (1.0 điểm)
    ux_score = 1.0
    ux_summary = "Đầu vào và đầu ra trình bày rõ ràng, chuẩn xác."
    if _has_debug_print(user_tree):
        ux_score = 0.5
        ux_summary = "Vẫn còn lệnh `print` debug thừa trong đầu ra."
        push_tip("Xóa các lệnh `print(\"debug...\")` thử nghiệm trước khi hoàn tất bài.")
    elif not strict_stdout and _has_bare_input_calls(user_tree) and not _has_bare_input_calls(sol_tree):
        ux_score = 0.5
        ux_summary = "Hàm `input()` đang bỏ trống lời nhắc cho người dùng."
        push_tip("Thêm lời nhắc tiếng Việt ngắn trong `input(\"...\")` để người dùng dễ thao tác.")

    total = _round_half(correctness_score + logic_score + style_score + ux_score)
    total = max(0.0, min(10.0, total))

    return {
        "total": total,
        "maxTotal": 10.0,
        "dimensions": [
            {
                "id": "correctness",
                "labelVi": "Tính chính xác",
                "score": _round_half(correctness_score),
                "maxScore": 4.0,
                "summaryVi": correctness_summary,
            },
            {
                "id": "logic",
                "labelVi": "Tư duy Logic & Thuật toán",
                "score": _round_half(logic_score),
                "maxScore": 3.0,
                "summaryVi": logic_summary,
            },
            {
                "id": "style",
                "labelVi": "Phong cách & Code sạch",
                "score": _round_half(style_score),
                "maxScore": 2.0,
                "summaryVi": style_summary,
            },
            {
                "id": "ux",
                "labelVi": "Trải nghiệm vào/ra (UX)",
                "score": _round_half(ux_score),
                "maxScore": 1.0,
                "summaryVi": ux_summary,
            },
        ],
        "actionableTipsVi": tips[:3],
    }


def review_code_pythonic(
    user_source: str,
    solution_source: str,
    grade_passed: bool = True,
    strict_stdout: bool = True,
    passed_count: int | None = None,
    total_count: int | None = None,
) -> dict[str, Any]:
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
            "rubricScore": compute_rubric_score(
                user_source=user_source,
                solution_source=solution_source,
                user_tree=None,
                sol_tree=sol_tree,
                user_sloc=user_sloc,
                sol_sloc=sol_sloc,
                user_nesting=0,
                sol_nesting=sol_nesting,
                user_tech={},
                sol_tech=sol_tech,
                pep8_hints=[],
                grade_passed=False,
                strict_stdout=strict_stdout,
                passed_count=passed_count,
                total_count=total_count,
            ),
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
    rubric_score = compute_rubric_score(
        user_source=user_source,
        solution_source=solution_source,
        user_tree=user_tree,
        sol_tree=sol_tree,
        user_sloc=user_sloc,
        sol_sloc=sol_sloc,
        user_nesting=user_nesting,
        sol_nesting=sol_nesting,
        user_tech=user_tech,
        sol_tech=sol_tech,
        pep8_hints=pep8_hints,
        grade_passed=grade_passed,
        strict_stdout=strict_stdout,
        passed_count=passed_count,
        total_count=total_count,
    )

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
        "rubricScore": rubric_score,
    }
