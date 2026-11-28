import type { LessonSpec } from '../../../types/lesson';

export const m04L03BreakContinuePass: LessonSpec = {
  id: 'm04-l03-break-continue-pass',
  moduleId: 'm04-loops',
  order: 3,
  titleVi: 'Kiểm soát luồng vòng lặp với break, continue, pass',
  broCodeRef: {
    chapter: 18,
    topic: 'Loop control statements: break, continue, pass',
  },
  estimatedMinutes: 15,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Sử dụng break để thoát khẩn cấp khỏi toàn bộ vòng lặp ngay khi gặp điều kiện dừng.',
    'Sử dụng continue để bỏ qua phần còn lại của lượt lặp hiện tại và chuyển ngay sang lượt kế tiếp.',
    'Sử dụng pass làm câu lệnh giữ chỗ hợp lệ (no-op) trong các khối mã rỗng mà không gây lỗi IndentationError.',
  ],
  conceptMarkdownVi: `### Ba từ khóa điều hướng vòng lặp: \`break\`, \`continue\`, \`pass\`

Trong quá trình lặp, đôi khi bạn muốn thay đổi hành trình mặc định của vòng lặp \`for\` hoặc \`while\`:

1. **\`break\` (Phanh gấp — Thoát hẳn):**
   Kết thúc **toàn bộ vòng lặp** ngay lập tức và nhảy xuống dòng lệnh bên dưới vòng lặp. Thường dùng khi đã tìm thấy mục tiêu hoặc gặp lỗi nguy hiểm cần dừng khẩn cấp.
2. **\`continue\` (Bỏ lượt — Sang lượt kế):**
   Bỏ qua các câu lệnh phía dưới nó trong **lượt hiện tại**, quay lên đầu vòng lặp để chạy **lượt tiếp theo**. Thường dùng để lọc bỏ dữ liệu rỗng hoặc dữ liệu lỗi.
3. **\`pass\` (Giữ chỗ rỗng):**
   Không làm gì cả. Dùng khi cú pháp Python bắt buộc phải có ít nhất 1 câu lệnh thụt lề sau dấu \`:\` (ví dụ nhánh \`if\` đang chờ viết code sau) nhưng bạn chưa muốn thực hiện hành động nào.

\`\`\`python
for ma_kien in ["A1", "RONG", "THU_NGHIEM", "NGUY_HIEM", "B2"]:
    if ma_kien == "RONG":
        continue          # Bỏ qua kiện rỗng, sang kiện kế tiếp
    if ma_kien == "THU_NGHIEM":
        pass              # Giữ chỗ, vẫn chạy tiếp xuống dưới
    if ma_kien == "NGUY_HIEM":
        print("Dừng khẩn cấp!")
        break             # Thoát hẳn vòng lặp (B2 sẽ không được quét)
    print(f"Đóng gói: {ma_kien}")
\`\`\``,
  predictQuiz: {
    code: `for so in range(1, 6):
    if so == 2:
        continue
    if so == 4:
        break
    print(so, end=" ")`,
    options: [
      '1 3 ',
      '1 2 3 ',
      '1 3 5 ',
      '1 3 4 ',
    ],
    correctIndex: 0,
    explanationVi:
      'Với so = 1: in "1 ". Với so = 2: gặp continue nên bỏ qua print, sang lượt 3. Với so = 3: in "3 ". Với so = 4: gặp break nên thoát hẳn vòng lặp (không chạy so = 5). Kết quả in ra là "1 3 ".',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết từ khóa continue, break để bỏ qua số 3 và dừng hẳn vòng lặp khi gặp số 6.',
    blocks: [
      'for so in range(1, 8):',
      '    if so == 3:',
      '        continue',
      '    if so == 6:',
      '        break',
      '    print(so)',
    ],
    distractors: [],
    fadedBlanks: {
      2: 'continue',
      4: 'break',
    },
  },
  codingChallenge: {
    promptVi: `Hệ thống quét kiện hàng tự động trên băng chuyền **Kho Logistics Bắc Ninh** dự kiến kiểm tra \`n\` kiện hàng (đọc từ \`int(input())\`).

Khởi tạo biến đếm \`so_kien_ok = 0\`, sau đó dùng vòng lặp \`for i in range(1, n + 1):\` để đọc mã \`trang_thai = input()\` của từng kiện và xử lý theo 4 quy tắc:
1. Nếu \`trang_thai == "RONG"\`: Dùng **\`continue\`** để bỏ qua kiện rỗng này (không cộng vào \`so_kien_ok\` và không in dòng đóng gói).
2. Nếu \`trang_thai == "NGUY_HIEM"\`: In \`Cảnh báo: Phát hiện hàng nguy hiểm! Dừng băng chuyền.\` rồi dùng **\`break\`** để thoát hẳn vòng lặp ngay lập tức.
3. Nếu \`trang_thai == "THU_NGHIEM"\`: Đặt câu lệnh giữ chỗ **\`pass\`** bên trong nhánh \`if\`, sau đó kiện hàng này vẫn tiếp tục được đóng gói bình thường ở bước 4.
4. Với mọi kiện được đóng gói (bao gồm cả \`"THU_NGHIEM"\` hay \`"BINH_THUONG"\`): Tăng \`so_kien_ok += 1\` và in \`Đã đóng gói kiện #<i>: <trang_thai>\`.
5. Sau khi vòng lặp kết thúc, in dòng tổng kết:
   \`Tổng kiện đóng gói thành công: <so_kien_ok>\``,
    starterFiles: {
      'main.py': `# Băng chuyền quét kiện hàng Kho Logistics Bắc Ninh
n = int(input())
so_kien_ok = 0

# TODO 1: Lặp i từ 1 đến n, mỗi lượt đọc trang_thai = input()
# - Nếu "RONG": continue
# - Nếu "NGUY_HIEM": in cảnh báo rồi break
# - Nếu "THU_NGHIEM": pass
# - Tăng so_kien_ok += 1 và in "Đã đóng gói kiện #<i>: <trang_thai>"

# TODO 2: Ngoài vòng lặp, in "Tổng kiện đóng gói thành công: <so_kien_ok>"
`,
    },
    solutionCode: `# Băng chuyền quét kiện hàng Kho Logistics Bắc Ninh
n = int(input())
so_kien_ok = 0

for i in range(1, n + 1):
    trang_thai = input()
    if trang_thai == "RONG":
        continue
    if trang_thai == "NGUY_HIEM":
        print("Cảnh báo: Phát hiện hàng nguy hiểm! Dừng băng chuyền.")
        break
    if trang_thai == "THU_NGHIEM":
        pass
    so_kien_ok += 1
    print(f"Đã đóng gói kiện #{i}: {trang_thai}")

print(f"Tổng kiện đóng gói thành công: {so_kien_ok}")
`,
    progressiveHintsVi: [
      'Khi gặp trang_thai == "RONG", lệnh continue sẽ nhảy ngay sang kiện tiếp theo nên các dòng so_kien_ok += 1 và print() đặt ở cuối thân vòng lặp sẽ tự động được bỏ qua.',
      'Khi gặp trang_thai == "NGUY_HIEM", hãy in dòng cảnh báo trước rồi mới gọi break. Với nhánh if trang_thai == "THU_NGHIEM": chỉ cần đặt lệnh pass bên trong.',
      'Khung điền khuyết tham khảo:\nn = int(input())\nso_kien_ok = 0\n\nfor i in range(1, n + 1):\n    trang_thai = input()\n    if trang_thai == "RONG":\n        ...\n    if trang_thai == "NGUY_HIEM":\n        print("Cảnh báo: Phát hiện hàng nguy hiểm! Dừng băng chuyền.")\n        ...\n    if trang_thai == "THU_NGHIEM":\n        ...\n    so_kien_ok += 1\n    print(f"Đã đóng gói kiện #{i}: {trang_thai}")\n\nprint(f"Tổng kiện đóng gói thành công: {so_kien_ok}")',
    ],
    astRules: {
      mustUseNodes: ['Assign', 'Call', 'For', 'If', 'Break', 'Continue', 'Pass'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-skip-empty-with-continue',
        descriptionVi: 'Bỏ qua kiện "RONG" bằng continue và xử lý bình thường kiện "THU_NGHIEM" có pass',
        isHidden: false,
        stdinLines: ['4', 'BINH_THUONG', 'RONG', 'THU_NGHIEM', 'BINH_THUONG'],
        expectedStdoutContains: [
          'Đã đóng gói kiện #1: BINH_THUONG',
          'Đã đóng gói kiện #3: THU_NGHIEM',
          'Đã đóng gói kiện #4: BINH_THUONG',
          'Tổng kiện đóng gói thành công: 3',
        ],
        pythonAssertCode: `assert "kiện #2" not in stdout, "Kiện #2 là RONG nên phải bị bỏ qua bởi continue."`,
      },
      {
        id: 'tc-02-emergency-stop-with-break',
        descriptionVi: 'Dừng khẩn cấp bằng break khi gặp kiện "NGUY_HIEM" ở vị trí #2 (không đọc kiện #3)',
        isHidden: false,
        stdinLines: ['3', 'BINH_THUONG', 'NGUY_HIEM', 'BINH_THUONG'],
        expectedStdoutContains: [
          'Đã đóng gói kiện #1: BINH_THUONG',
          'Cảnh báo: Phát hiện hàng nguy hiểm! Dừng băng chuyền.',
          'Tổng kiện đóng gói thành công: 1',
        ],
        pythonAssertCode: `assert "kiện #3" not in stdout, "Khi gặp NGUY_HIEM ở kiện #2, vòng lặp phải dừng ngay bằng break."`,
      },
      {
        id: 'tc-03-all-empty-edge',
        descriptionVi: 'Trường hợp biên: toàn bộ 2 kiện đều là "RONG" trả về tổng 0 kiện thành công',
        isHidden: false,
        stdinLines: ['2', 'RONG', 'RONG'],
        expectedStdoutContains: ['Tổng kiện đóng gói thành công: 0'],
      },
      {
        id: 'tc-04-immediate-danger-first-item',
        descriptionVi: 'Trường hợp biên: gặp ngay "NGUY_HIEM" ở kiện #1 dừng băng chuyền với 0 kiện đóng gói',
        isHidden: false,
        stdinLines: ['3', 'NGUY_HIEM', 'BINH_THUONG', 'BINH_THUONG'],
        expectedStdoutContains: [
          'Cảnh báo: Phát hiện hàng nguy hiểm! Dừng băng chuyền.',
          'Tổng kiện đóng gói thành công: 0',
        ],
      },
      {
        id: 'tc-05-hidden-mixed-conveyor',
        descriptionVi: 'Kiểm tra ẩn kết hợp RONG, THU_NGHIEM, BINH_THUONG và NGUY_HIEM trên 5 kiện',
        isHidden: true,
        stdinLines: ['5', 'RONG', 'THU_NGHIEM', 'BINH_THUONG', 'NGUY_HIEM', 'BINH_THUONG'],
        expectedStdoutContains: [
          'Đã đóng gói kiện #2: THU_NGHIEM',
          'Đã đóng gói kiện #3: BINH_THUONG',
          'Cảnh báo: Phát hiện hàng nguy hiểm! Dừng băng chuyền.',
          'Tổng kiện đóng gói thành công: 2',
        ],
      },
    ],
  },
};

export default m04L03BreakContinuePass;
