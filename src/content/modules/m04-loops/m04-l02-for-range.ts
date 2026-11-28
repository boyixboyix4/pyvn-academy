import type { LessonSpec } from '../../../types/lesson';

export const m04L02ForRange: LessonSpec = {
  id: 'm04-l02-for-range',
  moduleId: 'm04-loops',
  order: 2,
  titleVi: 'Vòng lặp for & hàm range() (Phòng tránh lỗi Off-by-one)',
  broCodeRef: {
    chapter: 18,
    topic: 'For loops and range() function',
  },
  estimatedMinutes: 15,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Sử dụng vòng lặp for kết hợp hàm range(stop), range(start, stop) và range(start, stop, step).',
    'Hiểu rõ tính chất nửa khoảng [start, stop) của hàm range() để phòng tránh lỗi lệch 1 đơn vị (off-by-one error).',
    'Ứng dụng mẫu biến tích lũy (accumulator pattern) với toán tử += bên trong vòng lặp for.',
  ],
  conceptMarkdownVi: `### 1. Vòng lặp \`for\` và quy tắc nửa khoảng của \`range()\`

Khi biết trước số lần cần lặp, ta dùng vòng lặp \`for\` kết hợp với hàm tạo dãy số \`range()\`:
- **\`range(stop)\`:** Tạo các số từ \`0\` đến \`stop - 1\` (gồm đúng \`stop\` số).
- **\`range(start, stop)\`:** Tạo các số từ \`start\` đến **\`stop - 1\`** (**KHÔNG bao gồm \`stop\`**).
- **\`range(start, stop, step)\`:** Bước nhảy \`step\` (có thể dùng \`step = -1\` để đếm lùi).

### 2. Phòng tránh lỗi lệch 1 đơn vị (Off-by-one Error)

Người mới học rất dễ viết \`range(1, 5)\` khi muốn đếm từ \`1\` đến \`5\`, nhưng \`range(1, 5)\` chỉ cho ra \`1, 2, 3, 4\` (thiếu số \`5\`)!

> **Quy tắc nhớ nhanh:** Muốn lặp từ \`1\` đến hết \`n\`, luôn viết **\`range(1, n + 1)\`**.

\`\`\`python
so_thang = int(input())
tong_tiet_kiem = 0

for thang in range(1, so_thang + 1):
    tien_thang = thang * 100000
    tong_tiet_kiem += tien_thang
    print(f"Tháng {thang}: +{tien_thang} VNĐ")

print(f"Tổng tích lũy: {tong_tiet_kiem} VNĐ")
\`\`\``,
  predictQuiz: {
    code: `tong = 0
for i in range(1, 4):
    tong += i
print(tong)`,
    options: [
      '10',
      '6',
      '4',
      '7',
    ],
    correctIndex: 1,
    explanationVi:
      'Hàm range(1, 4) dừng trước mốc stop = 4 nên chỉ sinh ra các số 1, 2, 3 (không có số 4). Tổng tích lũy là 1 + 2 + 3 = 6.',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết hàm range() để tính tổng các số nguyên từ 1 đến n (bao gồm cả n).',
    blocks: [
      'n = int(input())',
      'tong = 0',
      'for i in range(1, n + 1):',
      '    tong += i',
      'print(f"Tổng từ 1 đến {n} là: {tong}")',
    ],
    distractors: [],
    fadedBlanks: {
      2: 'range(1, n + 1):',
    },
  },
  codingChallenge: {
    promptVi: `Chương trình điểm danh tích điểm thưởng chuỗi ngày vàng tại **Siêu Thị WinMart** hoạt động như sau:
- Với số ngày tham gia \`so_ngay\` (đọc từ \`int(input())\`), ở mỗi ngày thứ \`ngay\` (từ ngày \`1\` đến hết ngày \`so_ngay\`), khách hàng nhận được \`diem_ngay = ngay * 10\` điểm.

Hãy viết chương trình thực hiện 4 bước:
1. Đọc số nguyên \`so_ngay = int(input())\` và khởi tạo biến tích lũy \`tong_diem = 0\`.
2. Dùng vòng lặp \`for ngay in range(1, so_ngay + 1):\` (tránh lỗi off-by-one để tính đủ đến ngày \`so_ngay\`):
   - Tính \`diem_ngay = ngay * 10\`.
   - Cộng dồn \`tong_diem += diem_ngay\`.
   - In nhật ký từng ngày: \`Ngày <ngay>: +<diem_ngay> điểm\`
3. Sau khi vòng lặp kết thúc, in dòng tổng kết:
   \`Tổng điểm sau <so_ngay> ngày: <tong_diem> điểm\``,
    starterFiles: {
      'main.py': `# Chuỗi ngày vàng tích điểm Siêu Thị WinMart
so_ngay = int(input())
tong_diem = 0

# TODO 1: Viết vòng lặp for ngay in range(1, so_ngay + 1):
# Bên trong tính diem_ngay = ngay * 10, cộng dồn tong_diem và in "Ngày <ngay>: +<diem_ngay> điểm"

# TODO 2: Ngoài vòng lặp, in "Tổng điểm sau <so_ngay> ngày: <tong_diem> điểm"
`,
    },
    solutionCode: `# Chuỗi ngày vàng tích điểm Siêu Thị WinMart
so_ngay = int(input())
tong_diem = 0

for ngay in range(1, so_ngay + 1):
    diem_ngay = ngay * 10
    tong_diem += diem_ngay
    print(f"Ngày {ngay}: +{diem_ngay} điểm")

print(f"Tổng điểm sau {so_ngay} ngày: {tong_diem} điểm")
`,
    progressiveHintsVi: [
      'Để biến ngay chạy từ 1 đến đúng bằng so_ngay, tham số stop của hàm range() phải là so_ngay + 1.',
      'Dòng in "Tổng điểm sau..." chỉ được thực hiện 1 lần ở cuối nên phải đặt ở ngoài vòng lặp for (không thụt lề).',
      'Khung điền khuyết tham khảo:\nso_ngay = int(input())\ntong_diem = 0\n\nfor ngay in range(1, ...):\n    diem_ngay = ngay * 10\n    tong_diem += ...\n    print(f"Ngày {ngay}: +{diem_ngay} điểm")\n\nprint(f"Tổng điểm sau {so_ngay} ngày: {...} điểm")',
    ],
    astRules: {
      mustUseNodes: ['Assign', 'Call', 'For', 'BinOp', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-three-days-streak',
        descriptionVi: 'Tích điểm đúng cho 3 ngày liên tiếp (10 + 20 + 30 = 60 điểm)',
        isHidden: false,
        stdinLines: ['3'],
        expectedStdoutContains: [
          'Ngày 1: +10 điểm',
          'Ngày 2: +20 điểm',
          'Ngày 3: +30 điểm',
          'Tổng điểm sau 3 ngày: 60 điểm',
        ],
      },
      {
        id: 'tc-02-single-day-edge',
        descriptionVi: 'Trường hợp biên 1 ngày duy nhất: Ngày 1: +10 điểm, Tổng điểm: 10 điểm',
        isHidden: false,
        stdinLines: ['1'],
        expectedStdoutContains: [
          'Ngày 1: +10 điểm',
          'Tổng điểm sau 1 ngày: 10 điểm',
        ],
      },
      {
        id: 'tc-03-zero-days-edge',
        descriptionVi: 'Trường hợp biên 0 ngày: không chạy thân vòng lặp, in Tổng điểm sau 0 ngày: 0 điểm',
        isHidden: false,
        stdinLines: ['0'],
        expectedStdoutContains: ['Tổng điểm sau 0 ngày: 0 điểm'],
        pythonAssertCode: `assert "Ngày 1:" not in stdout, "Khi so_ngay = 0, thân vòng lặp for không được chạy."`,
      },
      {
        id: 'tc-04-five-days-streak',
        descriptionVi: 'Kiểm tra không bị lỗi off-by-one ở ngày thứ 5 (Tổng 150 điểm)',
        isHidden: false,
        stdinLines: ['5'],
        expectedStdoutContains: [
          'Ngày 5: +50 điểm',
          'Tổng điểm sau 5 ngày: 150 điểm',
        ],
      },
      {
        id: 'tc-05-hidden-seven-days',
        descriptionVi: 'Kiểm tra ẩn chuỗi 7 ngày lễ (Tổng 280 điểm)',
        isHidden: true,
        stdinLines: ['7'],
        expectedStdoutContains: [
          'Ngày 7: +70 điểm',
          'Tổng điểm sau 7 ngày: 280 điểm',
        ],
      },
    ],
  },
};

export default m04L02ForRange;
