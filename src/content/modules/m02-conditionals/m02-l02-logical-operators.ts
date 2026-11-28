import type { LessonSpec } from '../../../types/lesson';

export const m02L02LogicalOperators: LessonSpec = {
  id: 'm02-l02-logical-operators',
  moduleId: 'm02-conditionals',
  order: 2,
  titleVi: 'Toán tử logic (and, or, not) & Truthy/Falsy',
  broCodeRef: {
    chapter: 11,
    topic: 'Logical operators (and, or, not)',
  },
  estimatedMinutes: 15,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Kết hợp nhiều điều kiện so sánh bằng 3 toán tử logic: and (và), or (hoặc), not (phủ định).',
    'Hiểu khái niệm Truthy / Falsy trong Python khi đặt một giá trị đứng độc lập trong điều kiện if.',
    'Phòng tránh lỗi kinh điển khi viết gộp điều kiện or (ví dụ: x == "A" or "B" luôn đúng).',
  ],
  conceptMarkdownVi: `### 1. Ba toán tử logic: \`and\`, \`or\`, \`not\`

Khi một quyết định phụ thuộc vào nhiều điều kiện cùng lúc, ta ghép chúng bằng:
- **\`and\` (Và):** Chỉ trả về \`True\` khi **tất cả** các vế đều đúng.
- **\`or\` (Hoặc):** Trả về \`True\` khi có **ít nhất một** vế đúng.
- **\`not\` (Phủ định):** Đảo ngược \`True\` thành \`False\` và ngược lại. Thứ tự ưu tiên: \`not\` $\\rightarrow$ \`and\` $\\rightarrow$ \`or\` (nên dùng ngoặc tròn \`(...)\` khi kết hợp cả \`and\` lẫn \`or\`).

### 2. Quy tắc Truthy / Falsy & Bẫy gộp \`or\`

Trong Python, mọi giá trị đều có tính đúng/sai ngầm định:
- **Falsy (coi như \`False\`):** Số \`0\`, \`0.0\`, chuỗi rỗng \`""\`, \`None\`.
- **Truthy (coi như \`True\`):** Mọi số khác \`0\` và mọi chuỗi không rỗng.

> **Cảnh báo bẫy:** Không bao giờ viết \`if thanh_pho == "Hà Nội" or "Đà Nẵng":\`. Vì chuỗi \`"Đà Nẵng"\` không rỗng (Truthy), điều kiện này sẽ **luôn luôn đúng** với mọi giá trị! Phải viết đầy đủ hai phép so sánh: \`if thanh_pho == "Hà Nội" or thanh_pho == "Đà Nẵng":\`.

\`\`\`python
tong_don = int(input())
la_vip = input()  # "co" hoac "khong"

if tong_don >= 300000 or (tong_don >= 150000 and la_vip == "co"):
    print("Được miễn phí giao hàng!")
else:
    print("Phí giao hàng: 25000 VNĐ")
\`\`\``,
  predictQuiz: {
    code: `khu_vuc = "Cần Thơ"
if khu_vuc == "Hà Nội" or "TP.HCM":
    print("Giao nhanh 2h")
else:
    print("Giao tiêu chuẩn")`,
    options: [
      'Giao tiêu chuẩn',
      'Giao nhanh 2h',
      'SyntaxError',
      'False',
    ],
    correctIndex: 1,
    explanationVi:
      'Python tách biểu thức thành (khu_vuc == "Hà Nội") or ("TP.HCM"). Dù vế đầu là False, vế sau là chuỗi "TP.HCM" khác rỗng (Truthy) nên toàn bộ điều kiện or trả về True và in ra "Giao nhanh 2h". Để đúng ý đồ, phải viết khu_vuc == "Hà Nội" or khu_vuc == "TP.HCM".',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các dòng mã sau để kiểm tra điều kiện mượn phòng thực hành máy tính: sinh viên phải có thẻ hợp lệ VÀ (đã đăng ký trước HOẶC đi cùng giảng viên).',
    blocks: [
      'co_the = input() == "co"',
      'da_dang_ky = input() == "co"',
      'co_giang_vien = input() == "co"',
      'if co_the and (da_dang_ky or co_giang_vien):',
      '    print("Cho phép mở cửa phòng máy")',
      'else:',
      '    print("Từ chối mở cửa")',
    ],
    distractors: [],
  },
  codingChallenge: {
    promptVi: `Hệ thống xét duyệt tự động của **Quỹ Học Bổng Tài Năng Việt** nhận 3 dòng dữ liệu đầu vào từ bàn phím:
1. \`diem_tb\` (kiểu \`float\`): Điểm trung bình học tập — đọc bằng \`float(input())\`.
2. \`diem_ren_luyen\` (kiểu \`int\`): Điểm rèn luyện — đọc bằng \`int(input())\`.
3. \`co_giai_quoc_gia\` (kiểu \`str\`): Chuỗi \`"co"\` hoặc \`"khong"\` — đọc bằng \`input()\`.

Hãy dùng cấu trúc \`if\` / \`elif\` / \`else\` kết hợp toán tử \`and\`, \`or\` để phân loại:
- **Nhánh 1 (Học bổng Toàn phần):** Nếu \`(diem_tb >= 8.5 and diem_ren_luyen >= 80) or co_giai_quoc_gia == "co"\`:
  In \`Kết quả: Đủ điều kiện nhận Học bổng Toàn phần\`
- **Nhánh 2 (Học bổng Khuyến khích):** Ngược lại, nếu \`diem_tb >= 7.0 and diem_ren_luyen >= 65\`:
  In \`Kết quả: Đủ điều kiện nhận Học bổng Khuyến khích\`
- **Nhánh 3 (Còn lại):**
  In \`Kết quả: Chưa đủ điều kiện nhận học bổng\``,
    starterFiles: {
      'main.py': `# Hệ thống xét duyệt Quỹ Học Bổng Tài Năng Việt
# TODO 1: Đọc diem_tb (float), diem_ren_luyen (int) và co_giai_quoc_gia (str)

# TODO 2: Dùng if / elif / else kết hợp and, or để in kết quả xét duyệt học bổng
`,
    },
    solutionCode: `# Hệ thống xét duyệt Quỹ Học Bổng Tài Năng Việt
diem_tb = float(input())
diem_ren_luyen = int(input())
co_giai_quoc_gia = input()

if (diem_tb >= 8.5 and diem_ren_luyen >= 80) or co_giai_quoc_gia == "co":
    print("Kết quả: Đủ điều kiện nhận Học bổng Toàn phần")
elif diem_tb >= 7.0 and diem_ren_luyen >= 65:
    print("Kết quả: Đủ điều kiện nhận Học bổng Khuyến khích")
else:
    print("Kết quả: Chưa đủ điều kiện nhận học bổng")
`,
    progressiveHintsVi: [
      'Hãy dùng dấu ngoặc tròn bao quanh cụm (diem_tb >= 8.5 and diem_ren_luyen >= 80) rồi nối với co_giai_quoc_gia == "co" bằng toán tử or.',
      'Ở nhánh elif tiếp theo, kết hợp hai điều kiện bằng toán tử and: elif diem_tb >= 7.0 and diem_ren_luyen >= 65:.',
      'Khung điền khuyết tham khảo:\ndiem_tb = float(input())\ndiem_ren_luyen = int(input())\nco_giai_quoc_gia = input()\n\nif (diem_tb >= ... and diem_ren_luyen >= ...) or co_giai_quoc_gia == "co":\n    print("Kết quả: Đủ điều kiện nhận Học bổng Toàn phần")\nelif diem_tb >= ... and diem_ren_luyen >= ...:\n    print("Kết quả: Đủ điều kiện nhận Học bổng Khuyến khích")\nelse:\n    print("...")',
    ],
    astRules: {
      mustUseNodes: ['Assign', 'Call', 'If', 'BoolOp', 'Compare'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-full-scholarship-scores',
        descriptionVi: 'Đạt Học bổng Toàn phần nhờ điểm TB 8.8 (>= 8.5) và điểm rèn luyện 85 (>= 80)',
        isHidden: false,
        stdinLines: ['8.8', '85', 'khong'],
        expectedStdoutContains: ['Kết quả: Đủ điều kiện nhận Học bổng Toàn phần'],
      },
      {
        id: 'tc-02-full-scholarship-national-prize',
        descriptionVi: 'Đạt Học bổng Toàn phần nhờ có giải quốc gia ("co") dù điểm TB 7.2',
        isHidden: false,
        stdinLines: ['7.2', '70', 'co'],
        expectedStdoutContains: ['Kết quả: Đủ điều kiện nhận Học bổng Toàn phần'],
      },
      {
        id: 'tc-03-encouragement-scholarship',
        descriptionVi: 'Đạt Học bổng Khuyến khích khi điểm TB 7.5 (>= 7.0) và rèn luyện 75 (>= 65)',
        isHidden: false,
        stdinLines: ['7.5', '75', 'khong'],
        expectedStdoutContains: ['Kết quả: Đủ điều kiện nhận Học bổng Khuyến khích'],
      },
      {
        id: 'tc-04-not-eligible-low-conduct',
        descriptionVi: 'Trường hợp biên: điểm TB 9.0 cao nhưng rèn luyện 60 (< 65) và không có giải -> Chưa đủ điều kiện',
        isHidden: false,
        stdinLines: ['9.0', '60', 'khong'],
        expectedStdoutContains: ['Kết quả: Chưa đủ điều kiện nhận học bổng'],
      },
      {
        id: 'tc-05-hidden-verify-and-or-ast',
        descriptionVi: 'Kiểm tra ẩn biên vừa khít Học bổng Khuyến khích (7.0 và 65) kèm xác thực toán tử and, or',
        isHidden: true,
        stdinLines: ['7.0', '65', 'khong'],
        expectedStdoutContains: ['Kết quả: Đủ điều kiện nhận Học bổng Khuyến khích'],
        pythonAssertCode: `tree = ast.parse(user_source)
bool_ops = {type(node.op).__name__ for node in ast.walk(tree) if isinstance(node, ast.BoolOp)}
assert "And" in bool_ops and "Or" in bool_ops, "Cần sử dụng cả hai toán tử logic and và or trong điều kiện xét duyệt."`,
      },
    ],
  },
};

export default m02L02LogicalOperators;
