import type { LessonSpec } from '../../../types/lesson';

export const m07L01ListComprehensions: LessonSpec = {
  id: 'm07-l01-list-comprehensions',
  moduleId: 'm07-pythonic',
  order: 1,
  titleVi: 'List Comprehensions — Biến đổi & lọc danh sách chuẩn Pythonic',
  broCodeRef: {
    chapter: 37,
    topic: 'List comprehensions in Python',
  },
  estimatedMinutes: 15,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Nắm vững cú pháp List Comprehension 1 dòng: [<biểu_thức> for <biến> in <iterable> if <điều_kiện_lọc>].',
    'Chuyển đổi vòng lặp for + .append() truyền thống sang List Comprehension ngắn gọn và dễ đọc.',
    'Phân biệt vị trí của if lọc phần tử (đặt ở cuối) và biểu thức điều kiện ternary A if ... else B (đặt ở đầu trước for).',
  ],
  conceptMarkdownVi: `### 1. Từ vòng lặp \`.append()\` sang List Comprehension

Thay vì viết 4 dòng tạo danh sách rỗng rồi lặp \`.append()\`, Python cung cấp cú pháp **List Comprehension** gọn trong một cặp ngoặc vuông \`[...]\`:

\`\`\`text
ds_moi = [<biểu_thức_biến_đổi> for <biến> in <danh_sách_gốc> if <điều_kiện_lọc>]
\`\`\`

### 2. Hai mẫu sử dụng phổ biến nhất
1. **Vừa lọc vừa biến đổi (\`if\` ở cuối):** Chỉ giữ lại những phần tử thỏa mãn điều kiện \`if\`.
2. **Gán nhãn mọi phần tử (\`A if ... else B\` ở đầu):** Giữ nguyên độ dài danh sách nhưng đổi giá trị từng phần tử theo điều kiện.

\`\`\`python
ds_gia = [20000, 55000, 120000, 35000]

# 1. Lọc các đơn >= 50,000 và giảm 10%
don_lon_sau_giam = [round(g * 0.9) for g in ds_gia if g >= 50000]

# 2. Gán nhãn tất cả các đơn
nhan_don = ["VIP" if g >= 50000 else "Thường" for g in ds_gia]
print(don_lon_sau_giam, nhan_don)
\`\`\``,
  predictQuiz: {
    code: `so_lieu = [1, 2, 3, 4, 5]
ket_qua = [x * 10 for x in so_lieu if x % 2 != 0]
print(ket_qua)`,
    options: [
      '[10, 20, 30, 40, 50]',
      '[10, 30, 50]',
      '[20, 40]',
      '[1, 3, 5]',
    ],
    correctIndex: 1,
    explanationVi:
      'Điều kiện lọc ở cuối if x % 2 != 0 chỉ giữ lại các số lẻ (1, 3, 5). Biểu thức ở đầu x * 10 nhân mỗi số lẻ với 10 nên tạo ra danh sách [10, 30, 50].',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết điều kiện lọc if d >= 8.0] để tạo danh sách điểm giỏi bằng List Comprehension.',
    blocks: [
      'bang_diem = [6.5, 8.0, 9.2, 7.4, 8.5]',
      'diem_gioi = [d for d in bang_diem if d >= 8.0]',
      'diem_quy_doi = [round(d * 10) for d in diem_gioi]',
      'print(f"Số học sinh giỏi: {len(diem_gioi)} -> Thang 100: {diem_quy_doi}")',
    ],
    distractors: [],
    fadedBlanks: {
      1: 'if d >= 8.0]',
    },
  },
  codingChallenge: {
    promptVi: `Hệ thống khuyến mãi của **Chuỗi Cửa Hàng Điện Máy Xanh** có danh sách giá gốc của 5 mặt hàng phụ kiện (tính bằng VNĐ):
\`gia_phu_kien = [80000, 150000, 45000, 300000, 200000]\`

Đọc mức ngưỡng lọc \`nguong_loc = int(input())\` từ bàn phím. Hãy bắt buộc sử dụng **List Comprehension (\`[...]\`)** để thực hiện 3 yêu cầu sau:
1. Tạo danh sách \`ds_dat_nguong\` chỉ chứa các mức giá \`g\` trong \`gia_phu_kien\` thỏa mãn \`g >= nguong_loc\`.
2. Tạo danh sách \`ds_sau_giam\` bằng List Comprehension: với mỗi giá \`g\` trong \`ds_dat_nguong\`, tính giá sau khi giảm 10% là \`round(g * 0.9)\`.
3. Dùng \`f-string\` in ra đúng 3 dòng:
   - Dòng 1: \`Các món đạt ngưỡng (>= <nguong_loc>): <ds_dat_nguong>\`
   - Dòng 2: \`Giá sau giảm 10%: <ds_sau_giam>\`
   - Dòng 3: \`Tổng tiền sau giảm: <sum(ds_sau_giam):,> VNĐ\``,
    starterFiles: {
      'main.py': `# Lọc & giảm giá phụ kiện bằng List Comprehension
gia_phu_kien = [80000, 150000, 45000, 300000, 200000]
nguong_loc = int(input())

# TODO 1: Dùng List Comprehension tạo ds_dat_nguong gồm các giá g >= nguong_loc

# TODO 2: Dùng List Comprehension tạo ds_sau_giam gồm round(g * 0.9) cho mỗi g trong ds_dat_nguong

# TODO 3: In 3 dòng kết quả theo định dạng đề bài
`,
    },
    solutionCode: `# Lọc & giảm giá phụ kiện bằng List Comprehension
gia_phu_kien = [80000, 150000, 45000, 300000, 200000]
nguong_loc = int(input())

ds_dat_nguong = [g for g in gia_phu_kien if g >= nguong_loc]
ds_sau_giam = [round(g * 0.9) for g in ds_dat_nguong]

print(f"Các món đạt ngưỡng (>= {nguong_loc}): {ds_dat_nguong}")
print(f"Giá sau giảm 10%: {ds_sau_giam}")
print(f"Tổng tiền sau giảm: {sum(ds_sau_giam):,} VNĐ")
`,
    progressiveHintsVi: [
      'Để lọc các giá trị >= nguong_loc bằng List Comprehension, viết: ds_dat_nguong = [g for g in gia_phu_kien if g >= nguong_loc].',
      'Tiếp tục dùng một List Comprehension thứ hai: ds_sau_giam = [round(g * 0.9) for g in ds_dat_nguong]. Bộ chấm AST kiểm tra bắt buộc phải có cấu trúc ListComp.',
      'Khung điền khuyết tham khảo:\ngia_phu_kien = [80000, 150000, 45000, 300000, 200000]\nnguong_loc = int(input())\n\nds_dat_nguong = [g for g in gia_phu_kien if g >= ...]\nds_sau_giam = [round(g * 0.9) for g in ...]\n\nprint(f"Các món đạt ngưỡng (>= {nguong_loc}): {ds_dat_nguong}")\nprint(f"Giá sau giảm 10%: {ds_sau_giam}")\nprint(f"Tổng tiền sau giảm: {sum(ds_sau_giam):,} VNĐ")',
    ],
    astRules: {
      mustUseNodes: ['Assign', 'Call', 'ListComp', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-filter-threshold-100k',
        descriptionVi: 'Lọc đúng 3 món >= 100000 ([150000, 300000, 200000]) và giảm 10% còn tổng 585,000 VNĐ',
        isHidden: false,
        stdinLines: ['100000'],
        expectedStdoutContains: [
          'Các món đạt ngưỡng (>= 100000): [150000, 300000, 200000]',
          'Giá sau giảm 10%: [135000, 270000, 180000]',
          'Tổng tiền sau giảm: 585,000 VNĐ',
        ],
      },
      {
        id: 'tc-02-boundary-exact-200k',
        descriptionVi: 'Trường hợp biên ngưỡng đúng bằng 200000 giữ lại [300000, 200000] (Tổng sau giảm: 450,000 VNĐ)',
        isHidden: false,
        stdinLines: ['200000'],
        expectedStdoutContains: [
          'Các món đạt ngưỡng (>= 200000): [300000, 200000]',
          'Giá sau giảm 10%: [270000, 180000]',
          'Tổng tiền sau giảm: 450,000 VNĐ',
        ],
      },
      {
        id: 'tc-03-high-threshold-empty-result',
        descriptionVi: 'Trường hợp biên ngưỡng 500000 cao hơn mọi món trả về danh sách rỗng [] và Tổng: 0 VNĐ',
        isHidden: false,
        stdinLines: ['500000'],
        expectedStdoutContains: [
          'Các món đạt ngưỡng (>= 500000): []',
          'Giá sau giảm 10%: []',
          'Tổng tiền sau giảm: 0 VNĐ',
        ],
      },
      {
        id: 'tc-04-zero-threshold-all-items',
        descriptionVi: 'Trường hợp biên ngưỡng 0 giữ lại toàn bộ 5 món (Tổng sau giảm: 697,500 VNĐ)',
        isHidden: false,
        stdinLines: ['0'],
        expectedStdoutContains: [
          'Các món đạt ngưỡng (>= 0): [80000, 150000, 45000, 300000, 200000]',
          'Giá sau giảm 10%: [72000, 135000, 40500, 270000, 180000]',
          'Tổng tiền sau giảm: 697,500 VNĐ',
        ],
      },
      {
        id: 'tc-05-hidden-verify-two-listcomps-ast',
        descriptionVi: 'Kiểm tra ẩn với ngưỡng 80000 và xác thực dùng ít nhất 2 biểu thức List Comprehension',
        isHidden: true,
        stdinLines: ['80000'],
        expectedStdoutContains: [
          'Các món đạt ngưỡng (>= 80000): [80000, 150000, 300000, 200000]',
          'Tổng tiền sau giảm: 657,000 VNĐ',
        ],
        pythonAssertCode: `tree = ast.parse(user_source)
list_comps = [node for node in ast.walk(tree) if isinstance(node, ast.ListComp)]
assert len(list_comps) >= 2, "Hãy sử dụng List Comprehension cho cả hai biến ds_dat_nguong và ds_sau_giam."`,
      },
    ],
  },
};

export default m07L01ListComprehensions;
