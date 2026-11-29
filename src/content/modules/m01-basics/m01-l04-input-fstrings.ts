import type { LessonSpec } from '../../../types/lesson';

export const m01L04InputFstrings: LessonSpec = {
  id: 'm01-l04-input-fstrings',
  moduleId: 'm01-basics',
  order: 4,
  titleVi: 'Nhập xuất với input() & Chuỗi định dạng f-string (PEP 701)',
  broCodeRef: {
    chapter: 4,
    topic: 'User input() and f-strings',
  },
  estimatedMinutes: 15,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Sử dụng hàm input() để nhận dữ liệu từ bàn phím và nắm vững quy tắc: input() luôn trả về kiểu str.',
    'Kết hợp ép kiểu int(input()) hoặc float(input()) để tính toán số học với dữ liệu người dùng nhập vào.',
    'Sử dụng chuỗi định dạng f-string (f"...") chuẩn PEP 701 để nhúng biến, phép tính và dấu nháy lồng nhau gọn gàng.',
  ],
  conceptMarkdownVi: `### 1. Nhận dữ liệu từ bàn phím với \`input()\`

Hàm \`input()\` tạm dừng chương trình để chờ người dùng nhập một dòng văn bản và nhấn **Enter**.

> **Quy tắc vàng:** Kết quả trả về từ \`input()\` **luôn luôn là chuỗi (\`str\`)**, ngay cả khi người dùng gõ chữ số. Nếu muốn tính toán số học, bạn bắt buộc phải ép kiểu ngay bên ngoài: \`int(input())\` hoặc \`float(input())\`.

### 2. Chuỗi định dạng \`f-string\` & Chuẩn PEP 701

Thay vì phải nối chuỗi phức tạp bằng dấu \`+\` và \`str()\`, bạn chỉ cần đặt chữ \`f\` ngay trước dấu nháy mở \`f"..."\`. Mọi biến hoặc phép tính đặt trong cặp ngoặc nhọn \`{...}\` sẽ được Python tự động tính giá trị và chèn thẳng vào chuỗi.

Đặc biệt, theo chuẩn **PEP 701** trên Python hiện đại (3.12–3.14), bạn được phép **tái sử dụng cùng loại dấu nháy kép \`"\`** bên trong biểu thức \`{...}\` của \`f-string\` mà không còn bị lỗi cú pháp:

\`\`\`python
# Đọc tên món, số lượng và đơn giá từ người dùng
ten_mon = input()
so_luong = int(input())
don_gia = int(input())

# Nhúng trực tiếp biến, phép nhân và biểu thức PEP 701 vào f-string
print(f"Món đã chọn: {ten_mon} ({so_luong} phần)")
print(f"Tóm tắt: {f"{so_luong} x {don_gia}"} -> Thành tiền: {so_luong * don_gia} VNĐ")
\`\`\``,
  predictQuiz: {
    code: `# Giả sử người dùng nhập vào từ bàn phím: 15
so_ve = input()
print(f"Tổng: {so_ve * 2}")`,
    options: [
      'Tổng: 30',
      'Tổng: 1515',
      'Tổng: {so_ve * 2}',
      'TypeError',
    ],
    correctIndex: 1,
    explanationVi:
      'Vì input() luôn trả về kiểu chuỗi (str), biến so_ve nhận giá trị chuỗi "15" chứ không phải số nguyên 15. Khi thực hiện so_ve * 2 trong ngoặc nhọn {...} của f-string, Python nhân đôi chuỗi "15" thành "1515". Muốn ra 30 phải dùng int(input()).',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các dòng mã sau để đọc tên hành khách, số lượng vé và giá vé từ bàn phím, tính tổng tiền rồi in thông tin vé tàu Thống Nhất bằng f-string.',
    blocks: [
      'hanh_khach = input()',
      'so_ve = int(input())',
      'gia_ve = int(input())',
      'tong_tien = so_ve * gia_ve',
      'print(f"Hành khách {hanh_khach} đặt {so_ve} vé - Tổng: {tong_tien} VNĐ")',
    ],
    distractors: [],
  },
  codingChallenge: {
    promptVi: `Hãy viết chương trình in phiếu thanh toán tự động cho **Quầy Bánh Mì Sài Gòn** nhận dữ liệu từ bàn phím theo 3 bước:

1. Đọc 3 dòng dữ liệu đầu vào bằng hàm \`input()\`:
   - Dòng 1: Tên món bánh mì, lưu vào biến \`ten_mon\` (kiểu \`str\`).
   - Dòng 2: Số lượng phần mua, ép kiểu sang \`int\` và lưu vào biến \`so_luong\`.
   - Dòng 3: Đơn giá một phần (VNĐ), ép kiểu sang \`int\` và lưu vào biến \`don_gia\`.
2. Tính tổng tiền hoặc nhúng trực tiếp biểu thức \`so_luong * don_gia\` vào **f-string (\`f"..."\`)**.
3. Dùng \`f-string\` để in ra đúng 2 dòng kết quả theo định dạng sau:
   - Dòng 1: \`Món đã chọn: <ten_mon> (<so_luong> phần)\` *(ví dụ: \`Món đã chọn: Bánh mì thịt nướng (3 phần)\`)*
   - Dòng 2: \`Thành tiền: <so_luong * don_gia> VNĐ\` *(ví dụ: \`Thành tiền: 75000 VNĐ\`)*`,
    starterFiles: {
      'main.py': `# Phiếu thanh toán Quầy Bánh Mì Sài Gòn
# TODO 1: Đọc ten_mon (str), so_luong (int) và don_gia (int) từ input()

# TODO 2: Dùng f-string in dòng "Món đã chọn: <ten_mon> (<so_luong> phần)"

# TODO 3: Dùng f-string in dòng "Thành tiền: <so_luong * don_gia> VNĐ"
`,
    },
    solutionCode: `# Phiếu thanh toán Quầy Bánh Mì Sài Gòn
ten_mon = input()
so_luong = int(input())
don_gia = int(input())

print(f"Món đã chọn: {ten_mon} ({f"{so_luong} phần"})")
print(f"Thành tiền: {so_luong * don_gia} VNĐ")
`,
    progressiveHintsVi: [
      'Hãy gọi hàm input() đúng 3 lần theo thứ tự: dòng đầu tiên giữ nguyên kiểu chuỗi cho ten_mon, hai dòng tiếp theo bọc trong hàm int(input()) để chuyển sang số nguyên.',
      'Sử dụng cú pháp f-string bằng cách đặt chữ f trước dấu ngoặc kép: print(f"Món đã chọn: {ten_mon} ({so_luong} phần)") và đưa phép nhân vào trong ngoặc nhọn {...}.',
      'Khung điền khuyết tham khảo:\nten_mon = input()\nso_luong = int(...)\ndon_gia = int(...)\n\nprint(f"Món đã chọn: {...} ({...} phần)")\nprint(f"Thành tiền: {... * ...} VNĐ")',
    ],
    astRules: {
      mustUseNodes: ['Assign', 'Call', 'JoinedStr', 'BinOp'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-standard-order',
        descriptionVi: 'Đọc dữ liệu và in đúng hóa đơn cho 3 phần Bánh mì thịt nướng (25000 VNĐ/phần)',
        isHidden: false,
        stdinLines: ['Bánh mì thịt nướng', '3', '25000'],
        expectedStdoutContains: [
          'Món đã chọn: Bánh mì thịt nướng (3 phần)',
          'Thành tiền: 75000 VNĐ',
        ],
      },
      {
        id: 'tc-02-single-item',
        descriptionVi: 'Xử lý đúng đơn hàng 1 phần Bánh mì chả lụa (20000 VNĐ/phần)',
        isHidden: false,
        stdinLines: ['Bánh mì chả lụa', '1', '20000'],
        expectedStdoutContains: [
          'Món đã chọn: Bánh mì chả lụa (1 phần)',
          'Thành tiền: 20000 VNĐ',
        ],
      },
      {
        id: 'tc-03-zero-quantity-edge',
        descriptionVi: 'Trường hợp biên: số lượng bằng 0 phần trả về Thành tiền: 0 VNĐ',
        isHidden: false,
        stdinLines: ['Bánh mì ốp la', '0', '22000'],
        expectedStdoutContains: [
          'Món đã chọn: Bánh mì ốp la (0 phần)',
          'Thành tiền: 0 VNĐ',
        ],
      },
      {
        id: 'tc-04-zero-price-edge',
        descriptionVi: 'Trường hợp biên: món tặng kèm có đơn giá 0 VNĐ trả về Thành tiền: 0 VNĐ',
        isHidden: false,
        stdinLines: ['Trà tắc tặng kèm', '2', '0'],
        expectedStdoutContains: [
          'Món đã chọn: Trà tắc tặng kèm (2 phần)',
          'Thành tiền: 0 VNĐ',
        ],
      },
      {
        id: 'tc-05-verify-fstring-and-input',
        descriptionVi: 'Kiểm tra ẩn với đơn hàng 4 phần Bánh mì đặc biệt và xác thực dùng f-string + int(input())',
        isHidden: true,
        stdinLines: ['Bánh mì đặc biệt', '4', '35000'],
        expectedStdoutContains: [
          'Món đã chọn: Bánh mì đặc biệt (4 phần)',
          'Thành tiền: 140000 VNĐ',
        ],
        pythonAssertCode: `tree = ast.parse(user_source)
input_calls = [
    node for node in ast.walk(tree)
    if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id == "input"
]
fstrings = [node for node in ast.walk(tree) if isinstance(node, ast.JoinedStr)]
assert len(input_calls) >= 3, "Cần gọi hàm input() đủ 3 lần cho 3 dòng dữ liệu đầu vào."
assert len(fstrings) >= 1, 'Hãy sử dụng chuỗi định dạng f-string (f"...") để tạo nội dung in.'`,
      },
    ],
    guidedSteps: [
      {
        id: 'm01-l04-step-1',
        titleVi: 'Đọc tên món từ bàn phím với input()',
        instructionVi:
          'Dòng đầu tiên nhập vào là tên món bánh mì (kiểu `str`). Gọi hàm `input()` không tham số và lưu vào biến `ten_mon`.',
        syntaxTipVi: 'Cú pháp: `ten_bien = input()`',
        focusMarker: '# Bước 1: Đọc tên món (str)',
        starterCode: `# Phiếu thanh toán Quầy Bánh Mì Sài Gòn\n# Bước 1: Đọc tên món (str)\n`,
        hintVi: 'Gõ: `ten_mon = input()`.',
        solutionSnippet: `ten_mon = input()\n`,
        testCases: [
          {
            id: 'gs-l04-1',
            descriptionVi: 'Đọc biến ten_mon bằng input()',
            isHidden: false,
            stdinLines: ['Bánh mì thịt nướng'],
            pythonAssertCode: `assert ns.get("ten_mon") == "Bánh mì thịt nướng", "Cần lưu kết quả input() vào biến ten_mon."`,
          },
        ],
      },
      {
        id: 'm01-l04-step-2',
        titleVi: 'Đọc số lượng & đơn giá bằng int(input())',
        instructionVi:
          'Vì hai dòng tiếp theo là con số để nhân tính tiền, hãy dùng `int(input())` đọc lần lượt vào biến `so_luong` và `don_gia`.',
        syntaxTipVi: 'Cú pháp: `so = int(input())`',
        focusMarker: '# Bước 2: Đọc so_luong (int) và don_gia (int)',
        scaffoldAppendCode: `# Bước 2: Đọc so_luong (int) và don_gia (int)\n`,
        hintVi: 'Viết 2 dòng:\n`so_luong = int(input())`\n`don_gia = int(input())`',
        solutionSnippet: `ten_mon = input()\nso_luong = int(input())\ndon_gia = int(input())\n`,
        testCases: [
          {
            id: 'gs-l04-2',
            descriptionVi: 'Ép kiểu int(input()) cho so_luong (3) và don_gia (25000)',
            isHidden: false,
            stdinLines: ['Bánh mì thịt nướng', '3', '25000'],
            pythonAssertCode: `assert type(ns.get("so_luong")) is int and ns.get("so_luong") == 3, "so_luong phải là int(input())."\nassert type(ns.get("don_gia")) is int and ns.get("don_gia") == 25000, "don_gia phải là int(input())."`,
          },
        ],
      },
      {
        id: 'm01-l04-step-3',
        titleVi: 'In dòng món đã chọn bằng f-string',
        instructionVi:
          'Dùng `f-string` (`f"..."`) chèn biến `ten_mon` và `so_luong` để in đúng mẫu: `Món đã chọn: Bánh mì thịt nướng (3 phần)`.',
        syntaxTipVi: 'Cú pháp: `print(f"Món đã chọn: {ten_mon} ({so_luong} phần)")`',
        focusMarker: '# Bước 3: In dòng Món đã chọn bằng f-string',
        scaffoldAppendCode: `# Bước 3: In dòng Món đã chọn bằng f-string\n`,
        hintVi: 'Gõ: `print(f"Món đã chọn: {ten_mon} ({so_luong} phần)")`.',
        solutionSnippet: `ten_mon = input()\nso_luong = int(input())\ndon_gia = int(input())\nprint(f"Món đã chọn: {ten_mon} ({so_luong} phần)")\n`,
        astRules: { mustUseNodes: ['Assign', 'Call', 'JoinedStr'] },
        testCases: [
          {
            id: 'gs-l04-3',
            descriptionVi: 'In đúng dòng Món đã chọn dùng f-string',
            isHidden: false,
            stdinLines: ['Bánh mì thịt nướng', '3', '25000'],
            expectedStdoutContains: ['Món đã chọn: Bánh mì thịt nướng (3 phần)'],
          },
        ],
      },
      {
        id: 'm01-l04-step-4',
        titleVi: 'Nhúng phép nhân tính Thành tiền vào f-string',
        instructionVi:
          'Thêm dòng `print()` dùng `f-string` đặt trực tiếp phép tính `{so_luong * don_gia}` vào chuỗi: `Thành tiền: <so_luong * don_gia> VNĐ`.',
        syntaxTipVi: 'Trong `f"..."`, `{a * b}` tự động tính toán rồi in ra kết quả.',
        focusMarker: '# Bước 4: In dòng Thành tiền: {so_luong * don_gia} VNĐ',
        scaffoldAppendCode: `# Bước 4: In dòng Thành tiền: {so_luong * don_gia} VNĐ\n`,
        hintVi: 'Gõ: `print(f"Thành tiền: {so_luong * don_gia} VNĐ")`.',
        solutionSnippet: `ten_mon = input()\nso_luong = int(input())\ndon_gia = int(input())\nprint(f"Món đã chọn: {ten_mon} ({so_luong} phần)")\nprint(f"Thành tiền: {so_luong * don_gia} VNĐ")\n`,
        astRules: { mustUseNodes: ['Assign', 'Call', 'JoinedStr', 'BinOp'] },
        testCases: [
          {
            id: 'gs-l04-4',
            descriptionVi: 'In đủ 2 dòng phiếu thanh toán chuẩn cho mọi đầu vào',
            isHidden: false,
            stdinLines: ['Bánh mì thịt nướng', '3', '25000'],
            expectedStdoutContains: [
              'Món đã chọn: Bánh mì thịt nướng (3 phần)',
              'Thành tiền: 75000 VNĐ',
            ],
          },
        ],
      },
    ],
  },
};

export default m01L04InputFstrings;
