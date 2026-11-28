import type { LessonSpec } from '../../../types/lesson';

export const m08L04PolymorphismDuckTyping: LessonSpec = {
  id: 'm08-l04-polymorphism-duck-typing',
  moduleId: 'm08-oop',
  order: 4,
  titleVi: 'Đa hình (Polymorphism) & Triết lý Duck Typing trong Python',
  broCodeRef: {
    chapter: 51,
    topic: 'Polymorphism and Duck Typing in Python',
  },
  estimatedMinutes: 15,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Hiểu khái niệm Đa hình (Polymorphism): các đối tượng thuộc các lớp khác nhau có thể cùng phản hồi một tên phương thức chung theo cách riêng của từng lớp.',
    'Hiểu triết lý Duck Typing của Python: "Nếu nó đi như vịt và kêu như vịt thì nó là con vịt" — chỉ cần đối tượng có phương thức cần gọi, không bắt buộc phải chung lớp cha.',
    'Duyệt danh sách hỗn hợp nhiều loại đối tượng và gọi cùng một giao diện phương thức.',
  ],
  conceptMarkdownVi: `### 1. Đa hình (Polymorphism) là gì?

**Đa hình** nghĩa là *"nhiều hình thái"*: cùng một lời gọi phương thức \`phuong_thuc.thanh_toan(so_tien)\`, nhưng nếu đối tượng là \`ViMoMo\` thì trừ tiền ví điện tử, nếu là \`TheNganHang\` thì quẹt thẻ, nếu là \`TienMat\` thì thu tiền giấy.

### 2. Triết lý "Duck Typing" đặc trưng của Python

Trong các ngôn ngữ tĩnh như Java/C++, các lớp phải kế thừa chung một lớp cha hoặc Interface thì mới gọi đa hình được. Python linh hoạt hơn nhờ **Duck Typing**:

> *"Nếu một đối tượng bước đi như một con vịt và kêu quạc quạc như một con vịt, thì Python coi nó là con vịt!"*

Nghĩa là chỉ cần các đối tượng **có định nghĩa phương thức cùng tên** (ví dụ cùng có \`.tinh_phi(so_tien)\`), bạn có thể đưa chúng vào chung một danh sách và gọi trong vòng lặp \`for\` một cách đồng nhất!

\`\`\`python
class GiaoTieuChuan:
    def tinh_phi(self, so_km: int) -> int:
        return so_km * 5000

class GiaoHoaToc:
    def tinh_phi(self, so_km: int) -> int:
        return so_km * 9000 + 15000

for dich_vu in [GiaoTieuChuan(), GiaoHoaToc()]:
    print(dich_vu.tinh_phi(10))
\`\`\``,
  predictQuiz: {
    code: `class Cho:
    def keu(self) -> str:
        return "Gâu gâu"

class RobotCho:
    def keu(self) -> str:
        return "Bíp-Gâu"

ds = [Cho(), RobotCho()]
print(" | ".join([vat.keu() for vat in ds]))`,
    options: [
      'TypeError',
      'Gâu gâu | Bíp-Gâu',
      'Gâu gâu | Gâu gâu',
      'Bíp-Gâu | Bíp-Gâu',
    ],
    correctIndex: 1,
    explanationVi:
      'Theo nguyên lý Duck Typing, dù Cho và RobotCho không kế thừa chung một lớp cha nào, cả hai đều có phương thức .keu() nên vòng lặp gọi vat.keu() thành công trên cả hai đối tượng.',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết lời gọi đa hình kenh.thanh_toan(so_tien) để xử lý nhiều cổng thanh toán khác nhau.',
    blocks: [
      'class ThanhToanQR:',
      '    def thanh_toan(self, tien: int) -> str:',
      '        return f"Quét QR: {tien:,} VNĐ"',
      'class ThanhToanThe:',
      '    def thanh_toan(self, tien: int) -> str:',
      '        return f"Quẹt thẻ (+1% phí): {round(tien * 1.01):,} VNĐ"',
      'so_tien = int(input())',
      'for kenh in [ThanhToanQR(), ThanhToanThe()]:',
      '    print(kenh.thanh_toan(so_tien))',
    ],
    distractors: [],
    fadedBlanks: {
      8: 'kenh.thanh_toan(so_tien))',
    },
  },
  codingChallenge: {
    promptVi: `Hệ thống báo giá đa kênh vận chuyển của **Sàn Thương Mại Điện Tử Shopee Việt** cần so sánh phí ship của 2 đơn vị vận chuyển cho cùng một khoảng cách \`so_km\`. Hãy hoàn thiện chương trình theo 3 bước:

1. Định nghĩa 2 lớp độc lập cùng có phương thức **\`bao_gia(self, so_km: int) -> str\`** (theo nguyên lý **Duck Typing**):
   - Lớp **\`GiaoHangTietKiem\`**:
     - \`bao_gia(self, so_km: int) -> str\`: tính \`phi = so_km * 4000\` và \`return f"GHTK ({so_km} km): {phi:,} VNĐ"\`.
   - Lớp **\`GiaoHangHoaToc\`**:
     - \`bao_gia(self, so_km: int) -> str\`: tính \`phi = so_km * 7000 + 15000\` (nếu \`so_km > 0\`, ngược lại bằng \`0\`) và \`return f"Hỏa Tốc ({so_km} km): {phi:,} VNĐ"\`.
2. Đọc khoảng cách \`quang_duong = int(input())\` từ bàn phím.
3. Tạo danh sách đa hình \`ds_don_vi = [GiaoHangTietKiem(), GiaoHangHoaToc()]\`, dùng vòng lặp \`for don_vi in ds_don_vi:\` gọi \`print(don_vi.bao_gia(quang_duong))\`.`,
    starterFiles: {
      'main.py': `# Đa hình (Polymorphism) và Duck Typing trong báo giá vận chuyển
# TODO 1: Định nghĩa class GiaoHangTietKiem với phương thức bao_gia(self, so_km: int) -> str

# TODO 2: Định nghĩa class GiaoHangHoaToc với phương thức bao_gia(self, so_km: int) -> str

# TODO 3: Đọc quang_duong = int(input()), tạo danh sách [GiaoHangTietKiem(), GiaoHangHoaToc()] và lặp gọi .bao_gia(quang_duong)
`,
    },
    solutionCode: `# Đa hình (Polymorphism) và Duck Typing trong báo giá vận chuyển
class GiaoHangTietKiem:
    def bao_gia(self, so_km: int) -> str:
        phi = so_km * 4000
        return f"GHTK ({so_km} km): {phi:,} VNĐ"


class GiaoHangHoaToc:
    def bao_gia(self, so_km: int) -> str:
        phi = so_km * 7000 + 15000 if so_km > 0 else 0
        return f"Hỏa Tốc ({so_km} km): {phi:,} VNĐ"


quang_duong = int(input())
ds_don_vi = [GiaoHangTietKiem(), GiaoHangHoaToc()]

for don_vi in ds_don_vi:
    print(don_vi.bao_gia(quang_duong))
`,
    progressiveHintsVi: [
      'Cả hai lớp GiaoHangTietKiem và GiaoHangHoaToc đều cài đặt phương thức cùng tên bao_gia(self, so_km: int) -> str để có thể gọi đồng nhất trong vòng lặp.',
      'Ở lớp GiaoHangHoaToc, lưu ý trường hợp biên so_km == 0 thì phi = 0 (dùng biểu thức so_km * 7000 + 15000 if so_km > 0 else 0).',
      'Khung điền khuyết tham khảo:\nclass GiaoHangTietKiem:\n    def bao_gia(self, so_km: int) -> str:\n        phi = so_km * 4000\n        return f"GHTK ({so_km} km): {phi:,} VNĐ"\n\nclass GiaoHangHoaToc:\n    def bao_gia(self, so_km: int) -> str:\n        phi = so_km * 7000 + 15000 if so_km > 0 else 0\n        return f"Hỏa Tốc ({so_km} km): {phi:,} VNĐ"\n\nquang_duong = int(input())\nfor don_vi in [GiaoHangTietKiem(), GiaoHangHoaToc()]:\n    print(don_vi.bao_gia(...))',
    ],
    astRules: {
      mustUseNodes: ['ClassDef', 'FunctionDef', 'Return', 'For', 'Call', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-standard-distance-10km',
        descriptionVi: 'Báo giá đa hình cho quãng đường 10 km (GHTK: 40,000 VNĐ | Hỏa Tốc: 85,000 VNĐ)',
        isHidden: false,
        stdinLines: ['10'],
        expectedStdoutContains: [
          'GHTK (10 km): 40,000 VNĐ',
          'Hỏa Tốc (10 km): 85,000 VNĐ',
        ],
      },
      {
        id: 'tc-02-short-distance-3km',
        descriptionVi: 'Báo giá cho quãng đường 3 km (GHTK: 12,000 VNĐ | Hỏa Tốc: 36,000 VNĐ)',
        isHidden: false,
        stdinLines: ['3'],
        expectedStdoutContains: [
          'GHTK (3 km): 12,000 VNĐ',
          'Hỏa Tốc (3 km): 36,000 VNĐ',
        ],
      },
      {
        id: 'tc-03-zero-distance-edge',
        descriptionVi: 'Trường hợp biên quãng đường 0 km (lấy tại kho): cả hai đơn vị đều báo giá 0 VNĐ',
        isHidden: false,
        stdinLines: ['0'],
        expectedStdoutContains: [
          'GHTK (0 km): 0 VNĐ',
          'Hỏa Tốc (0 km): 0 VNĐ',
        ],
      },
      {
        id: 'tc-04-verify-both-classes-duck-typing',
        descriptionVi: 'Kiểm tra cả hai lớp GiaoHangTietKiem và GiaoHangHoaToc đều cài đặt phương thức bao_gia',
        isHidden: false,
        stdinLines: ['5'],
        expectedStdoutContains: [
          'GHTK (5 km): 20,000 VNĐ',
          'Hỏa Tốc (5 km): 50,000 VNĐ',
        ],
        pythonAssertCode: `assert "GiaoHangTietKiem" in ns and "GiaoHangHoaToc" in ns, "Cần định nghĩa đủ 2 lớp GiaoHangTietKiem và GiaoHangHoaToc."
g1 = ns["GiaoHangTietKiem"]()
g2 = ns["GiaoHangHoaToc"]()
assert hasattr(g1, "bao_gia") and hasattr(g2, "bao_gia"), "Cả hai lớp phải cùng có phương thức bao_gia(self, so_km)."`,
      },
      {
        id: 'tc-05-hidden-long-distance-25km',
        descriptionVi: 'Kiểm tra ẩn với quãng đường 25 km (GHTK: 100,000 VNĐ | Hỏa Tốc: 190,000 VNĐ)',
        isHidden: true,
        stdinLines: ['25'],
        expectedStdoutContains: [
          'GHTK (25 km): 100,000 VNĐ',
          'Hỏa Tốc (25 km): 190,000 VNĐ',
        ],
      },
    ],
  },
};

export default m08L04PolymorphismDuckTyping;
