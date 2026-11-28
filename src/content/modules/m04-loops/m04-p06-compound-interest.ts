import type { LessonSpec } from '../../../types/lesson';

export const m04P06CompoundInterest: LessonSpec = {
  id: 'm04-p06-compound-interest',
  moduleId: 'm04-loops',
  order: 5,
  titleVi: 'Dự án P6: Máy tính lãi kép tiết kiệm (Compound Interest)',
  broCodeRef: {
    chapter: 17,
    topic: 'Compound interest calculator project',
  },
  estimatedMinutes: 25,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Kết hợp vòng lặp while để xác thực cả 3 thông số tài chính (vốn gốc > 0, lãi suất > 0, số năm > 0).',
    'Sử dụng vòng lặp for để mô phỏng bảng sao kê lãi kép tích lũy qua từng năm.',
    'Định dạng số tiền VNĐ có dấu phẩy ngăn cách hàng nghìn (:,.0f) trong báo cáo tài chính.',
  ],
  conceptMarkdownVi: `### Dự án thực chiến P6: Máy tính Lãi Kép Tiết Kiệm

**Lãi kép (Compound Interest)** là cơ chế *"lãi mẹ đẻ lãi con"*: tiền lãi sau mỗi kỳ hạn được cộng dồn vào vốn gốc để tiếp tục sinh lãi cho kỳ tiếp theo.

### Công thức lãi kép theo năm
Nếu gửi số tiền vốn gốc $P$ (\`von_goc\`) với lãi suất $r\\%$/năm (\`lai_suat\`), thì tổng số dư $A$ (\`so_du\`) sau năm thứ $t$ (\`nam\`) là:

$$A = P \\times \\left(1 + \\frac{r}{100}\\right)^t$$

### Kết hợp \`while\` (Xác thực) + \`for\` (Mô phỏng từng năm)
1. Dùng 3 vòng lặp \`while\` riêng biệt để đảm bảo người dùng không nhập số $\\le 0$ cho vốn gốc, lãi suất và số năm gửi.
2. Dùng vòng lặp \`for nam in range(1, so_nam + 1):\` để in bảng tăng trưởng tài sản qua từng năm với Format Specifier \`:,.0f\`.

\`\`\`python
von_goc = float(input())
while von_goc <= 0:
    print("Vốn gốc phải lớn hơn 0!")
    von_goc = float(input())
\`\`\``,
  predictQuiz: {
    code: `von = 1000000
lai_suat = 10
so_du = von * ((1 + lai_suat / 100) ** 2)
print(f"{so_du:,.0f}")`,
    options: [
      '1,200,000',
      '1,210,000',
      '1,100,000',
      '2,200,000',
    ],
    correctIndex: 1,
    explanationVi:
      'Sau năm 1, số dư là 1,000,000 * 1.1 = 1,100,000. Sang năm 2, lãi 10% tính trên 1,100,000 nên số dư là 1,000,000 * (1.1 ** 2) = 1,210,000 (nhiều hơn lãi đơn 10,000).',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết công thức lũy thừa ** nam để xác thực vốn gốc và in bảng lãi kép qua từng năm.',
    blocks: [
      'von_goc = float(input())',
      'while von_goc <= 0:',
      '    von_goc = float(input())',
      'lai_suat = float(input())',
      'so_nam = int(input())',
      'for nam in range(1, so_nam + 1):',
      '    so_du = von_goc * ((1 + lai_suat / 100) ** nam)',
      '    print(f"Năm {nam}: {so_du:,.0f} VNĐ")',
    ],
    distractors: [],
    fadedBlanks: {
      6: '** nam)',
    },
  },
  codingChallenge: {
    promptVi: `Hãy xây dựng **Dự án P6: Máy tính lãi kép tiết kiệm ngân hàng** theo 4 mốc tuần tự (Milestones) sau:

### Milestone 1: Đọc và xác thực Vốn gốc (\`von_goc > 0\`)
- Đọc \`von_goc = float(input())\`.
- Dùng vòng lặp \`while von_goc <= 0:\`:
  - In \`Lỗi: Số tiền gốc phải lớn hơn 0! Vui lòng nhập lại.\`
  - Đọc lại \`von_goc = float(input())\`.

### Milestone 2: Đọc và xác thực Lãi suất (\`lai_suat > 0\`) và Số năm (\`so_nam > 0\`)
- Đọc \`lai_suat = float(input())\`. Dùng \`while lai_suat <= 0:\` in \`Lỗi: Lãi suất phải lớn hơn 0! Vui lòng nhập lại.\` và đọc lại \`lai_suat = float(input())\`.
- Đọc \`so_nam = int(input())\`. Dùng \`while so_nam <= 0:\` in \`Lỗi: Số năm gửi phải lớn hơn 0! Vui lòng nhập lại.\` và đọc lại \`so_nam = int(input())\`.

### Milestone 3: In bảng sao kê lãi kép từng năm bằng vòng lặp \`for\`
Dùng vòng lặp \`for nam in range(1, so_nam + 1):\`:
- Tính \`so_du = von_goc * ((1 + lai_suat / 100) ** nam)\`.
- In dòng sao kê định dạng \`:,.0f\`:
  \`Năm <nam>: <so_du:,.0f> VNĐ\`

### Milestone 4: Tổng kết tổng tiền lãi thực nhận
Sau khi kết thúc vòng lặp \`for\`, tính \`tien_lai = so_du - von_goc\` và in dòng tổng kết định dạng \`:,.0f\`:
\`Tổng tiền lãi nhận được: <tien_lai:,.0f> VNĐ\``,
    starterFiles: {
      'main.py': `# Dự án P6: Máy tính lãi kép tiết kiệm ngân hàng

# TODO Milestone 1: Đọc von_goc (float) và dùng while kiểm tra von_goc <= 0

# TODO Milestone 2: Đọc và dùng while kiểm tra lai_suat (float, <= 0) và so_nam (int, <= 0)

# TODO Milestone 3: Dùng for nam in range(1, so_nam + 1): tính so_du và in "Năm <nam>: <so_du:,.0f> VNĐ"

# TODO Milestone 4: Tính tien_lai = so_du - von_goc và in "Tổng tiền lãi nhận được: <tien_lai:,.0f> VNĐ"
`,
    },
    solutionCode: `# Dự án P6: Máy tính lãi kép tiết kiệm ngân hàng
von_goc = float(input())
while von_goc <= 0:
    print("Lỗi: Số tiền gốc phải lớn hơn 0! Vui lòng nhập lại.")
    von_goc = float(input())

lai_suat = float(input())
while lai_suat <= 0:
    print("Lỗi: Lãi suất phải lớn hơn 0! Vui lòng nhập lại.")
    lai_suat = float(input())

so_nam = int(input())
while so_nam <= 0:
    print("Lỗi: Số năm gửi phải lớn hơn 0! Vui lòng nhập lại.")
    so_nam = int(input())

so_du = von_goc
for nam in range(1, so_nam + 1):
    so_du = von_goc * ((1 + lai_suat / 100) ** nam)
    print(f"Năm {nam}: {so_du:,.0f} VNĐ")

tien_lai = so_du - von_goc
print(f"Tổng tiền lãi nhận được: {tien_lai:,.0f} VNĐ")
`,
    progressiveHintsVi: [
      'Viết 3 cụm while liên tiếp cho von_goc, lai_suat và so_nam. Mỗi cụm đọc giá trị ban đầu trước while, và đọc lại giá trị bên trong thân while.',
      'Trong vòng lặp for nam in range(1, so_nam + 1):, công thức lãi kép là so_du = von_goc * ((1 + lai_suat / 100) ** nam). Khi in dùng format specifier :,.0f.',
      'Khung điền khuyết tham khảo:\nvon_goc = float(input())\nwhile von_goc <= 0:\n    print("Lỗi: Số tiền gốc phải lớn hơn 0! Vui lòng nhập lại.")\n    von_goc = float(input())\n...\nfor nam in range(1, so_nam + 1):\n    so_du = von_goc * ((1 + lai_suat / 100) ** ...)\n    print(f"Năm {nam}: {so_du:,.0f} VNĐ")\n\ntien_lai = so_du - von_goc\nprint(f"Tổng tiền lãi nhận được: {tien_lai:,.0f} VNĐ")',
    ],
    astRules: {
      mustUseNodes: ['Assign', 'Call', 'While', 'For', 'BinOp', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-valid-inputs-2-years',
        descriptionVi: 'Milestone 3 & 4: Tính đúng sổ tiết kiệm 10,000,000 VNĐ, lãi 10%/năm trong 2 năm',
        isHidden: false,
        stdinLines: ['10000000', '10', '2'],
        expectedStdoutContains: [
          'Năm 1: 11,000,000 VNĐ',
          'Năm 2: 12,100,000 VNĐ',
          'Tổng tiền lãi nhận được: 2,100,000 VNĐ',
        ],
      },
      {
        id: 'tc-02-milestone-1-invalid-principal',
        descriptionVi: 'Milestone 1: Từ chối vốn gốc <= 0 (-5000000 và 0) trước khi nhận 1,000,000 VNĐ',
        isHidden: false,
        stdinLines: ['-5000000', '0', '1000000', '8', '1'],
        expectedStdoutContains: [
          'Lỗi: Số tiền gốc phải lớn hơn 0! Vui lòng nhập lại.',
          'Năm 1: 1,080,000 VNĐ',
          'Tổng tiền lãi nhận được: 80,000 VNĐ',
        ],
      },
      {
        id: 'tc-03-milestone-2-invalid-rate-and-years',
        descriptionVi: 'Milestone 2: Từ chối lãi suất <= 0 (-5) và số năm <= 0 (0) rồi tính đúng khi nhập lại',
        isHidden: false,
        stdinLines: ['2000000', '-5', '10', '0', '2'],
        expectedStdoutContains: [
          'Lỗi: Lãi suất phải lớn hơn 0! Vui lòng nhập lại.',
          'Lỗi: Số năm gửi phải lớn hơn 0! Vui lòng nhập lại.',
          'Năm 2: 2,420,000 VNĐ',
          'Tổng tiền lãi nhận được: 420,000 VNĐ',
        ],
      },
      {
        id: 'tc-04-three-years-compound',
        descriptionVi: 'Mô phỏng 3 năm tiết kiệm 50,000,000 VNĐ với lãi suất 6%/năm',
        isHidden: false,
        stdinLines: ['50000000', '6', '3'],
        expectedStdoutContains: [
          'Năm 1: 53,000,000 VNĐ',
          'Năm 2: 56,180,000 VNĐ',
          'Năm 3: 59,550,800 VNĐ',
          'Tổng tiền lãi nhận được: 9,550,800 VNĐ',
        ],
      },
      {
        id: 'tc-05-hidden-verify-three-while-loops',
        descriptionVi: 'Kiểm tra ẩn xác thực có đủ 3 vòng lặp while kiểm tra đầu vào và 1 vòng lặp for',
        isHidden: true,
        stdinLines: ['0', '5000000', '0', '5', '-1', '2'],
        expectedStdoutContains: [
          'Năm 2: 5,512,500 VNĐ',
          'Tổng tiền lãi nhận được: 512,500 VNĐ',
        ],
        pythonAssertCode: `tree = ast.parse(user_source)
while_nodes = [node for node in ast.walk(tree) if isinstance(node, ast.While)]
for_nodes = [node for node in ast.walk(tree) if isinstance(node, ast.For)]
assert len(while_nodes) >= 3 and len(for_nodes) >= 1, "Cần sử dụng đủ 3 vòng lặp while để xác thực 3 đầu vào và 1 vòng lặp for để tính lãi kép từng năm."`,
      },
    ],
  },
};

export default m04P06CompoundInterest;
