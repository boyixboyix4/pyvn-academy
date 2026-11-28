import type { LessonSpec } from '../../../types/lesson';

export const m04L04NestedLoops: LessonSpec = {
  id: 'm04-l04-nested-loops',
  moduleId: 'm04-loops',
  order: 4,
  titleVi: 'Vòng lặp lồng nhau (Nested Loops) & Lưới tọa độ 2 chiều',
  broCodeRef: {
    chapter: 20,
    topic: 'Nested loops in Python',
  },
  estimatedMinutes: 15,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Hiểu quy luật thực thi của vòng lặp lồng nhau: với mỗi 1 bước của vòng lặp ngoài, vòng lặp trong chạy trọn vẹn từ đầu đến cuối.',
    'Kết hợp print(..., end=" ") ở vòng lặp trong và print() ở cuối vòng lặp ngoài để vẽ bảng lưới 2 chiều (hàng × cột).',
    'Tính toán số lần lặp tổng cộng của hai vòng lặp lồng nhau (so_hang * so_cot).',
  ],
  conceptMarkdownVi: `### 1. Quy luật "Kim giờ và Kim phút" của Vòng lặp lồng nhau

**Vòng lặp lồng nhau (Nested Loop)** là một vòng lặp nằm bên trong thân của một vòng lặp khác:
- **Vòng lặp ngoài (Outer loop):** Giống như kim giờ — điều khiển từng **Hàng (Row)**.
- **Vòng lặp trong (Inner loop):** Giống như kim phút — với **mỗi 1 lượt** của vòng lặp ngoài, vòng lặp trong sẽ chạy **hết toàn bộ các Cột (Columns)** của hàng đó.

### 2. Kỹ thuật in bảng lưới 2 chiều với \`end\` và \`print()\`
- Bên trong **vòng lặp trong**, dùng \`print(..., end=" ")\` để giữ các phần tử của cùng một hàng nằm ngang trên một dòng.
- Ngay sau khi **vòng lặp trong kết thúc** (thụt lề ngang cấp với chữ \`for\` của vòng trong), gọi lệnh \`print()\` rỗng để **xuống dòng** trước khi sang hàng mới.

\`\`\`python
so_hang = 2
so_cot = 3

for h in range(1, so_hang + 1):
    for c in range(1, so_cot + 1):
        print(f"({h},{c})", end=" ")
    print()  # Xuống dòng khi hết 1 hàng
\`\`\``,
  predictQuiz: {
    code: `dem = 0
for h in range(2):
    for c in range(3):
        dem += 1
print(dem)`,
    options: [
      '5',
      '6',
      '3',
      '2',
    ],
    correctIndex: 1,
    explanationVi:
      'Vòng lặp ngoài chạy 2 lần (h = 0, 1). Trong mỗi lần của vòng ngoài, vòng lặp trong chạy đủ 3 lần (c = 0, 1, 2). Tổng số lần lệnh dem += 1 được thực thi là 2 * 3 = 6.',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết tham số end="" để vẽ hình chữ nhật bằng ký tự dấu sao (*) gồm so_hang hàng và so_cot cột.',
    blocks: [
      'so_hang = int(input())',
      'so_cot = int(input())',
      'for h in range(so_hang):',
      '    for c in range(so_cot):',
      '        print("*", end="")',
      '    print()',
    ],
    distractors: [],
    fadedBlanks: {
      4: 'end="")',
    },
  },
  codingChallenge: {
    promptVi: `Hệ thống hiển thị sơ đồ ghế phòng chiếu của **Rạp Phim CGV Việt Nam** nhận 2 số nguyên từ \`input()\`:
1. \`so_hang\` (kiểu \`int\`): Tổng số hàng ghế (đánh số từ \`1\` đến \`so_hang\`).
2. \`so_ghe\` (kiểu \`int\`): Số ghế trên mỗi hàng (đánh số từ \`1\` đến \`so_ghe\`).

Hãy viết chương trình thực hiện 3 bước sau:
1. Dùng **2 vòng lặp \`for\` lồng nhau**:
   - Vòng ngoài lặp biến \`hang\` từ \`1\` đến \`so_hang\` (\`range(1, so_hang + 1)\`).
   - Vòng trong lặp biến \`ghe\` từ \`1\` đến \`so_ghe\` (\`range(1, so_ghe + 1)\`), in nhãn ghế theo định dạng \`[H<hang>-G<ghe>]\` kèm tham số \`end=" "\` để các ghế cùng hàng xếp ngang cách nhau 1 dấu cách.
2. Kết thúc mỗi hàng (ngay sau vòng lặp trong), gọi \`print()\` để xuống dòng cho hàng ghế tiếp theo.
3. Sau khi vẽ xong toàn bộ sơ đồ, in dòng tổng kết ở cuối cùng:
   \`Tổng số ghế: <so_hang * so_ghe>\``,
    starterFiles: {
      'main.py': `# Sơ đồ ghế phòng chiếu Rạp Phim CGV Việt Nam
so_hang = int(input())
so_ghe = int(input())

# TODO 1: Dùng 2 vòng lặp for lồng nhau in "[H<hang>-G<ghe>]" với end=" "
# Đừng quên gọi print() xuống dòng sau khi kết thúc mỗi hàng

# TODO 2: Ngoài vòng lặp, in "Tổng số ghế: <so_hang * so_ghe>"
`,
    },
    solutionCode: `# Sơ đồ ghế phòng chiếu Rạp Phim CGV Việt Nam
so_hang = int(input())
so_ghe = int(input())

for hang in range(1, so_hang + 1):
    for ghe in range(1, so_ghe + 1):
        print(f"[H{hang}-G{ghe}]", end=" ")
    print()

print(f"Tổng số ghế: {so_hang * so_ghe}")
`,
    progressiveHintsVi: [
      'Cả hai vòng lặp đều đếm từ 1 nên hãy dùng range(1, so_hang + 1) cho vòng ngoài và range(1, so_ghe + 1) cho vòng trong.',
      'Chú ý mức thụt lề của lệnh print() rỗng: nó phải thụt vào 4 dấu cách (ngang hàng với từ khóa for của vòng lặp trong) để chỉ xuống dòng khi đã in hết một hàng ghế.',
      'Khung điền khuyết tham khảo:\nso_hang = int(input())\nso_ghe = int(input())\n\nfor hang in range(1, so_hang + 1):\n    for ghe in range(1, ...):\n        print(f"[H{hang}-G{ghe}]", end=...)\n    print()\n\nprint(f"Tổng số ghế: {so_hang * so_ghe}")',
    ],
    astRules: {
      mustUseNodes: ['Assign', 'Call', 'For', 'BinOp', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-grid-2x3',
        descriptionVi: 'Vẽ đúng sơ đồ phòng chiếu 2 hàng × 3 ghế (Tổng số ghế: 6)',
        isHidden: false,
        stdinLines: ['2', '3'],
        expectedStdoutContains: [
          '[H1-G1] [H1-G2] [H1-G3]',
          '[H2-G1] [H2-G2] [H2-G3]',
          'Tổng số ghế: 6',
        ],
      },
      {
        id: 'tc-02-single-seat-1x1',
        descriptionVi: 'Trường hợp biên phòng VIP 1 hàng × 1 ghế ([H1-G1], Tổng số ghế: 1)',
        isHidden: false,
        stdinLines: ['1', '1'],
        expectedStdoutContains: [
          '[H1-G1]',
          'Tổng số ghế: 1',
        ],
      },
      {
        id: 'tc-03-zero-rows-edge',
        descriptionVi: 'Trường hợp biên 0 hàng × 4 ghế trả về Tổng số ghế: 0',
        isHidden: false,
        stdinLines: ['0', '4'],
        expectedStdoutContains: ['Tổng số ghế: 0'],
      },
      {
        id: 'tc-04-grid-3x2',
        descriptionVi: 'Vẽ đúng sơ đồ 3 hàng × 2 ghế (Tổng số ghế: 6)',
        isHidden: false,
        stdinLines: ['3', '2'],
        expectedStdoutContains: [
          '[H1-G1] [H1-G2]',
          '[H2-G1] [H2-G2]',
          '[H3-G1] [H3-G2]',
          'Tổng số ghế: 6',
        ],
      },
      {
        id: 'tc-05-hidden-verify-nested-for-ast',
        descriptionVi: 'Kiểm tra ẩn sơ đồ 3 hàng × 4 ghế (12 ghế) và xác thực cấu trúc for lồng nhau',
        isHidden: true,
        stdinLines: ['3', '4'],
        expectedStdoutContains: [
          '[H3-G4]',
          'Tổng số ghế: 12',
        ],
        pythonAssertCode: `tree = ast.parse(user_source)
has_nested_for = any(
    isinstance(node, ast.For)
    and any(isinstance(child, ast.For) for child in ast.walk(node) if child is not node)
    for node in ast.walk(tree)
)
assert has_nested_for, "Hãy sử dụng 2 vòng lặp for lồng nhau để vẽ sơ đồ hàng và ghế."`,
      },
    ],
  },
};

export default m04L04NestedLoops;
