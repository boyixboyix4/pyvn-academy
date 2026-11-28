import type { LessonSpec } from '../../../types/lesson';

export const m06L08TypeHintsPep8: LessonSpec = {
  id: 'm06-l08-type-hints-pep8',
  moduleId: 'm06-functions-debugging',
  order: 8,
  titleVi: 'Chú thích kiểu hiện đại (Type Hints) & Chuẩn mã sạch PEP 8',
  broCodeRef: {
    chapter: 31,
    topic: 'Modern Python Type Hints and PEP 8 clean code',
  },
  estimatedMinutes: 15,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Gắn chú thích kiểu (Type Hints) cho tham số hàm và kiểu trả về (->) theo cú pháp chuẩn Python 3.10–3.14 (int, float, str, bool, list[int], dict[str, int]).',
    'Tuân thủ bộ quy tắc mã sạch PEP 8: thụt lề 4 dấu cách, snake_case cho hàm/biến, UPPER_CASE cho hằng số, dòng không quá 100 ký tự.',
    'Viết chuỗi tài liệu mô tả hàm (Docstring """...""") ngắn gọn, rõ nghĩa.',
  ],
  conceptMarkdownVi: `### 1. Chú thích kiểu hiện đại (Type Hints) trong Python 3.14

Khi đọc một hàm \`def xu_ly(a, b):\`, người đọc không biết \`a\`, \`b\` là chuỗi, số hay danh sách. **Type Hints** giúp khai báo rõ kiểu dữ liệu của từng tham số (\`ten: kieu\`) và kiểu trả về của hàm (\`-> kieu_tra_ve\`):

\`\`\`python
def tinh_diem_tb(ds_diem: list[float], he_so: int = 1) -> float:
    """Tính điểm trung bình của danh sách điểm số."""
    if not ds_diem:
        return 0.0
    return round((sum(ds_diem) / len(ds_diem)) * he_so, 2)
\`\`\`

- Trong Python 3.9–3.14, ta viết trực tiếp \`list[int]\`, \`dict[str, int]\`, \`tuple[str, int]\` hoặc kiểu hợp \`int | float\` mà không cần \`from typing import List, Dict\`.
- Nếu hàm chỉ in ra màn hình mà không trả về giá trị, ghi kiểu trả về là **\`-> None\`**.

### 2. Tóm tắt 4 quy tắc mã sạch PEP 8
1. **Thụt lề:** Dùng **4 dấu cách (Spaces)**, không dùng ký tự Tab.
2. **Đặt tên:** Hàm và biến dùng \`snake_case\`; hằng số toàn cục dùng \`UPPER_SNAKE_CASE\`.
3. **Khoảng trắng:** Đặt 1 dấu cách quanh toán tử (\`a = b + c\`) và sau dấu phẩy (\`(x, y)\`).
4. **Độ dài dòng:** Giữ mỗi dòng mã $\\le 100$ ký tự.`,
  predictQuiz: {
    code: `def ghep_nhan(ten: str, tuoi: int) -> str:
    return f"{ten} ({tuoi} tuổi)"

print(ghep_nhan.__annotations__["return"] is str)`,
    options: [
      'False',
      'True',
      'str',
      'AttributeError',
    ],
    correctIndex: 1,
    explanationVi:
      'Python lưu toàn bộ thông tin Type Hints của hàm vào từ điển đặc biệt __annotations__. Vì hàm được chú thích trả về -> str nên ghep_nhan.__annotations__["return"] chính là kiểu str (is str trả về True).',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết chú thích kiểu trả về -> float: cho hàm quy đổi điểm có Docstring chuẩn PEP 8.',
    blocks: [
      'def tinh_ty_le_dat(so_dat: int, tong_so: int) -> float:',
      '    """Tính tỷ lệ phần trăm học sinh đạt yêu cầu."""',
      '    if tong_so <= 0:',
      '        return 0.0',
      '    return round((so_dat / tong_so) * 100, 1)',
      'dat = int(input())',
      'tong = int(input())',
      'print(f"Tỷ lệ đạt: {tinh_ty_le_dat(dat, tong)}%")',
    ],
    distractors: [],
    fadedBlanks: {
      0: '-> float:',
    },
  },
  codingChallenge: {
    promptVi: `Hãy viết hàm phân tích hóa đơn tiêu chuẩn **PEP 8 & Type Hints** cho hệ thống **Nhà Hàng Sen Tây Hồ** theo 3 yêu cầu:

1. Định nghĩa hàm **\`tinh_thanh_toan(ten_ban: str, tien_mon: int, giam_gia: int = 0) -> str:\`** có đầy đủ **Type Hints** cho cả 3 tham số (\`str\`, \`int\`, \`int\`) và kiểu trả về (\`-> str\`).
2. Bên trong hàm:
   - Tính \`con_lai = max(0, tien_mon - giam_gia)\` (đảm bảo số tiền không bao giờ âm).
   - Dùng **\`return\`** trả về chuỗi:
     \`f"Bàn {ten_ban} | Thực thu: {con_lai:,} VNĐ"\`
3. Ở chương trình chính, đọc \`ban = input()\`, \`tien = int(input())\`, \`giam = int(input())\` và in kết quả gọi hàm \`tinh_thanh_toan(ban, tien, giam)\` ra màn hình.`,
    starterFiles: {
      'main.py': `# Chuẩn hóa hàm tính thanh toán với Type Hints & PEP 8
# TODO 1: Định nghĩa hàm tinh_thanh_toan(ten_ban: str, tien_mon: int, giam_gia: int = 0) -> str:
# Tính con_lai = max(0, tien_mon - giam_gia) và return f"Bàn {ten_ban} | Thực thu: {con_lai:,} VNĐ"

# TODO 2: Đọc ban (str), tien (int), giam (int) từ input() và in kết quả gọi hàm
`,
    },
    solutionCode: `# Chuẩn hóa hàm tính thanh toán với Type Hints & PEP 8
def tinh_thanh_toan(
    ten_ban: str, tien_mon: int, giam_gia: int = 0
) -> str:
    """Tính số tiền thực thu của bàn ăn sau khi trừ giảm giá."""
    con_lai = max(0, tien_mon - giam_gia)
    return f"Bàn {ten_ban} | Thực thu: {con_lai:,} VNĐ"


ban = input()
tien = int(input())
giam = int(input())

print(tinh_thanh_toan(ban, tien, giam))
`,
    progressiveHintsVi: [
      'Chú ý ghi đầy đủ Type Hints cho cả 3 tham số và kiểu trả về của hàm: def tinh_thanh_toan(ten_ban: str, tien_mon: int, giam_gia: int = 0) -> str:.',
      'Sử dụng hàm max(0, tien_mon - giam_gia) để trong trường hợp mã giảm giá lớn hơn cả tiền món thì số tiền thực thu sẽ dừng ở mức 0 VNĐ.',
      'Khung điền khuyết tham khảo:\ndef tinh_thanh_toan(ten_ban: str, tien_mon: int, giam_gia: int = 0) -> ...:\n    con_lai = max(0, tien_mon - giam_gia)\n    return f"Bàn {ten_ban} | Thực thu: {con_lai:,} VNĐ"\n\nban = input()\ntien = int(input())\ngiam = int(input())\nprint(tinh_thanh_toan(ban, tien, giam))',
    ],
    astRules: {
      mustUseNodes: ['FunctionDef', 'Return', 'Assign', 'Call', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-standard-table-bill',
        descriptionVi: 'Tính đúng thực thu cho Bàn VIP-02 (850,000 VNĐ giảm 50,000 VNĐ còn 800,000 VNĐ)',
        isHidden: false,
        stdinLines: ['VIP-02', '850000', '50000'],
        expectedStdoutContains: ['Bàn VIP-02 | Thực thu: 800,000 VNĐ'],
      },
      {
        id: 'tc-02-discount-exceeds-bill-edge',
        descriptionVi: 'Trường hợp biên giảm giá lớn hơn tiền món (100,000 - 150,000) trả về Thực thu: 0 VNĐ',
        isHidden: false,
        stdinLines: ['A-05', '100000', '150000'],
        expectedStdoutContains: ['Bàn A-05 | Thực thu: 0 VNĐ'],
      },
      {
        id: 'tc-03-default-zero-discount',
        descriptionVi: 'Kiểm tra gọi hàm tinh_thanh_toan với tham số mặc định giam_gia=0',
        isHidden: false,
        stdinLines: ['Sân Vườn 1', '420000', '0'],
        expectedStdoutContains: ['Bàn Sân Vườn 1 | Thực thu: 420,000 VNĐ'],
        pythonAssertCode: `fn = ns["tinh_thanh_toan"]
assert fn("B1", 300000) == "Bàn B1 | Thực thu: 300,000 VNĐ", "Hàm phải có giá trị mặc định giam_gia = 0."`,
      },
      {
        id: 'tc-04-verify-type-annotations',
        descriptionVi: 'Kiểm tra hàm tinh_thanh_toan có đầy đủ Type Hints cho tham số và kiểu trả về (-> str)',
        isHidden: false,
        stdinLines: ['Hồ Sen 3', '1200000', '200000'],
        expectedStdoutContains: ['Bàn Hồ Sen 3 | Thực thu: 1,000,000 VNĐ'],
        pythonAssertCode: `tree = ast.parse(user_source)
fn_defs = [node for node in ast.walk(tree) if isinstance(node, ast.FunctionDef) and node.name == "tinh_thanh_toan"]
assert fn_defs, "Cần định nghĩa hàm tinh_thanh_toan."
fn_node = fn_defs[0]
assert fn_node.returns is not None, "Hàm tinh_thanh_toan cần có chú thích kiểu trả về (-> str)."
assert all(arg.annotation is not None for arg in fn_node.args.args), "Tất cả tham số của hàm tinh_thanh_toan cần có Type Hints (ten_ban: str, tien_mon: int, giam_gia: int = 0)."`,
      },
      {
        id: 'tc-05-hidden-pep8-clean-code',
        descriptionVi: 'Kiểm tra ẩn với Bàn Gia Đình 08 và đảm bảo mã nguồn đạt chuẩn PEP 8',
        isHidden: true,
        stdinLines: ['Gia Đình 08', '2500000', '250000'],
        expectedStdoutContains: ['Bàn Gia Đình 08 | Thực thu: 2,250,000 VNĐ'],
      },
    ],
  },
};

export default m06L08TypeHintsPep8;
