import type { LessonSpec } from '../../../types/lesson';

export const m07P15StudentAnalytics: LessonSpec = {
  id: 'm07-p15-student-analytics',
  moduleId: 'm07-pythonic',
  order: 5,
  titleVi: 'Dự án P15: Phân tích bảng điểm & Lọc dữ liệu học sinh bằng Comprehension + sorted',
  broCodeRef: {
    chapter: 37,
    topic: 'Student grade analytics with comprehension and sorted',
  },
  estimatedMinutes: 25,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Kết hợp @dataclass (hoặc tuple/dict), List Comprehension, Dict Comprehension và sorted(key=lambda ...) trong bài toán phân tích dữ liệu thực tế.',
    'Lọc danh sách học sinh đạt ngưỡng điểm học bổng bằng List Comprehension.',
    'Sắp xếp bảng vinh danh theo điểm trung bình giảm dần bằng sorted(..., key=lambda ..., reverse=True).',
  ],
  conceptMarkdownVi: `### Dự án thực chiến P15: Hệ thống Phân Tích Bảng Điểm Học Sinh (Pythonic Analytics)

Trong khoa học dữ liệu và phát triển backend bằng Python, quy trình xử lý tập bản ghi chuẩn mực gồm 3 bước nối tiếp nhau (**Data Pipeline**):

1. **Lọc dữ liệu (Filtering với List Comprehension):**
   Trích xuất danh sách những học sinh có điểm trung bình đạt từ mức ngưỡng \`nguong_diem\` trở lên:
   \`ds_dat = [hs for hs in bang_diem if hs[1] >= nguong_diem]\`
2. **Sắp xếp xếp hạng (Sorting với \`sorted\` + \`lambda\`):**
   Xếp các học sinh đã lọc theo điểm số từ cao xuống thấp:
   \`xep_hang = sorted(ds_dat, key=lambda hs: hs[1], reverse=True)\`
3. **Tổng hợp ánh xạ (Mapping với Dict Comprehension):**
   Tạo nhanh từ điển tra cứu hoặc danh sách tên vinh danh.`,
  predictQuiz: {
    code: `ds = [("An", 7.5), ("Bình", 9.0), ("Chi", 8.5)]
loc = [hs for hs in ds if hs[1] >= 8.0]
xep = sorted(loc, key=lambda x: x[1], reverse=True)
print([ten for ten, d in xep])`,
    options: [
      "['An', 'Bình', 'Chi']",
      "['Bình', 'Chi']",
      "['Chi', 'Bình']",
      "['Bình', 'An']",
    ],
    correctIndex: 1,
    explanationVi:
      'List comprehension đầu tiên lọc ra các học sinh có điểm >= 8.0 là ("Bình", 9.0) và ("Chi", 8.5). Hàm sorted(..., reverse=True) xếp điểm giảm dần nên "Bình" đứng trước "Chi".',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết hàm sorted(ds_dat, key=lambda hs: hs[1], reverse=True) để lọc và xếp hạng học sinh.',
    blocks: [
      'bang_diem = [("An", 7.8), ("Bình", 9.4), ("Chi", 8.6), ("Dũng", 9.1)]',
      'nguong = float(input())',
      'ds_dat = [hs for hs in bang_diem if hs[1] >= nguong]',
      'xep_hang = sorted(ds_dat, key=lambda hs: hs[1], reverse=True)',
      'ten_vinh_danh = [ten for ten, diem in xep_hang]',
      'print(f"Vinh danh ({len(ten_vinh_danh)}): {ten_vinh_danh}")',
    ],
    distractors: [],
    fadedBlanks: {
      3: 'key=lambda hs: hs[1], reverse=True)',
    },
  },
  codingChallenge: {
    promptVi: `Hãy xây dựng **Dự án P15: Hệ thống Phân tích Bảng điểm & Xét Học bổng Trường THPT Chuyên** với dữ liệu bảng điểm 6 học sinh cho sẵn:
\`\`\`python
bang_diem = [
    ("Nguyễn Minh An", "10A1", 8.4),
    ("Trần Bảo Bình", "10A2", 9.5),
    ("Lê Hoàng Chi", "10A1", 7.2),
    ("Phạm Quốc Dũng", "10A3", 9.1),
    ("Đỗ Thảo Vy", "10A2", 8.8),
    ("Vũ Hải Nam", "10A1", 6.5),
]
\`\`\`

Hoàn thiện chương trình theo 4 mốc kiểm tra tuần tự (Milestones) sau (bắt buộc dùng **Comprehension** và **\`sorted(key=lambda ...)\`**):

### Milestone 1: Lọc học sinh đạt ngưỡng điểm bằng List Comprehension
- Đọc mức ngưỡng điểm xét duyệt \`nguong_diem = float(input())\`.
- Dùng **List Comprehension** tạo danh sách \`ds_du_dieu_kien\` gồm các bản ghi \`hs\` trong \`bang_diem\` có điểm trung bình (\`hs[2]\`) \`>= nguong_diem\`.

### Milestone 2: Xếp hạng điểm giảm dần bằng \`sorted()\` và \`lambda\`
- Dùng \`sorted(ds_du_dieu_kien, key=lambda hs: hs[2], reverse=True)\` để sắp xếp danh sách đủ điều kiện theo điểm từ cao xuống thấp, lưu vào biến \`bang_vinh_danh\`.

### Milestone 3: Tạo danh sách nhãn vinh danh và từ điển tra cứu điểm
- Dùng **List Comprehension** tạo danh sách \`ds_nhan\` định dạng \`f"{ten} ({lop}): {diem}"\` cho mỗi \`ten, lop, diem\` trong \`bang_vinh_danh\`.
- Dùng **Dict Comprehension** tạo từ điển \`tu_dien_dat = {ten: diem for ten, lop, diem in bang_vinh_danh}\`.

### Milestone 4: Xuất báo cáo phân tích 3 dòng
- Dòng 1: \`Số học sinh đạt ngưỡng (>= <nguong_diem>): <len(bang_vinh_danh)>/<len(bang_diem)>\`
- Dòng 2: \`Bảng vinh danh giảm dần: <ds_nhan>\`
- Dòng 3: \`Từ điển điểm đạt: <tu_dien_dat>\``,
    starterFiles: {
      'main.py': `# Dự án P15: Phân tích bảng điểm & lọc dữ liệu học sinh bằng Comprehension + sorted
bang_diem = [
    ("Nguyễn Minh An", "10A1", 8.4),
    ("Trần Bảo Bình", "10A2", 9.5),
    ("Lê Hoàng Chi", "10A1", 7.2),
    ("Phạm Quốc Dũng", "10A3", 9.1),
    ("Đỗ Thảo Vy", "10A2", 8.8),
    ("Vũ Hải Nam", "10A1", 6.5),
]

nguong_diem = float(input())

# TODO Milestone 1: Dùng List Comprehension lọc ds_du_dieu_kien có hs[2] >= nguong_diem

# TODO Milestone 2: Dùng sorted(..., key=lambda hs: hs[2], reverse=True) tạo bang_vinh_danh

# TODO Milestone 3: Dùng ListComp tạo ds_nhan ("<ten> (<lop>): <diem>") và DictComp tạo tu_dien_dat

# TODO Milestone 4: In 3 dòng báo cáo phân tích theo định dạng đề bài
`,
    },
    solutionCode: `# Dự án P15: Phân tích bảng điểm & lọc dữ liệu học sinh bằng Comprehension + sorted
bang_diem = [
    ("Nguyễn Minh An", "10A1", 8.4),
    ("Trần Bảo Bình", "10A2", 9.5),
    ("Lê Hoàng Chi", "10A1", 7.2),
    ("Phạm Quốc Dũng", "10A3", 9.1),
    ("Đỗ Thảo Vy", "10A2", 8.8),
    ("Vũ Hải Nam", "10A1", 6.5),
]

nguong_diem = float(input())

ds_du_dieu_kien = [hs for hs in bang_diem if hs[2] >= nguong_diem]
bang_vinh_danh = sorted(
    ds_du_dieu_kien, key=lambda hs: hs[2], reverse=True
)

ds_nhan = [f"{ten} ({lop}): {diem}" for ten, lop, diem in bang_vinh_danh]
tu_dien_dat = {ten: diem for ten, lop, diem in bang_vinh_danh}

print(
    f"Số học sinh đạt ngưỡng (>= {nguong_diem}): "
    f"{len(bang_vinh_danh)}/{len(bang_diem)}"
)
print(f"Bảng vinh danh giảm dần: {ds_nhan}")
print(f"Từ điển điểm đạt: {tu_dien_dat}")
`,
    progressiveHintsVi: [
      'Trong mỗi tuple ("Nguyễn Minh An", "10A1", 8.4), điểm số nằm ở chỉ mục 2 (hs[2]). Vì vậy điều kiện lọc ở Milestone 1 là if hs[2] >= nguong_diem và khóa sắp xếp ở Milestone 2 là key=lambda hs: hs[2].',
      'Ở Milestone 3, bạn có thể giải nén trực tiếp 3 phần tử trong comprehension: [f"{ten} ({lop}): {diem}" for ten, lop, diem in bang_vinh_danh].',
      'Khung điền khuyết tham khảo:\nnguong_diem = float(input())\n\nds_du_dieu_kien = [hs for hs in bang_diem if hs[2] >= ...]\nbang_vinh_danh = sorted(ds_du_dieu_kien, key=lambda hs: ..., reverse=True)\n\nds_nhan = [f"{ten} ({lop}): {diem}" for ten, lop, diem in bang_vinh_danh]\ntu_dien_dat = {ten: diem for ten, lop, diem in bang_vinh_danh}\n\nprint(f"Số học sinh đạt ngưỡng (>= {nguong_diem}): {len(bang_vinh_danh)}/{len(bang_diem)}")\nprint(f"Bảng vinh danh giảm dần: {ds_nhan}")\nprint(f"Từ điển điểm đạt: {tu_dien_dat}")',
    ],
    astRules: {
      mustUseNodes: ['Assign', 'Call', 'ListComp', 'DictComp', 'Lambda', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-scholarship-threshold-8-5',
        descriptionVi: 'Milestone 1–4: Lọc và xếp hạng đúng 3 học sinh đạt ngưỡng >= 8.5 theo thứ tự 9.5 -> 9.1 -> 8.8',
        isHidden: false,
        stdinLines: ['8.5'],
        expectedStdoutContains: [
          'Số học sinh đạt ngưỡng (>= 8.5): 3/6',
          "Bảng vinh danh giảm dần: ['Trần Bảo Bình (10A2): 9.5', 'Phạm Quốc Dũng (10A3): 9.1', 'Đỗ Thảo Vy (10A2): 8.8']",
          "Từ điển điểm đạt: {'Trần Bảo Bình': 9.5, 'Phạm Quốc Dũng': 9.1, 'Đỗ Thảo Vy': 8.8}",
        ],
      },
      {
        id: 'tc-02-good-threshold-8-0',
        descriptionVi: 'Ngưỡng >= 8.0 lọc ra 4 học sinh giỏi (9.5, 9.1, 8.8, 8.4)',
        isHidden: false,
        stdinLines: ['8.0'],
        expectedStdoutContains: [
          'Số học sinh đạt ngưỡng (>= 8.0): 4/6',
          "'Nguyễn Minh An (10A1): 8.4'",
        ],
      },
      {
        id: 'tc-03-impossible-threshold-10-0-edge',
        descriptionVi: 'Trường hợp biên ngưỡng 10.0 không có học sinh nào đạt (0/6, [], {})',
        isHidden: false,
        stdinLines: ['10.0'],
        expectedStdoutContains: [
          'Số học sinh đạt ngưỡng (>= 10.0): 0/6',
          'Bảng vinh danh giảm dần: []',
          'Từ điển điểm đạt: {}',
        ],
      },
      {
        id: 'tc-04-exact-top-student-9-5',
        descriptionVi: 'Trường hợp biên ngưỡng đúng bằng 9.5 chỉ giữ lại thủ khoa Trần Bảo Bình (1/6)',
        isHidden: false,
        stdinLines: ['9.5'],
        expectedStdoutContains: [
          'Số học sinh đạt ngưỡng (>= 9.5): 1/6',
          "Bảng vinh danh giảm dần: ['Trần Bảo Bình (10A2): 9.5']",
          "Từ điển điểm đạt: {'Trần Bảo Bình': 9.5}",
        ],
      },
      {
        id: 'tc-05-hidden-all-students-threshold-6-0',
        descriptionVi: 'Kiểm tra ẩn với ngưỡng 6.0 (cả 6/6 học sinh đạt) và xác thực AST dùng ListComp, DictComp, Lambda',
        isHidden: true,
        stdinLines: ['6.0'],
        expectedStdoutContains: [
          'Số học sinh đạt ngưỡng (>= 6.0): 6/6',
          "'Vũ Hải Nam (10A1): 6.5'",
        ],
        pythonAssertCode: `tree = ast.parse(user_source)
node_types = {type(n).__name__ for n in ast.walk(tree)}
assert {"ListComp", "DictComp", "Lambda"}.issubset(node_types), "Cần sử dụng đủ List Comprehension, Dict Comprehension và biểu thức lambda."`,
      },
    ],
  },
};

export default m07P15StudentAnalytics;
