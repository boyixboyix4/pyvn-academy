import type { LessonSpec } from '../../../types/lesson';

export const m06P14Hangman: LessonSpec = {
  id: 'm06-p14-hangman',
  moduleId: 'm06-functions-debugging',
  order: 11,
  titleVi: 'Dự án P14: Trò chơi Đoán chữ Hangman 3 chặng (Đa tệp MEMFS)',
  broCodeRef: {
    chapter: 45,
    topic: 'Hangman game in Python',
  },
  estimatedMinutes: 30,
  runtimeRequirements: ['core', 'stdin_sync', 'vfs_memfs'],
  learningObjectives: [
    'Tổ chức dự án trò chơi lớn trên nhiều tệp MEMFS: tách ngân hàng từ vựng sang words.py và nhập vào main.py.',
    'Chia nhỏ bài toán phức tạp thành 3 chặng tuần tự: Hiển thị trạng thái -> Xử lý lượt đoán -> Vòng lặp thắng/thua.',
    'Sử dụng random.seed() để kiểm thử tất định với random.choice(DANH_SACH_TU) và tập hợp set lưu chữ cái đã đoán.',
  ],
  conceptMarkdownVi: `### Dự án thực chiến P14: Trò chơi Đoán Chữ Hangman (Chia 3 Chặng)

Trong dự án lớn cuối Học phần M6, chúng ta xây dựng trò chơi **Hangman** theo kiến trúc đa tệp trên **MEMFS** (\`words.py\` chứa bộ từ vựng địa danh Việt Nam và \`main.py\` chứa logic trò chơi).

Để không bị quá tải, dự án được chia thành **3 chặng nhỏ rõ ràng**:
1. **Chặng 1 — Hiển thị trạng thái chữ cái & số lượt sai:**
   Viết hàm \`tao_bang_chu(tu_bi_mat: str, da_doan: set[str]) -> str\` duyệt từng ký tự \`c\` trong \`tu_bi_mat\`: nếu \`c in da_doan\` thì hiện \`c\`, ngược lại hiện \`"_"\`, nối cách nhau 1 dấu cách (\`" ".join(...)\`).
2. **Chặng 2 — Xử lý đoán chữ và cập nhật gợi ý:**
   Kiểm tra chữ cái người chơi nhập vào: nếu đã có trong \`da_doan\` thì báo trùng; nếu chưa có thì thêm vào \`da_doan.add(chu)\`, kiểm tra đúng/sai để giữ hoặc tăng \`so_luot_sai += 1\`.
3. **Chặng 3 — Ghép vòng lặp thắng/thua hoàn chỉnh:**
   Chọn từ ngẫu nhiên \`tu_bi_mat = random.choice(DANH_SACH_TU)\` từ \`words.py\`, lặp khi \`so_luot_sai < TOI_DA_SAI\` (6 lượt) cho đến khi không còn dấu \`"_"\` (Chiến thắng) hoặc chạm mốc 6 lượt sai (Thua cuộc).`,
  predictQuiz: {
    code: `tu = "SAIGON"
da_doan = {"S", "A", "N"}
ds_hien_thi = []
for c in tu:
    ds_hien_thi.append(c if c in da_doan else "_")
print(" ".join(ds_hien_thi))`,
    options: [
      'S A _ _ _ N',
      'S A I G O N',
      '_ _ I G O _',
      'SA___N',
    ],
    correctIndex: 0,
    explanationVi:
      'Các chữ cái "S", "A", "N" có mặt trong tập hợp da_doan nên được giữ nguyên; các chữ "I", "G", "O" chưa có nên hiển thị thành "_". Phương thức " ".join(...) nối chúng cách nhau 1 dấu cách thành "S A _ _ _ N".',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết biểu thức if c in da_doan else "_") để định nghĩa hàm hiển thị bảng chữ Hangman.',
    blocks: [
      'def tao_bang_chu(tu_bi_mat: str, da_doan: set[str]) -> str:',
      '    cac_o = []',
      '    for c in tu_bi_mat:',
      '        cac_o.append(c if c in da_doan else "_")',
      '    return " ".join(cac_o)',
    ],
    distractors: [],
    fadedBlanks: {
      3: 'if c in da_doan else "_")',
    },
  },
  codingChallenge: {
    promptVi: `Trong không gian tệp ảo **MEMFS** đã có sẵn tệp **\`words.py\`** chứa hằng số:
\`DANH_SACH_TU = ("DANANG", "HANOI", "SAIGON", "SAPA")\` và \`TOI_DA_SAI = 6\`.

Hãy hoàn thiện tệp **\`main.py\`** theo **3 chặng nhỏ tuần tự** dưới đây:

### Chặng 1: Hiển thị trạng thái chữ cái & số lượt sai
- Nhập \`DANH_SACH_TU, TOI_DA_SAI\` từ mô-đun \`words\` và \`import random\`.
- Hoàn thiện hàm **\`tao_bang_chu(tu_bi_mat: str, da_doan: set[str]) -> str\`**:
  - Duyệt từng ký tự \`c\` trong \`tu_bi_mat\`: nếu \`c in da_doan\` thì lấy \`c\`, ngược lại lấy \`"_"\`.
  - Nối các ký tự bằng 1 dấu cách (\`" ".join(...)\`) và \`return\` chuỗi kết quả (ví dụ: \`"D A _ A _ _"\`).

### Chặng 2: Xử lý đoán chữ và cập nhật gợi ý
- Đọc hạt giống \`ma_seed = int(input())\`, gọi \`random.seed(ma_seed)\` và chọn \`tu_bi_mat = random.choice(DANH_SACH_TU)\`.
- Khởi tạo \`da_doan: set[str] = set()\` và \`so_luot_sai = 0\`.
- Trong mỗi lượt của vòng lặp \`while so_luot_sai < TOI_DA_SAI:\`:
  - Đọc chữ cái \`chu = input().strip().upper()\`.
  - Nếu \`chu in da_doan\`:
    In \`Bạn đã đoán chữ '<chu>' trước đó rồi!\` rồi \`continue\`.
  - Thêm \`da_doan.add(chu)\` và tạo \`bang = tao_bang_chu(tu_bi_mat, da_doan)\`.
  - Nếu \`chu in tu_bi_mat\`:
    In \`Đúng! Bảng chữ: <bang> | Sai: <so_luot_sai>/<TOI_DA_SAI>\`
  - Ngược lại (\`chu not in tu_bi_mat\`):
    Tăng \`so_luot_sai += 1\` và in \`Sai! Bảng chữ: <bang> | Sai: <so_luot_sai>/<TOI_DA_SAI>\`

### Chặng 3: Ghép vòng lặp thắng/thua hoàn chỉnh
- Cuối mỗi lượt đoán trong \`while\`, kiểm tra nếu \`"_" not in bang\` thì \`break\` (đã mở hết các chữ cái).
- Sau khi thoát khỏi vòng lặp \`while\`:
  - Nếu \`"_" not in tao_bang_chu(tu_bi_mat, da_doan)\`:
    In \`CHIẾN THẮNG! Từ bí mật là: <tu_bi_mat> (Sai: <so_luot_sai>/<TOI_DA_SAI>)\`
  - Ngược lại:
    In \`THUA CUỘC! Bạn đã sai đủ <TOI_DA_SAI> lượt. Từ bí mật là: <tu_bi_mat>\``,
    starterFiles: {
      'main.py': `# Dự án P14: Trò chơi Đoán chữ Hangman 3 chặng (main.py + words.py)
import random
from words import DANH_SACH_TU, TOI_DA_SAI


# TODO Chặng 1: Hoàn thiện hàm tao_bang_chu(tu_bi_mat: str, da_doan: set[str]) -> str
def tao_bang_chu(tu_bi_mat: str, da_doan: set[str]) -> str:
    return ""


# TODO Chặng 2: Đọc ma_seed, gọi random.seed(ma_seed), chọn tu_bi_mat = random.choice(DANH_SACH_TU)
# Khởi tạo da_doan = set(), so_luot_sai = 0 và xử lý từng lượt đoán trong while so_luot_sai < TOI_DA_SAI:

# TODO Chặng 3: Kiểm tra điều kiện dừng "_" not in bang và in kết quả CHIẾN THẮNG! hoặc THUA CUỘC!
`,
      'words.py': `"""Ngân hàng từ vựng địa danh Việt Nam cho dự án Hangman (MEMFS)."""

DANH_SACH_TU: tuple[str, ...] = (
    "DANANG",
    "HANOI",
    "SAIGON",
    "SAPA",
)

TOI_DA_SAI: int = 6
`,
    },
    solutionCode: `# Dự án P14: Trò chơi Đoán chữ Hangman 3 chặng (main.py + words.py)
import random
from words import DANH_SACH_TU, TOI_DA_SAI


def tao_bang_chu(tu_bi_mat: str, da_doan: set[str]) -> str:
    cac_o: list[str] = []
    for c in tu_bi_mat:
        cac_o.append(c if c in da_doan else "_")
    return " ".join(cac_o)


ma_seed = int(input())
random.seed(ma_seed)
tu_bi_mat = random.choice(DANH_SACH_TU)

da_doan: set[str] = set()
so_luot_sai = 0

while so_luot_sai < TOI_DA_SAI:
    chu = input().strip().upper()
    if chu in da_doan:
        print(f"Bạn đã đoán chữ '{chu}' trước đó rồi!")
        continue

    da_doan.add(chu)
    bang = tao_bang_chu(tu_bi_mat, da_doan)

    if chu in tu_bi_mat:
        print(f"Đúng! Bảng chữ: {bang} | Sai: {so_luot_sai}/{TOI_DA_SAI}")
    else:
        so_luot_sai += 1
        print(f"Sai! Bảng chữ: {bang} | Sai: {so_luot_sai}/{TOI_DA_SAI}")

    if "_" not in bang:
        break

if "_" not in tao_bang_chu(tu_bi_mat, da_doan):
    print(f"CHIẾN THẮNG! Từ bí mật là: {tu_bi_mat} (Sai: {so_luot_sai}/{TOI_DA_SAI})")
else:
    print(f"THUA CUỘC! Bạn đã sai đủ {TOI_DA_SAI} lượt. Từ bí mật là: {tu_bi_mat}")
`,
    progressiveHintsVi: [
      'Ở Chặng 1, trong hàm tao_bang_chu, hãy tạo danh sách các ký tự (c nếu c in da_doan, ngược lại "_") rồi dùng " ".join(...) để ghép chúng cách nhau bằng 1 dấu cách.',
      'Ở Chặng 2, nhớ gọi random.seed(ma_seed) trước khi gọi tu_bi_mat = random.choice(DANH_SACH_TU). Khi đoán sai, tăng so_luot_sai += 1 trước khi in dòng thông báo "Sai! Bảng chữ: ...".',
      'Khung điền khuyết tham khảo:\nimport random\nfrom words import DANH_SACH_TU, TOI_DA_SAI\n\ndef tao_bang_chu(tu_bi_mat: str, da_doan: set[str]) -> str:\n    cac_o = []\n    for c in tu_bi_mat:\n        cac_o.append(c if c in da_doan else "_")\n    return " ".join(cac_o)\n\nma_seed = int(input())\nrandom.seed(ma_seed)\ntu_bi_mat = random.choice(DANH_SACH_TU)\nda_doan = set()\nso_luot_sai = 0\n\nwhile so_luot_sai < TOI_DA_SAI:\n    chu = input().strip().upper()\n    if chu in da_doan:\n        print(f"Bạn đã đoán chữ \'{chu}\' trước đó rồi!")\n        continue\n    da_doan.add(chu)\n    bang = tao_bang_chu(tu_bi_mat, da_doan)\n    if chu in tu_bi_mat:\n        print(f"Đúng! Bảng chữ: {bang} | Sai: {so_luot_sai}/{TOI_DA_SAI}")\n    else:\n        so_luot_sai += 1\n        print(f"Sai! Bảng chữ: {bang} | Sai: {so_luot_sai}/{TOI_DA_SAI}")\n    if "_" not in bang:\n        break\n...',
    ],
    astRules: {
      mustUseNodes: ['FunctionDef', 'Return', 'While', 'For', 'If', 'Break', 'Continue', 'Call', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-win-danang-seed-42',
        descriptionVi: 'Chặng 1–3 (Seed 42 -> từ bí mật "DANANG"): Mở toàn bộ 6 chữ cái với D, A, N, G -> CHIẾN THẮNG!',
        isHidden: false,
        stdinLines: ['42', 'D', 'A', 'N', 'G'],
        expectedStdoutContains: [
          'Đúng! Bảng chữ: D _ _ _ _ _ | Sai: 0/6',
          'Đúng! Bảng chữ: D A _ A _ _ | Sai: 0/6',
          'Đúng! Bảng chữ: D A N A N _ | Sai: 0/6',
          'Đúng! Bảng chữ: D A N A N G | Sai: 0/6',
          'CHIẾN THẮNG! Từ bí mật là: DANANG (Sai: 0/6)',
        ],
      },
      {
        id: 'tc-02-duplicate-guess-and-wrong-guess-seed-7',
        descriptionVi: 'Chặng 2 (Seed 7 -> từ bí mật "SAIGON"): Đoán trùng chữ "S" không tính sai, đoán sai "X" tăng Sai: 1/6',
        isHidden: false,
        stdinLines: ['7', 'S', 'S', 'X', 'A', 'I', 'G', 'O', 'N'],
        expectedStdoutContains: [
          'Đúng! Bảng chữ: S _ _ _ _ _ | Sai: 0/6',
          "Bạn đã đoán chữ 'S' trước đó rồi!",
          'Sai! Bảng chữ: S _ _ _ _ _ | Sai: 1/6',
          'CHIẾN THẮNG! Từ bí mật là: SAIGON (Sai: 1/6)',
        ],
      },
      {
        id: 'tc-03-lose-6-mistakes-seed-42',
        descriptionVi: 'Chặng 3 (Seed 42 -> "DANANG"): Đoán sai đủ 6 chữ cái (B, C, E, H, I, K) -> THUA CUỘC!',
        isHidden: false,
        stdinLines: ['42', 'B', 'C', 'E', 'H', 'I', 'K'],
        expectedStdoutContains: [
          'Sai! Bảng chữ: _ _ _ _ _ _ | Sai: 1/6',
          'Sai! Bảng chữ: _ _ _ _ _ _ | Sai: 6/6',
          'THUA CUỘC! Bạn đã sai đủ 6 lượt. Từ bí mật là: DANANG',
        ],
      },
      {
        id: 'tc-04-unit-test-tao-bang-chu-and-words-import',
        descriptionVi: 'Chặng 1: Kiểm thử trực tiếp hàm tao_bang_chu và việc nhập mô-đun words.py',
        isHidden: false,
        stdinLines: ['1', 'H', 'A', 'N', 'O', 'I'],
        expectedStdoutContains: [
          'CHIẾN THẮNG! Từ bí mật là: HANOI (Sai: 0/6)',
        ],
        pythonAssertCode: `assert "tao_bang_chu" in ns and callable(ns["tao_bang_chu"]), "Cần định nghĩa hàm tao_bang_chu."
assert ns["tao_bang_chu"]("HANOI", {"H", "N", "I"}) == "H _ N _ I", 'tao_bang_chu("HANOI", {"H", "N", "I"}) phải trả về "H _ N _ I".'`,
      },
      {
        id: 'tc-05-hidden-last-chance-win-sapa',
        descriptionVi: 'Kiểm tra ẩn (Seed 0 -> "SAPA"): Sai 5/6 lượt rồi đoán trúng S, A, P để chiến thắng ở cơ hội cuối',
        isHidden: true,
        stdinLines: ['0', 'B', 'C', 'D', 'E', 'G', 'S', 'A', 'P'],
        expectedStdoutContains: [
          'Sai! Bảng chữ: _ _ _ _ | Sai: 5/6',
          'Đúng! Bảng chữ: S A P A | Sai: 5/6',
          'CHIẾN THẮNG! Từ bí mật là: SAPA (Sai: 5/6)',
        ],
      },
    ],
  },
};

export default m06P14Hangman;
