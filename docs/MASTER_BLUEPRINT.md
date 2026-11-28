# Bản Thiết Kế Tổng Thể Khóa Học Python Cơ Bản Chuẩn Hóa (PyVN Academy) & Kiến Trúc Web Tương Tác Với Google Antigravity

## Tổng Quan Kiến Trúc & Sư Phạm
- **Mục tiêu:** Xây dựng nền tảng web dạy lập trình Python 3.14 cơ bản tiếng Việt hoàn toàn tương tác trên trình duyệt, lấy cảm hứng từ nhịp độ "học ngắn — làm ngay" của khóa *Python Full Course for free (2024)* (Bro Code), tái cấu trúc thành **10 học phần lõi (52 bài học + 21 dự án = 73 đơn vị tương tác chạy 100% trên trình duyệt)** và **1 nhánh mở rộng giao diện M11**.
- **6 bổ sung sư phạm trọng yếu (chuẩn 2026):** Gỡ lỗi (`sys.settrace`), kiểm thử đơn vị (`assert`/`unittest`), Type Hints, biểu thức chính quy (`re`), chuẩn mã sạch PEP 8, và nhóm lệnh `break`/`continue`/`pass`.
- **Chiến lược bản quyền:** Tuyệt đối không sao chép nguyên văn kịch bản, phụ đề hay mã ví dụ đặc trưng từ video Bro Code. Toàn bộ nội dung tiếng Việt, ngữ cảnh đời sống Việt Nam, bài tập Parsons và bộ test case được biên soạn nguyên bản.
- **Tech Stack chuẩn 2026:** React + TypeScript (strict) + Vite + Tailwind CSS + Zod + **CodeMirror 6** (`@codemirror/lang-python`, nhẹ hơn nhiều so với Monaco Editor) + **Pyodide 314.0.x** (CPython 3.14.2 WebAssembly) chạy trong **ES Module Web Worker** (`{ type: 'module' }`). Chi phí vận hành mỗi lượt chạy mã = 0.

---

## 1. Bản Đồ Chương Trình Chuẩn Hóa (10 Học Phần Lõi + Nhánh Mở Rộng M11)

