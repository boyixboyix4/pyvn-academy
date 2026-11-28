import type { LessonSpec } from '../../../types/lesson';

export const m02L04MatchCase: LessonSpec = {
  id: 'm02-l04-match-case',
  moduleId: 'm02-conditionals',
  order: 4,
  titleVi: 'Rẽ nhánh đa lựa chọn hiện đại với match-case',
  broCodeRef: {
    chapter: 38,
    topic: 'Match-case statements (Structural Pattern Matching)',
  },
  estimatedMinutes: 15,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Sử dụng cấu trúc match-case hiện đại của Python 3.10–3.14 để thay thế chuỗi if/elif so sánh bằng dài dòng.',
    'Gộp nhiều giá trị có cùng cách xử lý trên một dòng case bằng ký hiệu gạch đứng |.',
    'Sử dụng mẫu đại diện case _: ở cuối khối match để xử lý mọi trường hợp còn lại.',
  ],
  conceptMarkdownVi: `### 1. Khi nào nên dùng \`match-case\` thay cho \`if/elif\`?

Khi bạn cần đối chiếu **một biến duy nhất** với hàng loạt giá trị cố định (như mã món ăn, lệnh menu, thứ trong tuần, mã tỉnh thành), cấu trúc \`match-case\` giúp mã nguồn sáng sủa và dễ đọc hơn hẳn nhiều dòng \`elif x == ...\`.

### 2. Ba thành phần quan trọng của \`match-case\`
1. **\`match <biểu_thức>:\`** Đặt giá trị cần kiểm tra ở đầu khối.
2. **\`case <mẫu_1> | <mẫu_2>:\`** Dấu gạch đứng \`|\` cho phép gộp nhiều giá trị dùng chung một kết quả (đọc là *"hoặc"*). Khác với C/Java, Python tự động thoát khối \`match\` ngay sau nhánh khớp đầu tiên nên **không cần từ khóa \`break\`**.
3. **\`case _:\`** Dấu gạch dưới \`_\` là mẫu đại diện (wildcard) bắt mọi giá trị chưa khớp ở phía trên — đóng vai trò giống hệt \`else:\`.

\`\`\`python
thu = input()

match thu:
    case "Thứ Hai" | "Thứ Ba" | "Thứ Tư" | "Thứ Năm" | "Thứ Sáu":
        print("Ngày làm việc hành chính")
    case "Thứ Bảy" | "Chủ Nhật":
        print("Ngày nghỉ cuối tuần")
    case _:
        print("Tên thứ không hợp lệ")
\`\`\``,
  predictQuiz: {
    code: `ma_mon = "B2"
match ma_mon:
    case "A1" | "A2":
        print("Phở bò - 50000đ")
    case "B1" | "B2":
        print("Bún chả - 45000đ")
    case _:
        print("Món chưa có trong thực đơn")`,
    options: [
      'Phở bò - 50000đ',
      'Bún chả - 45000đ',
      'Bún chả - 45000đ\nMón chưa có trong thực đơn',
      'Món chưa có trong thực đơn',
    ],
    correctIndex: 1,
    explanationVi:
      'Biến ma_mon có giá trị "B2", khớp với mẫu gộp case "B1" | "B2": nên chương trình in ra "Bún chả - 45000đ" và tự động kết thúc khối match (không chạy xuống case _:).',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các dòng mã sau để đọc tín hiệu đèn giao thông và in hành động tương ứng bằng cấu trúc match-case.',
    blocks: [
      'mau_den = input()',
      'match mau_den:',
      '    case "xanh":',
      '        print("Được phép di chuyển")',
      '    case "vang" | "do":',
      '        print("Dừng lại trước vạch kẻ")',
      '    case _:',
      '        print("Tín hiệu không xác định")',
    ],
    distractors: [],
  },
  codingChallenge: {
    promptVi: `Hệ thống phân luồng cước phí tự động của **Bưu Điện Việt Nam (VNPost)** tra cứu mức phí dựa trên mã vùng \`ma_tinh\` đọc từ \`input()\`.

Hãy sử dụng cấu trúc **\`match-case\`** kết hợp toán tử gộp mẫu \`|\` và nhánh mặc định \`case _:\` để in ra đúng 1 dòng theo quy tắc:
1. Nếu \`ma_tinh\` là \`"HN"\` hoặc \`"HCM"\` (\`case "HN" | "HCM":\`):
   In \`Khu vực: Đô thị đặc biệt - Cước phí: 15000 VNĐ\`
2. Nếu \`ma_tinh\` là \`"DN"\`, \`"HP"\` hoặc \`"CT"\` (\`case "DN" | "HP" | "CT":\`):
   In \`Khu vực: Thành phố trực thuộc TW - Cước phí: 22000 VNĐ\`
3. Nếu \`ma_tinh\` là \`"DL"\` hoặc \`"PQ"\` (\`case "DL" | "PQ":\`):
   In \`Khu vực: Tuyến du lịch & Hải đảo - Cước phí: 35000 VNĐ\`
4. Mọi mã tỉnh khác (\`case _:\`):
   In \`Khu vực: Liên tỉnh tiêu chuẩn - Cước phí: 28000 VNĐ\``,
    starterFiles: {
      'main.py': `# Hệ thống tra cứu cước phí giao hàng VNPost
# TODO 1: Đọc chuỗi ma_tinh từ input()

# TODO 2: Dùng match ma_tinh: với các nhánh case gộp bằng dấu | và case _:
`,
    },
    solutionCode: `# Hệ thống tra cứu cước phí giao hàng VNPost
ma_tinh = input()

match ma_tinh:
    case "HN" | "HCM":
        print("Khu vực: Đô thị đặc biệt - Cước phí: 15000 VNĐ")
    case "DN" | "HP" | "CT":
        print("Khu vực: Thành phố trực thuộc TW - Cước phí: 22000 VNĐ")
    case "DL" | "PQ":
        print("Khu vực: Tuyến du lịch & Hải đảo - Cước phí: 35000 VNĐ")
    case _:
        print("Khu vực: Liên tỉnh tiêu chuẩn - Cước phí: 28000 VNĐ")
`,
    progressiveHintsVi: [
      'Cấu trúc match-case có 2 cấp thụt lề: các dòng case thụt vào 4 dấu cách so với match, và lệnh print() thụt vào 8 dấu cách (4 dấu cách so với case).',
      'Sử dụng ký hiệu | để nối nhiều chuỗi trong cùng một nhánh, ví dụ: case "DN" | "HP" | "CT":. Đặt case _: ở nhánh cuối cùng.',
      'Khung điền khuyết tham khảo:\nma_tinh = input()\n\nmatch ma_tinh:\n    case "HN" | "...":\n        print("Khu vực: Đô thị đặc biệt - Cước phí: 15000 VNĐ")\n    case "DN" | "..." | "CT":\n        print("Khu vực: Thành phố trực thuộc TW - Cước phí: 22000 VNĐ")\n    case "DL" | "...":\n        print("Khu vực: Tuyến du lịch & Hải đảo - Cước phí: 35000 VNĐ")\n    case _:\n        print("...")',
    ],
    astRules: {
      mustUseNodes: ['Assign', 'Call', 'Match'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-special-urban-hcm',
        descriptionVi: 'Mã "HCM" khớp nhánh Đô thị đặc biệt với cước phí 15000 VNĐ',
        isHidden: false,
        stdinLines: ['HCM'],
        expectedStdoutContains: ['Khu vực: Đô thị đặc biệt - Cước phí: 15000 VNĐ'],
      },
      {
        id: 'tc-02-central-city-dn',
        descriptionVi: 'Mã "DN" (Đà Nẵng) khớp nhánh Thành phố trực thuộc TW với cước phí 22000 VNĐ',
        isHidden: false,
        stdinLines: ['DN'],
        expectedStdoutContains: ['Khu vực: Thành phố trực thuộc TW - Cước phí: 22000 VNĐ'],
      },
      {
        id: 'tc-03-island-tourism-pq',
        descriptionVi: 'Mã "PQ" (Phú Quốc) khớp nhánh Tuyến du lịch & Hải đảo với cước phí 35000 VNĐ',
        isHidden: false,
        stdinLines: ['PQ'],
        expectedStdoutContains: ['Khu vực: Tuyến du lịch & Hải đảo - Cước phí: 35000 VNĐ'],
      },
      {
        id: 'tc-04-default-wildcard-province',
        descriptionVi: 'Mã tỉnh khác ("BDU") rơi vào nhánh mặc định case _: với cước phí 28000 VNĐ',
        isHidden: false,
        stdinLines: ['BDU'],
        expectedStdoutContains: ['Khu vực: Liên tỉnh tiêu chuẩn - Cước phí: 28000 VNĐ'],
      },
      {
        id: 'tc-05-hidden-verify-match-or-pattern',
        descriptionVi: 'Kiểm tra ẩn với mã "CT" (Cần Thơ) và xác thực sử dụng ast.Match cùng mẫu gộp ast.MatchOr',
        isHidden: true,
        stdinLines: ['CT'],
        expectedStdoutContains: ['Khu vực: Thành phố trực thuộc TW - Cước phí: 22000 VNĐ'],
        pythonAssertCode: `tree = ast.parse(user_source)
has_match = any(isinstance(node, ast.Match) for node in ast.walk(tree))
has_match_or = any(isinstance(node, ast.MatchOr) for node in ast.walk(tree))
assert has_match and has_match_or, "Hãy sử dụng cấu trúc match-case kết hợp toán tử gộp mẫu | (MatchOr)."`,
      },
    ],
  },
};

export default m02L04MatchCase;
