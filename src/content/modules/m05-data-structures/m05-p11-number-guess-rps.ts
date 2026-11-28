import type { LessonSpec } from '../../../types/lesson';

export const m05P11NumberGuessRps: LessonSpec = {
  id: 'm05-p11-number-guess-rps',
  moduleId: 'm05-data-structures',
  order: 10,
  titleVi: 'Dự án P11: Tổ hợp Mini-Game Đoán số bí mật & Oẳn tù tì (Random Games)',
  broCodeRef: {
    chapter: 28,
    topic: 'Number guessing game and Rock Paper Scissors',
  },
  estimatedMinutes: 25,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Sử dụng random.seed() để kiểm thử tất định (deterministic testing) hai trò chơi ngẫu nhiên kinh điển: Đoán số và Oẳn tù tì.',
    'Xây dựng vòng lặp while gợi ý "Lớn hơn" / "Nhỏ hơn" và đếm số lượt đoán trong trò chơi Đoán số.',
    'Xử lý bảng luật thắng - hòa - thua giữa người chơi và máy tính bằng random.choice(("keo", "bua", "bao")).',
  ],
  conceptMarkdownVi: `### Dự án thực chiến P11: Tổ hợp Mini-Game Đoán Số & Oẳn Tù Tì

Dự án này kết hợp hai trò chơi ngẫu nhiên nổi tiếng nhất khi học Python:

1. **Chế độ 1 — Đoán số bí mật (\`DOAN_SO\`):**
   - Máy tính sinh số bí mật \`so_bi_mat = random.randint(1, 20)\`.
   - Người chơi nhập từng số dự đoán trong vòng lặp \`while\`, máy gợi ý \`"Số cần tìm LỚN HƠN!"\` hoặc \`"Số cần tìm NHỎ HƠN!"\` cho đến khi đoán trúng và báo tổng số lượt đã đoán.
2. **Chế độ 2 — Oẳn tù tì (\`OAN_TU_TI\`):**
   - Bộ lựa chọn chuẩn: \`lua_chon = ("keo", "bua", "bao")\`.
   - Máy chọn \`may_ra = random.choice(lua_chon)\`.
   - Đối chiếu với \`nguoi_ra\`:
     - Nếu \`nguoi_ra == may_ra\`: Hòa!
     - Nếu \`(nguoi_ra == "keo" and may_ra == "bao")\` hoặc \`(nguoi_ra == "bua" and may_ra == "keo")\` hoặc \`(nguoi_ra == "bao" and may_ra == "bua")\`: Bạn thắng!
     - Ngược lại: Máy thắng!`,
  predictQuiz: {
    code: `nguoi = "keo"
may = "bao"
thang = (
    (nguoi == "keo" and may == "bao")
    or (nguoi == "bua" and may == "keo")
    or (nguoi == "bao" and may == "bua")
)
print("Bạn thắng!" if thang else "Không thắng")`,
    options: [
      'Không thắng',
      'Bạn thắng!',
      'Hòa',
      'TypeError',
    ],
    correctIndex: 1,
    explanationVi:
      'Cặp điều kiện đầu tiên (nguoi == "keo" and may == "bao") có giá trị True (kéo cắt bao), nên toàn bộ biểu thức or là True và in ra "Bạn thắng!".',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết lệnh break để thoát vòng lặp khi đoán trúng số bí mật.',
    blocks: [
      'import random',
      'random.seed(int(input()))',
      'bi_mat = random.randint(1, 20)',
      'while True:',
      '    doan = int(input())',
      '    if doan == bi_mat:',
      '        print("Chính xác!")',
      '        break',
    ],
    distractors: [],
    fadedBlanks: {
      7: 'break',
    },
  },
  codingChallenge: {
    promptVi: `Hãy xây dựng **Dự án P11: Tổ hợp Mini-Game Đoán số bí mật & Oẳn tù tì** có kiểm soát hạt giống \`random.seed()\` theo 3 mốc tuần tự (Milestones) sau:

### Milestone 1: Khởi tạo hạt giống \`random.seed\` và chọn chế độ chơi
- Khai báo \`import random\` ở đầu chương trình.
- Đọc số nguyên \`ma_seed = int(input())\` và gọi \`random.seed(ma_seed)\`.
- Đọc chế độ chơi \`che_do = input().strip()\`.

### Milestone 2: Chế độ \`"DOAN_SO"\` (Đoán số từ 1 đến 20)
Khi \`che_do == "DOAN_SO"\`:
- Sinh số bí mật \`so_bi_mat = random.randint(1, 20)\` và khởi tạo \`so_luot = 0\`.
- Dùng vòng lặp \`while True:\`:
  - Đọc \`du_doan = int(input())\` và tăng \`so_luot += 1\`.
  - Nếu \`du_doan < so_bi_mat\`: In \`Gợi ý: Số bí mật LỚN HƠN <du_doan>!\`
  - Nếu \`du_doan > so_bi_mat\`: In \`Gợi ý: Số bí mật NHỎ HƠN <du_doan>!\`
  - Nếu \`du_doan == so_bi_mat\`: In \`Chính xác! Bạn đoán trúng số <so_bi_mat> sau <so_luot> lượt.\` rồi \`break\`.

### Milestone 3: Chế độ \`"OAN_TU_TI"\` (Kéo - Búa - Bao)
Khi \`che_do == "OAN_TU_TI"\`:
- Khởi tạo \`ds_nuoc_di = ("keo", "bua", "bao")\`.
- Máy chọn \`may_chon = random.choice(ds_nuoc_di)\`.
- Đọc nước đi của người chơi \`nguoi_chon = input().strip().lower()\`.
- In dòng đối chiếu: \`Bạn ra: <nguoi_chon> | Máy ra: <may_chon>\`
- Kiểm tra kết quả và in 1 trong 3 dòng:
  - Nếu \`nguoi_chon == may_chon\`: \`Kết quả: Hòa nhau!\`
  - Nếu người chơi thắng (\`keo\` thắng \`bao\`, \`bua\` thắng \`keo\`, \`bao\` thắng \`bua\`): \`Kết quả: Bạn thắng!\`
  - Ngược lại: \`Kết quả: Máy thắng!\``,
    starterFiles: {
      'main.py': `# Dự án P11: Tổ hợp Mini-Game Đoán số bí mật & Oẳn tù tì
# TODO Milestone 1: import random, đọc ma_seed (int), gọi random.seed(ma_seed) và đọc che_do

# TODO Milestone 2: Nếu che_do == "DOAN_SO", sinh random.randint(1, 20) và lặp while đoán số

# TODO Milestone 3: Nếu che_do == "OAN_TU_TI", dùng random.choice(("keo", "bua", "bao")) và xét thắng/hòa/thua
`,
    },
    solutionCode: `# Dự án P11: Tổ hợp Mini-Game Đoán số bí mật & Oẳn tù tì
import random

ma_seed = int(input())
random.seed(ma_seed)
che_do = input().strip()

if che_do == "DOAN_SO":
    so_bi_mat = random.randint(1, 20)
    so_luot = 0
    while True:
        du_doan = int(input())
        so_luot += 1
        if du_doan < so_bi_mat:
            print(f"Gợi ý: Số bí mật LỚN HƠN {du_doan}!")
        elif du_doan > so_bi_mat:
            print(f"Gợi ý: Số bí mật NHỎ HƠN {du_doan}!")
        else:
            print(f"Chính xác! Bạn đoán trúng số {so_bi_mat} sau {so_luot} lượt.")
            break
elif che_do == "OAN_TU_TI":
    ds_nuoc_di = ("keo", "bua", "bao")
    may_chon = random.choice(ds_nuoc_di)
    nguoi_chon = input().strip().lower()
    print(f"Bạn ra: {nguoi_chon} | Máy ra: {may_chon}")

    if nguoi_chon == may_chon:
        print("Kết quả: Hòa nhau!")
    elif (
        (nguoi_chon == "keo" and may_chon == "bao")
        or (nguoi_chon == "bua" and may_chon == "keo")
        or (nguoi_chon == "bao" and may_chon == "bua")
    ):
        print("Kết quả: Bạn thắng!")
    else:
        print("Kết quả: Máy thắng!")
`,
    progressiveHintsVi: [
      'Hãy gọi random.seed(ma_seed) ở Milestone 1 trước khi rẽ nhánh che_do. Ở chế độ DOAN_SO, nhớ tăng so_luot += 1 ngay mỗi lần đọc du_doan = int(input()).',
      'Ở chế độ OAN_TU_TI, tuple ds_nuoc_di = ("keo", "bua", "bao") phải giữ đúng thứ tự ("keo", "bua", "bao") để random.choice(ds_nuoc_di) khớp kết quả với hạt giống seed.',
      'Khung điền khuyết tham khảo:\nimport random\n\nma_seed = int(input())\nrandom.seed(ma_seed)\nche_do = input().strip()\n\nif che_do == "DOAN_SO":\n    so_bi_mat = random.randint(1, 20)\n    so_luot = 0\n    while True:\n        du_doan = int(input())\n        so_luot += 1\n        if du_doan < so_bi_mat:\n            print(f"Gợi ý: Số bí mật LỚN HƠN {du_doan}!")\n        elif du_doan > so_bi_mat:\n            print(f"Gợi ý: Số bí mật NHỎ HƠN {du_doan}!")\n        else:\n            print(f"Chính xác! Bạn đoán trúng số {so_bi_mat} sau {so_luot} lượt.")\n            break\nelif che_do == "OAN_TU_TI":\n    ds_nuoc_di = ("keo", "bua", "bao")\n    may_chon = random.choice(ds_nuoc_di)\n    nguoi_chon = input().strip().lower()\n    print(f"Bạn ra: {nguoi_chon} | Máy ra: {may_chon}")\n    ...',
    ],
    astRules: {
      mustUseNodes: ['Import', 'Assign', 'Call', 'While', 'If', 'Break', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-guess-number-three-tries',
        descriptionVi: 'Milestone 1 & 2 (Seed 42 -> số bí mật 4): Đoán 1 (Lớn hơn), 10 (Nhỏ hơn), rồi trúng 4 sau 3 lượt',
        isHidden: false,
        stdinLines: ['42', 'DOAN_SO', '1', '10', '4'],
        expectedStdoutContains: [
          'Gợi ý: Số bí mật LỚN HƠN 1!',
          'Gợi ý: Số bí mật NHỎ HƠN 10!',
          'Chính xác! Bạn đoán trúng số 4 sau 3 lượt.',
        ],
      },
      {
        id: 'tc-02-guess-number-first-try',
        descriptionVi: 'Milestone 2 (Seed 7 -> số bí mật 11): Đoán trúng ngay lượt đầu tiên (1 lượt)',
        isHidden: false,
        stdinLines: ['7', 'DOAN_SO', '11'],
        expectedStdoutContains: [
          'Chính xác! Bạn đoán trúng số 11 sau 1 lượt.',
        ],
      },
      {
        id: 'tc-03-rps-player-wins',
        descriptionVi: 'Milestone 3 (Seed 42 -> máy ra "bao"): Người chơi ra "keo" -> Bạn thắng!',
        isHidden: false,
        stdinLines: ['42', 'OAN_TU_TI', 'keo'],
        expectedStdoutContains: [
          'Bạn ra: keo | Máy ra: bao',
          'Kết quả: Bạn thắng!',
        ],
      },
      {
        id: 'tc-04-rps-draw',
        descriptionVi: 'Milestone 3 (Seed 42 -> máy ra "bao"): Người chơi ra "bao" -> Hòa nhau!',
        isHidden: false,
        stdinLines: ['42', 'OAN_TU_TI', 'bao'],
        expectedStdoutContains: [
          'Bạn ra: bao | Máy ra: bao',
          'Kết quả: Hòa nhau!',
        ],
      },
      {
        id: 'tc-05-hidden-rps-computer-wins',
        descriptionVi: 'Kiểm tra ẩn Oẳn tù tì (Seed 42 -> máy ra "bao"): Người chơi ra "bua" -> Máy thắng!',
        isHidden: true,
        stdinLines: ['42', 'OAN_TU_TI', 'bua'],
        expectedStdoutContains: [
          'Bạn ra: bua | Máy ra: bao',
          'Kết quả: Máy thắng!',
        ],
      },
    ],
  },
};

export default m05P11NumberGuessRps;