| Học phần (Module) | `moduleId` gợi ý | Danh mục bài học & Ánh xạ lộ trình | Bổ sung sư phạm (2026) | Dự án thực hành (100% Web) | Yêu cầu kỹ thuật trình duyệt (`runtimeRequirements`) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **M1. Nhập môn & Khởi chạy** *(5 bài • 2 dự án)* | `m01-basics` | (1) Giới thiệu & `print()` (#1), (2) Biến & 4 kiểu dữ liệu lõi (`str`, `int`, `float`, `bool`) (#2), (3) Ép kiểu (#3), (4) `input()` & f-strings (#4), (5) Toán học & `math` (#6) | Mô hình gán biến (`=` là gán nhãn); nhận diện `ValueError` khi ép kiểu | **P1.** Trò chơi điền từ Madlibs (#5)<br>**P2.** Chia hóa đơn quán ăn (Bill Splitter) | `core`, `stdin_sync` (SharedArrayBuffer) |
| **M2. Rẽ nhánh & Tư duy Logic** *(4 bài • 2 dự án)* | `m02-conditionals` | (1) `if`/`elif`/`else` & toán tử so sánh (#7), (2) Toán tử logic (`and`, `or`, `not`) (#11), (3) Biểu thức điều kiện ternary (#12), (4) Đưa `match-case` (#38) lên sớm ngay sau `if` | Phân biệt `=` và `==`; truthy/falsy; bẫy nhánh điều kiện | **P3.** Máy tính cầm tay (#8)<br>**P4.** Bộ chuyển đổi đơn vị đa năng (Cân nặng & Nhiệt độ #9–#10) | `core`, `stdin_sync` (mock nhiều kịch bản `input()`) |
| **M3. Xử lý Chuỗi & Định dạng** *(3 bài • 1 dự án)* | `m03-strings` | (1) Phương thức chuỗi (`strip`, `lower`, `find`, `replace`, `split`) (#13), (2) Indexing & slicing (#14), (3) Format specifiers & f-strings nâng cao (#15) | Tính bất biến chuỗi (immutability); dấu nháy lồng nhau chuẩn PEP 701 | **P5.** Trích xuất & kiểm tra Email hợp lệ | `core`, `stdin_sync` (AST + `assert`) |
| **M4. Vòng lặp & Kiểm soát luồng** *(4 bài • 2 dự án)* | `m04-loops` | (1) Vòng lặp `while` & xác thực đầu vào (#16), (2) Vòng lặp `for` & `range()` (#18), (3) `break`, `continue`, `pass`, (4) Vòng lặp lồng nhau (#20) | Phòng tránh lỗi off-by-one và phát hiện vòng lặp vô hạn | **P6.** Máy tính lãi kép tiết kiệm (#17)<br>**P7.** Đồng hồ đếm ngược (#19) | `core`, `stdin_sync`, `sleep_async` (monkeypatch `time.sleep` cắt lát 50ms) |
| **M5. Cấu trúc dữ liệu & Ngẫu nhiên** *(6 bài • 4 dự án)* | `m05-data-structures` | (1) `list`, `set`, `tuple` (#21), (2) Danh sách 2 chiều (#23), (3) Từ điển `dict` (#25), (4) Iterables, `enumerate` & `zip` (#35), (5) Toán tử `in`/`not in` (#36), (6) Thư viện `random` (#27) | Mutable vs immutable; minh họa bẫy tham chiếu (pointer aliasing) bằng bộ trực quan hóa | **P8.** Giỏ hàng siêu thị (#22)<br>**P9.** Đố vui trắc nghiệm (#24)<br>**P10.** Quầy đặt món (#26)<br>**P11.** Đoán số & Oẳn tù tì (#28–#30) | `core`, `stdin_sync` (cố định `random.seed()` trong unit test) |
| **M6. Hàm, Mô-đun & Gỡ lỗi** *(8 bài • 3 dự án)* | `m06-functions-debugging` | (1) Hàm `def`, `return` (#31), (2) Tham số mặc định & từ khóa (#32–#33), (3) `*args` & `**kwargs` (#34), (4) Mô-đun `import` (#39), (5) Phạm vi LEGB (#40), (6) `if __name__ == '__main__':` (#41), (7) Gỡ lỗi (`sys.settrace`) & Kiểm thử (`assert`), (8) Type Hints & PEP 8 | Kiểm thử đơn vị sớm và chú thích kiểu chuẩn hiện đại | **P12.** Ứng dụng Ngân hàng CLI (#42)<br>**P13.** Mã hóa văn bản / Caesar Cipher (#44)<br>**P14.** Trò chơi Hangman chia 3 mốc (#45; Slot Machine làm thử thách phụ) | `core`, `stdin_sync`, `vfs_memfs` (trình soạn thảo đa tệp trên MEMFS để `import` mô-đun) |
| **M7. Lập trình Pythonic Trung cấp** *(4 bài • 1 dự án)* | `m07-pythonic` | (1) List Comprehensions (#37), (2) Dict & Set Comprehensions, (3) `lambda` & `sorted(key=...)`, (4) Nhận diện `dataclasses` | Khôi phục nhánh lập trình hàm tinh gọn | **P15.** Phân tích bảng điểm & lọc dữ liệu học sinh bằng Comprehension + `sorted` | `core` (AST grader kiểm tra bắt buộc dùng comprehension) |
| **M8. Lập trình Hướng đối tượng (OOP)** *(8 bài • 2 dự án)* | `m08-oop` | Tinh gọn 12 bài (#46–#57) thành 8 bài: (1) Class & Object (`__init__`), (2) Biến lớp vs biến thể hiện, (3) Kế thừa & `super()`, (4) Đa hình & Duck Typing, (5) Static & Class methods, (6) Magic methods (`__str__`, `__eq__`), (7) `@property`, (8) Decorators cơ bản | Mô hình tư duy Class = bản vẽ, Object = thực thể; lấp khoảng trống 0 dự án OOP | **P16.** Quản lý Ngân sách Cá nhân (Budget App)<br>**P17.** Quản lý Nhân vật RPG / Thư viện sách | `core` (chấm bằng khởi tạo instance & kiểm tra thuộc tính/phương thức) |
| **M9. Ngoại lệ, Tệp tin & Dữ liệu thực** *(6 bài • 2 dự án)* | `m09-files-exceptions` | (1) Ngoại lệ (`try`/`except`/`else`/`finally`, `raise`) (#58), (2) Đường dẫn `pathlib.Path` (#59), (3) Ghi tệp `.txt`/`.json`/`.csv` (#60), (4) Đọc tệp chuẩn `encoding="utf-8"` (#61), (5) Ngày giờ `datetime` (#62), (6) Biểu thức chính quy `re` | Bắt nhiều lỗi PEP 758; tránh `return`/`break` trong `finally` (PEP 765); rèn `encoding="utf-8"` | **P18.** Nhật ký Chi tiêu lưu JSON/CSV bền vững<br>**P19.** Đồng hồ Báo thức Web (#63) | `core`, `vfs_idbfs` (`autoPersist: true`), `web_audio` (thay `pygame.mixer` bằng Web Audio API) |
| **M10. Bất đồng bộ, API & Bước ra Thế giới thực** *(4 bài • 2 dự án)* | `m10-async-api` | (1) `asyncio` & mô phỏng trực quan `threading` (#64), (2) Gọi REST API & JSON (`requests`, HTTP status) (#65), (3) Cài đặt Python 3.14/3.15 cục bộ, `venv` & `pip`/`uv`, (4) Làm quen linter `ruff` | Chuyển tiếp mượt từ trình duyệt sang môi trường làm việc thực tế | **P20.** Tra cứu Pokédex trực tiếp từ PokéAPI (#65)<br>**P21.** Dự báo Thời tiết API (Mock/Proxy JSON chuẩn) | `core`, `http_fetch` (`runPythonAsync()`, `urllib3 >= 2.5.0`/`pyfetch`, không lộ API key) |
| **M11. Nhánh Mở rộng: Giao diện & Ứng dụng Thực chiến** *(Tùy chọn)* | `m11-gui-track` | Ánh xạ 12 bài PyQt5 (#66–#77) thành 2 nhánh: **Nhánh A (Web UI)** dùng Python điều khiển HTML/DOM qua FFI của Pyodide; **Nhánh B (Cục bộ)** hướng dẫn cài PyQt5 và tải mã khung về máy | Giải quyết triệt để nút thắt Desktop PyQt5 trên trình duyệt | **P22.** Bộ 3 ứng dụng giao diện: Đồng hồ số (#75), Đồng hồ bấm giờ (#76), Ứng dụng Thời tiết đồ họa (#77) | `core`, `http_fetch`, FFI DOM Sandbox |

---

## 2. Khoa Học Sư Phạm 4 Tầng & Cơ Chế Chống "Tutorial Hell"

1. **Tầng 1 — Lý thuyết vi mô & Dự đoán đầu ra:** `conceptMarkdownVi` dưới 350 từ kèm ví dụ chạy được + `predictQuiz` MCQ phơi bày sớm 3 nhóm ngộ nhận (cú pháp, khái niệm, chiến lược).
2. **Tầng 2 — Xếp khối Parsons / Faded Parsons:**
   - M1–M3: Parsons thuần 3–8 dòng, `distractors: []` (0 dòng gây nhiễu).
   - M4–M10: Faded Parsons (`fadedBlanks` điền khuyết biểu thức/điều kiện).
   - Luôn có nút **"Chuyển sang tự gõ mã"** để tránh hiệu ứng đảo ngược chuyên môn.
3. **Tầng 3 — Gõ mã chấm tự động & Gợi ý 3 nấc:**
   - Giao diện chia đôi: Đề bài & test case công khai (>= 70% `isHidden: false`) bên trái; CodeMirror 6 & Terminal bên phải.
   - 3 nấc gợi ý tăng dần: Tư duy → Cú pháp → Khung điền khuyết `...` (không dán nguyên `solutionCode`).
4. **Tầng 4 — Dự án thực chiến:** Chia thành 3–5 mốc kiểm tra tuần tự (Milestone 1 → N) kèm nút xuất tệp `.py`/`.zip`.
5. **Bản địa hóa lỗi tiếng Việt (`vi_errors.py`) & Trực quan hóa (`tracer.py`):**
   - Kết hợp thông báo lỗi giàu gợi ý của CPython 3.14 với bộ dịch 3 phần: *Vị trí lỗi → Nguyên nhân tiếng Việt dễ hiểu → Gợi ý cách sửa* cho các lỗi phổ biến (`SyntaxError`, `IndentationError`, `NameError`, `TypeError`, `ValueError`, `IndexError`, `KeyError`, `ZeroDivisionError`, `AttributeError`, `FileNotFoundError`, `RecursionError`).
   - Trực quan hóa thực thi từng bước bằng `sys.settrace` nội bộ (giới hạn an toàn `1.000` bước) ghi nhận số dòng, biến cục bộ/toàn cục, call stack và `stdout` tích lũy.

---

## 3. Kiến Trúc Kỹ Thuật 3 Vùng & 5 Bài Toán Cốt Lõi

1. **Main UI Thread:** CodeMirror 6, Terminal + ô nhập `input()`, Parsons Drag-and-Drop, thanh trượt trực quan hóa `sys.settrace`, cây tệp ảo.
2. **Sync Bridge & Fallback:**
   - Kênh chính (`self.crossOriginIsolated === true`): `SharedArrayBuffer` (`Int32Array` + UTF-8 buffer) + `Atomics.wait()`/`Atomics.notify()` + `interruptBuffer`.
   - Kênh dự phòng (`false`, ví dụ Safari thiếu COEP `credentialless`): Service Worker `sync-message` hoặc hộp nhập sẵn `stdin` thân thiện.
3. **ES Module Web Worker (`src/workers/pyodide.worker.ts`):**
   - Khởi tạo `{ type: 'module' }`, tải Pyodide 314.0.x (CPython 3.14.2).
   - Vá `time.sleep()` bằng vòng lặp cắt lát `50ms` gọi `Atomics.wait(..., 50)` xen kẽ `pyodide.checkInterrupt()`.
   - Gom batch `stdout` xả mỗi `40ms`, giới hạn `2.000` dòng/lượt.
   - Nút Dừng gửi `SIGINT = 2` vào `interruptBuffer`; nếu không phản hồi sau `1.500ms` thì gọi `worker.terminate()` và tự khởi tạo lại Worker sạch.
   - `MEMFS` cho bài tập ngắn, `IDBFS` (`autoPersist: true`) cho dự án lưu bền vững.
   - `grader.py` 3 tầng: (1) AST check (`ast.parse`), (2) Behavioral check (`StringIO` + `unittest.mock.patch('builtins.input')` + `random.seed()`), (3) `pythonAssertCode` & sơ kiểm PEP 8.
4. **Headers:** `Cross-Origin-Opener-Policy: same-origin` và `Cross-Origin-Embedder-Policy: credentialless` trong `vite.config.ts` và tệp `_headers` production.

---

## 4. Lộ Trình Thi Công 5 Giai Đoạn (Sprint Playbook)
- **Giai đoạn 0:** Khởi tạo Vite + React + TypeScript (strict) + Tailwind + Zod + Vitest + Playwright, `src/types/lesson.ts`, cấu hình COOP/COEP headers.
- **Giai đoạn 1:** Xây `pyodide.worker.ts` + `usePythonRunner.ts` + Playground CodeMirror 6 + Terminal, xác minh `/browser` với `input()` tiếng Việt, `time.sleep()`, và dừng `while True`.
- **Giai đoạn 2:** Xây `grader.py`, `vi_errors.py`, `tracer.py`, giao diện học 4 tầng (Predict Quiz, Parsons/Faded Parsons, CodeMirror 6, MEMFS/IDBFS, 3 nấc gợi ý, lưu tiến độ `localStorage`/`IndexedDB`) và lệnh `npm run test:curriculum`.
- **Giai đoạn 3:** Sinh toàn bộ 10 học phần lõi (52 bài + 21 dự án) và M11 theo từng lô nhỏ bằng kỹ năng `/create-python-lesson`, tự động nghiệm thu qua `npm run test:curriculum`.
- **Giai đoạn 4:** Cấu hình Service Worker precache Pyodide WASM, trang Tổng quan tiến độ + xuất `.zip`, kiểm thử E2E toàn trình và audit Lighthouse bằng `/browser`.
