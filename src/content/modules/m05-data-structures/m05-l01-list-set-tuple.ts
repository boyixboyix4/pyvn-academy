import type { LessonSpec } from '../../../types/lesson';

export const m05L01ListSetTuple: LessonSpec = {
  id: 'm05-l01-list-set-tuple',
  moduleId: 'm05-data-structures',
  order: 1,
  titleVi: 'Danh sách (list), Tập hợp (set) & Bộ (tuple) — Mutable vs Immutable',
  broCodeRef: {
    chapter: 21,
    topic: 'Lists, sets, and tuples in Python',
  },
  estimatedMinutes: 15,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Phân biệt 3 cấu trúc tập hợp: list [...] (có thứ tự, sửa được), tuple (...) (có thứ tự, bất biến) và set {...} (không trùng lặp).',
    'Hiểu rõ sự khác biệt giữa Mutable (khả biến) và Immutable (bất biến) cùng bẫy tham chiếu (pointer aliasing) khi gán list_b = list_a.',
    'Sử dụng các thao tác danh sách phổ biến: .append(), .remove(), .copy(), len() và truy cập chỉ mục.',
  ],
  conceptMarkdownVi: `### 1. So sánh nhanh \`list\`, \`tuple\` và \`set\`

- **\`list\` \`[...]\` (Danh sách — Khả biến / Mutable):** Có thứ tự, cho phép trùng lặp, có thể thêm (\`.append()\`), xóa (\`.remove()\`) hoặc sửa phần tử tại chỗ.
- **\`tuple\` \`(...)\` (Bộ — Bất biến / Immutable):** Có thứ tự nhưng **không thể sửa đổi** sau khi tạo (an toàn cho tọa độ GPS, cấu hình cố định).
- **\`set\` \`{...}\` (Tập hợp):** Tự động **loại bỏ mọi phần tử trùng lặp**, không dùng chỉ mục \`[i]\`.

### 2. Bẫy tham chiếu (Pointer Aliasing) trên \`list\`

Khi bạn viết \`gio_b = gio_a\`, Python **không tạo danh sách mới** mà chỉ dán thêm nhãn \`gio_b\` cùng trỏ vào danh sách của \`gio_a\`. Nếu sửa \`gio_b.append("Táo")\`, cả \`gio_a\` cũng bị đổi theo!

> **Cách phòng tránh:** Luôn dùng \`gio_b = gio_a.copy()\` khi muốn tạo một bản sao độc lập. *(Bạn có thể bấm nút **Chạy từng dòng** để quan sát trực quan hai biến cùng trỏ một danh sách).*

\`\`\`python
mon_goc = ["Phở", "Bún"]
ban_sao = mon_goc.copy()
ban_sao.append("Miến")

print("Gốc:", mon_goc)       # ['Phở', 'Bún']
print("Bản sao:", ban_sao)   # ['Phở', 'Bún', 'Miến']
\`\`\``,
  predictQuiz: {
    code: `a = [10, 20]
b = a
c = a.copy()
b.append(30)
print(len(a), len(c))`,
    options: [
      '2 2',
      '3 2',
      '3 3',
      '2 3',
    ],
    correctIndex: 1,
    explanationVi:
      'Vì b = a chỉ gán thêm nhãn b cùng tham chiếu tới danh sách a (pointer aliasing), nên b.append(30) làm danh sách a tăng lên 3 phần tử [10, 20, 30]. Ngược lại, c = a.copy() đã tạo bản sao độc lập từ lúc a có 2 phần tử nên len(c) vẫn là 2.',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết phương thức .copy() để tạo bản sao độc lập của danh sách thực đơn trước khi thêm món mới.',
    blocks: [
      'menu_sang = ["Phở bò", "Bánh mì"]',
      'menu_trua = menu_sang.copy()',
      'mon_moi = input()',
      'menu_trua.append(mon_moi)',
      'print("Thực đơn sáng:", len(menu_sang))',
      'print("Thực đơn trưa:", menu_trua)',
    ],
    distractors: [],
    fadedBlanks: {
      1: '.copy()',
    },
  },
  codingChallenge: {
    promptVi: `Hệ thống quản lý thực đơn của **Quán Cơm Tấm Sài Gòn** cần tách thực đơn cơ bản và thực đơn đặc biệt mà không phạm lỗi bẫy tham chiếu (pointer aliasing).

Với danh sách khởi tạo \`menu_co_ban = ["Cơm sườn", "Cơm bì"]\`, hãy thực hiện 4 bước sau:
1. Đọc 2 món ăn mới \`mon_1 = input()\` và \`mon_2 = input()\` từ bàn phím.
2. Tạo bản sao độc lập \`menu_dac_biet = menu_co_ban.copy()\` (tuyệt đối không gán trực tiếp \`menu_dac_biet = menu_co_ban\`), sau đó dùng \`.append()\` thêm lần lượt \`mon_1\` rồi \`mon_2\` vào \`menu_dac_biet\`.
3. Khởi tạo một \`tuple\` cố định lưu giờ mở cửa \`gio_phuc_vu = ("06:00", "21:00")\`.
4. Dùng \`f-string\` in ra đúng 3 dòng:
   - Dòng 1: \`Thực đơn cơ bản (<len(menu_co_ban)> món): <menu_co_ban>\`
   - Dòng 2: \`Thực đơn đặc biệt (<len(menu_dac_biet)> món): <menu_dac_biet>\`
   - Dòng 3: \`Giờ phục vụ: <gio_phuc_vu[0]> - <gio_phuc_vu[1]>\``,
    starterFiles: {
      'main.py': `# Quản lý thực đơn Quán Cơm Tấm Sài Gòn
menu_co_ban = ["Cơm sườn", "Cơm bì"]

# TODO 1: Đọc mon_1 và mon_2 từ input()

# TODO 2: Tạo bản sao độc lập menu_dac_biet = menu_co_ban.copy()
# rồi dùng .append() thêm mon_1 và mon_2 vào menu_dac_biet

# TODO 3: Tạo tuple gio_phuc_vu = ("06:00", "21:00")

# TODO 4: In 3 dòng kết quả theo định dạng đề bài
`,
    },
    solutionCode: `# Quản lý thực đơn Quán Cơm Tấm Sài Gòn
menu_co_ban = ["Cơm sườn", "Cơm bì"]

mon_1 = input()
mon_2 = input()

menu_dac_biet = menu_co_ban.copy()
menu_dac_biet.append(mon_1)
menu_dac_biet.append(mon_2)

gio_phuc_vu = ("06:00", "21:00")

print(f"Thực đơn cơ bản ({len(menu_co_ban)} món): {menu_co_ban}")
print(f"Thực đơn đặc biệt ({len(menu_dac_biet)} món): {menu_dac_biet}")
print(f"Giờ phục vụ: {gio_phuc_vu[0]} - {gio_phuc_vu[1]}")
`,
    progressiveHintsVi: [
      'Để tránh làm thay đổi menu_co_ban khi thêm món vào menu_dac_biet, hãy gọi menu_co_ban.copy() trước khi gọi menu_dac_biet.append(mon_1) và menu_dac_biet.append(mon_2).',
      'Một tuple được đặt trong cặp ngoặc tròn: gio_phuc_vu = ("06:00", "21:00"). Truy cập phần tử đầu và phần tử thứ hai bằng gio_phuc_vu[0] và gio_phuc_vu[1].',
      'Khung điền khuyết tham khảo:\nmenu_co_ban = ["Cơm sườn", "Cơm bì"]\nmon_1 = input()\nmon_2 = input()\n\nmenu_dac_biet = menu_co_ban.copy()\nmenu_dac_biet.append(...)\nmenu_dac_biet.append(...)\ngio_phuc_vu = ("06:00", "21:00")\n\nprint(f"Thực đơn cơ bản ({len(menu_co_ban)} món): {menu_co_ban}")\nprint(f"Thực đơn đặc biệt ({len(menu_dac_biet)} món): {menu_dac_biet}")\nprint(f"Giờ phục vụ: {gio_phuc_vu[0]} - {gio_phuc_vu[1]}")',
    ],
    astRules: {
      mustUseNodes: ['Assign', 'Call', 'List', 'Tuple', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-independent-copy-and-append',
        descriptionVi: 'Tạo bản sao độc lập: menu_co_ban giữ nguyên 2 món, menu_dac_biet có 4 món',
        isHidden: false,
        stdinLines: ['Cơm chả', 'Canh khổ qua'],
        expectedStdoutContains: [
          "Thực đơn cơ bản (2 món): ['Cơm sườn', 'Cơm bì']",
          "Thực đơn đặc biệt (4 món): ['Cơm sườn', 'Cơm bì', 'Cơm chả', 'Canh khổ qua']",
          'Giờ phục vụ: 06:00 - 21:00',
        ],
        pythonAssertCode: `assert "menu_co_ban" in ns and len(ns["menu_co_ban"]) == 2, "menu_co_ban phải giữ nguyên 2 món ban đầu (tránh bẫy tham chiếu)."
assert "menu_dac_biet" in ns and ns["menu_co_ban"] is not ns["menu_dac_biet"], "menu_dac_biet phải là bản sao độc lập (.copy()) của menu_co_ban."`,
      },
      {
        id: 'tc-02-tuple-immutability-check',
        descriptionVi: 'Khởi tạo đúng biến gio_phuc_vu thuộc kiểu tuple ("06:00", "21:00")',
        isHidden: false,
        stdinLines: ['Trứng ốp la', 'Đồ chua'],
        expectedStdoutContains: [
          "Thực đơn đặc biệt (4 món): ['Cơm sườn', 'Cơm bì', 'Trứng ốp la', 'Đồ chua']",
          'Giờ phục vụ: 06:00 - 21:00',
        ],
        pythonAssertCode: `assert "gio_phuc_vu" in ns and isinstance(ns["gio_phuc_vu"], tuple), "Biến gio_phuc_vu phải được khởi tạo bằng kiểu tuple (...)."`,
      },
      {
        id: 'tc-03-duplicate-item-allowed-in-list',
        descriptionVi: 'Danh sách list cho phép chứa phần tử trùng tên ("Cơm sườn")',
        isHidden: false,
        stdinLines: ['Cơm sườn', 'Trà đá'],
        expectedStdoutContains: [
          "Thực đơn đặc biệt (4 món): ['Cơm sườn', 'Cơm bì', 'Cơm sườn', 'Trà đá']",
        ],
      },
      {
        id: 'tc-04-special-vietnamese-dishes',
        descriptionVi: 'Thêm đúng 2 món đặc sản tiếng Việt có dấu vào cuối danh sách',
        isHidden: false,
        stdinLines: ['Sườn nướng mật ong', 'Chả trứng hấp'],
        expectedStdoutContains: [
          "Thực đơn đặc biệt (4 món): ['Cơm sườn', 'Cơm bì', 'Sườn nướng mật ong', 'Chả trứng hấp']",
        ],
      },
      {
        id: 'tc-05-hidden-verify-copy-and-append-ast',
        descriptionVi: 'Kiểm tra ẩn xác thực có gọi phương thức .copy() và .append()',
        isHidden: true,
        stdinLines: ['Lạp xưởng', 'Canh chua'],
        expectedStdoutContains: [
          "Thực đơn đặc biệt (4 món): ['Cơm sườn', 'Cơm bì', 'Lạp xưởng', 'Canh chua']",
        ],
        pythonAssertCode: `tree = ast.parse(user_source)
attrs = {node.attr for node in ast.walk(tree) if isinstance(node, ast.Attribute)}
assert "append" in attrs, "Cần sử dụng phương thức .append() để thêm món mới vào danh sách."`,
      },
    ],
  },
};

export default m05L01ListSetTuple;
