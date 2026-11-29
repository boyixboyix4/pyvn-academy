import type { LessonSpec } from '../../../types/lesson';

export const m01L05MathArithmetic: LessonSpec = {
  id: 'm01-l05-math-arithmetic',
  moduleId: 'm01-basics',
  order: 5,
  titleVi: 'Toán học & Thư viện math',
  broCodeRef: {
    chapter: 6,
    topic: 'Arithmetic operators and math module',
  },
  estimatedMinutes: 15,
  runtimeRequirements: ['core'],
  learningObjectives: [
    'Phân biệt và sử dụng chính xác 3 phép chia trong Python: chia thực (/), chia lấy phần nguyên (//) và chia lấy phần dư (%).',
    'Sử dụng toán tử lũy thừa (**), toán tử gán thu gọn (+=, -=) và các hàm toán học dựng sẵn round(), abs(), max(), min().',
    'Nhập thư viện chuẩn bằng import math để tính toán với hằng số math.pi và các hàm math.sqrt(), math.ceil(), math.floor().',
  ],
  conceptMarkdownVi: `### 1. Bộ toán tử số học và 3 phép chia trong Python

Ngoài cộng \`+\`, trừ \`-\`, nhân \`*\`, Python cung cấp toán tử lũy thừa \`**\` (ví dụ \`2 ** 3\` là $2^3 = 8$) và **3 phép chia** cực kỳ hữu ích:
- **\`/\` (Chia thực):** Luôn trả về số thực \`float\` (ví dụ: \`14 / 4\` ra \`3.5\`, \`8 / 2\` ra \`4.0\`).
- **\`//\` (Chia lấy phần nguyên):** Lấy thương nguyên làm tròn xuống (ví dụ: \`14 // 4\` được \`3\`).
- **\`%\` (Chia lấy phần dư — Modulo):** Lấy số dư của phép chia (ví dụ: \`14 % 4\` dư \`2\`).

Bạn cũng có thể viết gọn phép tăng/giảm biến bằng toán tử gán thu gọn: \`diem += 5\` (tương đương \`diem = diem + 5\`).

### 2. Hàm dựng sẵn & Thư viện \`math\`
- **Hàm có sẵn:** \`round(x, n)\` làm tròn đến \`n\` chữ số thập phân, \`abs(x)\` lấy trị tuyệt đối, \`max()\` và \`min()\` tìm giá trị lớn nhất/nhỏ nhất.
- **Mô-đun \`math\`:** Thêm dòng \`import math\` ở đầu tệp để mở khóa:
  - \`math.pi\`: Hằng số $\\pi \\approx 3.14159...$
  - \`math.sqrt(x)\`: Căn bậc hai $\\sqrt{x}$ (trả về \`float\`).
  - \`math.ceil(x)\`: Làm tròn **lên** số nguyên gần nhất.
  - \`math.floor(x)\`: Làm tròn **xuống** số nguyên gần nhất.

\`\`\`python
import math

so_banh = 26
suc_chua_hop = 6
ban_kinh = 4

print("Hộp đầy:", so_banh // suc_chua_hop, "- Bánh lẻ:", so_banh % suc_chua_hop)
print("Tổng hộp cần mua:", math.ceil(so_banh / suc_chua_hop))
print("Diện tích bánh:", round(math.pi * (ban_kinh ** 2), 2))
\`\`\``,
  predictQuiz: {
    code: `import math

so_khach = 14
suc_chua_ban = 4
print(so_khach // suc_chua_ban, so_khach % suc_chua_ban, math.ceil(so_khach / suc_chua_ban))`,
    options: [
      '3.5 2 4',
      '3 2 4',
      '3 2 3',
      '4 2 4',
    ],
    correctIndex: 1,
    explanationVi:
      '14 // 4 chia lấy phần nguyên được 3 (bàn đầy); 14 % 4 lấy số dư còn 2 (khách lẻ); 14 / 4 bằng 3.5 và hàm math.ceil(3.5) làm tròn lên số nguyên gần nhất là 4 bàn để đủ chỗ cho tất cả 14 khách.',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các dòng mã sau để nhập thư viện math, tính diện tích mặt bánh hình tròn bán kính 5 cm (làm tròn 2 chữ số thập phân) và tính tổng số hộp cần dùng để đóng 25 chiếc bánh (mỗi hộp tối đa 6 chiếc).',
    blocks: [
      'import math',
      'ban_kinh = 5',
      'dien_tich = round(math.pi * (ban_kinh ** 2), 2)',
      'so_banh = 25',
      'so_hop = math.ceil(so_banh / 6)',
      'print(f"Diện tích: {dien_tich} - Số hộp: {so_hop}")',
    ],
    distractors: [],
  },
  codingChallenge: {
    promptVi: `Hãy viết chương trình tính quy cách đóng gói và kích thước cho **Xưởng Bánh Pía Sóc Trăng** với các thông số cho sẵn:
- \`tong_so_banh = 50\`
- \`banh_moi_hop = 6\`
- \`ban_kinh_banh = 4\` *(cm)*
- \`canh_a = 3\` và \`canh_b = 4\` *(hai cạnh góc vuông của khay tam giác trang trí, đơn vị cm)*

Hoàn thiện chương trình theo 6 yêu cầu sau:
1. Khai báo \`import math\` ở đầu chương trình.
2. Dùng toán tử \`//\` và \`%\` để tính:
   - \`so_hop_day = tong_so_banh // banh_moi_hop\`
   - \`so_banh_le = tong_so_banh % banh_moi_hop\`
3. Dùng \`math.ceil()\` kết hợp phép chia thực \`/\` để tính \`tong_hop_can_dung\` đựng hết toàn bộ 50 chiếc bánh.
4. Dùng \`math.pi\`, toán tử lũy thừa \`**\` và hàm \`round(..., 2)\` để tính diện tích mặt bánh hình tròn: \`dien_tich_banh = round(math.pi * (ban_kinh_banh ** 2), 2)\`.
5. Dùng \`math.sqrt()\` và lũy thừa \`**\` để tính cạnh huyền khay tam giác vuông: \`canh_huyen = math.sqrt(canh_a ** 2 + canh_b ** 2)\`.
6. Dùng \`f-string\` hoặc \`print()\` in ra đúng 4 dòng kết quả:
   - \`Hộp đầy: 8 - Bánh lẻ: 2\`
   - \`Tổng số hộp cần dùng: 9\`
   - \`Diện tích mặt bánh: 50.27 cm2\`
   - \`Cạnh huyền khay: 5.0 cm\``,
    starterFiles: {
      'main.py': `# Quy cách đóng gói Xưởng Bánh Pía Sóc Trăng
# TODO 1: Khai báo import math

tong_so_banh = 50
banh_moi_hop = 6
ban_kinh_banh = 4
canh_a = 3
canh_b = 4

# TODO 2: Tính so_hop_day (//) và so_banh_le (%)

# TODO 3: Tính tong_hop_can_dung bằng math.ceil()

# TODO 4: Tính dien_tich_banh = round(math.pi * (ban_kinh_banh ** 2), 2)

# TODO 5: Tính canh_huyen = math.sqrt(canh_a ** 2 + canh_b ** 2)

# TODO 6: In 4 dòng kết quả theo đúng định dạng đề bài
`,
    },
    solutionCode: `# Quy cách đóng gói Xưởng Bánh Pía Sóc Trăng
import math

tong_so_banh = 50
banh_moi_hop = 6
ban_kinh_banh = 4
canh_a = 3
canh_b = 4

so_hop_day = tong_so_banh // banh_moi_hop
so_banh_le = tong_so_banh % banh_moi_hop
tong_hop_can_dung = math.ceil(tong_so_banh / banh_moi_hop)
dien_tich_banh = round(math.pi * (ban_kinh_banh ** 2), 2)
canh_huyen = math.sqrt(canh_a ** 2 + canh_b ** 2)

print(f"Hộp đầy: {so_hop_day} - Bánh lẻ: {so_banh_le}")
print(f"Tổng số hộp cần dùng: {tong_hop_can_dung}")
print(f"Diện tích mặt bánh: {dien_tich_banh} cm2")
print(f"Cạnh huyền khay: {canh_huyen} cm")
`,
    progressiveHintsVi: [
      'Đừng quên đặt dòng import math ở đầu tệp. Khi tính tong_hop_can_dung, hãy dùng phép chia thực / bên trong math.ceil(tong_so_banh / banh_moi_hop) để làm tròn lên.',
      'Công thức diện tích hình tròn là math.pi * (r ** 2), bọc bên ngoài bởi round(..., 2). Công thức cạnh huyền tam giác vuông là math.sqrt(canh_a ** 2 + canh_b ** 2).',
      'Khung điền khuyết tham khảo:\nimport math\n...\nso_hop_day = tong_so_banh // ...\nso_banh_le = tong_so_banh % ...\ntong_hop_can_dung = math.ceil(tong_so_banh / ...)\ndien_tich_banh = round(math.pi * (ban_kinh_banh ** ...), 2)\ncanh_huyen = math.sqrt(canh_a ** 2 + ... ** 2)\n\nprint(f"Hộp đầy: {...} - Bánh lẻ: {...}")\nprint(f"Tổng số hộp cần dùng: {...}")\nprint(f"Diện tích mặt bánh: {...} cm2")\nprint(f"Cạnh huyền khay: {...} cm")',
    ],
    astRules: {
      mustUseNodes: ['Import', 'Assign', 'Call', 'BinOp'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-floor-and-modulo',
        descriptionVi: 'Tính đúng số hộp đầy (8) và số bánh lẻ (2) bằng toán tử // và %',
        isHidden: false,
        expectedStdoutContains: ['Hộp đầy: 8 - Bánh lẻ: 2'],
        pythonAssertCode: `assert "so_hop_day" in ns and ns["so_hop_day"] == 8, "Biến so_hop_day phải bằng 8 (50 // 6)."
assert "so_banh_le" in ns and ns["so_banh_le"] == 2, "Biến so_banh_le phải bằng 2 (50 % 6)."`,
      },
      {
        id: 'tc-02-math-ceil-boxes',
        descriptionVi: 'Tính đúng tổng số hộp cần dùng (9) bằng hàm math.ceil()',
        isHidden: false,
        expectedStdoutContains: ['Tổng số hộp cần dùng: 9'],
        pythonAssertCode: `assert "tong_hop_can_dung" in ns and ns["tong_hop_can_dung"] == 9, "Biến tong_hop_can_dung phải bằng 9 từ math.ceil(tong_so_banh / banh_moi_hop)."`,
      },
      {
        id: 'tc-03-circle-area-pi',
        descriptionVi: 'Tính đúng diện tích mặt bánh hình tròn (50.27 cm2) với math.pi và round(..., 2)',
        isHidden: false,
        expectedStdoutContains: ['Diện tích mặt bánh: 50.27 cm2'],
        pythonAssertCode: `assert "dien_tich_banh" in ns and ns["dien_tich_banh"] == 50.27, "Biến dien_tich_banh phải được làm tròn 2 chữ số thập phân thành 50.27."`,
      },
      {
        id: 'tc-04-pythagoras-sqrt',
        descriptionVi: 'Tính đúng cạnh huyền khay tam giác (5.0 cm) bằng hàm math.sqrt()',
        isHidden: false,
        expectedStdoutContains: ['Cạnh huyền khay: 5.0 cm'],
        pythonAssertCode: `assert "canh_huyen" in ns and isinstance(ns["canh_huyen"], float) and ns["canh_huyen"] == 5.0, "Biến canh_huyen phải là float 5.0 từ hàm math.sqrt()."`,
      },
      {
        id: 'tc-05-verify-math-operators-ast',
        descriptionVi: 'Xác thực mã nguồn dùng toán tử //, %, ** và gọi các hàm trong mô-đun math thay vì gõ cứng',
        isHidden: true,
        expectedStdoutContains: [
          'Hộp đầy: 8 - Bánh lẻ: 2',
          'Tổng số hộp cần dùng: 9',
          'Diện tích mặt bánh: 50.27 cm2',
          'Cạnh huyền khay: 5.0 cm',
        ],
        pythonAssertCode: `tree = ast.parse(user_source)
op_types = {type(node.op).__name__ for node in ast.walk(tree) if isinstance(node, ast.BinOp)}
required_ops = {"FloorDiv", "Mod", "Pow"}
missing_ops = required_ops - op_types
assert not missing_ops, f"Cần sử dụng đủ các toán tử //, %, ** (thiếu: {', '.join(sorted(missing_ops))})."
has_hardcoded_5027 = any(
    isinstance(node, ast.Constant) and (node.value == 50.27 or (isinstance(node.value, str) and "50.27" in node.value))
    for node in ast.walk(tree)
)
assert not has_hardcoded_5027, "Hãy tính diện tích bằng math.pi và round() thay vì gõ cứng 50.27."`,
      },
    ],
    guidedSteps: [
      {
        id: 'm01-l05-step-1',
        titleVi: 'Nhập thư viện math & chia nguyên (//) / chia dư (%)',
        instructionVi:
          'Thêm `import math` ở dòng đầu, rồi tính `so_hop_day = tong_so_banh // banh_moi_hop` và `so_banh_le = tong_so_banh % banh_moi_hop`.',
        syntaxTipVi: 'Cú pháp: `import math`, `thuong = a // b`, `du = a % b`',
        focusMarker: '# Bước 1: import math, tính so_hop_day (//) và so_banh_le (%)',
        starterCode: `# Quy cách đóng gói Xưởng Bánh Pía Sóc Trăng\nimport math\n\ntong_so_banh = 50\nbanh_moi_hop = 6\nban_kinh_banh = 4\ncanh_a = 3\ncanh_b = 4\n\n# Bước 1: import math, tính so_hop_day (//) và so_banh_le (%)\n`,
        hintVi: 'Viết:\n`so_hop_day = tong_so_banh // banh_moi_hop`\n`so_banh_le = tong_so_banh % banh_moi_hop`',
        solutionSnippet: `import math\ntong_so_banh = 50\nbanh_moi_hop = 6\nban_kinh_banh = 4\ncanh_a = 3\ncanh_b = 4\nso_hop_day = tong_so_banh // banh_moi_hop\nso_banh_le = tong_so_banh % banh_moi_hop\n`,
        astRules: { mustUseNodes: ['Import', 'Assign', 'BinOp'] },
        testCases: [
          {
            id: 'gs-l05-1',
            descriptionVi: 'Tính đúng so_hop_day (8) bằng // và so_banh_le (2) bằng %',
            isHidden: false,
            pythonAssertCode: `assert ns.get("so_hop_day") == 8 and ns.get("so_banh_le") == 2, "so_hop_day phải bằng 8 và so_banh_le bằng 2."`,
          },
        ],
      },
      {
        id: 'm01-l05-step-2',
        titleVi: 'Làm tròn lên số hộp với math.ceil()',
        instructionVi:
          'Dùng `math.ceil()` bọc lấy phép chia thực `tong_so_banh / banh_moi_hop` để tính tổng số hộp cần mua (`tong_hop_can_dung`).',
        syntaxTipVi: 'Cú pháp: `math.ceil(so_thuc)`',
        focusMarker: '# Bước 2: Tính tong_hop_can_dung = math.ceil(...)',
        scaffoldAppendCode: `# Bước 2: Tính tong_hop_can_dung = math.ceil(...)\n`,
        hintVi: 'Gõ: `tong_hop_can_dung = math.ceil(tong_so_banh / banh_moi_hop)`.',
        solutionSnippet: `import math\ntong_so_banh = 50\nbanh_moi_hop = 6\nban_kinh_banh = 4\ncanh_a = 3\ncanh_b = 4\nso_hop_day = tong_so_banh // banh_moi_hop\nso_banh_le = tong_so_banh % banh_moi_hop\ntong_hop_can_dung = math.ceil(tong_so_banh / banh_moi_hop)\n`,
        testCases: [
          {
            id: 'gs-l05-2',
            descriptionVi: 'Biến tong_hop_can_dung bằng 9 qua math.ceil()',
            isHidden: false,
            pythonAssertCode: `assert ns.get("tong_hop_can_dung") == 9, "tong_hop_can_dung phải bằng 9."`,
          },
        ],
      },
      {
        id: 'm01-l05-step-3',
        titleVi: 'Diện tích mặt bánh bằng math.pi và round()',
        instructionVi:
          'Tính diện tích hình tròn làm tròn 2 chữ số thập phân: `dien_tich_banh = round(math.pi * (ban_kinh_banh ** 2), 2)`.',
        syntaxTipVi: 'Toán tử `**` tính lũy thừa, `round(so, 2)` giữ 2 số lẻ.',
        focusMarker: '# Bước 3: Tính dien_tich_banh với math.pi và **',
        scaffoldAppendCode: `# Bước 3: Tính dien_tich_banh với math.pi và **\n`,
        hintVi: 'Gõ: `dien_tich_banh = round(math.pi * (ban_kinh_banh ** 2), 2)`.',
        solutionSnippet: `import math\ntong_so_banh = 50\nbanh_moi_hop = 6\nban_kinh_banh = 4\ncanh_a = 3\ncanh_b = 4\nso_hop_day = tong_so_banh // banh_moi_hop\nso_banh_le = tong_so_banh % banh_moi_hop\ntong_hop_can_dung = math.ceil(tong_so_banh / banh_moi_hop)\ndien_tich_banh = round(math.pi * (ban_kinh_banh ** 2), 2)\n`,
        testCases: [
          {
            id: 'gs-l05-3',
            descriptionVi: 'Biến dien_tich_banh bằng 50.27',
            isHidden: false,
            pythonAssertCode: `assert ns.get("dien_tich_banh") == 50.27, "dien_tich_banh phải bằng 50.27."`,
          },
        ],
      },
      {
        id: 'm01-l05-step-4',
        titleVi: 'Tính cạnh huyền bằng math.sqrt()',
        instructionVi:
          'Áp dụng định lý Pythagoras với `math.sqrt()` để tính `canh_huyen = math.sqrt(canh_a ** 2 + canh_b ** 2)`.',
        syntaxTipVi: 'Cú pháp: `math.sqrt(a ** 2 + b ** 2)`',
        focusMarker: '# Bước 4: Tính canh_huyen bằng math.sqrt()',
        scaffoldAppendCode: `# Bước 4: Tính canh_huyen bằng math.sqrt()\n`,
        hintVi: 'Gõ: `canh_huyen = math.sqrt(canh_a ** 2 + canh_b ** 2)`.',
        solutionSnippet: `import math\ntong_so_banh = 50\nbanh_moi_hop = 6\nban_kinh_banh = 4\ncanh_a = 3\ncanh_b = 4\nso_hop_day = tong_so_banh // banh_moi_hop\nso_banh_le = tong_so_banh % banh_moi_hop\ntong_hop_can_dung = math.ceil(tong_so_banh / banh_moi_hop)\ndien_tich_banh = round(math.pi * (ban_kinh_banh ** 2), 2)\ncanh_huyen = math.sqrt(canh_a ** 2 + canh_b ** 2)\n`,
        testCases: [
          {
            id: 'gs-l05-4',
            descriptionVi: 'Biến canh_huyen bằng 5.0 (float)',
            isHidden: false,
            pythonAssertCode: `assert isinstance(ns.get("canh_huyen"), float) and ns.get("canh_huyen") == 5.0, "canh_huyen phải bằng 5.0."`,
          },
        ],
      },
      {
        id: 'm01-l05-step-5',
        titleVi: 'In 4 dòng báo cáo quy cách',
        instructionVi:
          'Dùng `f-string` in đủ 4 dòng: `Hộp đầy: 8 - Bánh lẻ: 2`, `Tổng số hộp cần dùng: 9`, `Diện tích mặt bánh: 50.27 cm2`, `Cạnh huyền khay: 5.0 cm`.',
        syntaxTipVi: 'Nhúng `{ten_bien}` vào trong `print(f"...")`.',
        focusMarker: '# Bước 5: In 4 dòng kết quả quy cách',
        scaffoldAppendCode: `# Bước 5: In 4 dòng kết quả quy cách\n`,
        hintVi: 'In 4 dòng với 4 biến `so_hop_day`, `so_banh_le`, `tong_hop_can_dung`, `dien_tich_banh`, `canh_huyen`.',
        solutionSnippet: `import math\ntong_so_banh = 50\nbanh_moi_hop = 6\nban_kinh_banh = 4\ncanh_a = 3\ncanh_b = 4\nso_hop_day = tong_so_banh // banh_moi_hop\nso_banh_le = tong_so_banh % banh_moi_hop\ntong_hop_can_dung = math.ceil(tong_so_banh / banh_moi_hop)\ndien_tich_banh = round(math.pi * (ban_kinh_banh ** 2), 2)\ncanh_huyen = math.sqrt(canh_a ** 2 + canh_b ** 2)\nprint(f"Hộp đầy: {so_hop_day} - Bánh lẻ: {so_banh_le}")\nprint(f"Tổng số hộp cần dùng: {tong_hop_can_dung}")\nprint(f"Diện tích mặt bánh: {dien_tich_banh} cm2")\nprint(f"Cạnh huyền khay: {canh_huyen} cm")\n`,
        astRules: { mustUseNodes: ['Import', 'Assign', 'Call', 'BinOp'] },
        testCases: [
          {
            id: 'gs-l05-5',
            descriptionVi: 'In chính xác cả 4 dòng báo cáo Xưởng Bánh Pía',
            isHidden: false,
            expectedStdoutContains: [
              'Hộp đầy: 8 - Bánh lẻ: 2',
              'Tổng số hộp cần dùng: 9',
              'Diện tích mặt bánh: 50.27 cm2',
              'Cạnh huyền khay: 5.0 cm',
            ],
          },
        ],
      },
    ],
  },
};

export default m01L05MathArithmetic;
