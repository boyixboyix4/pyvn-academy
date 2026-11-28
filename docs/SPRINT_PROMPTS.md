# Bộ Lệnh Thi Công Từng Bước Trong Google Antigravity (Tối Ưu 3 Bể Quota)

## Phân Bổ 3 Bể Quota Độc Lập
- **Bể 1 — Gemini Models (`Neon High/Extra` + `Hydrogen`):** Khởi tạo dự án, lõi Pyodide ES Module Worker, `grader.py`, `tracer.py`, `vi_errors.py`, debug đa file.
- **Bể 2 — Claude & GPT Models (`Opus 5.5` / `Sonnet 5.5`):** Tinh chỉnh UI/UX, viết test Vitest/Playwright, chạy kiểm thử `/browser`, hoặc chạy thế khi bể Gemini chạm trần 5h.
- **Bể 3 — Gemini 4 Argon (`Weekly limit` riêng):** Chuyên trách sinh toàn bộ 73 đơn vị bài học lõi (52 bài + 21 dự án) và M11 ở Giai đoạn 3 qua kỹ năng `/create-python-lesson`.

---

## Chuẩn Bị Trước Khi Chạy (2 Phút)
1. Giải nén thư mục dự án `pyvn-academy` và mở bằng Google Antigravity.
2. Vào `Settings > General > Plan Review Policy` chọn **Request Review (Always Ask)**.
3. Gõ `/skills` trong khung chat Antigravity để xác nhận hệ thống đã nhận diện 2 kỹ năng: `create-python-lesson` và `verify-browser-runtime`.

---

## Giai Đoạn 0 — Khởi Tạo Khung Dự Án & Kiểm Chứng Schema
> **Model khuyên dùng:** `Gemini 4 Neon (High)` hoặc Orchestrator (`Neon High` + `Hydrogen High`)

```text
/plan Khởi tạo dự án Vite + React + TypeScript (strict) + Tailwind CSS + Zod + Vitest + Playwright theo @AGENTS.md và @docs/MASTER_BLUEPRINT.md. Giữ nguyên và tích hợp tệp `src/types/lesson.ts` cùng bài học mẫu `@src/content/modules/m01-basics/m01-l01-intro-print.ts` đã có sẵn. Cấu hình HTTP headers COOP/COEP trong `vite.config.ts` và tệp `public/_headers`. Thiết lập script `npm run test` và placeholder `npm run test:curriculum` (chạy kiểm tra Zod schema trước). Chưa viết logic Pyodide vội.
```

*Sau khi `npm run build && npm run test` xanh hoàn toàn, chạy:*
```text
/compact Giữ lại cấu trúc thư mục, cấu hình Vite COOP/COEP và LessonSpec schema. Chuyển sang Giai đoạn 1 xây dựng lõi Pyodide Worker.
```

---

## Giai Đoạn 1 — Lõi Pyodide 314.x + CodeMirror 6 + Cầu Nối `input()` & Dừng
> **Model khuyên dùng:** Orchestrator (`Gemini 4 Neon Extra/High` + `Gemini 4 Hydrogen High`)

```text
/plan Xây dựng lõi thực thi Python tại `src/workers/pyodide.worker.ts` và hook `usePythonRunner.ts` tuân thủ chặt @.agents/rules/pyodide-worker.md: tải Pyodide 314.x từ jsDelivr trong ES Module Worker (`type: 'module'`), hỗ trợ `input()` đồng bộ tiếng Việt UTF-8 qua SharedArrayBuffer + Atomics.wait (có fallback hộp nhập stdin khi `crossOriginIsolated === false`), patch `time.sleep()` chia lát 50ms, gom batch stdout 40ms (giới hạn 2.000 dòng), ngắt vòng lặp vô hạn bằng `setInterruptBuffer` + `worker.terminate()` respawn sau 1.5s, và dựng trang Playground thử nghiệm với CodeMirror 6 + Terminal.
```

*Kiểm thử thực tế trên trình duyệt (có thể chuyển sang **Bể Claude** nếu bể Gemini gần hết 5h):*
```text
/browser Chạy kỹ năng verify-browser-runtime trên trang Playground cục bộ: xác nhận không lỗi COOP/COEP, test 2 lệnh input() tiếng Việt có dấu liên tiếp, test vòng lặp time.sleep(1), và test dừng vòng lặp while True: print("spam") không làm đơ UI. Chụp ảnh từng kịch bản vào Walkthrough.
```

*Sau khi nghiệm thu xong, chạy:*
```text
/compact Giữ lại API của pyodide.worker.ts và usePythonRunner.ts. Chuyển sang Giai đoạn 2 xây dựng bộ chấm 3 tầng, dịch lỗi tiếng Việt, trực quan hóa và UI học 4 tầng.
```

---

## Giai Đoạn 2 — Bộ Chấm 3 Tầng, Dịch Lỗi Tiếng Việt, Trực Quan Hóa & Giao Diện 4 Tầng
> **Model khuyên dùng:** Orchestrator (`Gemini 4 Neon High` + `Gemini 4 Hydrogen High`) cho lõi Python/grader; chuyển **Bể Claude (`Sonnet 5.5` / `Opus 5.5`)** nếu muốn tinh chỉnh UI/UX cực mượt.

