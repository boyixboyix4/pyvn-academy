import type { LessonSpec } from '../../../types/lesson';

export const m03L01StringMethods: LessonSpec = {
  id: 'm03-l01-string-methods',
  moduleId: 'm03-strings',
  order: 1,
  titleVi: 'Phương thức chuỗi (strip, lower, find, replace, split) & Tính bất biến',
  broCodeRef: {
    chapter: 13,
    topic: 'String methods in Python',
  },
  estimatedMinutes: 15,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Hiểu tính bất biến (immutability) của chuỗi trong Python: mọi phương thức chuỗi đều trả về chuỗi mới và phải gán lại vào biến.',
    'Sử dụng nhóm phương thức làm sạch và đổi kiểu chữ: .strip(), .lower(), .upper(), .title().',
    'Sử dụng .find(), .replace(), .split() và hàm len() để tìm kiếm, thay thế và đo độ dài chuỗi.',
  ],
  conceptMarkdownVi: `### 1. Tính bất biến của chuỗi (String Immutability)

Trong Python, chuỗi (\`str\`) là kiểu dữ liệu **bất biến (immutable)** — nghĩa là một khi đã tạo ra, nội dung gốc của chuỗi không thể bị sửa trực tiếp tại chỗ.

Khi bạn gọi \`ten.upper()\` hay \`ten.strip()\`, Python **tạo ra một chuỗi mới** làm kết quả trả về. Nếu bạn không gán lại (\`ten = ten.strip()\`), biến \`ten\` vẫn giữ nguyên giá trị cũ!

### 2. Các phương thức xử lý chuỗi cốt lõi
- **\`len(s)\`:** Hàm dựng sẵn trả về tổng số ký tự của chuỗi (kể cả dấu cách).
- **\`s.strip()\`:** Cắt bỏ khoảng trắng thừa ở hai đầu chuỗi.
- **\`s.lower()\` / \`s.upper()\` / \`s.title()\`:** Chuyển sang chữ thường / chữ HOA / viết Hoa Chữ Cái Đầu Mỗi Từ.
- **\`s.find(con)\`:** Trả về vị trí (0-based) đầu tiên tìm thấy chuỗi \`con\`; nếu **không thấy trả về \`-1\`**.
- **\`s.replace(cu, moi)\`:** Thay thế mọi chuỗi \`cu\` bằng \`moi\`.
- **\`s.split(ky_tu)\`:** Tách chuỗi thành danh sách các từ dựa theo ký tự phân cách.

\`\`\`python
ho_ten = "   nguyễn minh khôi   "
# Gán lại kết quả sau khi nối chuỗi phương thức (method chaining)
ho_ten = ho_ten.strip().title()
ma_vung = "hn-2026".upper().replace("-", "_")

print(f"Họ tên: {ho_ten} (Độ dài: {len(ho_ten)})")
print(f"Mã vùng: {ma_vung} | Vị trí HN: {ma_vung.find('HN')}")
\`\`\``,
  predictQuiz: {
    code: `mon_an = "  phở bò  "
mon_an.strip()
mon_an = mon_an.upper()
print(len(mon_an), mon_an.find("BÒ"))`,
    options: [
      '6 4',
      '10 6',
      '6 6',
      '10 -1',
    ],
    correctIndex: 1,
    explanationVi:
      'Do tính bất biến của chuỗi, dòng mon_an.strip() không có phép gán lại nên 4 dấu cách ở hai đầu vẫn còn nguyên. Sau khi mon_an = mon_an.upper(), chuỗi là "  PHỞ BÒ  " có độ dài 10 ký tự, và chữ "BÒ" bắt đầu tại chỉ mục 6.',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các dòng mã sau để đọc họ tên và số điện thoại thô từ người dùng, làm sạch khoảng trắng, xóa dấu chấm ngăn cách trong số điện thoại rồi in kết quả.',
    blocks: [
      'ten_tho = input()',
      'sdt_tho = input()',
      'ten_sach = ten_tho.strip().title()',
      'sdt_sach = sdt_tho.strip().replace(".", "")',
      'print(f"Khách hàng: {ten_sach} - SĐT: {sdt_sach}")',
    ],
    distractors: [],
  },
  codingChallenge: {
    promptVi: `Hệ thống chuẩn hóa thẻ độc giả của **Thư Viện Quốc Gia** nhận 2 dòng dữ liệu thô từ \`input()\`:
1. \`ho_ten_tho\` (kiểu \`str\`): Họ tên có thể dư khoảng trắng hai đầu và viết hoa/thường lộn xộn.
2. \`ma_the_tho\` (kiểu \`str\`): Mã thẻ dùng dấu gạch ngang \`"-"\` và chữ thường (ví dụ: \`"  tv-2026-hn  "\`).

Hãy hoàn thiện chương trình theo 4 bước sau:
1. Tạo biến \`ho_ten_chuan\` bằng cách cắt khoảng trắng thừa hai đầu (\`.strip()\`) và viết hoa chữ cái đầu mỗi từ (\`.title()\`) trên \`ho_ten_tho\`.
2. Tạo biến \`ma_the_chuan\` bằng cách cắt khoảng trắng hai đầu (\`.strip()\`), đổi sang chữ in hoa (\`.upper()\`) và thay thế mọi dấu \`"-"\` bằng dấu \`"_"\` (\`.replace("-", "_")\`) trên \`ma_the_tho\`.
3. Tìm vị trí xuất hiện của chuỗi \`"HN"\` trong \`ma_the_chuan\` bằng phương thức \`.find("HN")\`, lưu vào biến \`vi_tri_hn\`.
4. Dùng \`f-string\` và hàm \`len()\` in ra đúng 3 dòng:
   - Dòng 1: \`Độc giả: <ho_ten_chuan> (Độ dài: <len(ho_ten_chuan)>)\`
   - Dòng 2: \`Mã thẻ: <ma_the_chuan>\`
   - Dòng 3: \`Vị trí mã vùng HN: <vi_tri_hn>\``,
    starterFiles: {
      'main.py': `# Chuẩn hóa dữ liệu thẻ độc giả Thư Viện Quốc Gia
ho_ten_tho = input()
ma_the_tho = input()

# TODO 1: Tạo ho_ten_chuan bằng .strip() và .title()

# TODO 2: Tạo ma_the_chuan bằng .strip(), .upper() và .replace("-", "_")

# TODO 3: Tìm vị trí "HN" trong ma_the_chuan bằng .find("HN") lưu vào vi_tri_hn

# TODO 4: In 3 dòng kết quả bằng f-string và hàm len()
`,
    },
    solutionCode: `# Chuẩn hóa dữ liệu thẻ độc giả Thư Viện Quốc Gia
ho_ten_tho = input()
ma_the_tho = input()

ho_ten_chuan = ho_ten_tho.strip().title()
ma_the_chuan = ma_the_tho.strip().upper().replace("-", "_")
vi_tri_hn = ma_the_chuan.find("HN")

print(f"Độc giả: {ho_ten_chuan} (Độ dài: {len(ho_ten_chuan)})")
print(f"Mã thẻ: {ma_the_chuan}")
print(f"Vị trí mã vùng HN: {vi_tri_hn}")
`,
    progressiveHintsVi: [
      'Hãy nhớ gán kết quả của các phương thức chuỗi vào biến mới (ho_ten_chuan và ma_the_chuan) vì chuỗi trong Python là bất biến. Bạn có thể nối tiếp các phương thức như s.strip().title().',
      'Dùng ma_the_tho.strip().upper().replace("-", "_") để chuẩn hóa mã thẻ, sau đó gọi ma_the_chuan.find("HN") để lấy vị trí chỉ mục.',
      'Khung điền khuyết tham khảo:\nho_ten_tho = input()\nma_the_tho = input()\n\nho_ten_chuan = ho_ten_tho.strip().title()\nma_the_chuan = ma_the_tho.strip().upper().replace("...", "...")\nvi_tri_hn = ma_the_chuan.find("...")\n\nprint(f"Độc giả: {ho_ten_chuan} (Độ dài: {len(...)})")\nprint(f"Mã thẻ: {...}")\nprint(f"Vị trí mã vùng HN: {...}")',
    ],
    astRules: {
      mustUseNodes: ['Assign', 'Call', 'Attribute', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-standard-hanoi-card',
        descriptionVi: 'Làm sạch họ tên, đổi mã thẻ "tv-2026-hn" thành "TV_2026_HN" và tìm vị trí HN (8)',
        isHidden: false,
        stdinLines: ['   nguyễn văn an   ', '  tv-2026-hn  '],
        expectedStdoutContains: [
          'Độc giả: Nguyễn Văn An (Độ dài: 13)',
          'Mã thẻ: TV_2026_HN',
          'Vị trí mã vùng HN: 8',
        ],
      },
      {
        id: 'tc-02-not-found-hn-neg1',
        descriptionVi: 'Trường hợp biên mã thẻ khu vực Đà Nẵng ("tv-2026-dn") trả về vị trí HN là -1',
        isHidden: false,
        stdinLines: ['lê thị bình', 'tv-2026-dn'],
        expectedStdoutContains: [
          'Độc giả: Lê Thị Bình (Độ dài: 11)',
          'Mã thẻ: TV_2026_DN',
          'Vị trí mã vùng HN: -1',
        ],
      },
      {
        id: 'tc-03-hn-at-start-index-0',
        descriptionVi: 'Trường hợp biên mã thẻ bắt đầu bằng "hn-001" trả về vị trí HN là 0',
        isHidden: false,
        stdinLines: ['  TRẦN MINH  ', 'hn-001'],
        expectedStdoutContains: [
          'Độc giả: Trần Minh (Độ dài: 9)',
          'Mã thẻ: HN_001',
          'Vị trí mã vùng HN: 0',
        ],
      },
      {
        id: 'tc-04-mixed-case-multiple-hyphens',
        descriptionVi: 'Thay thế toàn bộ nhiều dấu gạch ngang trong mã thẻ dài',
        isHidden: false,
        stdinLines: ['phạm gia hân', 'vip-hn-2026-a1'],
        expectedStdoutContains: [
          'Độc giả: Phạm Gia Hân (Độ dài: 12)',
          'Mã thẻ: VIP_HN_2026_A1',
          'Vị trí mã vùng HN: 4',
        ],
      },
      {
        id: 'tc-05-hidden-verify-string-methods-ast',
        descriptionVi: 'Kiểm tra ẩn xác thực sử dụng đủ các phương thức strip, title, upper, replace, find và hàm len',
        isHidden: true,
        stdinLines: ['  đỗ hoàng nam ', 'sv-2026-hn'],
        expectedStdoutContains: [
          'Độc giả: Đỗ Hoàng Nam (Độ dài: 12)',
          'Mã thẻ: SV_2026_HN',
          'Vị trí mã vùng HN: 8',
        ],
        pythonAssertCode: `tree = ast.parse(user_source)
attr_names = {node.attr for node in ast.walk(tree) if isinstance(node, ast.Attribute)}
required_methods = {"strip", "title", "upper", "replace", "find"}
missing = required_methods - attr_names
assert not missing, f"Cần sử dụng đủ các phương thức chuỗi theo yêu cầu (thiếu: {', '.join(sorted(missing))})."`,
      },
    ],
  },
};

export default m03L01StringMethods;
