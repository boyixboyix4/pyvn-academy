import type { LessonSpec } from '../../../types/lesson';

export const m04P07CountdownTimer: LessonSpec = {
  id: 'm04-p07-countdown-timer',
  moduleId: 'm04-loops',
  order: 6,
  titleVi: 'Dự án P7: Đồng hồ đếm ngược định dạng HH:MM:SS (Countdown Timer)',
  broCodeRef: {
    chapter: 19,
    topic: 'Countdown timer program with time.sleep()',
  },
  estimatedMinutes: 25,
  runtimeRequirements: ['core', 'stdin_sync', 'sleep_async'],
  learningObjectives: [
    'Sử dụng hàm range(tong_giay, 0, -1) với bước nhảy âm -1 để tạo vòng lặp đếm lùi.',
    'Quy đổi tổng số giây sang Giờ (// 3600), Phút ((giay_con % 3600) // 60) và Giây (% 60), kết hợp Format Specifier :02d để hiển thị chuẩn HH:MM:SS.',
    'Sử dụng time.sleep(1) để tạo nhịp đếm thời gian thực trên trình duyệt.',
  ],
  conceptMarkdownVi: `### Dự án thực chiến P7: Đồng hồ đếm ngược \`HH:MM:SS\`

Để tạo một chiếc đồng hồ đếm ngược từ \`tong_giay\` về \`0\` hiển thị đầy đủ **Giờ : Phút : Giây (\`HH:MM:SS\`)**, ta kết hợp 3 kỹ thuật cốt lõi:

1. **Đếm lùi với \`range(tong_giay, 0, -1)\`:**
   Tham số thứ ba \`step = -1\` giúp biến \`giay_con\` giảm dần từng đơn vị từ \`tong_giay\` về \`1\`.
2. **Tách Giờ, Phút và Giây bằng \`//\` và \`%\`:**
   - Số giờ (\`1\` giờ = \`3600\` giây): \`gio = giay_con // 3600\`
   - Số phút lẻ trong giờ: \`phut = (giay_con % 3600) // 60\` *(hoặc \`(giay_con // 60) % 60\`)*
   - Số giây lẻ trong phút: \`giay = giay_con % 60\`
3. **Định dạng 2 chữ số \`:02d\` & Nhịp nghỉ \`time.sleep(1)\`:**
   In \`f"{gio:02d}:{phut:02d}:{giay:02d}"\` để \`3\` giây hiển thị thành \`00:00:03\`, rồi gọi \`time.sleep(1)\` nghỉ 1 giây trước khi sang nhịp kế tiếp.

\`\`\`python
import time

tong_giay = int(input())
for giay_con in range(tong_giay, 0, -1):
    gio = giay_con // 3600
    phut = (giay_con % 3600) // 60
    giay = giay_con % 60
    print(f"{gio:02d}:{phut:02d}:{giay:02d}")
    time.sleep(1)

print("00:00:00 - Hết giờ!")
\`\`\``,
  predictQuiz: {
    code: `giay_con = 3665
gio = giay_con // 3600
phut = (giay_con % 3600) // 60
giay = giay_con % 60
print(f"{gio:02d}:{phut:02d}:{giay:02d}")`,
    options: [
      '1:1:5',
      '01:01:05',
      '00:61:05',
      '01:00:65',
    ],
    correctIndex: 1,
    explanationVi:
      '3665 // 3600 được 1 giờ (dư 65 giây); 65 // 60 được 1 phút; 3665 % 60 dư 5 giây. Định dạng :02d đệm số 0 vào bên trái mỗi thành phần nên in ra "01:01:05".',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết bước nhảy -1 trong range() để đếm ngược HH:MM:SS từ tong_giay về 1 rồi báo Hết giờ.',
    blocks: [
      'import time',
      'tong_giay = int(input())',
      'for giay_con in range(tong_giay, 0, -1):',
      '    gio = giay_con // 3600',
      '    phut = (giay_con % 3600) // 60',
      '    giay = giay_con % 60',
      '    print(f"{gio:02d}:{phut:02d}:{giay:02d}")',
      '    time.sleep(1)',
    ],
    distractors: [],
    fadedBlanks: {
      2: '0, -1):',
    },
  },
  codingChallenge: {
    promptVi: `Hãy xây dựng **Dự án P7: Đồng hồ đếm ngược định dạng HH:MM:SS** theo 3 mốc kiểm tra tuần tự (Milestones) sau:

### Milestone 1: Nhập thư viện \`time\` và xác thực số giây (\`tong_giay >= 0\`)
- Khai báo \`import time\` ở đầu chương trình.
- Đọc \`tong_giay = int(input())\`.
- Dùng vòng lặp \`while tong_giay < 0:\`:
  - In \`Lỗi: Số giây không được âm! Vui lòng nhập lại.\`
  - Đọc lại \`tong_giay = int(input())\`.

### Milestone 2: Vòng lặp đếm ngược \`HH:MM:SS\` và \`time.sleep(1)\`
Dùng vòng lặp \`for giay_con in range(tong_giay, 0, -1):\`:
- Tính \`gio = giay_con // 3600\`, \`phut = (giay_con % 3600) // 60\` và \`giay = giay_con % 60\`.
- In thời gian còn lại theo định dạng 2 chữ số \`:02d\`:
  \`print(f"{gio:02d}:{phut:02d}:{giay:02d}")\`
- Gọi \`time.sleep(1)\` ngay sau lệnh \`print()\`.

### Milestone 3: Thông báo kết thúc khi chạm mốc \`00:00:00\`
Sau khi vòng lặp đếm ngược kết thúc, in dòng thông báo cuối cùng:
\`00:00:00 - Hết giờ!\``,
    starterFiles: {
      'main.py': `# Dự án P7: Đồng hồ đếm ngược định dạng HH:MM:SS

# TODO Milestone 1: Khai báo import time, đọc tong_giay và dùng while chặn số âm (< 0)

# TODO Milestone 2: Lặp giay_con từ tong_giay về 1 (range(tong_giay, 0, -1))
# Tính gio, phut, giay, in f"{gio:02d}:{phut:02d}:{giay:02d}" và gọi time.sleep(1)

# TODO Milestone 3: Ngoài vòng lặp, in "00:00:00 - Hết giờ!"
`,
    },
    solutionCode: `# Dự án P7: Đồng hồ đếm ngược định dạng HH:MM:SS
import time

tong_giay = int(input())
while tong_giay < 0:
    print("Lỗi: Số giây không được âm! Vui lòng nhập lại.")
    tong_giay = int(input())

for giay_con in range(tong_giay, 0, -1):
    gio = giay_con // 3600
    phut = (giay_con % 3600) // 60
    giay = giay_con % 60
    print(f"{gio:02d}:{phut:02d}:{giay:02d}")
    time.sleep(1)

print("00:00:00 - Hết giờ!")
`,
    progressiveHintsVi: [
      'Để đếm lùi từ tong_giay về 1, hãy dùng range(tong_giay, 0, -1). Lưu ý stop là 0 nên số cuối cùng trong vòng lặp là 1.',
      'Bên trong vòng lặp for, tính gio = giay_con // 3600, phut = (giay_con % 3600) // 60 và giay = giay_con % 60, in bằng f"{gio:02d}:{phut:02d}:{giay:02d}" rồi gọi time.sleep(1).',
      'Khung điền khuyết tham khảo:\nimport time\n\ntong_giay = int(input())\nwhile tong_giay < 0:\n    print("Lỗi: Số giây không được âm! Vui lòng nhập lại.")\n    tong_giay = int(input())\n\nfor giay_con in range(tong_giay, 0, ...):\n    gio = giay_con // 3600\n    phut = (giay_con % 3600) // ...\n    giay = giay_con % ...\n    print(f"{gio:02d}:{phut:02d}:{giay:02d}")\n    time.sleep(1)\n\nprint("00:00:00 - Hết giờ!")',
    ],
    astRules: {
      mustUseNodes: ['Import', 'Assign', 'Call', 'While', 'For', 'BinOp', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-short-2-seconds',
        descriptionVi: 'Milestone 2 & 3: Đếm ngược chính xác 2 giây (00:00:02 -> 00:00:01 -> 00:00:00 - Hết giờ!)',
        isHidden: false,
        stdinLines: ['2'],
        expectedStdoutContains: [
          '00:00:02\n00:00:01\n00:00:00 - Hết giờ!',
        ],
      },
      {
        id: 'tc-02-single-second',
        descriptionVi: 'Milestone 2: Đếm ngược 1 giây (00:00:01 -> 00:00:00 - Hết giờ!)',
        isHidden: false,
        stdinLines: ['1'],
        expectedStdoutContains: [
          '00:00:01\n00:00:00 - Hết giờ!',
        ],
      },
      {
        id: 'tc-03-zero-seconds-edge',
        descriptionVi: 'Milestone 1 & 3 (Biên 0 giây): Nhập 0 giây báo ngay "00:00:00 - Hết giờ!"',
        isHidden: false,
        stdinLines: ['0'],
        expectedStdoutContains: ['00:00:00 - Hết giờ!'],
        pythonAssertCode: `assert "00:00:01" not in stdout, "Khi tong_giay = 0, vòng lặp for không được chạy."`,
      },
      {
        id: 'tc-04-negative-validation-retry',
        descriptionVi: 'Milestone 1 (Biên số âm): Từ chối -5 và -1 giây, yêu cầu nhập lại rồi đếm ngược 2 giây',
        isHidden: false,
        stdinLines: ['-5', '-1', '2'],
        expectedStdoutContains: [
          'Lỗi: Số giây không được âm! Vui lòng nhập lại.',
          '00:00:02\n00:00:01\n00:00:00 - Hết giờ!',
        ],
      },
      {
        id: 'tc-05-hidden-verify-time-sleep-ast',
        descriptionVi: 'Kiểm tra ẩn với 62 giây (00:01:02) và xác thực có gọi hàm time.sleep()',
        isHidden: true,
        stdinLines: ['62'],
        expectedStdoutContains: [
          '00:01:02',
          '00:01:00',
          '00:00:59',
          '00:00:00 - Hết giờ!',
        ],
        pythonAssertCode: `tree = ast.parse(user_source)
has_sleep = any(
    isinstance(node, ast.Call)
    and isinstance(node.func, ast.Attribute)
    and node.func.attr == "sleep"
    for node in ast.walk(tree)
)
assert has_sleep, "Cần gọi hàm time.sleep() bên trong vòng lặp đếm ngược."`,
      },
    ],
  },
};

export default m04P07CountdownTimer;
