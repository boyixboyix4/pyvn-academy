import type { LessonSpec } from '../../../types/lesson';

export const m02L03TernaryExpression: LessonSpec = {
  id: 'm02-l03-ternary-expression',
  moduleId: 'm02-conditionals',
  order: 3,
  titleVi: 'Biểu thức điều kiện rút gọn (Ternary Expression)',
  broCodeRef: {
    chapter: 12,
    topic: 'Conditional expressions (ternary operator)',
  },
  estimatedMinutes: 12,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Nắm vững cú pháp biểu thức điều kiện 1 dòng: <giá_trị_đúng> if <điều_kiện> else <giá_trị_sai>.',
    'Sử dụng biểu thức ternary để gán giá trị cho biến hoặc nhúng trực tiếp vào f-string ngắn gọn.',
    'Biết khi nào nên dùng biểu thức rút gọn (gán 1 trong 2 giá trị) và khi nào nên giữ khối if/elif/else truyền thống.',
  ],
  conceptMarkdownVi: `### 1. Cú pháp Biểu thức điều kiện rút gọn (Ternary)

Khi bạn chỉ muốn **chọn 1 trong 2 giá trị** để gán vào biến dựa trên một điều kiện đơn giản, thay vì viết 4 dòng \`if/else\`, Python cho phép rút gọn trên **1 dòng duy nhất**:

\`\`\`text
ten_bien = <giá_trị_khi_đúng> if <điều_kiện> else <giá_trị_khi_sai>
\`\`\`

Hãy đọc theo mạch tự nhiên tiếng Việt: *"Nhận **giá trị A** nếu **điều kiện đúng**, ngược lại nhận **giá trị B**"*.

### 2. Quy tắc mã sạch PEP 8 khi dùng Ternary
- **Nên dùng:** Khi gán nhanh nhãn trạng thái (\`"Đạt"\` / \`"Chưa đạt"\`, \`"Chẵn"\` / \`"Lẻ"\`) hoặc tính mức phí 2 lựa chọn (\`0\` hoặc \`25000\`).
- **Không nên lạm dụng:** Tránh lồng nhiều \`if...else\` nối đuôi nhau trên cùng một dòng vì rất khó đọc. Nếu có từ 3 nhánh trở lên, hãy tách biến trung gian hoặc dùng \`if/elif/else\`.

\`\`\`python
so_kWh = int(input())

# Chọn bậc giá điện và nhãn cảnh báo bằng biểu thức ternary
muc_tieu_thu = "Cao" if so_kWh > 200 else "Bình thường"
phu_phi = 50000 if so_kWh > 200 else 0

print(f"Mức tiêu thụ: {muc_tieu_thu} - Phụ phí: {phu_phi} VNĐ")
\`\`\``,
  predictQuiz: {
    code: `so_ban = 15
loai_ban = "Chẵn" if so_ban % 2 == 0 else "Lẻ"
phu_thu = 0 if so_ban < 10 else 20000
print(loai_ban, phu_thu)`,
    options: [
      'Chẵn 0',
      'Lẻ 20000',
      'Lẻ 0',
      'Chẵn 20000',
    ],
    correctIndex: 1,
    explanationVi:
      '15 % 2 bằng 1 (khác 0), nên điều kiện so_ban % 2 == 0 là False -> loai_ban nhận giá trị sau else là "Lẻ". Ở dòng tiếp theo, 15 < 10 cũng là False -> phu_thu nhận giá trị sau else là 20000.',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các dòng mã sau để đọc nhiệt độ cơ thể, dùng biểu thức điều kiện rút gọn gán trạng thái sức khỏe và mức ưu tiên khám, rồi in kết quả.',
    blocks: [
      'nhiet_do = float(input())',
      'trang_thai = "Sốt" if nhiet_do >= 37.5 else "Bình thường"',
      'uu_tien = "Khám ngay" if nhiet_do >= 38.5 else "Chờ theo số"',
      'print(f"Trạng thái: {trang_thai} | Ưu tiên: {uu_tien}")',
    ],
    distractors: [],
  },
  codingChallenge: {
    promptVi: `Hệ thống thu phí gửi xe thông minh tại **Chung Cư Hòa Bình** nhận 2 dòng dữ liệu đầu vào:
1. \`gio_gui\` (kiểu \`int\`): Giờ gửi xe trong ngày (0–23) — đọc bằng \`int(input())\`.
2. \`loai_ve\` (kiểu \`str\`): Chuỗi \`"thang"\` (vé tháng) hoặc \`"luot"\` (vé lượt) — đọc bằng \`input()\`.

Hãy sử dụng **biểu thức điều kiện rút gọn (\`A if dieu_kien else B\`)** để thực hiện 4 bước:
1. Tạo biến \`khung_gio\`: nhận \`"Ban ngày"\` nếu \`gio_gui < 18\`, ngược lại nhận \`"Ban đêm"\`.
2. Tạo biến \`gia_luot\`: nhận \`5000\` nếu \`gio_gui < 18\`, ngược lại nhận \`10000\`.
3. Tạo biến \`phi_thu\`: nhận \`0\` nếu \`loai_ve == "thang"\`, ngược lại nhận \`gia_luot\`.
4. Dùng \`f-string\` in ra đúng 2 dòng:
   - Dòng 1: \`Khung giờ: <khung_gio>\`
   - Dòng 2: \`Phí gửi xe: <phi_thu> VNĐ\``,
    starterFiles: {
      'main.py': `# Hệ thống tính phí gửi xe Chung Cư Hòa Bình
# TODO 1: Đọc gio_gui (int) và loai_ve (str) từ input()

# TODO 2: Dùng biểu thức rút gọn (A if ... else B) tính khung_gio, gia_luot, phi_thu

# TODO 3: Dùng f-string in 2 dòng "Khung giờ: ..." và "Phí gửi xe: ... VNĐ"
`,
    },
    solutionCode: `# Hệ thống tính phí gửi xe Chung Cư Hòa Bình
gio_gui = int(input())
loai_ve = input()

khung_gio = "Ban ngày" if gio_gui < 18 else "Ban đêm"
gia_luot = 5000 if gio_gui < 18 else 10000
phi_thu = 0 if loai_ve == "thang" else gia_luot

print(f"Khung giờ: {khung_gio}")
print(f"Phí gửi xe: {phi_thu} VNĐ")
`,
    progressiveHintsVi: [
      'Mỗi biến khung_gio, gia_luot và phi_thu đều chỉ chọn 1 trong 2 giá trị nên rất phù hợp để viết bằng cú pháp: ten_bien = gia_tri_dung if dieu_kien else gia_tri_sai.',
      'Hãy tính gia_luot trước (5000 if gio_gui < 18 else 10000), sau đó dùng biến gia_luot ở vế else của phi_thu (0 if loai_ve == "thang" else gia_luot).',
      'Khung điền khuyết tham khảo:\ngio_gui = int(input())\nloai_ve = input()\n\nkhung_gio = "Ban ngày" if gio_gui < ... else "Ban đêm"\ngia_luot = 5000 if gio_gui < ... else 10000\nphi_thu = 0 if loai_ve == "..." else gia_luot\n\nprint(f"Khung giờ: {...}")\nprint(f"Phí gửi xe: {...} VNĐ")',
    ],
    astRules: {
      mustUseNodes: ['Assign', 'Call', 'IfExp', 'Compare', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-daytime-single-ticket',
        descriptionVi: 'Vé lượt gửi lúc 9h sáng (< 18h): Khung giờ Ban ngày, phí 5000 VNĐ',
        isHidden: false,
        stdinLines: ['9', 'luot'],
        expectedStdoutContains: [
          'Khung giờ: Ban ngày',
          'Phí gửi xe: 5000 VNĐ',
        ],
      },
      {
        id: 'tc-02-nighttime-single-ticket',
        descriptionVi: 'Trường hợp biên đúng 18h tối với vé lượt: Khung giờ Ban đêm, phí 10000 VNĐ',
        isHidden: false,
        stdinLines: ['18', 'luot'],
        expectedStdoutContains: [
          'Khung giờ: Ban đêm',
          'Phí gửi xe: 10000 VNĐ',
        ],
      },
      {
        id: 'tc-03-monthly-pass-night',
        descriptionVi: 'Vé tháng gửi lúc 21h đêm: Khung giờ Ban đêm, phí 0 VNĐ',
        isHidden: false,
        stdinLines: ['21', 'thang'],
        expectedStdoutContains: [
          'Khung giờ: Ban đêm',
          'Phí gửi xe: 0 VNĐ',
        ],
      },
      {
        id: 'tc-04-monthly-pass-morning-zero',
        descriptionVi: 'Trường hợp biên 0h sáng với vé tháng: Khung giờ Ban ngày, phí 0 VNĐ',
        isHidden: false,
        stdinLines: ['0', 'thang'],
        expectedStdoutContains: [
          'Khung giờ: Ban ngày',
          'Phí gửi xe: 0 VNĐ',
        ],
      },
      {
        id: 'tc-05-hidden-verify-ifexp',
        descriptionVi: 'Kiểm tra ẩn vé lượt lúc 22h và xác thực sử dụng biểu thức ternary (ast.IfExp)',
        isHidden: true,
        stdinLines: ['22', 'luot'],
        expectedStdoutContains: [
          'Khung giờ: Ban đêm',
          'Phí gửi xe: 10000 VNĐ',
        ],
        pythonAssertCode: `tree = ast.parse(user_source)
if_exps = [node for node in ast.walk(tree) if isinstance(node, ast.IfExp)]
assert len(if_exps) >= 2, "Hãy sử dụng ít nhất 2 biểu thức điều kiện rút gọn (A if dieu_kien else B) theo yêu cầu bài học."`,
      },
    ],
  },
};

export default m02L03TernaryExpression;
