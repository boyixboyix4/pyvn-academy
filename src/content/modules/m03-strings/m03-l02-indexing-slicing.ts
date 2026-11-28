import type { LessonSpec } from '../../../types/lesson';

export const m03L02IndexingSlicing: LessonSpec = {
  id: 'm03-l02-indexing-slicing',
  moduleId: 'm03-strings',
  order: 2,
  titleVi: 'Truy cập chỉ mục (Indexing) & Cắt chuỗi (Slicing)',
  broCodeRef: {
    chapter: 14,
    topic: 'String indexing and slicing [start:stop:step]',
  },
  estimatedMinutes: 15,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Truy cập từng ký tự trong chuỗi bằng chỉ mục dương (bắt đầu từ 0) và chỉ mục âm (bắt đầu từ -1 ở cuối chuỗi).',
    'Sử dụng cú pháp cắt chuỗi s[start:stop:step] và nắm vững quy tắc nửa khoảng: bao gồm start nhưng KHÔNG bao gồm stop.',
    'Vận dụng lát cắt khuyết s[:n], s[-n:] và bước nhảy âm s[::-1] để đảo ngược chuỗi.',
  ],
  conceptMarkdownVi: `### 1. Chỉ mục 0-based và Chỉ mục âm (\`s[i]\`)

Mỗi ký tự trong chuỗi được đánh số vị trí (index):
- **Từ trái sang phải (chỉ mục dương):** Bắt đầu từ \`0\`, \`1\`, \`2\`, ...
- **Từ phải sang trái (chỉ mục âm):** Ký tự cuối cùng là \`-1\`, kế cuối là \`-2\`, ... giúp lấy ký tự cuối mà không cần tính \`len(s) - 1\`.

### 2. Cắt chuỗi với \`s[start:stop:step]\`

Cú pháp cắt chuỗi lấy một đoạn con theo quy tắc **nửa khoảng \`[start, stop)\`**:
- **\`start\`:** Vị trí bắt đầu lấy (mặc định là đầu chuỗi).
- **\`stop\`:** Vị trí dừng lại (**KHÔNG bao gồm** ký tự tại \`stop\`).
- **\`step\`:** Bước nhảy (mặc định là \`1\`). Đặc biệt, \`s[::-1]\` nhảy ngược từng bước \`-1\` giúp **đảo ngược toàn bộ chuỗi**!

\`\`\`python
bien_so = "51K-86868"

ma_tinh = bien_so[:2]       # Lấy từ đầu đến trước vị trí 2 -> "51"
seri = bien_so[2]           # Ký tự tại vị trí 2 -> "K"
so_cuoi = bien_so[-5:]      # 5 ký tự cuối cùng -> "86868"
dao_nguoc = bien_so[::-1]   # Đảo ngược chuỗi -> "86868-K15"

print(f"Tỉnh: {ma_tinh} | Seri: {seri} | Số: {so_cuoi}")
print(f"Đảo ngược: {dao_nguoc}")
\`\`\``,
  predictQuiz: {
    code: `ma_ve = "VN2026HN"
print(ma_ve[2:6], ma_ve[-2:], ma_ve[-1])`,
    options: [
      '2026 HN N',
      'N2026 HN H',
      '2026H HN N',
      '2026 6HN N',
    ],
    correctIndex: 0,
    explanationVi:
      'ma_ve[2:6] lấy các ký tự ở vị trí 2, 3, 4, 5 (dừng trước 6) nên được "2026". ma_ve[-2:] lấy 2 ký tự cuối là "HN", và ma_ve[-1] lấy đúng ký tự cuối cùng là "N".',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các dòng mã sau để đọc mã căn cước 12 chữ số, trích xuất 3 số đầu (mã tỉnh), 6 số cuối (số ngẫu nhiên) và chữ số cuối cùng.',
    blocks: [
      'cccd = input()',
      'ma_tinh = cccd[:3]',
      'so_cuoi = cccd[-6:]',
      'chu_so_kiem_tra = cccd[-1]',
      'print(f"Tỉnh: {ma_tinh} | Số cuối: {so_cuoi} | Đuôi: {chu_so_kiem_tra}")',
    ],
    distractors: [],
  },
  codingChallenge: {
    promptVi: `Hệ thống phân loại bưu kiện tự động của **Giao Hàng Nhanh Việt** đọc một chuỗi mã vận đơn \`ma_van_don\` (ví dụ: \`"VN2026SG8491"\`) từ \`input()\`.

Hãy sử dụng kỹ thuật **Indexing** và **Slicing (\`[start:stop:step]\`)** để trích xuất các thông tin sau:
1. \`ma_quoc_gia\`: 2 ký tự đầu tiên của \`ma_van_don\` (\`ma_van_don[:2]\`).
2. \`nam_phat_hanh\`: 4 ký tự từ vị trí \`2\` đến trước vị trí \`6\` (\`ma_van_don[2:6]\`).
3. \`so_kien\`: 4 ký tự cuối cùng bằng chỉ mục âm (\`ma_van_don[-4:]\`).
4. \`ky_tu_cuoi\`: Ký tự cuối cùng của mã vận đơn bằng chỉ mục âm (\`ma_van_don[-1]\`).
5. \`ma_dao_nguoc\`: Chuỗi \`ma_van_don\` được đảo ngược hoàn toàn bằng bước nhảy âm (\`ma_van_don[::-1]\`).
6. Dùng \`f-string\` in ra đúng 3 dòng:
   - Dòng 1: \`Quốc gia: <ma_quoc_gia> | Năm: <nam_phat_hanh>\`
   - Dòng 2: \`Mã kiện 4 số cuối: <so_kien> (Ký tự cuối: <ky_tu_cuoi>)\`
   - Dòng 3: \`Mã đảo ngược: <ma_dao_nguoc>\``,
    starterFiles: {
      'main.py': `# Giải mã vận đơn Giao Hàng Nhanh Việt
ma_van_don = input()

# TODO 1: Cắt ma_quoc_gia ([:2]), nam_phat_hanh ([2:6]), so_kien ([-4:])

# TODO 2: Lấy ky_tu_cuoi ([-1]) và ma_dao_nguoc ([::-1])

# TODO 3: In 3 dòng kết quả theo định dạng đề bài
`,
    },
    solutionCode: `# Giải mã vận đơn Giao Hàng Nhanh Việt
ma_van_don = input()

ma_quoc_gia = ma_van_don[:2]
nam_phat_hanh = ma_van_don[2:6]
so_kien = ma_van_don[-4:]
ky_tu_cuoi = ma_van_don[-1]
ma_dao_nguoc = ma_van_don[::-1]

print(f"Quốc gia: {ma_quoc_gia} | Năm: {nam_phat_hanh}")
print(f"Mã kiện 4 số cuối: {so_kien} (Ký tự cuối: {ky_tu_cuoi})")
print(f"Mã đảo ngược: {ma_dao_nguoc}")
`,
    progressiveHintsVi: [
      'Nhớ quy tắc nửa khoảng [start:stop]: để lấy 4 ký tự ở vị trí 2, 3, 4, 5 thì start là 2 và stop là 2 + 4 = 6 (ma_van_don[2:6]).',
      'Dùng chỉ mục âm [-4:] để lấy 4 ký tự cuối, [-1] để lấy ký tự cuối cùng, và [::-1] để đảo ngược toàn bộ chuỗi.',
      'Khung điền khuyết tham khảo:\nma_van_don = input()\n\nma_quoc_gia = ma_van_don[:2]\nnam_phat_hanh = ma_van_don[2:...]\nso_kien = ma_van_don[-4:]\nky_tu_cuoi = ma_van_don[...]\nma_dao_nguoc = ma_van_don[::-1]\n\nprint(f"Quốc gia: {ma_quoc_gia} | Năm: {nam_phat_hanh}")\nprint(f"Mã kiện 4 số cuối: {so_kien} (Ký tự cuối: {ky_tu_cuoi})")\nprint(f"Mã đảo ngược: {ma_dao_nguoc}")',
    ],
    astRules: {
      mustUseNodes: ['Assign', 'Call', 'Subscript', 'Slice', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-standard-saigon-tracking',
        descriptionVi: 'Giải mã chính xác vận đơn "VN2026SG8491" tại TP.HCM',
        isHidden: false,
        stdinLines: ['VN2026SG8491'],
        expectedStdoutContains: [
          'Quốc gia: VN | Năm: 2026',
          'Mã kiện 4 số cuối: 8491 (Ký tự cuối: 1)',
          'Mã đảo ngược: 1948GS6202NV',
        ],
      },
      {
        id: 'tc-02-hanoi-zero-ending',
        descriptionVi: 'Trường hợp biên mã kiện kết thúc bằng các chữ số 0 ("VN2025HN0050")',
        isHidden: false,
        stdinLines: ['VN2025HN0050'],
        expectedStdoutContains: [
          'Quốc gia: VN | Năm: 2025',
          'Mã kiện 4 số cuối: 0050 (Ký tự cuối: 0)',
          'Mã đảo ngược: 0500NH5202NV',
        ],
      },
      {
        id: 'tc-03-danang-express',
        descriptionVi: 'Giải mã vận đơn tuyến Đà Nẵng "VN2026DN1024"',
        isHidden: false,
        stdinLines: ['VN2026DN1024'],
        expectedStdoutContains: [
          'Quốc gia: VN | Năm: 2026',
          'Mã kiện 4 số cuối: 1024 (Ký tự cuối: 4)',
          'Mã đảo ngược: 4201ND6202NV',
        ],
      },
      {
        id: 'tc-04-palindrome-like-code',
        descriptionVi: 'Kiểm tra đảo ngược với mã vận đơn đối xứng "AB1221BA1221"',
        isHidden: false,
        stdinLines: ['AB1221BA1221'],
        expectedStdoutContains: [
          'Quốc gia: AB | Năm: 1221',
          'Mã kiện 4 số cuối: 1221 (Ký tự cuối: 1)',
          'Mã đảo ngược: 1221AB1221BA',
        ],
      },
      {
        id: 'tc-05-hidden-verify-slice-ast',
        descriptionVi: 'Kiểm tra ẩn với mã "VN2027CT9999" và xác thực dùng toán tử cắt lát ast.Slice',
        isHidden: true,
        stdinLines: ['VN2027CT9999'],
        expectedStdoutContains: [
          'Quốc gia: VN | Năm: 2027',
          'Mã kiện 4 số cuối: 9999 (Ký tự cuối: 9)',
          'Mã đảo ngược: 9999TC7202NV',
        ],
        pythonAssertCode: `tree = ast.parse(user_source)
slices = [node for node in ast.walk(tree) if isinstance(node, ast.Slice)]
assert len(slices) >= 4, "Cần sử dụng cú pháp cắt chuỗi [start:stop:step] cho ít nhất 4 biến trích xuất."`,
      },
    ],
  },
};

export default m03L02IndexingSlicing;
