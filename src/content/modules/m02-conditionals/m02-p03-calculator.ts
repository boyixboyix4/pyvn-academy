import type { LessonSpec } from '../../../types/lesson';

export const m02P03Calculator: LessonSpec = {
  id: 'm02-p03-calculator',
  moduleId: 'm02-conditionals',
  order: 5,
  titleVi: 'Dự án P3: Máy tính cầm tay thông minh (4 phép tính & chống chia 0)',
  broCodeRef: {
    chapter: 8,
    topic: 'Python calculator program',
  },
  estimatedMinutes: 20,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Xây dựng máy tính 4 phép toán (+, -, *, /) hoàn chỉnh với cấu trúc rẽ nhánh if/elif/else hoặc match-case.',
    'Kiểm tra điều kiện biên so_b == 0 trước khi thực hiện phép chia để ngăn chặn lỗi ZeroDivisionError.',
    'Làm tròn kết quả số thực đến 2 chữ số thập phân bằng round(..., 2) và xử lý thông báo khi nhập sai ký hiệu phép toán.',
  ],
  conceptMarkdownVi: `### Dự án thực chiến P3: Máy tính cầm tay thông minh

Một ứng dụng máy tính bỏ túi cần nhận vào hai con số thực (\`so_a\`, \`so_b\`) cùng ký hiệu phép toán (\`"+"\`, \`"-"\`, \`"*"\`, \`"/"\`), sau đó rẽ nhánh đến đúng công thức tương ứng.

### Hai chốt chặn an toàn bắt buộc phải có
1. **Chặn lỗi chia cho \`0\` (\`ZeroDivisionError\`):**
   Trong toán học và lập trình, phép chia \`so_a / 0\` sẽ làm chương trình dừng đột ngột với lỗi \`ZeroDivisionError\`. Vì vậy, bên trong nhánh phép chia \`"/"\`, ta phải kiểm tra \`if so_b == 0:\` để in thông báo cảnh báo thân thiện thay vì thực hiện phép chia.
2. **Bắt ký hiệu phép toán lạ:**
   Luôn có nhánh \`else:\` (hoặc \`case _:\`) ở cuối để báo lỗi khi người dùng gõ nhầm ký tự không hỗ trợ (như \`"^"\` hay \`"@"\`).

\`\`\`python
so_a = float(input())
phep_toan = input()
so_b = float(input())

match phep_toan:
    case "+":
        print(f"Kết quả: {round(so_a + so_b, 2)}")
    case "/":
        if so_b == 0:
            print("Lỗi: Không thể chia cho số 0!")
        else:
            print(f"Kết quả: {round(so_a / so_b, 2)}")
\`\`\``,
  predictQuiz: {
    code: `a = 10.0
op = "/"
b = 0.0
if op == "/" and b == 0:
    print("Cảnh báo chia 0")
elif op == "/":
    print(a / b)`,
    options: [
      'ZeroDivisionError',
      'Cảnh báo chia 0',
      '0.0',
      'None',
    ],
    correctIndex: 1,
    explanationVi:
      'Nhánh if đầu tiên kiểm tra op == "/" and b == 0 trước khi thực hiện phép chia a / b. Vì b bằng 0.0 (0.0 == 0 là True), chương trình in ra "Cảnh báo chia 0" và không chạm tới dòng a / b nên tránh được lỗi ZeroDivisionError.',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các dòng mã sau để tạo máy tính xử lý phép chia có kiểm tra chia cho 0.',
    blocks: [
      'a = float(input())',
      'op = input()',
      'b = float(input())',
      'if op == "/" and b == 0:',
      '    print("Lỗi: Không thể chia cho số 0!")',
      'elif op == "/":',
      '    print(f"Kết quả: {round(a / b, 2)}")',
    ],
    distractors: [],
  },
  codingChallenge: {
    promptVi: `Hãy xây dựng **Dự án P3: Máy tính cầm tay thông minh** theo 4 mốc tuần tự (Milestones) sau:

### Milestone 1: Đọc hai toán hạng và ký hiệu phép toán
Đọc lần lượt 3 dòng từ \`input()\`:
1. \`so_a\` (kiểu \`float\`): Số thứ nhất — đọc bằng \`float(input())\`.
2. \`phep_toan\` (kiểu \`str\`): Ký hiệu phép toán (\`"+"\`, \`"-"\`, \`"*"\`, \`"/"\`) — đọc bằng \`input()\`.
3. \`so_b\` (kiểu \`float\`): Số thứ hai — đọc bằng \`float(input())\`.

### Milestone 2: Xử lý 3 phép toán \`+\`, \`-\`, \`*\`
Dùng \`match-case\` hoặc \`if/elif/else\` kiểm tra \`phep_toan\`. Với \`"+"\` (cộng), \`"-"\` (trừ), \`"*"\` (nhân), tính kết quả, làm tròn 2 chữ số thập phân bằng \`round(ket_qua, 2)\` và in:
\`Kết quả: <giá_trị_đã_làm_tròn>\`

### Milestone 3: Xử lý phép chia \`/\` và chặn lỗi chia cho \`0\`
Khi \`phep_toan == "/"\`:
- Nếu \`so_b == 0\`: In chính xác \`Lỗi: Không thể chia cho số 0!\`
- Ngược lại: In \`Kết quả: <round(so_a / so_b, 2)>\`

### Milestone 4: Bắt ký hiệu phép toán không hợp lệ
Nếu \`phep_toan\` không thuộc 4 ký hiệu \`"+"\`, \`"-"\`, \`"*"\`, \`"/"\`:
In chính xác \`Lỗi: Phép toán không hợp lệ!\``,
    starterFiles: {
      'main.py': `# Dự án P3: Máy tính cầm tay thông minh

# TODO Milestone 1: Đọc so_a (float), phep_toan (str), so_b (float)

# TODO Milestone 2: Xử lý các phép toán "+", "-", "*" với round(..., 2)

# TODO Milestone 3: Xử lý phép chia "/" (kiểm tra so_b == 0 trước khi chia)

# TODO Milestone 4: Xử lý nhánh mặc định khi phép toán không hợp lệ
`,
    },
    solutionCode: `# Dự án P3: Máy tính cầm tay thông minh
so_a = float(input())
phep_toan = input()
so_b = float(input())

match phep_toan:
    case "+":
        print(f"Kết quả: {round(so_a + so_b, 2)}")
    case "-":
        print(f"Kết quả: {round(so_a - so_b, 2)}")
    case "*":
        print(f"Kết quả: {round(so_a * so_b, 2)}")
    case "/":
        if so_b == 0:
            print("Lỗi: Không thể chia cho số 0!")
        else:
            print(f"Kết quả: {round(so_a / so_b, 2)}")
    case _:
        print("Lỗi: Phép toán không hợp lệ!")
`,
    progressiveHintsVi: [
      'Bạn có thể dùng match phep_toan: hoặc if phep_toan == "+": ... elif ... else:. Hãy nhớ bọc kết quả mỗi phép tính trong hàm round(..., 2).',
      'Ở nhánh phép chia "/", hãy đặt câu lệnh if so_b == 0: bên trong để kiểm tra mẫu số trước khi thực hiện so_a / so_b.',
      'Khung điền khuyết tham khảo:\nso_a = float(input())\nphep_toan = input()\nso_b = float(input())\n\nmatch phep_toan:\n    case "+":\n        print(f"Kết quả: {round(so_a + so_b, 2)}")\n    case "-":\n        print(f"Kết quả: {round(..., 2)}")\n    case "*":\n        print(f"Kết quả: {round(..., 2)}")\n    case "/":\n        if so_b == 0:\n            print("Lỗi: Không thể chia cho số 0!")\n        else:\n            print(f"Kết quả: {round(so_a / so_b, 2)}")\n    case _:\n        print("...")',
    ],
    astRules: {
      mustUseNodes: ['Assign', 'Call', 'BinOp', 'Compare'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-milestone-1-2-add-multiply',
        descriptionVi: 'Milestone 1 & 2: Tính đúng phép nhân số thực 12.5 * 3 = 37.5',
        isHidden: false,
        stdinLines: ['12.5', '*', '3'],
        expectedStdoutContains: ['Kết quả: 37.5'],
      },
      {
        id: 'tc-02-milestone-3-normal-division',
        descriptionVi: 'Milestone 3: Tính đúng phép chia 10 / 3 làm tròn 2 chữ số thập phân (3.33)',
        isHidden: false,
        stdinLines: ['10', '/', '3'],
        expectedStdoutContains: ['Kết quả: 3.33'],
      },
      {
        id: 'tc-03-milestone-3-zero-division-guard',
        descriptionVi: 'Milestone 3 (Biên chia 0): Chặn phép chia 25 / 0 và in cảnh báo thân thiện',
        isHidden: false,
        stdinLines: ['25', '/', '0'],
        expectedStdoutContains: ['Lỗi: Không thể chia cho số 0!'],
      },
      {
        id: 'tc-04-milestone-4-invalid-operator',
        descriptionVi: 'Milestone 4: Báo lỗi khi người dùng nhập phép toán không hỗ trợ ("^")',
        isHidden: false,
        stdinLines: ['8', '^', '2'],
        expectedStdoutContains: ['Lỗi: Phép toán không hợp lệ!'],
      },
      {
        id: 'tc-05-hidden-addition-and-subtraction',
        descriptionVi: 'Kiểm tra ẩn với phép trừ ra số âm (15.2 - 20.7 = -5.5)',
        isHidden: true,
        stdinLines: ['15.2', '-', '20.7'],
        expectedStdoutContains: ['Kết quả: -5.5'],
      },
    ],
  },
};

export default m02P03Calculator;
