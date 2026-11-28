import type { LessonSpec } from '../../../types/lesson';

export const m05P08ShoppingCart: LessonSpec = {
  id: 'm05-p08-shopping-cart',
  moduleId: 'm05-data-structures',
  order: 7,
  titleVi: 'Dự án P8: Ứng dụng Giỏ hàng siêu thị (Shopping Cart)',
  broCodeRef: {
    chapter: 22,
    topic: 'Shopping cart program in Python',
  },
  estimatedMinutes: 25,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Kết hợp hai danh sách song song (ds_mon và ds_gia) cùng vòng lặp while để thu thập giỏ hàng cho đến khi người dùng gõ "q".',
    'Sử dụng enumerate(zip(ds_mon, ds_gia), start=1) để in hóa đơn giỏ hàng chi tiết.',
    'Tính tổng số lượng mặt hàng len() và tổng tiền thanh toán sum() có định dạng dấu phẩy hàng nghìn (:,.0f).',
  ],
  conceptMarkdownVi: `### Dự án thực chiến P8: Ứng dụng Giỏ Hàng Siêu Thị

Trong các máy tính tiền siêu thị, thu ngân quét liên tiếp từng mặt hàng (tên món và giá tiền) cho đến khi gõ phím thoát \`"q"\` (quit) để kết thúc đơn hàng.

### Kiến trúc 3 bước của ứng dụng Shopping Cart
1. **Khởi tạo 2 danh sách rỗng:** \`ds_mon = []\` và \`ds_gia = []\`.
2. **Vòng lặp thu thập dữ liệu (\`while True:\`):**
   - Đọc \`ten_mon = input().strip()\`.
   - Nếu \`ten_mon.lower() == "q"\`: dùng \`break\` để kết thúc nhập hàng.
   - Đọc tiếp \`gia = int(input())\`, rồi thêm vào hai danh sách bằng \`ds_mon.append(ten_mon)\` và \`ds_gia.append(gia)\`.
3. **In hóa đơn bằng \`enumerate\` + \`zip\`:**
   Duyệt song song hai danh sách để in từng dòng sản phẩm và tổng cộng \`sum(ds_gia)\`.

\`\`\`python
ds_mon = []
ds_gia = []

while True:
    mon = input().strip()
    if mon.lower() == "q":
        break
    gia = int(input())
    ds_mon.append(mon)
    ds_gia.append(gia)
\`\`\``,
  predictQuiz: {
    code: `ds_mon = ["Sữa tươi", "Bánh mì"]
ds_gia = [32000, 18000]
print(len(ds_mon), f"{sum(ds_gia):,}")`,
    options: [
      '2 50,000',
      '2 50000',
      '4 50,000',
      '2 32,000',
    ],
    correctIndex: 0,
    explanationVi:
      'len(ds_mon) trả về 2 mặt hàng. sum(ds_gia) tính tổng 32000 + 18000 = 50000, định dạng :, chèn dấu phẩy ngăn cách hàng nghìn thành "50,000".',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết lệnh break để dừng thêm hàng vào giỏ khi người dùng gõ "q".',
    blocks: [
      'ds_mon = []',
      'ds_gia = []',
      'while True:',
      '    mon = input().strip()',
      '    if mon.lower() == "q":',
      '        break',
      '    ds_mon.append(mon)',
      '    ds_gia.append(int(input()))',
    ],
    distractors: [],
    fadedBlanks: {
      5: 'break',
    },
  },
  codingChallenge: {
    promptVi: `Hãy xây dựng **Dự án P8: Ứng dụng Giỏ hàng siêu thị (Shopping Cart)** theo 3 mốc kiểm tra tuần tự (Milestones) sau:

### Milestone 1: Thu thập mặt hàng và giá tiền cho đến khi gõ \`'q'\`
- Khởi tạo hai danh sách rỗng \`ds_mon = []\` và \`ds_gia = []\`.
- Dùng vòng lặp \`while True:\`:
  - Đọc tên món \`ten_mon = input().strip()\`.
  - Nếu \`ten_mon.lower() == "q"\`: Dùng \`break\` để dừng nhập.
  - Nếu chưa phải \`"q"\`: Đọc tiếp số nguyên \`gia = int(input())\`, sau đó thêm \`ten_mon\` vào \`ds_mon\` và \`gia\` vào \`ds_gia\`.

### Milestone 2: In danh sách chi tiết giỏ hàng
- In dòng tiêu đề: \`=== GIỎ HÀNG SIÊU THỊ ===\`
- Nếu giỏ hàng rỗng (\`len(ds_mon) == 0\`):
  In \`Giỏ hàng trống!\`
- Nếu có hàng: Dùng \`enumerate(zip(ds_mon, ds_gia), start=1)\` in từng món theo định dạng:
  \`<stt>. <ten_mon>: <gia:,> VNĐ\`

### Milestone 3: Tổng kết số món và tổng tiền thanh toán
Ở dòng cuối cùng (dù giỏ hàng trống hay có hàng), in dòng tổng kết định dạng dấu phẩy hàng nghìn \`,\`:
\`Tổng cộng (<len(ds_mon)> món): <sum(ds_gia):,> VNĐ\``,
    starterFiles: {
      'main.py': `# Dự án P8: Ứng dụng Giỏ hàng siêu thị (Shopping Cart)
ds_mon = []
ds_gia = []

# TODO Milestone 1: Lặp while True đọc ten_mon; nếu ten_mon.lower() == "q" thì break, ngược lại đọc gia (int) và append

# TODO Milestone 2: In "=== GIỎ HÀNG SIÊU THỊ ==="
# Nếu rỗng in "Giỏ hàng trống!", ngược lại dùng enumerate + zip in "<stt>. <ten_mon>: <gia:,> VNĐ"

# TODO Milestone 3: In "Tổng cộng (<len(ds_mon)> món): <sum(ds_gia):,> VNĐ"
`,
    },
    solutionCode: `# Dự án P8: Ứng dụng Giỏ hàng siêu thị (Shopping Cart)
ds_mon = []
ds_gia = []

while True:
    ten_mon = input().strip()
    if ten_mon.lower() == "q":
        break
    gia = int(input())
    ds_mon.append(ten_mon)
    ds_gia.append(gia)

print("=== GIỎ HÀNG SIÊU THỊ ===")
if len(ds_mon) == 0:
    print("Giỏ hàng trống!")
else:
    for stt, (mon, gia_mon) in enumerate(zip(ds_mon, ds_gia), start=1):
        print(f"{stt}. {mon}: {gia_mon:,} VNĐ")

print(f"Tổng cộng ({len(ds_mon)} món): {sum(ds_gia):,} VNĐ")
`,
    progressiveHintsVi: [
      'Trong vòng lặp while True:, hãy kiểm tra if ten_mon.lower() == "q": break ngay sau khi đọc ten_mon để không gọi thừa lệnh int(input()) cho giá tiền.',
      'Khi in từng món và tổng tiền, sử dụng format specifier :, (ví dụ {gia_mon:,} và {sum(ds_gia):,}) để hiển thị dấu phẩy ngăn cách hàng nghìn.',
      'Khung điền khuyết tham khảo:\nds_mon = []\nds_gia = []\nwhile True:\n    ten_mon = input().strip()\n    if ten_mon.lower() == "q":\n        ...\n    gia = int(input())\n    ds_mon.append(...)\n    ds_gia.append(...)\n\nprint("=== GIỎ HÀNG SIÊU THỊ ===")\nif len(ds_mon) == 0:\n    print("Giỏ hàng trống!")\nelse:\n    for stt, (mon, gia_mon) in enumerate(zip(ds_mon, ds_gia), start=1):\n        print(f"{stt}. {mon}: {gia_mon:,} VNĐ")\nprint(f"Tổng cộng ({len(ds_mon)} món): {sum(ds_gia):,} VNĐ")',
    ],
    astRules: {
      mustUseNodes: ['Assign', 'Call', 'While', 'For', 'If', 'Break', 'List', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-three-items-cart',
        descriptionVi: 'Milestone 1–3: Nhập 3 mặt hàng siêu thị rồi gõ "q", tính đúng tổng 145,000 VNĐ',
        isHidden: false,
        stdinLines: ['Gạo ST25', '85000', 'Sữa tươi Vinamilk', '35000', 'Trứng gà', '25000', 'q'],
        expectedStdoutContains: [
          '=== GIỎ HÀNG SIÊU THỊ ===',
          '1. Gạo ST25: 85,000 VNĐ',
          '2. Sữa tươi Vinamilk: 35,000 VNĐ',
          '3. Trứng gà: 25,000 VNĐ',
          'Tổng cộng (3 món): 145,000 VNĐ',
        ],
      },
      {
        id: 'tc-02-empty-cart-edge',
        descriptionVi: 'Milestone 2 & 3 (Biên giỏ trống): Nhập ngay "q" in "Giỏ hàng trống!" và Tổng cộng (0 món): 0 VNĐ',
        isHidden: false,
        stdinLines: ['q'],
        expectedStdoutContains: [
          '=== GIỎ HÀNG SIÊU THỊ ===',
          'Giỏ hàng trống!',
          'Tổng cộng (0 món): 0 VNĐ',
        ],
      },
      {
        id: 'tc-03-single-item-cart-uppercase-q',
        descriptionVi: 'Giỏ hàng có 1 món ("Thùng mì Hảo Hảo" - 118,000 VNĐ) và kết thúc bằng chữ hoa "Q"',
        isHidden: false,
        stdinLines: ['Thùng mì Hảo Hảo', '118000', 'Q'],
        expectedStdoutContains: [
          '1. Thùng mì Hảo Hảo: 118,000 VNĐ',
          'Tổng cộng (1 món): 118,000 VNĐ',
        ],
      },
      {
        id: 'tc-04-free-item-in-cart',
        descriptionVi: 'Trường hợp biên: giỏ hàng có món quà tặng 0 VNĐ',
        isHidden: false,
        stdinLines: ['Nước mắm Phú Quốc', '65000', 'Túi vải tặng kèm', '0', 'q'],
        expectedStdoutContains: [
          '1. Nước mắm Phú Quốc: 65,000 VNĐ',
          '2. Túi vải tặng kèm: 0 VNĐ',
          'Tổng cộng (2 món): 65,000 VNĐ',
        ],
      },
      {
        id: 'tc-05-hidden-four-items',
        descriptionVi: 'Kiểm tra ẩn với 4 mặt hàng và khoảng trắng thừa quanh chữ "  q  "',
        isHidden: true,
        stdinLines: ['Táo Mỹ', '50000', 'Cam sành', '30000', 'Dưa hấu', '25000', 'Nho khô', '45000', '  q  '],
        expectedStdoutContains: [
          '4. Nho khô: 45,000 VNĐ',
          'Tổng cộng (4 món): 150,000 VNĐ',
        ],
      },
    ],
  },
};

export default m05P08ShoppingCart;
