import type { LessonSpec } from '../../../types/lesson';

export const m02L01IfElifElse: LessonSpec = {
  id: 'm02-l01-if-elif-else',
  moduleId: 'm02-conditionals',
  order: 1,
  titleVi: 'Rẽ nhánh if/elif/else & Toán tử so sánh',
  broCodeRef: {
    chapter: 7,
    topic: 'If, elif, else statements and comparison operators',
  },
  estimatedMinutes: 15,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Phân biệt rõ phép gán nhãn (=) và phép so sánh bằng (==) cùng bộ toán tử so sánh (!=, >, <, >=, <=).',
    'Viết cấu trúc rẽ nhánh if, elif, else với thụt lề 4 dấu cách chuẩn PEP 8.',
    'Nhận diện và phòng tránh "bẫy thứ tự nhánh điều kiện" khi kiểm tra các ngưỡng giá trị liên tiếp.',
  ],
  conceptMarkdownVi: `### 1. Phép gán \`=\` khác phép so sánh \`==\` như thế nào?

- **Một dấu bằng \`=\`:** Gán nhãn biến vào giá trị (ví dụ: \`tuoi = 18\`).
- **Hai dấu bằng \`==\`:** Hỏi Python xem hai vế có bằng nhau không, trả về \`True\` hoặc \`False\` (ví dụ: \`tuoi == 18\`).
- Các toán tử so sánh khác: khác nhau \`!=\`, lớn hơn \`>\`, nhỏ hơn \`<\`, lớn hơn hoặc bằng \`>=\`, nhỏ hơn hoặc bằng \`<=\`.

### 2. Cấu trúc \`if\` / \`elif\` / \`else\` và Bẫy thứ tự nhánh

Python kiểm tra các điều kiện **từ trên xuống dưới**. Ngay khi gặp nhánh đầu tiên đúng (\`True\`), Python thực thi khối lệnh thụt lề (4 dấu cách) của nhánh đó rồi **bỏ qua toàn bộ các nhánh \`elif\`/\`else\` phía dưới**.

> **Bẫy kinh điển:** Khi xét điểm từ cao xuống thấp, phải đặt điều kiện chặt hơn (\`diem >= 8.0\`) lên **trước** điều kiện rộng hơn (\`diem >= 5.0\`).

\`\`\`python
diem_tb = float(input())

if diem_tb >= 8.0:
    print("Xếp loại: Giỏi")
elif diem_tb >= 6.5:
    print("Xếp loại: Khá")
elif diem_tb >= 5.0:
    print("Xếp loại: Trung bình")
else:
    print("Xếp loại: Cần cố gắng")
\`\`\``,
  predictQuiz: {
    code: `diem = 85
if diem >= 50:
    print("Đạt")
elif diem >= 80:
    print("Giỏi")
else:
    print("Chưa đạt")`,
    options: [
      'Giỏi',
      'Đạt',
      'Đạt\nGiỏi',
      'Chưa đạt',
    ],
    correctIndex: 1,
    explanationVi:
      'Vì Python kiểm tra từ trên xuống dưới, ở nhánh if đầu tiên điều kiện 85 >= 50 đã đúng (True). Python in ngay "Đạt" và thoát khỏi toàn bộ cụm if/elif/else mà không kiểm tra nhánh elif diem >= 80 nữa.',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các dòng mã sau để đọc chỉ số bụi mịn AQI từ bàn phím và phân loại chất lượng không khí theo thứ tự tăng dần từ Tốt, Trung bình đến Kém.',
    blocks: [
      'aqi = int(input())',
      'if aqi <= 50:',
      '    print("Không khí: Tốt")',
      'elif aqi <= 100:',
      '    print("Không khí: Trung bình")',
      'else:',
      '    print("Không khí: Kém")',
    ],
    distractors: [],
  },
  codingChallenge: {
    promptVi: `Hệ thống bán vé tự động của tuyến **Tàu Điện Metro Bến Thành – Suối Tiên** phân loại giá vé theo độ tuổi hành khách. Hãy viết chương trình thực hiện các bước sau:

1. Đọc số nguyên \`tuoi\` từ bàn phím bằng \`int(input())\`.
2. Dùng cấu trúc \`if\` / \`elif\` / \`else\` kiểm tra và in chính xác 1 dòng thông báo tương ứng:
   - Nếu \`tuoi < 6\`: In \`Miễn phí vé (Trẻ em dưới 6 tuổi)\`
   - Ngược lại, nếu \`tuoi < 18\`: In \`Vé học sinh: 10000 VNĐ\`
   - Ngược lại, nếu \`tuoi < 60\`: In \`Vé người lớn: 20000 VNĐ\`
   - Ngược lại (từ \`60\` tuổi trở lên): In \`Vé người cao tuổi: 10000 VNĐ\``,
    starterFiles: {
      'main.py': `# Hệ thống tính giá vé Tàu Điện Metro Bến Thành – Suối Tiên
# TODO 1: Đọc số nguyên tuoi từ input()

# TODO 2: Dùng if / elif / else kiểm tra các mốc tuổi 6, 18, 60 và in loại vé
`,
    },
    solutionCode: `# Hệ thống tính giá vé Tàu Điện Metro Bến Thành – Suối Tiên
tuoi = int(input())

if tuoi < 6:
    print("Miễn phí vé (Trẻ em dưới 6 tuổi)")
elif tuoi < 18:
    print("Vé học sinh: 10000 VNĐ")
elif tuoi < 60:
    print("Vé người lớn: 20000 VNĐ")
else:
    print("Vé người cao tuổi: 10000 VNĐ")
`,
    progressiveHintsVi: [
      'Hãy sắp xếp các điều kiện theo thứ tự tuổi tăng dần: kiểm tra < 6 trước, sau đó elif < 18, tiếp theo elif < 60, và cuối cùng là else cho người từ 60 tuổi trở lên.',
      'Đừng quên dấu hai chấm (:) ở cuối mỗi dòng if, elif, else và thụt lề 4 dấu cách cho lệnh print() nằm bên trong mỗi nhánh.',
      'Khung điền khuyết tham khảo:\ntuoi = int(input())\n\nif tuoi < 6:\n    print("Miễn phí vé (Trẻ em dưới 6 tuổi)")\nelif tuoi < ...:\n    print("Vé học sinh: 10000 VNĐ")\nelif tuoi < ...:\n    print("Vé người lớn: 20000 VNĐ")\nelse:\n    print("...")',
    ],
    astRules: {
      mustUseNodes: ['Assign', 'Call', 'If', 'Compare'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-child-free',
        descriptionVi: 'Hành khách 4 tuổi (dưới 6 tuổi) được miễn phí vé',
        isHidden: false,
        stdinLines: ['4'],
        expectedStdoutContains: ['Miễn phí vé (Trẻ em dưới 6 tuổi)'],
      },
      {
        id: 'tc-02-student-boundary-6',
        descriptionVi: 'Trường hợp biên đúng 6 tuổi được tính Vé học sinh: 10000 VNĐ',
        isHidden: false,
        stdinLines: ['6'],
        expectedStdoutContains: ['Vé học sinh: 10000 VNĐ'],
      },
      {
        id: 'tc-03-adult-boundary-18',
        descriptionVi: 'Trường hợp biên đúng 18 tuổi được tính Vé người lớn: 20000 VNĐ',
        isHidden: false,
        stdinLines: ['18'],
        expectedStdoutContains: ['Vé người lớn: 20000 VNĐ'],
      },
      {
        id: 'tc-04-senior-boundary-60',
        descriptionVi: 'Trường hợp biên đúng 60 tuổi được hưởng Vé người cao tuổi: 10000 VNĐ',
        isHidden: false,
        stdinLines: ['60'],
        expectedStdoutContains: ['Vé người cao tuổi: 10000 VNĐ'],
      },
      {
        id: 'tc-05-hidden-adult-35',
        descriptionVi: 'Kiểm tra ẩn với hành khách 35 tuổi và xác thực cấu trúc if/elif/else',
        isHidden: true,
        stdinLines: ['35'],
        expectedStdoutContains: ['Vé người lớn: 20000 VNĐ'],
        pythonAssertCode: `tree = ast.parse(user_source)
if_nodes = [node for node in ast.walk(tree) if isinstance(node, ast.If)]
assert len(if_nodes) >= 2, "Cần sử dụng cấu trúc if kết hợp elif/else để phân loại đủ 4 nhóm tuổi."`,
      },
    ],
  },
};

export default m02L01IfElifElse;
