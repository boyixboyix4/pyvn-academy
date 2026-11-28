import type { LessonSpec } from '../../../types/lesson';

export const m07L03LambdaSorted: LessonSpec = {
  id: 'm07-l03-lambda-sorted',
  moduleId: 'm07-pythonic',
  order: 3,
  titleVi: 'Hàm ẩn danh lambda & Sắp xếp tuỳ chỉnh với sorted(key=...)',
  broCodeRef: {
    chapter: 37,
    topic: 'Lambda functions and custom sorting with sorted(key=...)',
  },
  estimatedMinutes: 15,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Viết hàm ẩn danh 1 dòng bằng từ khóa lambda <tham_so>: <biểu_thức_trả_về>.',
    'Kết hợp lambda làm hàm trích xuất tiêu chí so sánh trong sorted(ds, key=lambda x: ..., reverse=...).',
    'Sử dụng key=lambda trong cả các hàm tìm cực trị max(ds, key=...) và min(ds, key=...).',
  ],
  conceptMarkdownVi: `### 1. Hàm ẩn danh \`lambda\` là gì?

Khi cần một hàm cực ngắn (chỉ gồm 1 biểu thức tính toán) để truyền làm đối số cho hàm khác, thay vì phải đặt tên bằng \`def\`, ta dùng từ khóa **\`lambda\`**:

\`\`\`text
lambda <tham_số>: <biểu_thức_tự_động_return>
\`\`\`

### 2. Sắp xếp dữ liệu phức tạp với \`sorted(ds, key=lambda ...)\`

Khi sắp xếp một danh sách các \`tuple\` hoặc \`dict\` (ví dụ danh sách món ăn \`(tên_món, giá_tiền)\`), tham số \`key=\` nhận một hàm \`lambda\` chỉ định tiêu chí so sánh, còn \`reverse=True\` dùng để sắp xếp **giảm dần**:

\`\`\`python
menu = [("Bánh mì", 20000), ("Phở bò", 55000), ("Trà đá", 5000)]

# Sắp xếp theo giá tiền (phần tử chỉ mục 1) từ thấp đến cao
tang_dan = sorted(menu, key=lambda mon: mon[1])

# Tìm món đắt nhất bằng max(..., key=...)
dat_nhat = max(menu, key=lambda mon: mon[1])
\`\`\``,
  predictQuiz: {
    code: `ds = [("An", 8.5), ("Bình", 9.2), ("Chi", 7.8)]
ket_qua = sorted(ds, key=lambda hs: hs[1], reverse=True)
print(ket_qua[0][0], ket_qua[-1][0])`,
    options: [
      'An Chi',
      'Bình Chi',
      'Chi Bình',
      'Bình An',
    ],
    correctIndex: 1,
    explanationVi:
      'key=lambda hs: hs[1] sắp xếp danh sách theo điểm số (phần tử thứ hai của tuple), và reverse=True xếp theo thứ tự giảm dần: [("Bình", 9.2), ("An", 8.5), ("Chi", 7.8)]. Vì vậy người đứng đầu ket_qua[0][0] là "Bình" và người đứng cuối ket_qua[-1][0] là "Chi".',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết hàm ẩn danh key=lambda sp: sp[1] để sắp xếp danh sách sản phẩm theo giá tăng dần.',
    blocks: [
      'san_pham = [("Chuột", 250000), ("Lót chuột", 80000), ("Bàn phím", 650000)]',
      'xep_tang = sorted(san_pham, key=lambda sp: sp[1])',
      're_nhat = xep_tang[0]',
      'print(f"Rẻ nhất: {re_nhat[0]} ({re_nhat[1]:,} VNĐ)")',
    ],
    distractors: [],
    fadedBlanks: {
      1: 'key=lambda sp: sp[1])',
    },
  },
  codingChallenge: {
    promptVi: `Hệ thống xếp hạng vận động viên giải chạy **VnExpress Marathon** có sẵn danh sách 4 vận động viên dạng \`(họ_tên, thời_gian_phút)\`:
\`\`\`python
ds_vdv = [
    ("Nguyễn Văn Hải", 145),
    ("Trần Minh Tâm", 128),
    ("Lê Hoàng Yến", 160),
    ("Phạm Quốc Bảo", 132),
]
\`\`\`

Hãy hoàn thiện chương trình theo 3 bước:
1. Đọc chế độ sắp xếp \`thu_tu = input().strip()\` (\`"NHANH_NHAT"\` hoặc \`"CHAM_NHAT"\`).
2. Dùng hàm **\`sorted()\`** kết hợp **\`key=lambda vdv: vdv[1]\`**:
   - Nếu \`thu_tu == "NHANH_NHAT"\`: Sắp xếp thời gian chạy tăng dần (\`reverse=False\` — số phút ít nhất đứng đầu).
   - Nếu \`thu_tu == "CHAM_NHAT"\`: Sắp xếp thời gian chạy giảm dần (\`reverse=True\` — số phút nhiều nhất đứng đầu).
   - Lưu danh sách kết quả vào biến \`bang_xep_hang\`.
3. Dùng \`f-string\` in ra đúng 2 dòng:
   - Dòng 1: \`Đứng đầu bảng (<thu_tu>): <bang_xep_hang[0][0]> - <bang_xep_hang[0][1]> phút\`
   - Dòng 2: \`Danh sách đã xếp: <[ten for ten, phut in bang_xep_hang]>\``,
    starterFiles: {
      'main.py': `# Xếp hạng VnExpress Marathon với sorted() và lambda
ds_vdv = [
    ("Nguyễn Văn Hải", 145),
    ("Trần Minh Tâm", 128),
    ("Lê Hoàng Yến", 160),
    ("Phạm Quốc Bảo", 132),
]

thu_tu = input().strip()

# TODO 1: Dùng sorted(ds_vdv, key=lambda vdv: vdv[1], reverse=...) lưu vào bang_xep_hang

# TODO 2: In 2 dòng kết quả theo định dạng đề bài
`,
    },
    solutionCode: `# Xếp hạng VnExpress Marathon với sorted() và lambda
ds_vdv = [
    ("Nguyễn Văn Hải", 145),
    ("Trần Minh Tâm", 128),
    ("Lê Hoàng Yến", 160),
    ("Phạm Quốc Bảo", 132),
]

thu_tu = input().strip()
dao_nguoc = thu_tu == "CHAM_NHAT"
bang_xep_hang = sorted(ds_vdv, key=lambda vdv: vdv[1], reverse=dao_nguoc)

ds_ten = [ten for ten, phut in bang_xep_hang]
print(
    f"Đứng đầu bảng ({thu_tu}): {bang_xep_hang[0][0]} - {bang_xep_hang[0][1]} phút"
)
print(f"Danh sách đã xếp: {ds_ten}")
`,
    progressiveHintsVi: [
      'Trong mỗi tuple (họ_tên, thời_gian_phút), thời gian chạy nằm ở chỉ mục 1 nên hàm trích xuất khóa là key=lambda vdv: vdv[1].',
      'Khi thu_tu == "CHAM_NHAT", truyền reverse=True vào hàm sorted(); khi thu_tu == "NHANH_NHAT", truyền reverse=False.',
      'Khung điền khuyết tham khảo:\nthu_tu = input().strip()\ndao_nguoc = True if thu_tu == "CHAM_NHAT" else False\nbang_xep_hang = sorted(ds_vdv, key=lambda vdv: ..., reverse=dao_nguoc)\n\nprint(f"Đứng đầu bảng ({thu_tu}): {bang_xep_hang[0][0]} - {bang_xep_hang[0][1]} phút")\nprint(f"Danh sách đã xếp: {[ten for ten, phut in bang_xep_hang]}")',
    ],
    astRules: {
      mustUseNodes: ['Assign', 'Call', 'Lambda', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-fastest-first-ascending',
        descriptionVi: 'Chế độ NHANH_NHAT xếp Trần Minh Tâm (128 phút) đứng đầu bảng',
        isHidden: false,
        stdinLines: ['NHANH_NHAT'],
        expectedStdoutContains: [
          'Đứng đầu bảng (NHANH_NHAT): Trần Minh Tâm - 128 phút',
          "Danh sách đã xếp: ['Trần Minh Tâm', 'Phạm Quốc Bảo', 'Nguyễn Văn Hải', 'Lê Hoàng Yến']",
        ],
      },
      {
        id: 'tc-02-slowest-first-descending',
        descriptionVi: 'Chế độ CHAM_NHAT xếp Lê Hoàng Yến (160 phút) đứng đầu bảng',
        isHidden: false,
        stdinLines: ['CHAM_NHAT'],
        expectedStdoutContains: [
          'Đứng đầu bảng (CHAM_NHAT): Lê Hoàng Yến - 160 phút',
          "Danh sách đã xếp: ['Lê Hoàng Yến', 'Nguyễn Văn Hải', 'Phạm Quốc Bảo', 'Trần Minh Tâm']",
        ],
      },
      {
        id: 'tc-03-original-list-unchanged',
        descriptionVi: 'Hàm sorted() tạo danh sách mới mà không làm biến đổi thứ tự danh sách gốc ds_vdv',
        isHidden: false,
        stdinLines: ['NHANH_NHAT'],
        expectedStdoutContains: ['Trần Minh Tâm - 128 phút'],
        pythonAssertCode: `assert ns["ds_vdv"][0][0] == "Nguyễn Văn Hải", "Danh sách gốc ds_vdv phải giữ nguyên thứ tự ban đầu."`,
      },
      {
        id: 'tc-04-verify-sorted-and-lambda-ast',
        descriptionVi: 'Xác thực mã nguồn sử dụng hàm sorted() kết hợp biểu thức lambda',
        isHidden: false,
        stdinLines: ['CHAM_NHAT'],
        expectedStdoutContains: ['Lê Hoàng Yến - 160 phút'],
        pythonAssertCode: `tree = ast.parse(user_source)
has_lambda = any(isinstance(node, ast.Lambda) for node in ast.walk(tree))
has_sorted = any(
    isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id == "sorted"
    for node in ast.walk(tree)
)
assert has_lambda and has_sorted, "Hãy sử dụng hàm sorted() kết hợp với key=lambda ..."`,
      },
      {
        id: 'tc-05-hidden-whitespace-input',
        descriptionVi: 'Kiểm tra ẩn với đầu vào có khoảng trắng thừa "  NHANH_NHAT  "',
        isHidden: true,
        stdinLines: ['  NHANH_NHAT  '],
        expectedStdoutContains: [
          'Đứng đầu bảng (NHANH_NHAT): Trần Minh Tâm - 128 phút',
        ],
      },
    ],
  },
};

export default m07L03LambdaSorted;
