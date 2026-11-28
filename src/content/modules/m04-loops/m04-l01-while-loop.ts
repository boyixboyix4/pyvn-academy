import type { LessonSpec } from '../../../types/lesson';

export const m04L01WhileLoop: LessonSpec = {
  id: 'm04-l01-while-loop',
  moduleId: 'm04-loops',
  order: 1,
  titleVi: 'Vòng lặp while & Xác thực dữ liệu đầu vào',
  broCodeRef: {
    chapter: 16,
    topic: 'While loops and input validation',
  },
  estimatedMinutes: 15,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Hiểu cơ chế hoạt động của vòng lặp while: lặp lại khối lệnh chừng nào biểu thức điều kiện còn đúng (True).',
    'Xây dựng bộ lọc xác thực đầu vào (Input Validation) bắt buộc người dùng nhập lại khi dữ liệu không hợp lệ.',
    'Nhận diện nguyên nhân gây vòng lặp vô hạn (Infinite Loop) khi quên cập nhật biến điều kiện bên trong thân vòng lặp.',
  ],
  conceptMarkdownVi: `### 1. Khi nào dùng vòng lặp \`while\`?

Nếu lệnh \`if\` chỉ kiểm tra điều kiện **1 lần duy nhất**, thì vòng lặp \`while\` sẽ lặp đi lặp lại khối lệnh thụt lề **chừng nào điều kiện vẫn còn \`True\`**. Vòng lặp \`while\` cực kỳ hữu ích khi ta **chưa biết trước số lần lặp** — điển hình là bắt người dùng nhập lại cho đến khi hợp lệ.

### 2. Phòng tránh bẫy "Vòng lặp vô hạn" (Infinite Loop)

Bên trong thân \`while\`, bạn **bắt buộc phải có dòng lệnh làm thay đổi biến điều kiện** (ví dụ: đọc lại \`input()\` hoặc tăng biến đếm \`dem += 1\`). Nếu biến điều kiện không bao giờ đổi, vòng lặp sẽ chạy mãi mãi! *(Trên PyVN Academy, bạn luôn có thể bấm nút **Dừng** màu đỏ để ngắt vòng lặp vô hạn an toàn).*

\`\`\`python
# Xác thực tuổi đăng ký bằng lái xe máy (>= 18)
tuoi = int(input())

while tuoi < 18:
    print("Chưa đủ 18 tuổi! Vui lòng nhập lại.")
    tuoi = int(input())

print(f"Hồ sơ hợp lệ: {tuoi} tuổi.")
\`\`\``,
  predictQuiz: {
    code: `dem = 1
while dem < 4:
    dem += 2
print(dem)`,
    options: [
      '3',
      '5',
      '4',
      'Vòng lặp vô hạn',
    ],
    correctIndex: 1,
    explanationVi:
      'Lượt 1: dem = 1 (< 4 là True) -> dem += 2 lên 3. Lượt 2: dem = 3 (< 4 vẫn là True) -> dem += 2 lên 5. Lúc này 5 < 4 là False nên vòng lặp kết thúc và in ra 5.',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết điều kiện vào dòng while để yêu cầu người dùng nhập lại mật khẩu cho đến khi gõ đúng "pyvn2026".',
    blocks: [
      'mat_khau = input()',
      'while mat_khau != "pyvn2026":',
      '    print("Mật khẩu sai, vui lòng nhập lại!")',
      '    mat_khau = input()',
      'print("Đăng nhập thành công!")',
    ],
    distractors: [],
    fadedBlanks: {
      1: '!= "pyvn2026":',
    },
  },
  codingChallenge: {
    promptVi: `Hệ thống nạp tiền vào ví điện tử **MoMo Việt** yêu cầu số tiền nạp tối thiểu mỗi giao dịch là \`10000\` VNĐ. Hãy viết chương trình xác thực đầu vào theo 3 bước:

1. Đọc số nguyên \`tien_nap\` lần đầu tiên từ bàn phím bằng \`int(input())\`.
2. Dùng vòng lặp \`while tien_nap < 10000:\` để kiểm tra:
   - In thông báo nhắc nhở: \`Số tiền nạp tối thiểu là 10000 VNĐ! Vui lòng nhập lại.\`
   - Đọc lại giá trị mới cho \`tien_nap = int(input())\` ngay bên trong thân vòng lặp.
3. Khi \`tien_nap >= 10000\` (thoát khỏi vòng lặp), dùng \`f-string\` in dòng xác nhận:
   \`Nạp thành công: <tien_nap> VNĐ\``,
    starterFiles: {
      'main.py': `# Hệ thống xác thực số tiền nạp ví điện tử
# TODO 1: Đọc số nguyên tien_nap từ input()

# TODO 2: Dùng vòng lặp while tien_nap < 10000: để nhắc lỗi và đọc lại tien_nap

# TODO 3: Khi hợp lệ, in "Nạp thành công: <tien_nap> VNĐ"
`,
    },
    solutionCode: `# Hệ thống xác thực số tiền nạp ví điện tử
tien_nap = int(input())

while tien_nap < 10000:
    print("Số tiền nạp tối thiểu là 10000 VNĐ! Vui lòng nhập lại.")
    tien_nap = int(input())

print(f"Nạp thành công: {tien_nap} VNĐ")
`,
    progressiveHintsVi: [
      'Hãy đọc tien_nap = int(input()) một lần trước vòng lặp while. Nếu giá trị nhỏ hơn 10000, chương trình sẽ đi vào thân while.',
      'Bên trong thân while (thụt lề 4 dấu cách), sau khi in câu cảnh báo, đừng quên gọi lại tien_nap = int(input()) để lấy lần nhập tiếp theo và tránh vòng lặp vô hạn.',
      'Khung điền khuyết tham khảo:\ntien_nap = int(input())\n\nwhile tien_nap < ...:\n    print("Số tiền nạp tối thiểu là 10000 VNĐ! Vui lòng nhập lại.")\n    tien_nap = int(...)\n\nprint(f"Nạp thành công: {...} VNĐ")',
    ],
    astRules: {
      mustUseNodes: ['Assign', 'Call', 'While', 'Compare', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-valid-first-try',
        descriptionVi: 'Nhập ngay số tiền hợp lệ 50000 VNĐ ở lần đầu tiên (không vào thân while)',
        isHidden: false,
        stdinLines: ['50000'],
        expectedStdoutContains: ['Nạp thành công: 50000 VNĐ'],
        pythonAssertCode: `assert "Số tiền nạp tối thiểu" not in stdout, "Khi nhập đúng ngay lần đầu (50000), không được in thông báo lỗi."`,
      },
      {
        id: 'tc-02-invalid-then-valid',
        descriptionVi: 'Nhập sai 2 lần (5000 và 0) rồi mới nhập đúng 20000 VNĐ ở lần thứ 3',
        isHidden: false,
        stdinLines: ['5000', '0', '20000'],
        expectedStdoutContains: [
          'Số tiền nạp tối thiểu là 10000 VNĐ! Vui lòng nhập lại.',
          'Nạp thành công: 20000 VNĐ',
        ],
        pythonAssertCode: `assert stdout.count("Số tiền nạp tối thiểu là 10000 VNĐ! Vui lòng nhập lại.") == 2, "Phải in thông báo nhắc lại đúng 2 lần cho 2 lần nhập sai (5000 và 0)."`,
      },
      {
        id: 'tc-03-boundary-exact-10000',
        descriptionVi: 'Trường hợp biên: nhập số âm (-15000) rồi nhập đúng mốc tối thiểu 10000 VNĐ',
        isHidden: false,
        stdinLines: ['-15000', '10000'],
        expectedStdoutContains: [
          'Số tiền nạp tối thiểu là 10000 VNĐ! Vui lòng nhập lại.',
          'Nạp thành công: 10000 VNĐ',
        ],
      },
      {
        id: 'tc-04-boundary-9999-fail',
        descriptionVi: 'Trường hợp biên sát ngưỡng: nhập 9999 VNĐ bị từ chối, sau đó nhập 15000 VNĐ',
        isHidden: false,
        stdinLines: ['9999', '15000'],
        expectedStdoutContains: [
          'Số tiền nạp tối thiểu là 10000 VNĐ! Vui lòng nhập lại.',
          'Nạp thành công: 15000 VNĐ',
        ],
      },
      {
        id: 'tc-05-hidden-three-retries',
        descriptionVi: 'Kiểm tra ẩn với 3 lần nhập sai liên tiếp (-100, 2000, 8000) trước khi nhập 100000',
        isHidden: true,
        stdinLines: ['-100', '2000', '8000', '100000'],
        expectedStdoutContains: ['Nạp thành công: 100000 VNĐ'],
        pythonAssertCode: `assert stdout.count("Số tiền nạp tối thiểu là 10000 VNĐ! Vui lòng nhập lại.") == 3, "Phải lặp lại đúng 3 lần cảnh báo cho 3 giá trị < 10000."`,
      },
    ],
  },
};

export default m04L01WhileLoop;
