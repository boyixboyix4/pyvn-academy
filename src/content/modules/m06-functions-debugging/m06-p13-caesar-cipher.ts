import type { LessonSpec } from '../../../types/lesson';

export const m06P13CaesarCipher: LessonSpec = {
  id: 'm06-p13-caesar-cipher',
  moduleId: 'm06-functions-debugging',
  order: 10,
  titleVi: 'Dự án P13: Mật mã Caesar — Mã hóa & Giải mã văn bản (Caesar Cipher)',
  broCodeRef: {
    chapter: 44,
    topic: 'Encryption program / Caesar cipher in Python',
  },
  estimatedMinutes: 25,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Hiểu thuật toán dịch chuyển vòng tròn bảng chữ cái (Modulo 26) trong mật mã Caesar.',
    'Xây dựng hàm tái sử dụng biến đổi chuỗi cho cả hai chiều Mã hóa (+k) và Giải mã (-k).',
    'Giữ nguyên các ký tự không nằm trong bảng chữ cái (khoảng trắng, chữ số, dấu câu) khi mã hóa.',
  ],
  conceptMarkdownVi: `### Dự án thực chiến P13: Mật mã Caesar (Caesar Cipher)

**Mật mã Caesar** dịch chuyển mỗi chữ cái trong bảng 26 chữ cái tiếng Anh (\`A–Z\`) đi một số bước khóa \`k\`. Khi dịch vượt quá chữ \`Z\`, nó quay vòng lại từ đầu bảng \`A\` nhờ **phép chia lấy dư \`% 26\`**!

### Công thức dịch vòng tròn trên bảng chữ cái
Với bảng chuẩn \`BANG_CHU_CAI = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"\`:
1. Tìm vị trí hiện tại của ký tự (đã đổi sang in hoa): \`vi_tri = BANG_CHU_CAI.find(ky_tu)\`.
2. Nếu \`vi_tri != -1\` (là chữ cái \`A–Z\`):
   - **Mã hóa (dịch tiến \`+k\`):** \`vi_tri_moi = (vi_tri + k) % 26\`
   - **Giải mã (dịch lùi \`-k\`):** \`vi_tri_moi = (vi_tri - k) % 26\`
   - Lấy ký tự mới \`BANG_CHU_CAI[vi_tri_moi]\`.
3. Nếu \`vi_tri == -1\` (dấu cách, chữ số, dấu chấm cảm...): Giữ nguyên \`ky_tu\` đó!

\`\`\`python
BANG_CHU_CAI = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"

def dich_caesar(van_ban: str, buoc_dich: int) -> str:
    ket_qua = ""
    for ky_tu in van_ban.upper():
        idx = BANG_CHU_CAI.find(ky_tu)
        ket_qua += BANG_CHU_CAI[(idx + buoc_dich) % 26] if idx != -1 else ky_tu
    return ket_qua
\`\`\``,
  predictQuiz: {
    code: `BANG = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
idx = BANG.find("Z")
moi = (idx + 3) % 26
print(idx, moi, BANG[moi])`,
    options: [
      '25 28 IndexError',
      '25 2 C',
      '26 3 C',
      '25 3 D',
    ],
    correctIndex: 1,
    explanationVi:
      'Chữ "Z" đứng ở vị trí cuối cùng là 25. Cộng thêm 3 được 28; phép chia lấy dư 28 % 26 bằng 2 (quay vòng về đầu bảng: 0 là A, 1 là B, 2 là C), nên BANG[2] là "C".',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết phép chia lấy dư % 26 để hoàn thiện hàm dịch mật mã Caesar.',
    blocks: [
      'BANG_CHU_CAI = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"',
      'def bien_doi_caesar(thong_diep: str, khoa: int) -> str:',
      '    ket_qua = ""',
      '    for ch in thong_diep.upper():',
      '        vi_tri = BANG_CHU_CAI.find(ch)',
      '        if vi_tri != -1:',
      '            ket_qua += BANG_CHU_CAI[(vi_tri + khoa) % 26]',
      '        else:',
      '            ket_qua += ch',
      '    return ket_qua',
    ],
    distractors: [],
    fadedBlanks: {
      6: '% 26]',
    },
  },
  codingChallenge: {
    promptVi: `Hãy xây dựng **Dự án P13: Hệ thống Mã hóa & Giải mã Mật mã Caesar** với hằng số bảng chữ cái cho sẵn:
\`BANG_CHU_CAI = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"\`

Hoàn thiện chương trình theo 4 mốc kiểm tra tuần tự (Milestones) sau:

### Milestone 1: Hoàn thiện hàm \`bien_doi_caesar(thong_diep: str, buoc_dich: int) -> str\`
- Đổi \`thong_diep\` sang chữ in hoa (\`.upper()\`) và duyệt từng ký tự \`ky_tu\`:
  - Tìm \`vi_tri = BANG_CHU_CAI.find(ky_tu)\`.
  - Nếu \`vi_tri != -1\`: Ghép ký tự tại vị trí \`(vi_tri + buoc_dich) % 26\` của \`BANG_CHU_CAI\` vào chuỗi kết quả.

### Milestone 2: Giữ nguyên ký tự đặc biệt, chữ số và khoảng trắng
- Trong hàm \`bien_doi_caesar\`, nếu \`vi_tri == -1\` (ký tự không thuộc \`A–Z\`): Giữ nguyên \`ky_tu\` ghép vào chuỗi kết quả rồi \`return\` toàn bộ chuỗi sau vòng lặp.

### Milestone 3: Điều phối 2 chế độ \`"MA_HOA"\` và \`"GIAI_MA"\`
Đọc 3 dòng dữ liệu từ \`input()\`:
1. \`che_do = input().strip()\` (\`"MA_HOA"\` hoặc \`"GIAI_MA"\`)
2. \`van_ban = input()\`
3. \`khoa_k = int(input())\`
- Nếu \`che_do == "MA_HOA"\`: Gọi \`ket_qua = bien_doi_caesar(van_ban, khoa_k)\`.
- Nếu \`che_do == "GIAI_MA"\`: Gọi \`ket_qua = bien_doi_caesar(van_ban, -khoa_k)\` (dịch ngược bằng \`-khoa_k\`).

### Milestone 4: Xuất báo cáo mật mã
In ra đúng 2 dòng:
- Dòng 1: \`Chế độ: <che_do> (Khóa k = <khoa_k>)\`
- Dòng 2: \`Văn bản kết quả: <ket_qua>\``,
    starterFiles: {
      'main.py': `# Dự án P13: Mật mã Caesar — Mã hóa & Giải mã văn bản
BANG_CHU_CAI = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"


def bien_doi_caesar(thong_diep: str, buoc_dich: int) -> str:
    # TODO Milestone 1 & 2: Dịch từng chữ cái A-Z theo (vi_tri + buoc_dich) % 26 và giữ nguyên ký tự khác
    return ""


# TODO Milestone 3: Đọc che_do, van_ban, khoa_k (int) và gọi hàm với +khoa_k hoặc -khoa_k

# TODO Milestone 4: In 2 dòng "Chế độ: ..." và "Văn bản kết quả: ..."
`,
    },
    solutionCode: `# Dự án P13: Mật mã Caesar — Mã hóa & Giải mã văn bản
BANG_CHU_CAI = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"


def bien_doi_caesar(thong_diep: str, buoc_dich: int) -> str:
    ket_qua = ""
    for ky_tu in thong_diep.upper():
        vi_tri = BANG_CHU_CAI.find(ky_tu)
        if vi_tri != -1:
            vi_tri_moi = (vi_tri + buoc_dich) % 26
            ket_qua += BANG_CHU_CAI[vi_tri_moi]
        else:
            ket_qua += ky_tu
    return ket_qua


che_do = input().strip()
van_ban = input()
khoa_k = int(input())

buoc = khoa_k if che_do == "MA_HOA" else -khoa_k
ket_qua = bien_doi_caesar(van_ban, buoc)

print(f"Chế độ: {che_do} (Khóa k = {khoa_k})")
print(f"Văn bản kết quả: {ket_qua}")
`,
    progressiveHintsVi: [
      'Trong Python, phép chia lấy dư % 26 hoạt động chính xác cho cả số âm (ví dụ (-2) % 26 == 24), nên giải mã chỉ cần truyền -khoa_k vào chính hàm bien_doi_caesar!',
      'Đừng quên giữ nguyên các ký tự mà BANG_CHU_CAI.find(ky_tu) trả về -1 (như dấu cách " ", chữ số "2026", dấu chấm than "!").',
      'Khung điền khuyết tham khảo:\nBANG_CHU_CAI = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"\n\ndef bien_doi_caesar(thong_diep: str, buoc_dich: int) -> str:\n    ket_qua = ""\n    for ky_tu in thong_diep.upper():\n        vi_tri = BANG_CHU_CAI.find(ky_tu)\n        if vi_tri != -1:\n            ket_qua += BANG_CHU_CAI[(vi_tri + buoc_dich) % ...]\n        else:\n            ket_qua += ky_tu\n    return ket_qua\n\nche_do = input().strip()\nvan_ban = input()\nkhoa_k = int(input())\nbuoc = khoa_k if che_do == "MA_HOA" else -khoa_k\nket_qua = bien_doi_caesar(van_ban, buoc)\nprint(f"Chế độ: {che_do} (Khóa k = {khoa_k})")\nprint(f"Văn bản kết quả: {ket_qua}")',
    ],
    astRules: {
      mustUseNodes: ['FunctionDef', 'Return', 'For', 'If', 'BinOp', 'Assign', 'Call', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-encrypt-vietnam-2026',
        descriptionVi: 'Milestone 1–4: Mã hóa "VIET NAM 2026!" với khóa k = 3 thành "YLHW QDP 2026!"',
        isHidden: false,
        stdinLines: ['MA_HOA', 'Viet Nam 2026!', '3'],
        expectedStdoutContains: [
          'Chế độ: MA_HOA (Khóa k = 3)',
          'Văn bản kết quả: YLHW QDP 2026!',
        ],
      },
      {
        id: 'tc-02-decrypt-back-to-original',
        descriptionVi: 'Milestone 3: Giải mã "YLHW QDP 2026!" với khóa k = 3 trở về "VIET NAM 2026!"',
        isHidden: false,
        stdinLines: ['GIAI_MA', 'YLHW QDP 2026!', '3'],
        expectedStdoutContains: [
          'Chế độ: GIAI_MA (Khóa k = 3)',
          'Văn bản kết quả: VIET NAM 2026!',
        ],
      },
      {
        id: 'tc-03-wrap-around-xyz-edge',
        descriptionVi: 'Trường hợp biên: dịch vòng tròn qua cuối bảng chữ cái ("XYZ" với k = 5 thành "CDE")',
        isHidden: false,
        stdinLines: ['MA_HOA', 'XYZ', '5'],
        expectedStdoutContains: [
          'Văn bản kết quả: CDE',
        ],
      },
      {
        id: 'tc-04-key-26-full-cycle-edge',
        descriptionVi: 'Trường hợp biên: khóa k = 26 (đúng 1 vòng bảng chữ cái) giữ nguyên văn bản in hoa',
        isHidden: false,
        stdinLines: ['MA_HOA', 'PYTHON 3.14', '26'],
        expectedStdoutContains: [
          'Văn bản kết quả: PYTHON 3.14',
        ],
      },
      {
        id: 'tc-05-hidden-rot13-roundtrip',
        descriptionVi: 'Kiểm tra ẩn với khóa ROT13 (k = 13) và kiểm thử trực tiếp hàm bien_doi_caesar',
        isHidden: true,
        stdinLines: ['MA_HOA', 'HA NOI', '13'],
        expectedStdoutContains: [
          'Chế độ: MA_HOA (Khóa k = 13)',
          'Văn bản kết quả: UN ABV',
        ],
        pythonAssertCode: `fn = ns["bien_doi_caesar"]
assert fn(fn("PYVN ACADEMY", 7), -7) == "PYVN ACADEMY", "Mã hóa rồi giải mã với cùng khóa k phải khôi phục đúng chuỗi ban đầu."`,
      },
    ],
  },
};

export default m06P13CaesarCipher;
