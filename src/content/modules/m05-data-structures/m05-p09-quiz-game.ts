import type { LessonSpec } from '../../../types/lesson';

export const m05P09QuizGame: LessonSpec = {
  id: 'm05-p09-quiz-game',
  moduleId: 'm05-data-structures',
  order: 8,
  titleVi: 'Dự án P9: Trò chơi Đố vui trắc nghiệm (Quiz Game 2D Tuple)',
  broCodeRef: {
    chapter: 24,
    topic: 'Python quiz game project with 2D tuple options',
  },
  estimatedMinutes: 25,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Tổ chức ngân hàng câu hỏi, bảng phương án 2 chiều (2D tuple) và đáp án chuẩn kết hợp enumerate() và zip().',
    'Chuẩn hóa câu trả lời của người chơi bằng .strip().upper() để so khớp không phân biệt chữ hoa/thường.',
    'Tính điểm số, tỷ lệ phần trăm chính xác và in bảng đối chiếu kết quả cuối bài thi.',
  ],
  conceptMarkdownVi: `### Dự án thực chiến P9: Trò chơi Đố Vui Trắc Nghiệm (Quiz Game)

Một ứng dụng thi trắc nghiệm hoàn chỉnh sử dụng 3 cấu trúc dữ liệu song song:
- \`ds_cau_hoi\`: Bộ (\`tuple\`) lưu nội dung các câu hỏi.
- \`ds_phuong_an\`: **Bộ 2 chiều (2D \`tuple\`)** — mỗi phần tử là một \`tuple\` con chứa 4 lựa chọn \`("A. ...", "B. ...", "C. ...", "D. ...")\` của câu hỏi đó.
- \`dap_an_dung\`: Bộ (\`tuple\`) lưu chữ cái đáp án đúng tương ứng (\`"A"\`, \`"B"\`, \`"C"\`, \`"D"\`).

### Duyệt bộ phương án 2 chiều và chấm tự động
Ở mỗi câu hỏi thứ \`i\`, ta có thể duyệt qua \`ds_phuong_an[i]\` (hoặc ghép bằng \`zip\`), sau đó đọc \`chon = input().strip().upper()\` để chấm điểm chính xác ngay cả khi người chơi gõ chữ thường \`"a"\`.

\`\`\`python
cau_hoi = ("Thủ đô Việt Nam?",)
phuong_an = (("A. Hà Nội", "B. Huế", "C. Đà Nẵng", "D. Cần Thơ"),)
dap_an = ("A",)
\`\`\``,
  predictQuiz: {
    code: `phuong_an = (
    ("A. Hà Nội", "B. Huế"),
    ("A. list", "B. tuple"),
)
print(phuong_an[1][1])`,
    options: [
      'A. list',
      'B. tuple',
      'B. Huế',
      '("A. list", "B. tuple")',
    ],
    correctIndex: 1,
    explanationVi:
      'phuong_an[1] truy cập bộ phương án của câu thứ hai (chỉ mục 1): ("A. list", "B. tuple"). Tiếp tục lấy chỉ mục [1] bên trong sẽ trả về chuỗi "B. tuple".',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết phương thức .strip().upper() để chấm điểm tự động bộ câu hỏi trắc nghiệm.',
    blocks: [
      'dap_an_dung = ("A", "B", "C")',
      'diem = 0',
      'for stt, da in enumerate(dap_an_dung, start=1):',
      '    chon = input().strip().upper()',
      '    if chon == da:',
      '        diem += 1',
      'print(f"Điểm số: {diem}/{len(dap_an_dung)}")',
    ],
    distractors: [],
    fadedBlanks: {
      3: '.strip().upper()',
    },
  },
  codingChallenge: {
    promptVi: `Hãy xây dựng **Dự án P9: Trò chơi Đố vui trắc nghiệm kiến thức Python & Việt Nam** với bộ câu hỏi, bảng phương án 2 chiều (\`ds_phuong_an\`) và đáp án chuẩn cho sẵn:
\`\`\`python
ds_cau_hoi = (
    "Câu 1: Thủ đô của Việt Nam là thành phố nào?",
    "Câu 2: Kiểu dữ liệu nào trong Python là bất biến (immutable)?",
    "Câu 3: Toán tử nào dùng để chia lấy phần nguyên trong Python?",
    "Câu 4: Đỉnh núi Fanxipan nằm ở dãy núi nào?",
)
ds_phuong_an = (
    ("A. Hà Nội", "B. Huế", "C. Đà Nẵng", "D. Cần Thơ"),
    ("A. list", "B. tuple", "C. dict", "D. set"),
    ("A. /", "B. %", "C. //", "D. **"),
    ("A. Trường Sơn", "B. Ngân Sơn", "C. Bắc Sơn", "D. Hoàng Liên Sơn"),
)
dap_an_dung = ("A", "B", "C", "D")
\`\`\`

Hoàn thiện chương trình theo 3 mốc tuần tự (Milestones) sau:

### Milestone 1: Duyệt câu hỏi, phương án 2D và chấm từng câu trả lời
- Khởi tạo \`so_cau_dung = 0\` và danh sách \`lich_su_chon = []\`.
- Dùng \`for stt, (cau_hoi, phuong_an, dap_an) in enumerate(zip(ds_cau_hoi, ds_phuong_an, dap_an_dung), start=1):\`:
  - Đọc lựa chọn của người chơi và chuẩn hóa: \`chon = input().strip().upper()\`.
  - Lưu \`chon\` vào \`lich_su_chon.append(chon)\`.
  - Nếu \`chon == dap_an\`: Tăng \`so_cau_dung += 1\` và in \`Câu <stt>: Chính xác!\`
  - Ngược lại: In \`Câu <stt>: Sai rồi! (Đáp án đúng: <dap_an>)\`

### Milestone 2: In bảng đối chiếu đáp án
Sau khi kết thúc vòng lặp, in 2 dòng đối chiếu:
- \`Đáp án của bạn: <lich_su_chon>\`
- \`Đáp án chuẩn: <list(dap_an_dung)>\`

### Milestone 3: Tính tỷ lệ phần trăm và tổng kết điểm
- Tính \`ty_le = so_cau_dung / len(dap_an_dung)\`.
- In dòng tổng kết với định dạng phần trăm \`:.0%\`:
  \`Kết quả chung cuộc: <so_cau_dung>/<len(dap_an_dung)> câu đúng (<ty_le:.0%>)\``,
    starterFiles: {
      'main.py': `# Dự án P9: Trò chơi Đố vui trắc nghiệm (Quiz Game 2D Tuple)
ds_cau_hoi = (
    "Câu 1: Thủ đô của Việt Nam là thành phố nào?",
    "Câu 2: Kiểu dữ liệu nào trong Python là bất biến (immutable)?",
    "Câu 3: Toán tử nào dùng để chia lấy phần nguyên trong Python?",
    "Câu 4: Đỉnh núi Fanxipan nằm ở dãy núi nào?",
)
ds_phuong_an = (
    ("A. Hà Nội", "B. Huế", "C. Đà Nẵng", "D. Cần Thơ"),
    ("A. list", "B. tuple", "C. dict", "D. set"),
    ("A. /", "B. %", "C. //", "D. **"),
    ("A. Trường Sơn", "B. Ngân Sơn", "C. Bắc Sơn", "D. Hoàng Liên Sơn"),
)
dap_an_dung = ("A", "B", "C", "D")

# TODO Milestone 1: Duyệt câu hỏi & phương án 2D, đọc input().strip().upper(), lưu vào lich_su_chon và chấm từng câu

# TODO Milestone 2: In "Đáp án của bạn: ..." và "Đáp án chuẩn: ..."

# TODO Milestone 3: In "Kết quả chung cuộc: <so_cau_dung>/4 câu đúng (<ty_le:.0%>)"
`,
    },
    solutionCode: `# Dự án P9: Trò chơi Đố vui trắc nghiệm (Quiz Game 2D Tuple)
ds_cau_hoi = (
    "Câu 1: Thủ đô của Việt Nam là thành phố nào?",
    "Câu 2: Kiểu dữ liệu nào trong Python là bất biến (immutable)?",
    "Câu 3: Toán tử nào dùng để chia lấy phần nguyên trong Python?",
    "Câu 4: Đỉnh núi Fanxipan nằm ở dãy núi nào?",
)
ds_phuong_an = (
    ("A. Hà Nội", "B. Huế", "C. Đà Nẵng", "D. Cần Thơ"),
    ("A. list", "B. tuple", "C. dict", "D. set"),
    ("A. /", "B. %", "C. //", "D. **"),
    ("A. Trường Sơn", "B. Ngân Sơn", "C. Bắc Sơn", "D. Hoàng Liên Sơn"),
)
dap_an_dung = ("A", "B", "C", "D")

so_cau_dung = 0
lich_su_chon = []

for stt, (cau_hoi, phuong_an, dap_an) in enumerate(
    zip(ds_cau_hoi, ds_phuong_an, dap_an_dung), start=1
):
    chon = input().strip().upper()
    lich_su_chon.append(chon)
    if chon == dap_an:
        so_cau_dung += 1
        print(f"Câu {stt}: Chính xác!")
    else:
        print(f"Câu {stt}: Sai rồi! (Đáp án đúng: {dap_an})")

print(f"Đáp án của bạn: {lich_su_chon}")
print(f"Đáp án chuẩn: {list(dap_an_dung)}")
ty_le = so_cau_dung / len(dap_an_dung)
print(f"Kết quả chung cuộc: {so_cau_dung}/{len(dap_an_dung)} câu đúng ({ty_le:.0%})")
`,
    progressiveHintsVi: [
      'Hãy dùng chon = input().strip().upper() trong mỗi lượt lặp để chữ thường như "a" cũng được đổi thành "A" trước khi thêm vào lich_su_chon và so sánh với dap_an.',
      'Ở Milestone 2, dùng list(dap_an_dung) để chuyển tuple dap_an_dung sang dạng danh sách [\'A\', \'B\', \'C\', \'D\'] khớp với định dạng của lich_su_chon.',
      'Khung điền khuyết tham khảo:\nso_cau_dung = 0\nlich_su_chon = []\n\nfor stt, (cau_hoi, phuong_an, dap_an) in enumerate(\n    zip(ds_cau_hoi, ds_phuong_an, dap_an_dung), start=1\n):\n    chon = input().strip().upper()\n    lich_su_chon.append(...)\n    if chon == dap_an:\n        so_cau_dung += 1\n        print(f"Câu {stt}: Chính xác!")\n    else:\n        print(f"Câu {stt}: Sai rồi! (Đáp án đúng: {dap_an})")\n\nprint(f"Đáp án của bạn: {lich_su_chon}")\nprint(f"Đáp án chuẩn: {list(dap_an_dung)}")\nty_le = so_cau_dung / len(dap_an_dung)\nprint(f"Kết quả chung cuộc: {so_cau_dung}/{len(dap_an_dung)} câu đúng ({ty_le:.0%})")',
    ],
    astRules: {
      mustUseNodes: ['Assign', 'Call', 'For', 'If', 'List', 'Tuple', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-perfect-score-100',
        descriptionVi: 'Milestone 1–3: Trả lời đúng cả 4 câu (gồm cả chữ thường "a", "b") đạt 4/4 (100%)',
        isHidden: false,
        stdinLines: ['a', ' B ', 'C', 'd'],
        expectedStdoutContains: [
          'Câu 1: Chính xác!',
          'Câu 2: Chính xác!',
          'Câu 3: Chính xác!',
          'Câu 4: Chính xác!',
          "Đáp án của bạn: ['A', 'B', 'C', 'D']",
          "Đáp án chuẩn: ['A', 'B', 'C', 'D']",
          'Kết quả chung cuộc: 4/4 câu đúng (100%)',
        ],
      },
      {
        id: 'tc-02-half-correct-50',
        descriptionVi: 'Trả lời đúng câu 1, 3 và sai câu 2, 4 đạt 2/4 câu đúng (50%)',
        isHidden: false,
        stdinLines: ['A', 'A', 'C', 'A'],
        expectedStdoutContains: [
          'Câu 1: Chính xác!',
          'Câu 2: Sai rồi! (Đáp án đúng: B)',
          'Câu 3: Chính xác!',
          'Câu 4: Sai rồi! (Đáp án đúng: D)',
          "Đáp án của bạn: ['A', 'A', 'C', 'A']",
          'Kết quả chung cuộc: 2/4 câu đúng (50%)',
        ],
      },
      {
        id: 'tc-03-zero-correct-edge',
        descriptionVi: 'Trường hợp biên: trả lời sai cả 4 câu đạt 0/4 câu đúng (0%)',
        isHidden: false,
        stdinLines: ['D', 'C', 'B', 'A'],
        expectedStdoutContains: [
          'Câu 1: Sai rồi! (Đáp án đúng: A)',
          'Câu 4: Sai rồi! (Đáp án đúng: D)',
          'Kết quả chung cuộc: 0/4 câu đúng (0%)',
        ],
      },
      {
        id: 'tc-04-three-correct-75',
        descriptionVi: 'Trả lời đúng 3/4 câu đạt tỷ lệ 75%',
        isHidden: false,
        stdinLines: ['A', 'B', 'C', 'B'],
        expectedStdoutContains: [
          'Câu 4: Sai rồi! (Đáp án đúng: D)',
          'Kết quả chung cuộc: 3/4 câu đúng (75%)',
        ],
      },
      {
        id: 'tc-05-hidden-one-correct-25',
        descriptionVi: 'Kiểm tra ẩn trả lời đúng 1/4 câu (25%) và xác thực cấu trúc 2D tuple ds_phuong_an',
        isHidden: true,
        stdinLines: ['B', 'B', 'A', 'A'],
        expectedStdoutContains: [
          'Câu 2: Chính xác!',
          'Kết quả chung cuộc: 1/4 câu đúng (25%)',
        ],
        pythonAssertCode: `assert "ds_phuong_an" in ns and len(ns["ds_phuong_an"]) == 4, "Cần giữ nguyên bộ phương án 2 chiều ds_phuong_an (4x4)."`,
      },
    ],
  },
};

export default m05P09QuizGame;