```text
/plan Triển khai 4 mô-đun sư phạm lõi theo @docs/MASTER_BLUEPRINT.md và @.agents/rules/curriculum-pedagogy.md:
1. `grader.py` chạy trong Pyodide Worker (AST check + mock `input()` + `random.seed()` + chạy `pythonAssertCode` có truyền `user_source` và `stdout`).
2. `vi_errors.py` dịch các ngoại lệ Python 3.14 phổ biến sang tiếng Việt 3 phần (Vị trí -> Nguyên nhân -> Gợi ý sửa).
3. `tracer.py` dùng `sys.settrace` (giới hạn 1.000 bước) kèm thanh trượt trực quan hóa biến & ngăn xếp hàm.
4. Giao diện học chia đôi 4 tầng (Lý thuyết + Predict Quiz + Parsons/Faded Parsons có nút chuyển sang tự gõ + CodeMirror 6 + Cây tệp ảo MEMFS/IDBFS + 3 nấc gợi ý + Lưu tiến độ localStorage/IndexedDB).
Đồng thời hoàn thiện script `npm run test:curriculum` chạy kiểm chứng thực sự với bài mẫu `@src/content/modules/m01-basics/m01-l01-intro-print.ts`.
```

*Sau khi `npx tsc --noEmit && npm run test && npm run test:curriculum` xanh toàn bộ, chạy:*
```text
/compact Hệ thống web lõi, bộ chấm grader.py và lệnh npm run test:curriculum đã hoàn tất. Chuyển sang Giai đoạn 3 sinh toàn bộ giáo trình bằng bể Argon.
```

---

## Giai Đoạn 3 — Đốt 100% Bể Quota `Gemini 4 Argon (High)` Sinh Toàn Bộ Giáo Trình
> **Model khuyên dùng:** Chọn **`Gemini 4 Argon (High)`** (bể `Weekly limit` riêng).  
> **Lưu ý quan trọng:** Chỉ sinh từng lô **3–5 bài** (hoặc **1 học phần nhỏ**) và chạy `/compact` sau mỗi lô để Argon luôn giữ độ sắc sảo và không bị trôi ngữ cảnh.

### Mẫu lệnh chạy từng lô (thay `[M1]` và danh sách bài tương ứng theo `docs/MASTER_BLUEPRINT.md`):

```text
Dùng kỹ năng /create-python-lesson và tuân thủ chặt @.agents/rules/curriculum-pedagogy.md để tạo các bài còn lại của Học phần M1 (`m01-basics`):
- m01-l02: Biến & 4 kiểu dữ liệu lõi
- m01-l03: Ép kiểu (type casting)
- m01-l04: Nhập xuất input() & f-strings
- m01-l05: Toán học & thư viện math

Tham khảo chuẩn mực từ `@src/content/modules/m01-basics/m01-l01-intro-print.ts`. Sau khi tạo xong và đăng ký vào `src/content/modules/m01-basics/index.ts`, BẮT BUỘC chạy `npx tsc --noEmit && npm run test:curriculum` và tự sửa mọi lỗi cho đến khi đậu 100%.
```

### Mẫu lệnh sinh Dự án thực chiến (ví dụ P1 & P2 của M1, hoặc từng dự án lớn như P14 Hangman):

```text
Dùng kỹ năng /create-python-lesson để tạo 2 dự án thực chiến của Học phần M1 (`m01-basics`):
- m01-p01: Trò chơi điền từ Madlibs
- m01-p02: Chia hóa đơn quán ăn (Bill Splitter)

Chia yêu cầu trong `promptVi` thành 3–4 mốc kiểm tra tuần tự (Milestone 1 -> N), tạo test case bám sát từng mốc (>= 70% công khai), rồi chạy `npx tsc --noEmit && npm run test:curriculum` xác minh 100% pass.
```

*Lặp lại tương tự cho M2 → M10 (và M11 nếu cần). Xong mỗi học phần, chạy ngay:*
```text
/compact Đã hoàn thành và pass test Học phần M[X]. Chuyển sang biên soạn Học phần M[X+1].
```

---

## Giai Đoạn 4 — Tối Ưu Cache, Trang Tiến Độ & Kiểm Thử E2E Production
> **Model khuyên dùng:** Bể **Gemini Models (`Neon High`)** hoặc **Claude (`Opus 5.5` / `Sonnet 5.5`)**

```text
/plan Hoàn thiện Giai đoạn 4 theo @docs/MASTER_BLUEPRINT.md: cấu hình Service Worker precache cho gói Pyodide WASM, dựng trang Tổng quan tiến độ (hiển thị % hoàn thành 10 học phần lõi, huy hiệu 21 dự án, nút xuất toàn bộ mã dự án thành file .zip), sau đó chạy kiểm thử E2E `/browser` trên bản build production (luồng học viên mới M1 -> tải lại trang giữ tiến độ -> bài đọc/ghi tệp M9 -> PokéAPI M10 -> giao diện di động 390px) và kiểm tra Lighthouse.
```
