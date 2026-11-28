"""Bản địa hóa lỗi Python 3.14 sang tiếng Việt 3 phần:
Vị trí lỗi -> Nguyên nhân -> Gợi ý sửa.
"""

from __future__ import annotations

import re
import traceback
from typing import Any


def _extract_line_number(exc: BaseException) -> tuple[int | None, str | None]:
    """Trích xuất số dòng và tên hàm trong tệp main.py từ ngoại lệ hoặc traceback."""
    if isinstance(exc, SyntaxError) and exc.lineno is not None:
        return int(exc.lineno), None

    tb = exc.__traceback__
    last_line: int | None = None
    last_func: str | None = None
    while tb is not None:
        frame = tb.tb_frame
        filename = frame.f_code.co_filename
        if filename in ("main.py", "<string>", "<user_code>"):
            last_line = tb.tb_lineno
            func_name = frame.f_code.co_name
            last_func = None if func_name == "<module>" else func_name
        tb = tb.tb_next
    return last_line, last_func


def _extract_source_line(source: str, lineno: int | None) -> str:
    if not source or lineno is None or lineno < 1:
        return ""
    lines = source.splitlines()
    if lineno <= len(lines):
        return lines[lineno - 1].strip()
    return ""


def _extract_did_you_mean(raw_msg: str) -> str | None:
    match = re.search(r"Did you mean: '([^']+)'\?", raw_msg)
    if match:
        return match.group(1)
    return None


