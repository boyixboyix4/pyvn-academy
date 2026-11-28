import type { LessonSpec } from '../../../types/lesson';

export const m05L04IterablesEnumerateZip: LessonSpec = {
  id: 'm05-l04-iterables-enumerate-zip',
  moduleId: 'm05-data-structures',
  order: 4,
  titleVi: 'Iterables, hàm enumerate() & ghép đôi với zip()',
  broCodeRef: {
    chapter: 35,
    topic: 'Iterables, enumerate() and zip() in Python',
  },
  estimatedMinutes: 15,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Hiểu khái niệm Iterable (đối tượng có thể duyệt từng phần tử qua vòng lặp for như list, tuple, str, dict, set).',
    'Sử dụng enumerate(ds, start=1) để lấy đồng thời số thứ tự và giá trị phần tử mà không cần biến đếm thủ công.',
    'Sử dụng zip(ds_1, ds_2) để ghép đôi song song các phần tử cùng vị trí từ hai hay nhiều danh sách.',
  ],
  conceptMarkdownVi: `### 1. Đánh số thứ tự thanh lịch với \`enumerate()\`

Khi duyệt một danh sách bằng \`for\` mà vừa muốn lấy **số thứ tự**, vừa muốn lấy **giá trị**, thay vì phải tạo biến đếm \`stt = 1\` hay viết \`for i in range(len(ds)):\`, Python cung cấp hàm **\`enumerate(ds, start=1)\`**:

\`\`\`python
mon_an = ["Phở bò", "Bún chả", "Cơm tấm"]
for stt, ten_mon in enumerate(mon_an, start=1):
    print(f"{stt}. {ten_mon}")
\`\`\`

### 2. Ghép đôi hai danh sách song song với \`zip()\`

Khi bạn có hai danh sách liên quan (ví dụ: danh sách \`ten_mon\` và danh sách \`gia_tien\`), hàm **\`zip(ds_1, ds_2)\`** sẽ kéo khóa ghép từng cặp phần tử ở cùng vị trí lại với nhau. Bạn còn có thể kết hợp cả \`enumerate(zip(ds_1, ds_2), start=1)\`!

\`\`\`python
ten_mon = ["Cà phê đen", "Bạc xỉu"]
gia_tien = [20000, 28000]

for stt, (mon, gia) in enumerate(zip(ten_mon, gia_tien), start=1):
    print(f"#{stt} {mon}: {gia} VNĐ")
\`\`\``,
  predictQuiz: {
    code: `mon = ["Trà", "Bánh"]
gia = [15, 25]
for i, (m, g) in enumerate(zip(mon, gia), start=1):
    print(f"{i}-{m}:{g}", end=" ")`,
    options: [
      '0-Trà:15 1-Bánh:25 ',
      '1-Trà:15 2-Bánh:25 ',
      '1-Trà:25 2-Bánh:15 ',
      'TypeError',
    ],
    correctIndex: 1,
    explanationVi:
      'zip(mon, gia) ghép đôi ("Trà", 15) và ("Bánh", 25). Hàm enumerate(..., start=1) đánh số thứ tự i bắt đầu từ 1, nên in ra "1-Trà:15 2-Bánh:25 ".',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết hàm enumerate(zip(hoc_sinh, diem), start=1) để in bảng xếp hạng học sinh kèm số thứ tự từ 1.',
    blocks: [
      'hoc_sinh = ["An", "Bình", "Chi"]',
      'diem = [9.5, 8.8, 9.2]',
      'for hang, (ten, d) in enumerate(zip(hoc_sinh, diem), start=1):',
      '    print(f"Hạng {hang}: {ten} - {d} điểm")',
    ],
    distractors: [],
    fadedBlanks: {
      2: 'enumerate(zip(hoc_sinh, diem), start=1):',
    },
  },
  codingChallenge: {
    promptVi: `Hệ thống in bảng báo giá combo văn phòng phẩm của **Nhà Sách Thiên Long** có sẵn danh sách tên sản phẩm:
\`san_pham = ["Bút bi", "Vở kẻ ngang", "Thước kẻ"]\`

Hãy hoàn thiện chương trình theo 3 bước:
1. Đọc 3 mức giá nguyên từ \`input()\` và lưu vào danh sách \`don_gia = [int(input()), int(input()), int(input())]\`.
2. Sử dụng vòng lặp \`for\` kết hợp **\`enumerate()\`** (với \`start=1\`) và **\`zip(san_pham, don_gia)\`** để duyệt song song và in từng dòng theo định dạng:
   \`<stt>. <ten_sp> - <gia> VNĐ\`
3. Sau vòng lặp, tính tổng giá trị cả bộ 3 món (bằng hàm \`sum(don_gia)\` hoặc cộng dồn) và in dòng tổng kết:
   \`Tổng combo 3 món: <sum(don_gia)> VNĐ\``,
    starterFiles: {
      'main.py': `# Bảng báo giá combo Nhà Sách Thiên Long
san_pham = ["Bút bi", "Vở kẻ ngang", "Thước kẻ"]

# TODO 1: Đọc 3 số nguyên từ input() đưa vào danh sách don_gia

# TODO 2: Dùng enumerate(zip(san_pham, don_gia), start=1) để in "<stt>. <ten_sp> - <gia> VNĐ"

# TODO 3: In dòng "Tổng combo 3 món: <tong> VNĐ"
`,
    },
    solutionCode: `# Bảng báo giá combo Nhà Sách Thiên Long
san_pham = ["Bút bi", "Vở kẻ ngang", "Thước kẻ"]
don_gia = [int(input()), int(input()), int(input())]

for stt, (ten_sp, gia) in enumerate(zip(san_pham, don_gia), start=1):
    print(f"{stt}. {ten_sp} - {gia} VNĐ")

print(f"Tổng combo 3 món: {sum(don_gia)} VNĐ")
`,
    progressiveHintsVi: [
      'Khi kết hợp enumerate và zip, mỗi lượt lặp trả về một bộ gồm số thứ tự và cặp (ten_sp, gia), vì vậy hãy viết: for stt, (ten_sp, gia) in enumerate(zip(san_pham, don_gia), start=1):.',
      'Bạn có thể dùng hàm dựng sẵn sum(don_gia) để tính nhanh tổng các số trong danh sách don_gia.',
      'Khung điền khuyết tham khảo:\nsan_pham = ["Bút bi", "Vở kẻ ngang", "Thước kẻ"]\ndon_gia = [int(input()), int(input()), int(input())]\n\nfor stt, (ten_sp, gia) in enumerate(zip(..., ...), start=1):\n    print(f"{stt}. {ten_sp} - {gia} VNĐ")\n\nprint(f"Tổng combo 3 món: {sum(don_gia)} VNĐ")',
    ],
    astRules: {
      mustUseNodes: ['Assign', 'Call', 'For', 'List', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-standard-combo',
        descriptionVi: 'Ghép đôi đúng 3 sản phẩm với giá 5000, 12000, 8000 (Tổng: 25000 VNĐ)',
        isHidden: false,
        stdinLines: ['5000', '12000', '8000'],
        expectedStdoutContains: [
          '1. Bút bi - 5000 VNĐ',
          '2. Vở kẻ ngang - 12000 VNĐ',
          '3. Thước kẻ - 8000 VNĐ',
          'Tổng combo 3 món: 25000 VNĐ',
        ],
      },
      {
        id: 'tc-02-premium-stationery',
        descriptionVi: 'Ghép đôi bộ văn phòng phẩm cao cấp (15000, 25000, 10000 -> Tổng: 50000 VNĐ)',
        isHidden: false,
        stdinLines: ['15000', '25000', '10000'],
        expectedStdoutContains: [
          '1. Bút bi - 15000 VNĐ',
          '2. Vở kẻ ngang - 25000 VNĐ',
          '3. Thước kẻ - 10000 VNĐ',
          'Tổng combo 3 món: 50000 VNĐ',
        ],
      },
      {
        id: 'tc-03-zero-price-promo-edge',
        descriptionVi: 'Trường hợp biên: món thước kẻ được tặng 0 VNĐ (Tổng: 18000 VNĐ)',
        isHidden: false,
        stdinLines: ['6000', '12000', '0'],
        expectedStdoutContains: [
          '3. Thước kẻ - 0 VNĐ',
          'Tổng combo 3 món: 18000 VNĐ',
        ],
      },
      {
        id: 'tc-04-all-free-scholarship-gift',
        descriptionVi: 'Trường hợp biên: bộ quà tặng học sinh 0 VNĐ cho cả 3 món',
        isHidden: false,
        stdinLines: ['0', '0', '0'],
        expectedStdoutContains: [
          '1. Bút bi - 0 VNĐ',
          'Tổng combo 3 món: 0 VNĐ',
        ],
      },
      {
        id: 'tc-05-hidden-verify-enumerate-zip-ast',
        descriptionVi: 'Kiểm tra ẩn xác thực sử dụng cả hai hàm enumerate() và zip()',
        isHidden: true,
        stdinLines: ['7000', '15000', '9000'],
        expectedStdoutContains: [
          '1. Bút bi - 7000 VNĐ',
          'Tổng combo 3 món: 31000 VNĐ',
        ],
        pythonAssertCode: `tree = ast.parse(user_source)
called = {
    node.func.id
    for node in ast.walk(tree)
    if isinstance(node, ast.Call) and isinstance(node.func, ast.Name)
}
assert "enumerate" in called and "zip" in called, "Hãy sử dụng kết hợp cả hai hàm enumerate() và zip() trong vòng lặp for."`,
      },
    ],
  },
};

export default m05L04IterablesEnumerateZip;
