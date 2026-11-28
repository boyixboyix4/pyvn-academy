import type { LessonSpec } from '../../../types/lesson';

export const m05L022dCollections: LessonSpec = {
  id: 'm05-l02-2d-collections',
  moduleId: 'm05-data-structures',
  order: 2,
  titleVi: 'Danh sách 2 chiều (2D Lists) & Ma trận dữ liệu',
  broCodeRef: {
    chapter: 23,
    topic: '2D collections / 2D lists in Python',
  },
  estimatedMinutes: 15,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Khởi tạo danh sách 2 chiều (danh sách chứa các danh sách con) để biểu diễn bảng biểu hoặc ma trận.',
    'Truy cập và cập nhật phần tử bằng cặp chỉ mục kép bang[hang][cot] (0-based).',
    'Sử dụng 2 vòng lặp for lồng nhau để duyệt và tính tổng theo từng hàng của danh sách 2 chiều.',
  ],
  conceptMarkdownVi: `### 1. Danh sách 2 chiều (2D List) là gì?

Một **danh sách 2 chiều** đơn giản là một \`list\` lớn mà mỗi phần tử bên trong nó lại là một \`list\` con (đại diện cho một **hàng** trong bảng):

\`\`\`python
bang_gia = [
    [25000, 30000, 35000],  # Hàng 0
    [40000, 45000, 50000],  # Hàng 1
]
\`\`\`

### 2. Truy cập bằng cặp chỉ mục kép \`bang[hang][cot]\`
- Chỉ mục đầu tiên \`[hang]\` chọn danh sách con thứ mấy (từ \`0\`).
- Chỉ mục thứ hai \`[cot]\` chọn phần tử thứ mấy trong hàng đó (từ \`0\`).
  Ví dụ: \`bang_gia[0][2]\` là \`35000\`; \`bang_gia[1][0]\` là \`40000\`.

### 3. Duyệt danh sách 2 chiều bằng vòng lặp lồng nhau

\`\`\`python
for hang in bang_gia:
    for gia in hang:
        print(gia, end=" ")
    print()
\`\`\``,
  predictQuiz: {
    code: `ban_phim = [
    ["1", "2", "3"],
    ["4", "5", "6"],
    ["7", "8", "9"],
]
print(ban_phim[0][2], ban_phim[2][1])`,
    options: [
      '2 8',
      '3 8',
      '3 7',
      '6 8',
    ],
    correctIndex: 1,
    explanationVi:
      'ban_phim[0][2] lấy Hàng 0 (["1", "2", "3"]) và Cột 2 -> "3". ban_phim[2][1] lấy Hàng 2 (["7", "8", "9"]) và Cột 1 -> "8".',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết truy cập chỉ mục kép [hang_chon][cot_chon] để tra cứu món ăn trên khay 2 chiều.',
    blocks: [
      'khay_mon = [["Cơm", "Phở"], ["Bún", "Miến"]]',
      'hang_chon = int(input())',
      'cot_chon = int(input())',
      'mon = khay_mon[hang_chon][cot_chon]',
      'print(f"Món tại ({hang_chon}, {cot_chon}): {mon}")',
    ],
    distractors: [],
    fadedBlanks: {
      3: '[hang_chon][cot_chon]',
    },
  },
  codingChallenge: {
    promptVi: `Bảng doanh thu 2 ca bán hàng (tính theo nghìn VNĐ) của 2 chi nhánh **Trà Sữa Phúc Long** được lưu trong danh sách 2 chiều cho sẵn:
\`\`\`python
doanh_thu = [
    [1200, 1500],  # Chi nhánh 0 (Quận 1): Ca sáng, Ca tối
    [900, 1100],   # Chi nhánh 1 (Quận 3): Ca sáng, Ca tối
]
\`\`\`

Hãy hoàn thiện chương trình theo 4 bước sau:
1. Đọc 3 số nguyên từ \`input()\`:
   - \`chi_nhanh = int(input())\` (chỉ mục hàng: \`0\` hoặc \`1\`)
   - \`ca_ban = int(input())\` (chỉ mục cột: \`0\` hoặc \`1\`)
   - \`doanh_thu_moi = int(input())\` (doanh thu cập nhật mới)
2. Cập nhật phần tử tại vị trí \`doanh_thu[chi_nhanh][ca_ban] = doanh_thu_moi\`.
3. Tính tổng doanh thu của từng chi nhánh:
   - \`tong_cn0 = doanh_thu[0][0] + doanh_thu[0][1]\`
   - \`tong_cn1 = doanh_thu[1][0] + doanh_thu[1][1]\`
4. In ra đúng 3 dòng bằng \`f-string\`:
   - Dòng 1: \`Bảng doanh thu mới: <doanh_thu>\`
   - Dòng 2: \`Tổng Chi nhánh 0: <tong_cn0> nghìn VNĐ\`
   - Dòng 3: \`Tổng Chi nhánh 1: <tong_cn1> nghìn VNĐ\``,
    starterFiles: {
      'main.py': `# Quản lý bảng doanh thu 2 chiều Trà Sữa Phúc Long
doanh_thu = [
    [1200, 1500],
    [900, 1100],
]

# TODO 1: Đọc chi_nhanh (int), ca_ban (int), doanh_thu_moi (int) từ input()

# TODO 2: Cập nhật doanh_thu[chi_nhanh][ca_ban] = doanh_thu_moi

# TODO 3: Tính tong_cn0 và tong_cn1 rồi in 3 dòng kết quả
`,
    },
    solutionCode: `# Quản lý bảng doanh thu 2 chiều Trà Sữa Phúc Long
doanh_thu = [
    [1200, 1500],
    [900, 1100],
]

chi_nhanh = int(input())
ca_ban = int(input())
doanh_thu_moi = int(input())

doanh_thu[chi_nhanh][ca_ban] = doanh_thu_moi

tong_cn0 = doanh_thu[0][0] + doanh_thu[0][1]
tong_cn1 = doanh_thu[1][0] + doanh_thu[1][1]

print(f"Bảng doanh thu mới: {doanh_thu}")
print(f"Tổng Chi nhánh 0: {tong_cn0} nghìn VNĐ")
print(f"Tổng Chi nhánh 1: {tong_cn1} nghìn VNĐ")
`,
    progressiveHintsVi: [
      'Để cập nhật giá trị trong danh sách 2 chiều, đặt cặp ngoặc vuông liên tiếp ở vế trái phép gán: doanh_thu[chi_nhanh][ca_ban] = doanh_thu_moi.',
      'Sau khi cập nhật xong, tính tổng từng hàng bằng doanh_thu[0][0] + doanh_thu[0][1] (hoặc dùng hàm sum(doanh_thu[0])).',
      'Khung điền khuyết tham khảo:\ndoanh_thu = [\n    [1200, 1500],\n    [900, 1100],\n]\nchi_nhanh = int(input())\nca_ban = int(input())\ndoanh_thu_moi = int(input())\n\ndoanh_thu[...][...] = doanh_thu_moi\ntong_cn0 = doanh_thu[0][0] + doanh_thu[0][1]\ntong_cn1 = doanh_thu[1][0] + doanh_thu[1][1]\n\nprint(f"Bảng doanh thu mới: {doanh_thu}")\nprint(f"Tổng Chi nhánh 0: {tong_cn0} nghìn VNĐ")\nprint(f"Tổng Chi nhánh 1: {tong_cn1} nghìn VNĐ")',
    ],
    astRules: {
      mustUseNodes: ['Assign', 'Call', 'List', 'Subscript', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-update-branch0-shift1',
        descriptionVi: 'Cập nhật Chi nhánh 0, Ca tối (cột 1) lên 1800 -> Tổng Chi nhánh 0 là 3000',
        isHidden: false,
        stdinLines: ['0', '1', '1800'],
        expectedStdoutContains: [
          'Bảng doanh thu mới: [[1200, 1800], [900, 1100]]',
          'Tổng Chi nhánh 0: 3000 nghìn VNĐ',
          'Tổng Chi nhánh 1: 2000 nghìn VNĐ',
        ],
      },
      {
        id: 'tc-02-update-branch1-shift0',
        descriptionVi: 'Cập nhật Chi nhánh 1, Ca sáng (cột 0) lên 1400 -> Tổng Chi nhánh 1 là 2500',
        isHidden: false,
        stdinLines: ['1', '0', '1400'],
        expectedStdoutContains: [
          'Bảng doanh thu mới: [[1200, 1500], [1400, 1100]]',
          'Tổng Chi nhánh 0: 2700 nghìn VNĐ',
          'Tổng Chi nhánh 1: 2500 nghìn VNĐ',
        ],
      },
      {
        id: 'tc-03-zero-revenue-edge',
        descriptionVi: 'Trường hợp biên: Ca bán nghỉ bảo trì (doanh thu mới bằng 0)',
        isHidden: false,
        stdinLines: ['0', '0', '0'],
        expectedStdoutContains: [
          'Bảng doanh thu mới: [[0, 1500], [900, 1100]]',
          'Tổng Chi nhánh 0: 1500 nghìn VNĐ',
          'Tổng Chi nhánh 1: 2000 nghìn VNĐ',
        ],
      },
      {
        id: 'tc-04-update-branch1-shift1',
        descriptionVi: 'Cập nhật phần tử góc cuối [1][1] lên 2100 -> Tổng Chi nhánh 1 là 3000',
        isHidden: false,
        stdinLines: ['1', '1', '2100'],
        expectedStdoutContains: [
          'Bảng doanh thu mới: [[1200, 1500], [900, 2100]]',
          'Tổng Chi nhánh 0: 2700 nghìn VNĐ',
          'Tổng Chi nhánh 1: 3000 nghìn VNĐ',
        ],
      },
      {
        id: 'tc-05-hidden-verify-2d-subscript-ast',
        descriptionVi: 'Kiểm tra ẩn xác thực truy cập chỉ mục 2 chiều lồng nhau (ast.Subscript)',
        isHidden: true,
        stdinLines: ['0', '0', '2000'],
        expectedStdoutContains: [
          'Bảng doanh thu mới: [[2000, 1500], [900, 1100]]',
          'Tổng Chi nhánh 0: 3500 nghìn VNĐ',
        ],
        pythonAssertCode: `tree = ast.parse(user_source)
has_2d_sub = any(
    isinstance(node, ast.Subscript) and isinstance(node.value, ast.Subscript)
    for node in ast.walk(tree)
)
assert has_2d_sub, "Cần sử dụng cú pháp chỉ mục 2 chiều doanh_thu[hang][cot]."`,
      },
    ],
  },
};

export default m05L022dCollections;