def translate_exception(exc: BaseException, source: str = "") -> dict[str, Any]:
    """Dịch ngoại lệ Python sang cấu trúc tiếng Việt 3 phần."""
    error_type = type(exc).__name__
    raw_msg = str(exc)
    lineno, func_name = _extract_line_number(exc)
    source_line = _extract_source_line(source, lineno)
    did_you_mean = _extract_did_you_mean(raw_msg)

    if lineno is not None:
        if func_name:
            location_vi = f"Dòng {lineno} trong hàm `{func_name}()`"
        else:
            location_vi = f"Dòng {lineno} (tệp main.py)"
        if source_line:
            location_vi += f": `{source_line}`"
    else:
        location_vi = "Trong mã nguồn chính (main.py)"

    cause_vi = ""
    suggestion_vi = ""

    if isinstance(exc, IndentationError):
        if isinstance(exc, TabError):
            cause_vi = (
                "Bạn đang trộn lẫn ký tự Tab và dấu cách (Space) khi thụt lề."
            )
            suggestion_vi = (
                "Hãy dùng thống nhất 4 dấu cách cho mỗi cấp thụt lề theo chuẩn PEP 8."
            )
        else:
            cause_vi = (
                "Lỗi thụt lề (IndentationError): số khoảng trắng ở đầu dòng không khớp với khối lệnh xung quanh."
            )
            suggestion_vi = (
                "Kiểm tra lại các dòng sau dấu `:` (như `if`, `for`, `while`, `def`) xem đã thụt vào đúng 4 dấu cách chưa, và không thụt lề thừa ở dòng ngoài khối."
            )
    elif isinstance(exc, SyntaxError):
        lower_msg = raw_msg.lower()
        if "expected ':'" in lower_msg:
            cause_vi = "Thiếu dấu hai chấm `:` ở cuối dòng khai báo khối lệnh."
            suggestion_vi = (
                "Thêm dấu `:` vào cuối dòng `if`, `elif`, `else`, `for`, `while`, `def`, `class` hoặc `match`/`case`."
            )
        elif "was never closed" in lower_msg or "unterminated string" in lower_msg:
            cause_vi = "Có cặp dấu ngoặc `()`, `[]`, `{}` hoặc dấu nháy chuỗi `\"...\"` / `'...'` mở ra nhưng chưa được đóng."
            suggestion_vi = (
                "Kiểm tra lại dòng báo lỗi và dòng ngay phía trên để bổ sung dấu đóng ngoặc hoặc dấu nháy còn thiếu."
            )
        elif "maybe you meant '=='" in lower_msg:
            cause_vi = "Bạn đang dùng dấu gán `=` bên trong biểu thức điều kiện thay vì toán tử so sánh bằng `==`."
            suggestion_vi = "Đổi `=` thành `==` để so sánh hai giá trị."
        else:
            cause_vi = (
                f"Lỗi cú pháp (SyntaxError): Python không thể phân tích câu lệnh này ({raw_msg})."
            )
            suggestion_vi = (
                "Kiểm tra chính tả từ khóa, dấu ngoặc, dấu phẩy ngăn cách tham số và dấu hai chấm `:` ở dòng này hoặc dòng liền trước."
            )
    elif isinstance(exc, NameError):
        name_match = re.search(r"name '([^']+)' is not defined", raw_msg)
        var_name = name_match.group(1) if name_match else "biến/hàm"
        cause_vi = (
            f"Tên `{var_name}` chưa được định nghĩa trước khi sử dụng (hoặc bị gõ sai chính tả)."
        )
        if did_you_mean:
            suggestion_vi = (
                f"Python 3.14 gợi ý: có phải bạn định viết `{did_you_mean}` không? Hãy kiểm tra lại chữ hoa/thường và đảm bảo biến đã được gán giá trị trước dòng này."
            )
        else:
            suggestion_vi = (
                f"Đảm bảo bạn đã khai báo `{var_name} = ...` trước khi dùng, hoặc bọc trong dấu ngoặc kép `\"{var_name}\"` nếu đó là chuỗi văn bản."
            )
    elif isinstance(exc, TypeError):
        lower_msg = raw_msg.lower()
        if "can only concatenate str" in lower_msg or "unsupported operand type" in lower_msg:
            cause_vi = (
                "Bạn đang kết hợp hai kiểu dữ liệu không tương thích (ví dụ cộng chuỗi `str` với số `int`/`float`)."
            )
            suggestion_vi = (
                "Hãy ép kiểu rõ ràng bằng `str(...)`, `int(...)`, `float(...)`, hoặc dùng f-string `f\"...{bien}...\"` khi ghép chuỗi."
            )
        elif "is not callable" in lower_msg:
            cause_vi = "Bạn đang gọi một giá trị không phải hàm bằng cặp dấu ngoặc `()`."
            suggestion_vi = (
                "Kiểm tra xem bạn có vô tình đặt tên biến trùng với tên hàm (ví dụ `print = ...` hay `str = ...`) hoặc gõ nhầm ngoặc `()` thay vì `[]` không."
            )
        elif "is not subscriptable" in lower_msg:
            cause_vi = "Kiểu dữ liệu này (như `int`, `float`, `None`) không hỗ trợ lấy phần tử bằng dấu ngoặc vuông `[...]`."
            suggestion_vi = (
                "Kiểm tra lại kiểu dữ liệu của biến trước khi dùng chỉ mục `[i]` — chỉ chuỗi, danh sách, tuple hoặc từ điển mới dùng được `[...]`."
            )
        elif "missing" in lower_msg and "positional argument" in lower_msg:
            cause_vi = "Bạn gọi hàm nhưng truyền thiếu tham số bắt buộc."
            suggestion_vi = (
                "Xem lại định nghĩa hàm `def ...(...)` và truyền đủ số lượng đối số cần thiết."
            )
        else:
            cause_vi = f"Lỗi kiểu dữ liệu (TypeError): thao tác không hợp lệ với kiểu giá trị hiện tại ({raw_msg})."
            suggestion_vi = (
                "Dùng `type(bien)` hoặc trình trực quan hóa để kiểm tra kiểu dữ liệu thực tế của các biến đang tham gia phép toán."
            )
    elif isinstance(exc, ValueError):
        if "invalid literal for int()" in raw_msg or "could not convert string to float" in raw_msg:
            cause_vi = (
                "Không thể ép chuỗi sang số vì nội dung chuỗi không phải chữ số hợp lệ (ví dụ có chữ cái hoặc khoảng trắng thừa)."
            )
            suggestion_vi = (
                "Kiểm tra lại dữ liệu đầu vào trước khi gọi `int()` / `float()`, hoặc bọc trong `try...except ValueError:` để xử lý an toàn."
            )
        else:
            cause_vi = f"Lỗi giá trị (ValueError): đúng kiểu dữ liệu nhưng giá trị không hợp lệ ({raw_msg})."
            suggestion_vi = (
                "Kiểm tra miền giá trị hợp lệ của đối số truyền vào (ví dụ số không âm, chuỗi không rỗng, số lượng phần tử khi giải nén)."
            )
    elif isinstance(exc, IndexError):
        cause_vi = (
            "Chỉ mục (index) vượt quá phạm vi của danh sách/chuỗi/tuple. Nhớ rằng Python đánh số từ `0` đến `len(x) - 1`."
        )
        suggestion_vi = (
            "Kiểm tra điều kiện vòng lặp (tránh lỗi off-by-one với `range(len(ds))`) và đảm bảo danh sách không rỗng trước khi truy cập phần tử."
        )
    elif isinstance(exc, KeyError):
        cause_vi = f"Khóa {raw_msg} không tồn tại trong từ điển (`dict`)."
        suggestion_vi = (
            "Kiểm tra chính tả tên khóa (phân biệt hoa/thường), kiểm tra `if key in my_dict:`, hoặc dùng `my_dict.get(key, gia_tri_mac_dinh)` để tránh lỗi."
        )
    elif isinstance(exc, ZeroDivisionError):
        cause_vi = "Bạn đang thực hiện phép chia (`/`, `//` hoặc `%`) cho số `0`."
        suggestion_vi = (
            "Kiểm tra điều kiện `if mau_so != 0:` trước khi chia để xử lý trường hợp mẫu số bằng 0."
        )
    elif isinstance(exc, AttributeError):
        attr_match = re.search(r"'([^']+)' object has no attribute '([^']+)'", raw_msg)
        if attr_match:
            obj_type, attr_name = attr_match.group(1), attr_match.group(2)
            cause_vi = f"Đối tượng kiểu `{obj_type}` không có thuộc tính hoặc phương thức tên `.{attr_name}`."
        else:
            cause_vi = f"Đối tượng không có thuộc tính hoặc phương thức được gọi ({raw_msg})."
        if did_you_mean:
            suggestion_vi = f"Python 3.14 gợi ý: có phải bạn muốn gọi `.{did_you_mean}` không?"
        else:
            suggestion_vi = (
                "Kiểm tra lại tên phương thức và kiểu dữ liệu thực tế của biến (ví dụ biến có đang là `None` hay sai kiểu không)."
            )
    elif isinstance(exc, FileNotFoundError):
        cause_vi = f"Không tìm thấy tệp tin tại đường dẫn yêu cầu ({raw_msg})."
        suggestion_vi = (
            "Kiểm tra chính xác tên tệp trong Cây tệp ảo, đảm bảo tệp đã được tạo trước khi mở ở chế độ đọc (`'r'`), hoặc kiểm tra bằng `Path(...).exists()`."
        )
    elif isinstance(exc, RecursionError):
        cause_vi = (
            "Hàm gọi đệ quy quá sâu (vượt giới hạn ngăn xếp của Python) do thiếu điều kiện dừng hoặc điều kiện dừng không bao giờ đạt được."
        )
        suggestion_vi = (
            "Bổ sung điều kiện cơ sở (base case) và đảm bảo mỗi lần gọi đệ quy tiến gần hơn tới điều kiện dừng."
        )
    elif isinstance(exc, AssertionError):
        cause_vi = (
            f"Kiểm tra điều kiện `assert` không đạt: {raw_msg}"
            if raw_msg
            else "Biểu thức trong lệnh `assert` trả về `False`."
        )
        suggestion_vi = "Đối chiếu kết quả thực tế với điều kiện kỳ vọng trong bài tập."
    elif isinstance(exc, EOFError):
        cause_vi = "Chương trình gọi `input()` nhưng không còn dữ liệu đầu vào để đọc."
        suggestion_vi = (
            "Đảm bảo bạn đã nhập đủ số dòng tương ứng với từng lệnh `input()` trong chương trình."
        )
    else:
        cause_vi = f"Phát sinh ngoại lệ `{error_type}`: {raw_msg}"
        suggestion_vi = (
            "Đọc kỹ vị trí dòng bị lỗi và kiểm tra giá trị các biến bằng thanh trực quan hóa từng bước."
        )

    tb_text = "".join(traceback.format_exception(type(exc), exc, exc.__traceback__))

    return {
        "errorType": error_type,
        "line": lineno,
        "locationVi": location_vi,
        "causeVi": cause_vi,
        "suggestionVi": suggestion_vi,
        "rawMessage": raw_msg,
        "traceback": tb_text,
    }


def format_vi_error_text(info: dict[str, Any]) -> str:
    """Định dạng lỗi tiếng Việt 3 phần để hiển thị gọn trên Terminal."""
    return (
        f"[{info['errorType']}]\n"
        f"• Vị trí lỗi: {info['locationVi']}\n"
        f"• Nguyên nhân: {info['causeVi']}\n"
        f"• Gợi ý sửa: {info['suggestionVi']}\n"
    )
