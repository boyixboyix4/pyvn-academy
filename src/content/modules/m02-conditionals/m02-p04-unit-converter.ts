import type { LessonSpec } from '../../../types/lesson';

export const m02P04UnitConverter: LessonSpec = {
  id: 'm02-p04-unit-converter',
  moduleId: 'm02-conditionals',
  order: 6,
  titleVi: 'Dự án P4: Bộ chuyển đổi đơn vị đa năng (Cân nặng & Nhiệt độ)',
  broCodeRef: {
    chapter: 9,
    topic: 'Weight and temperature conversion programs',
  },
  estimatedMinutes: 25,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Tích hợp hai bài toán kinh điển (chuyển đổi Cân nặng kg/lb và Nhiệt độ °C/°F) vào một công cụ đa năng.',
    'Sử dụng cấu trúc match-case để điều phối đúng công thức vật lý theo mã chế độ.',
    'Làm tròn kết quả đo lường đến 2 chữ số thập phân bằng round(..., 2) và xử lý mã chế độ sai với case _:.',
  ],
  conceptMarkdownVi: `### Dự án thực chiến P4: Bộ chuyển đổi đơn vị đa năng

Khi đọc tài liệu quốc tế, công thức nấu ăn hay dự báo thời tiết nước ngoài, ta thường gặp đơn vị **Pound (\`lb\`)** thay cho **Kilogram (\`kg\`)** và độ **Fahrenheit (\`°F\`)** thay cho độ **Celsius (\`°C\`)**.

### Bốn công thức quy đổi chuẩn
1. **Từ Kilogram sang Pound (\`KG_TO_LB\`):**
   $$\\text{lb} = \\text{round}(\\text{kg} \\times 2.205,\\ 2)$$
2. **Từ Pound sang Kilogram (\`LB_TO_KG\`):**
   $$\\text{kg} = \\text{round}(\\text{lb} / 2.205,\\ 2)$$
3. **Từ độ C sang độ F (\`C_TO_F\`):**
   $$F = \\text{round}(C \\times 1.8 + 32,\\ 2)$$
4. **Từ độ F sang độ C (\`F_TO_C\`):**
   $$C = \\text{round}((F - 32) / 1.8,\\ 2)$$

Cấu trúc \`match-case\` là lựa chọn lý tưởng để phân nhánh 4 chế độ này một cách gọn gàng.

\`\`\`python
gia_tri = float(input())
che_do = input()

match che_do:
    case "KG_TO_LB":
        print(f"Kết quả: {gia_tri} kg = {round(gia_tri * 2.205, 2)} lb")
    case "C_TO_F":
        print(f"Kết quả: {gia_tri} °C = {round(gia_tri * 1.8 + 32, 2)} °F")
    case _:
        print("Lỗi: Chế độ chuyển đổi không hợp lệ!")
\`\`\``,
  predictQuiz: {
    code: `do_c = 0.0
do_f = round(do_c * 1.8 + 32, 2)
print(f"{do_c} °C = {do_f} °F")`,
    options: [
      '0.0 °C = 0.0 °F',
      '0.0 °C = 32.0 °F',
      '0.0 °C = 33.8 °F',
      '0 °C = 32 °F',
    ],
    correctIndex: 1,
    explanationVi:
      'Điểm đóng băng của nước là 0.0 °C. Khi nhân 0.0 * 1.8 được 0.0, cộng thêm 32 được số thực 32.0 °F.',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các dòng mã sau để đọc giá trị nhiệt độ và mã chế độ, sau đó chuyển đổi qua lại giữa độ C và độ F bằng cấu trúc match-case.',
    blocks: [
      'gia_tri = float(input())',
      'che_do = input()',
      'match che_do:',
      '    case "C_TO_F":',
      '        print(f"Kết quả: {gia_tri} °C = {round(gia_tri * 1.8 + 32, 2)} °F")',
      '    case "F_TO_C":',
      '        print(f"Kết quả: {gia_tri} °F = {round((gia_tri - 32) / 1.8, 2)} °C")',
    ],
    distractors: [],
  },
  codingChallenge: {
    promptVi: `Hãy xây dựng **Dự án P4: Bộ chuyển đổi đơn vị đa năng (Cân nặng & Nhiệt độ)** sử dụng cấu trúc **\`match-case\`** theo 4 mốc tuần tự (Milestones) sau:

### Milestone 1: Đọc số liệu và mã chế độ chuyển đổi
Đọc lần lượt 2 dòng từ \`input()\`:
1. \`gia_tri\` (kiểu \`float\`): Con số cần quy đổi — đọc bằng \`float(input())\`.
2. \`che_do\` (kiểu \`str\`): Mã chế độ quy đổi — đọc bằng \`input()\`.

### Milestone 2: Dùng \`match-case\` xử lý 2 chế độ Cân nặng (\`KG_TO_LB\` và \`LB_TO_KG\`)
Sử dụng hệ số \`2.205\` và làm tròn 2 chữ số thập phân \`round(..., 2)\`:
- \`case "KG_TO_LB":\`
  In \`Kết quả: <gia_tri> kg = <round(gia_tri * 2.205, 2)> lb\`
- \`case "LB_TO_KG":\`
  In \`Kết quả: <gia_tri> lb = <round(gia_tri / 2.205, 2)> kg\`

### Milestone 3: Xử lý 2 chế độ Nhiệt độ (\`C_TO_F\` và \`F_TO_C\`)
Làm tròn 2 chữ số thập phân \`round(..., 2)\`:
- \`case "C_TO_F":\`
  In \`Kết quả: <gia_tri> °C = <round(gia_tri * 1.8 + 32, 2)> °F\`
- \`case "F_TO_C":\`
  In \`Kết quả: <gia_tri> °F = <round((gia_tri - 32) / 1.8, 2)> °C\`

### Milestone 4: Bắt mã chế độ không hợp lệ (\`case _:\`)
Nếu \`che_do\` không thuộc 4 mã trên:
In chính xác \`Lỗi: Chế độ chuyển đổi không hợp lệ!\``,
    starterFiles: {
      'main.py': `# Dự án P4: Bộ chuyển đổi đơn vị đa năng (Cân nặng & Nhiệt độ)

# TODO Milestone 1: Đọc gia_tri (float) và che_do (str) từ input()

# TODO Milestone 2: Dùng match che_do: xử lý nhánh "KG_TO_LB" (* 2.205) và "LB_TO_KG" (/ 2.205)

# TODO Milestone 3: Xử lý nhánh "C_TO_F" (* 1.8 + 32) và "F_TO_C" ((gia_tri - 32) / 1.8)

# TODO Milestone 4: Xử lý nhánh mặc định case _: khi che_do không hợp lệ
`,
    },
    solutionCode: `# Dự án P4: Bộ chuyển đổi đơn vị đa năng (Cân nặng & Nhiệt độ)
gia_tri = float(input())
che_do = input()

match che_do:
    case "KG_TO_LB":
        ket_qua = round(gia_tri * 2.205, 2)
        print(f"Kết quả: {gia_tri} kg = {ket_qua} lb")
    case "LB_TO_KG":
        ket_qua = round(gia_tri / 2.205, 2)
        print(f"Kết quả: {gia_tri} lb = {ket_qua} kg")
    case "C_TO_F":
        ket_qua = round(gia_tri * 1.8 + 32, 2)
        print(f"Kết quả: {gia_tri} °C = {ket_qua} °F")
    case "F_TO_C":
        ket_qua = round((gia_tri - 32) / 1.8, 2)
        print(f"Kết quả: {gia_tri} °F = {ket_qua} °C")
    case _:
        print("Lỗi: Chế độ chuyển đổi không hợp lệ!")
`,
    progressiveHintsVi: [
      'Hãy dùng cấu trúc match che_do: với 4 nhánh case "KG_TO_LB":, case "LB_TO_KG":, case "C_TO_F":, case "F_TO_C": và nhánh cuối case _:.',
      'Chú ý dấu ngoặc tròn khi đổi từ độ F sang độ C: phải trừ 32 trước rồi mới chia cho 1.8, tức là round((gia_tri - 32) / 1.8, 2).',
      'Khung điền khuyết tham khảo:\ngia_tri = float(input())\nche_do = input()\n\nmatch che_do:\n    case "KG_TO_LB":\n        print(f"Kết quả: {gia_tri} kg = {round(gia_tri * 2.205, 2)} lb")\n    case "LB_TO_KG":\n        print(f"Kết quả: {gia_tri} lb = {round(..., 2)} kg")\n    case "C_TO_F":\n        print(f"Kết quả: {gia_tri} °C = {round(gia_tri * 1.8 + 32, 2)} °F")\n    case "F_TO_C":\n        print(f"Kết quả: {gia_tri} °F = {round((... - 32) / 1.8, 2)} °C")\n    case _:\n        print("...")',
    ],
    astRules: {
      mustUseNodes: ['Assign', 'Call', 'BinOp', 'Match'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-milestone-2-kg-to-lb',
        descriptionVi: 'Milestone 1 & 2: Quy đổi 10 kg sang Pound (22.05 lb)',
        isHidden: false,
        stdinLines: ['10', 'KG_TO_LB'],
        expectedStdoutContains: ['Kết quả: 10.0 kg = 22.05 lb'],
      },
      {
        id: 'tc-02-milestone-3-c-to-f-zero',
        descriptionVi: 'Milestone 3 (Biên 0 °C): Quy đổi 0 °C sang độ F (32.0 °F)',
        isHidden: false,
        stdinLines: ['0', 'C_TO_F'],
        expectedStdoutContains: ['Kết quả: 0.0 °C = 32.0 °F'],
      },
      {
        id: 'tc-03-milestone-3-f-to-c',
        descriptionVi: 'Milestone 3: Quy đổi 98.6 °F (thân nhiệt bình thường) sang độ C (37.0 °C)',
        isHidden: false,
        stdinLines: ['98.6', 'F_TO_C'],
        expectedStdoutContains: ['Kết quả: 98.6 °F = 37.0 °C'],
      },
      {
        id: 'tc-04-milestone-4-invalid-mode',
        descriptionVi: 'Milestone 4: Báo lỗi khi người dùng nhập mã chế độ không hợp lệ ("KM_TO_MILE")',
        isHidden: false,
        stdinLines: ['5', 'KM_TO_MILE'],
        expectedStdoutContains: ['Lỗi: Chế độ chuyển đổi không hợp lệ!'],
      },
      {
        id: 'tc-05-hidden-lb-to-kg',
        descriptionVi: 'Kiểm tra ẩn chế độ LB_TO_KG quy đổi 44.1 lb sang 20.0 kg và xác thực dùng match-case',
        isHidden: true,
        stdinLines: ['44.1', 'LB_TO_KG'],
        expectedStdoutContains: ['Kết quả: 44.1 lb = 20.0 kg'],
        pythonAssertCode: `tree = ast.parse(user_source)
has_match = any(isinstance(node, ast.Match) for node in ast.walk(tree))
assert has_match, "Hãy sử dụng cấu trúc match-case để điều phối 4 chế độ chuyển đổi đơn vị."`,
      },
    ],
  },
};

export default m02P04UnitConverter;
