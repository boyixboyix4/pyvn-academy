import type { LessonSpec } from '../../../types/lesson';

export const m01L01IntroPrint: LessonSpec = {
  id: 'm01-l01-intro-print',
  moduleId: 'm01-basics',
  order: 1,
  titleVi: 'Giới thiệu Python & lệnh print()',
  broCodeRef: {
    chapter: 1,
    topic: 'Python tutorial for beginners / print()',
  },
  estimatedMinutes: 10,
  runtimeRequirements: ['core'],
  learningObjectives: [
    'Hiểu cách Python đọc và thực thi mã nguồn tuần tự từ trên xuống dưới.',
    'Sử dụng hàm print() để hiển thị văn bản (chuỗi) và kết quả phép tính số học ra màn hình.',
    'Viết chú thích bằng ký tự # để giải thích mã nguồn mà không làm thay đổi kết quả chạy.',
    'Tùy chỉnh định dạng hiển thị với hai tham số sep và end của hàm print().',
  ],
  conceptMarkdownVi: `### Chào mừng đến với Python 3.14!

Python thực thi chương trình **tuần tự từ trên xuống dưới**, từng dòng một. Để hiển thị thông tin ra màn hình kết quả (Terminal), ta dùng hàm dựng sẵn \`print()\`.

### 1. Văn bản và Con số khác nhau ra sao?
- **Văn bản (chuỗi)** bắt buộc đặt trong cặp dấu nháy kép \`"..."\` hoặc nháy đơn \`'...'\`. Python sẽ in nguyên văn nội dung bên trong.
- **Con số và phép tính** viết trực tiếp không cần dấu nháy. Python sẽ tự tính toán rồi mới in kết quả.

### 2. Chú thích với dấu \`#\`
Mọi nội dung đứng sau dấu \`#\` trên cùng một dòng đều là **chú thích** dành cho người đọc — Python hoàn toàn bỏ qua khi chạy.

### 3. Tùy chỉnh với \`sep\` và \`end\`
- \`sep\` (separator): ký tự ngăn cách giữa nhiều giá trị trong cùng một lệnh \`print()\` (mặc định là dấu cách \`" "\`).
- \`end\`: ký tự đặt ở cuối mỗi lệnh \`print()\` (mặc định là xuống dòng \`"\\n"\`).

\`\`\`python
# In thông báo từ quán cà phê
print("Chào buổi sáng!", "Việt Nam", sep=" - ")
print("Giá 2 ổ bánh mì:", 15000 * 2)
print("Đang pha chế...", end=" ")
print("Hoàn tất!")
\`\`\``,
  predictQuiz: {
    code: `# print("Xin chào")
print("15 + 5")
print(15 + 5)`,
    options: [
      'Xin chào\n20\n20',
      '15 + 5\n20',
      '20\n20',
      '15 + 5\n15 + 5',
    ],
    correctIndex: 1,
    explanationVi:
      'Dòng đầu tiên bắt đầu bằng dấu # là chú thích nên Python bỏ qua. Ở dòng hai, "15 + 5" nằm trong dấu ngoặc kép nên là chuỗi văn bản và được in nguyên xi. Ở dòng ba, 15 + 5 không có ngoặc kép nên Python tính phép cộng và in ra 20.',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các dòng mã sau theo đúng thứ tự để in thực đơn quán Phở Hà Nội: bắt đầu bằng chú thích, tiêu đề quán, món ăn dùng sep, phép tính combo 2 tô, rồi ghép giờ mở cửa trên cùng một dòng bằng end.',
    blocks: [
      '# Thực đơn quán Phở Hà Nội',
      'print("=== PHỞ GIA TRUYỀN ===")',
      'print("Phở bò tái", 45000, "VNĐ", sep=" - ")',
      'print("Combo 2 tô:", 45000 * 2)',
      'print("Mở cửa:", end=" ")',
      'print("06:00 sáng")',
    ],
    distractors: [],
  },
  codingChallenge: {
    promptVi: `Hãy viết chương trình in phiếu chào mừng cho **Quán Cà Phê Sáng Việt** đáp ứng đủ 5 yêu cầu sau:

1. Dòng 1: In chính xác tiêu đề \`=== QUÁN CÀ PHÊ SÁNG VIỆT ===\`.
2. Dòng 2: Dùng \`print()\` truyền 3 giá trị \`"Cà phê sữa đá"\`, \`25000\`, \`"VNĐ"\` cùng tham số \`sep=" - "\` để in ra \`Cà phê sữa đá - 25000 - VNĐ\`.
3. Dòng 3: In \`Tổng 2 ly:\` kèm phép tính \`25000 * 2\` (không tự tính nhẩm rồi gõ cứng số \`50000\`).
4. Dòng 4: In \`Phí giao hàng:\`, số nguyên \`0\`, và \`"VNĐ"\` để tạo ra \`Phí giao hàng: 0 VNĐ\`.
5. Dòng 5: Dùng **hai lệnh \`print()\` liên tiếp** kết hợp tham số \`end=" "\` để in ghép trên cùng một dòng thành \`Trạng thái: Sẵn sàng phục vụ!\`.`,
    starterFiles: {
      'main.py': `# Phiếu chào mừng Quán Cà Phê Sáng Việt
# TODO 1: In tiêu đề quán

# TODO 2: In món uống dùng tham số sep=" - "

# TODO 3: In tổng tiền 2 ly bằng phép tính toán học trong print()

# TODO 4: In phí giao hàng bằng 0 VNĐ

# TODO 5: Dùng 2 lệnh print() với end=" " để ghép dòng trạng thái
`,
    },
    solutionCode: `# Phiếu chào mừng Quán Cà Phê Sáng Việt
print("=== QUÁN CÀ PHÊ SÁNG VIỆT ===")
print("Cà phê sữa đá", 25000, "VNĐ", sep=" - ")
print("Tổng 2 ly:", 25000 * 2)
print("Phí giao hàng:", 0, "VNĐ")
print("Trạng thái:", end=" ")
print("Sẵn sàng phục vụ!")
`,
    progressiveHintsVi: [
      'Hãy kiểm tra từng yêu cầu theo đúng thứ tự từ trên xuống dưới. Lưu ý phân biệt văn bản (đặt trong dấu ngoặc kép) và con số/phép tính (không đặt trong dấu ngoặc kép).',
      'Cú pháp dùng sep và end: print(gia_tri_1, gia_tri_2, sep=" - ") và print("Nhãn:", end=" ") trước lệnh print() thứ hai để không bị xuống dòng.',
      'Khung điền khuyết tham khảo:\nprint("=== ... ===")\nprint("Cà phê sữa đá", ..., "VNĐ", sep=...)\nprint("Tổng 2 ly:", ... * ...)\nprint("Phí giao hàng:", ..., "VNĐ")\nprint("Trạng thái:", end=...)\nprint("Sẵn sàng phục vụ!")',
    ],
    astRules: {
      mustUseNodes: ['Call', 'BinOp'],
      forbidHardcodedOutput: false,
    },
    testCases: [
      {
        id: 'tc-01-header',
        descriptionVi: 'In đúng dòng tiêu đề Quán Cà Phê Sáng Việt',
        isHidden: false,
        expectedStdoutContains: ['=== QUÁN CÀ PHÊ SÁNG VIỆT ==='],
      },
      {
        id: 'tc-02-sep-menu',
        descriptionVi: 'In dòng món Cà phê sữa đá ngăn cách bằng tham số sep=" - "',
        isHidden: false,
        expectedStdoutContains: ['Cà phê sữa đá - 25000 - VNĐ'],
        pythonAssertCode: `import ast
tree = ast.parse(user_source)
has_sep = any(
    isinstance(node, ast.Call)
    and isinstance(node.func, ast.Name)
    and node.func.id == "print"
    and any(kw.arg == "sep" for kw in node.keywords)
    for node in ast.walk(tree)
)
assert has_sep, 'Cần dùng tham số sep=" - " bên trong lệnh print() ở dòng món uống.'`,
      },
      {
        id: 'tc-03-calc-total',
        descriptionVi: 'Tính tổng 2 ly (50000) bằng phép toán thay vì gõ cứng',
        isHidden: false,
        expectedStdoutContains: ['Tổng 2 ly: 50000'],
        pythonAssertCode: `import ast
tree = ast.parse(user_source)
has_hardcoded_50000 = any(
    isinstance(node, ast.Constant) and (node.value == 50000 or (isinstance(node.value, str) and "50000" in node.value))
    for node in ast.walk(tree)
)
has_binop = any(isinstance(node, ast.BinOp) for node in ast.walk(tree))
assert has_binop and not has_hardcoded_50000, "Hãy dùng phép tính toán học (ví dụ 25000 * 2) thay vì tự gõ cứng số 50000."`,
      },
      {
        id: 'tc-04-zero-fee',
        descriptionVi: 'Xử lý đúng trường hợp biên phí giao hàng bằng 0 VNĐ',
        isHidden: false,
        expectedStdoutContains: ['Phí giao hàng: 0 VNĐ'],
      },
      {
        id: 'tc-05-end-inline',
        descriptionVi: 'Ghép thành công dòng trạng thái trên cùng một dòng bằng 2 lệnh print() và tham số end',
        isHidden: true,
        expectedStdoutContains: ['Trạng thái: Sẵn sàng phục vụ!'],
        pythonAssertCode: `import ast
tree = ast.parse(user_source)
has_end = any(
    isinstance(node, ast.Call)
    and isinstance(node.func, ast.Name)
    and node.func.id == "print"
    and any(kw.arg == "end" for kw in node.keywords)
    for node in ast.walk(tree)
)
print_calls = [
    node for node in ast.walk(tree)
    if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id == "print"
]
assert has_end and len(print_calls) >= 6, 'Cần dùng hai lệnh print() liên tiếp kết hợp tham số end=" " để ghép dòng trạng thái.'`,
      },
    ],
  },
};

export default m01L01IntroPrint;
