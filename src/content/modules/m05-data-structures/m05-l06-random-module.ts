import type { LessonSpec } from '../../../types/lesson';

export const m05L06RandomModule: LessonSpec = {
  id: 'm05-l06-random-module',
  moduleId: 'm05-data-structures',
  order: 6,
  titleVi: 'Thư viện random & Mô phỏng ngẫu nhiên có kiểm soát (random.seed)',
  broCodeRef: {
    chapter: 27,
    topic: 'Random numbers in Python (randint, choice, shuffle)',
  },
  estimatedMinutes: 15,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Sử dụng import random với các hàm cốt lõi: random.randint(a, b), random.choice(seq) và random.shuffle(list).',
    'Phân biệt tính chất biên của random.randint(a, b) (bao gồm cả hai đầu mút a và b) so với range(a, b).',
    'Sử dụng random.seed(hat_giong) để tái tạo chuỗi kết quả ngẫu nhiên cố định phục vụ kiểm thử (unit testing).',
  ],
  conceptMarkdownVi: `### 1. Bộ ba hàm ngẫu nhiên phổ biến trong \`import random\`

- **\`random.randint(a, b)\`:** Trả về một số nguyên ngẫu nhiên từ \`a\` đến \`b\` (**bao gồm cả \`a\` lẫn \`b\`** — khác với \`range(a, b)\` dừng trước \`b\`).
- **\`random.choice(danh_sach)\`:** Chọn ngẫu nhiên **1 phần tử** từ một \`list\` hoặc \`tuple\` không rỗng.
- **\`random.shuffle(danh_sach)\`:** Xáo trộn thứ tự các phần tử của \`list\` **trực tiếp tại chỗ** (trả về \`None\`).

### 2. Kiểm soát ngẫu nhiên với \`random.seed()\`

Máy tính tạo số "giả ngẫu nhiên" (pseudo-random) từ một giá trị mầm gọi là **hạt giống (\`seed\`)**. Khi bạn đặt cố định \`random.seed(ma_so)\`, mọi lần chạy với cùng \`ma_so\` đều cho ra **kết quả giống hệt nhau** — đây là bí quyết để kiểm thử tự động các trò chơi ngẫu nhiên!

\`\`\`python
import random

hat_giong = int(input())
random.seed(hat_giong)

qua_tang = ["Áo mưa", "Mũ bảo hiểm", "Bình giữ nhiệt", "Voucher 50K"]
so_may_man = random.randint(100, 999)
phan_thuong = random.choice(qua_tang)

print(f"Mã số: {so_may_man} - Trúng: {phan_thuong}")
\`\`\``,
  predictQuiz: {
    code: `import random

random.seed(10)
a = random.randint(1, 100)
random.seed(10)
b = random.randint(1, 100)
print(a == b)`,
    options: [
      'False',
      'True',
      '10',
      'ValueError',
    ],
    correctIndex: 1,
    explanationVi:
      'Khi đặt lại cùng một hạt giống random.seed(10) ngay trước mỗi lần gọi random.randint(1, 100), bộ sinh số ngẫu nhiên sẽ tạo ra đúng cùng một con số cho cả a và b, nên a == b luôn là True.',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết hàm random.choice(mon_an) để chọn ngẫu nhiên một món ăn trưa theo hạt giống seed.',
    blocks: [
      'import random',
      'ma_seed = int(input())',
      'random.seed(ma_seed)',
      'mon_an = ["Phở bò", "Bún chả", "Cơm tấm", "Bánh mì"]',
      'mon_hom_nay = random.choice(mon_an)',
      'print(f"Gợi ý bữa trưa: {mon_hom_nay}")',
    ],
    distractors: [],
    fadedBlanks: {
      4: 'random.choice(mon_an)',
    },
  },
  codingChallenge: {
    promptVi: `Chương trình **Vòng Quay May Mắn Tết Việt** có sẵn danh sách giải thưởng:
\`giai_thuong = ["Bao lì xì 50K", "Hộp trà sen", "Giỏ quà Tết", "Chỉ vàng 9999"]\`

Hãy hoàn thiện chương trình quay thưởng có thể kiểm chứng được theo 4 bước:
1. Khai báo \`import random\` ở đầu chương trình và đọc số nguyên \`ma_phien = int(input())\`.
2. Cố định hạt giống ngẫu nhiên bằng lệnh **\`random.seed(ma_phien)\`**.
3. Thực hiện 2 thao tác ngẫu nhiên theo đúng thứ tự:
   - Bước 3a: Tạo mã vé may mắn \`so_may_man = random.randint(100, 999)\`.
   - Bước 3b: Chọn phần quà trúng thưởng \`qua_trung = random.choice(giai_thuong)\`.
4. Dùng \`f-string\` in ra đúng 2 dòng:
   - Dòng 1: \`Phiên quay #<ma_phien> - Mã số may mắn: <so_may_man>\`
   - Dòng 2: \`Chúc mừng bạn trúng: <qua_trung>\``,
    starterFiles: {
      'main.py': `# Vòng Quay May Mắn Tết Việt
# TODO 1: Khai báo import random

giai_thuong = ["Bao lì xì 50K", "Hộp trà sen", "Giỏ quà Tết", "Chỉ vàng 9999"]

# TODO 2: Đọc ma_phien = int(input()) và gọi random.seed(ma_phien)

# TODO 3: Tạo so_may_man = random.randint(100, 999) rồi chọn qua_trung = random.choice(giai_thuong)

# TODO 4: In 2 dòng kết quả theo định dạng đề bài
`,
    },
    solutionCode: `# Vòng Quay May Mắn Tết Việt
import random

giai_thuong = ["Bao lì xì 50K", "Hộp trà sen", "Giỏ quà Tết", "Chỉ vàng 9999"]

ma_phien = int(input())
random.seed(ma_phien)

so_may_man = random.randint(100, 999)
qua_trung = random.choice(giai_thuong)

print(f"Phiên quay #{ma_phien} - Mã số may mắn: {so_may_man}")
print(f"Chúc mừng bạn trúng: {qua_trung}")
`,
    progressiveHintsVi: [
      'Hãy gọi random.seed(ma_phien) ngay trước khi gọi random.randint(100, 999) và random.choice(giai_thuong) theo đúng thứ tự.',
      'Thứ tự gọi hàm ngẫu nhiên rất quan trọng vì mỗi lần gọi sẽ tiến bộ sinh số ngẫu nhiên sang bước kế tiếp: gọi randint(100, 999) trước rồi mới gọi choice(giai_thuong).',
      'Khung điền khuyết tham khảo:\nimport random\n\ngiai_thuong = ["Bao lì xì 50K", "Hộp trà sen", "Giỏ quà Tết", "Chỉ vàng 9999"]\nma_phien = int(input())\nrandom.seed(...)\n\nso_may_man = random.randint(100, ...)\nqua_trung = random.choice(...)\n\nprint(f"Phiên quay #{ma_phien} - Mã số may mắn: {so_may_man}")\nprint(f"Chúc mừng bạn trúng: {qua_trung}")',
    ],
    astRules: {
      mustUseNodes: ['Import', 'Assign', 'Call', 'List', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-seed-42-draw',
        descriptionVi: 'Quay thưởng với phiên #42 cho ra mã số 754 và phần quà "Bao lì xì 50K"',
        isHidden: false,
        stdinLines: ['42'],
        expectedStdoutContains: [
          'Phiên quay #42 - Mã số may mắn: 754',
          'Chúc mừng bạn trúng: Bao lì xì 50K',
        ],
      },
      {
        id: 'tc-02-seed-7-draw',
        descriptionVi: 'Quay thưởng với phiên #7 cho ra mã số 431 và phần quà "Hộp trà sen"',
        isHidden: false,
        stdinLines: ['7'],
        expectedStdoutContains: [
          'Phiên quay #7 - Mã số may mắn: 431',
          'Chúc mừng bạn trúng: Hộp trà sen',
        ],
      },
      {
        id: 'tc-03-seed-0-edge',
        descriptionVi: 'Trường hợp biên hạt giống bằng 0 (Phiên #0) cho ra mã số 964 và "Chỉ vàng 9999"',
        isHidden: false,
        stdinLines: ['0'],
        expectedStdoutContains: [
          'Phiên quay #0 - Mã số may mắn: 964',
          'Chúc mừng bạn trúng: Chỉ vàng 9999',
        ],
      },
      {
        id: 'tc-04-seed-2026-draw',
        descriptionVi: 'Quay thưởng phiên #2026',
        isHidden: false,
        stdinLines: ['2026'],
        expectedStdoutContains: ['Phiên quay #2026 - Mã số may mắn:'],
        pythonAssertCode: `assert "so_may_man" in ns and 100 <= ns["so_may_man"] <= 999, "so_may_man phải nằm trong đoạn [100, 999]."
assert "qua_trung" in ns and ns["qua_trung"] in ns["giai_thuong"], "qua_trung phải nằm trong danh sách giai_thuong."`,
      },
      {
        id: 'tc-05-hidden-verify-random-calls-ast',
        descriptionVi: 'Kiểm tra ẩn xác thực gọi đủ random.seed(), random.randint() và random.choice()',
        isHidden: true,
        stdinLines: ['99'],
        expectedStdoutContains: ['Phiên quay #99 - Mã số may mắn:'],
        pythonAssertCode: `tree = ast.parse(user_source)
attrs = {node.attr for node in ast.walk(tree) if isinstance(node, ast.Attribute)}
missing = {"seed", "randint", "choice"} - attrs
assert not missing, f"Cần gọi đủ các hàm trong mô-đun random (thiếu: {', '.join(sorted(missing))})."`,
      },
    ],
  },
};

export default m05L06RandomModule;
