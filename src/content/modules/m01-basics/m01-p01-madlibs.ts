import type { LessonSpec } from '../../../types/lesson';

export const m01P01Madlibs: LessonSpec = {
  id: 'm01-p01-madlibs',
  moduleId: 'm01-basics',
  order: 6,
  titleVi: 'Dự án P1: Trò chơi điền từ Madlibs — Nhật ký du lịch Việt Nam',
  broCodeRef: {
    chapter: 5,
    topic: 'Madlibs word game project',
  },
  estimatedMinutes: 20,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Tổ chức chương trình hoàn chỉnh theo 4 mốc (Milestones): Thu thập dữ liệu -> Tính toán -> Dựng cốt truyện -> Tổng kết.',
    'Kết hợp nhiều lệnh input() liên tiếp cho cả dữ liệu văn bản (str) và số nguyên (int).',
    'Ứng dụng f-string (PEP 701) để lắp ghép các biến người chơi nhập vào thành một câu chuyện hài hước, mạch lạc.',
  ],
  conceptMarkdownVi: `### Dự án thực chiến P1: Trò chơi điền từ Madlibs là gì?

**Madlibs** là trò chơi điền từ nổi tiếng: người chơi được yêu cầu nhập ngẫu nhiên một địa danh, phương tiện, món ăn và vài con số mà chưa biết trước ngữ cảnh. Sau đó, chương trình tự động ghép toàn bộ từ vựng và kết quả tính toán vào một khung truyện có sẵn để tạo ra đoạn nhật ký bất ngờ, thú vị.

### Quy trình 3 bước xây dựng dự án Madlibs
1. **Thu thập đầu vào (\`input\` & \`int\`):** Gọi \`input()\` theo đúng thứ tự kịch bản. Với các thông tin số lượng hoặc giá tiền, bọc ngay \`int(input())\` để sẵn sàng tính toán.
2. **Xử lý số liệu:** Thực hiện phép nhân giữa số lượng và đơn giá để tìm tổng chi phí.
3. **Kể chuyện bằng \`f-string\`:** Đặt các biến vào cặp ngoặc nhọn \`{...}\` bên trong \`f"..."\` để xuất bản câu chuyện hoàn chỉnh.

\`\`\`python
# Ví dụ Madlibs thu nhỏ: Chuyến đi Đà Lạt
dia_danh = input()
mon_an = input()
so_phan = int(input())
don_gia = int(input())

tong_tien = so_phan * don_gia
print("=== NHẬT KÝ HÀNH TRÌNH ===")
print(f"Tại {dia_danh}, cả nhóm đã chén sạch {so_phan} phần {mon_an} hết {tong_tien} VNĐ!")
\`\`\``,
  predictQuiz: {
    code: `dia_danh = "Đà Lạt"
so_bat = int("3")
mon_an = "bánh căn"
print(f"Tại {dia_danh}, tôi ăn {so_bat + 1} đĩa {mon_an}!")`,
    options: [
      'Tại Đà Lạt, tôi ăn 31 đĩa bánh căn!',
      'Tại Đà Lạt, tôi ăn 4 đĩa bánh căn!',
      'Tại {dia_danh}, tôi ăn 4 đĩa {mon_an}!',
      'TypeError',
    ],
    correctIndex: 1,
    explanationVi:
      'Chuỗi "3" đã được ép kiểu thành số nguyên 3 qua hàm int("3"), nên biểu thức {so_bat + 1} trong f-string thực hiện phép cộng 3 + 1 = 4, đồng thời chèn giá trị của hai biến chuỗi dia_danh và mon_an vào câu.',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các dòng mã sau theo đúng luồng của dự án Madlibs: đọc địa điểm, món ăn, số phần ăn, tính tổng tiền rồi in tiêu đề và câu chuyện bằng f-string.',
    blocks: [
      'dia_diem = input()',
      'mon_an = input()',
      'so_phan = int(input())',
      'tong_tien = so_phan * 30000',
      'print("=== NHẬT KÝ ẨM THỰC ===")',
      'print(f"Hôm nay tại {dia_diem}, tôi thưởng thức {so_phan} phần {mon_an} hết {tong_tien} VNĐ!")',
    ],
    distractors: [],
  },
  codingChallenge: {
    promptVi: `Hãy hoàn thành **Dự án P1: Trò chơi điền từ Madlibs — Nhật ký du lịch Việt Nam** theo 4 mốc tuần tự (Milestones) dưới đây:

### Milestone 1: Thu thập 5 thông tin đầu vào từ người chơi
Dùng \`input()\` đọc lần lượt 5 dòng dữ liệu theo đúng thứ tự:
1. \`dia_danh\` (kiểu \`str\`): Tên địa điểm du lịch (ví dụ: \`"Hội An"\`).
2. \`phuong_tien\` (kiểu \`str\`): Phương tiện di chuyển (ví dụ: \`"xe đạp"\`).
3. \`mon_dac_san\` (kiểu \`str\`): Món ăn đặc sản (ví dụ: \`"cao lầu"\`).
4. \`so_to\` (kiểu \`int\`): Số phần ăn đã gọi — ép kiểu bằng \`int(input())\`.
5. \`gia_moi_to\` (kiểu \`int\`): Giá tiền mỗi phần (VNĐ) — ép kiểu bằng \`int(input())\`.

### Milestone 2: Tính tổng chi phí ẩm thực
Tạo biến \`tong_chi_phi = so_to * gia_moi_to\`.

### Milestone 3: In tiêu đề và câu mở đầu hành trình
- Dòng 1: In chính xác tiêu đề \`=== NHẬT KÝ MADLIBS DU LỊCH ===\`.
- Dòng 2: Dùng \`f-string\` in \`Chuyến đi: Khám phá <dia_danh> bằng <phuong_tien>.\`

### Milestone 4: In kỷ lục ẩm thực và tổng thiệt hại
- Dòng 3: Dùng \`f-string\` in \`Kỷ lục ẩm thực: Ăn hết <so_to> phần <mon_dac_san>!\`
- Dòng 4: Dùng \`f-string\` in \`Tổng thiệt hại: <tong_chi_phi> VNĐ\``,
    starterFiles: {
      'main.py': `# Dự án P1: Trò chơi điền từ Madlibs — Nhật ký du lịch Việt Nam

# TODO Milestone 1: Đọc 5 biến dia_danh, phuong_tien, mon_dac_san, so_to (int), gia_moi_to (int)

# TODO Milestone 2: Tính tong_chi_phi = so_to * gia_moi_to

# TODO Milestone 3: In tiêu đề và dòng "Chuyến đi: Khám phá <dia_danh> bằng <phuong_tien>."

# TODO Milestone 4: In dòng "Kỷ lục ẩm thực: ..." và "Tổng thiệt hại: <tong_chi_phi> VNĐ"
`,
    },
    solutionCode: `# Dự án P1: Trò chơi điền từ Madlibs — Nhật ký du lịch Việt Nam
dia_danh = input()
phuong_tien = input()
mon_dac_san = input()
so_to = int(input())
gia_moi_to = int(input())

tong_chi_phi = so_to * gia_moi_to

print("=== NHẬT KÝ MADLIBS DU LỊCH ===")
print(f"Chuyến đi: Khám phá {dia_danh} bằng {phuong_tien}.")
print(f"Kỷ lục ẩm thực: Ăn hết {so_to} phần {mon_dac_san}!")
print(f"Tổng thiệt hại: {tong_chi_phi} VNĐ")
`,
    progressiveHintsVi: [
      'Ở Milestone 1, 3 dòng đầu tiên đọc chuỗi văn bản nên chỉ cần gọi input(), còn 2 dòng cuối (so_to và gia_moi_to) dùng để nhân với nhau ở Milestone 2 nên bắt buộc bọc trong int(input()).',
      'Ở Milestone 3 và 4, chú ý giữ nguyên các dấu chấm câu (. và !) ở cuối dòng f-string: print(f"Chuyến đi: Khám phá {dia_danh} bằng {phuong_tien}.") và print(f"Kỷ lục ẩm thực: Ăn hết {so_to} phần {mon_dac_san}!").',
      'Khung điền khuyết tham khảo:\ndia_danh = input()\nphuong_tien = input()\nmon_dac_san = input()\nso_to = int(...)\ngia_moi_to = int(...)\n\ntong_chi_phi = so_to * ...\n\nprint("=== NHẬT KÝ MADLIBS DU LỊCH ===")\nprint(f"Chuyến đi: Khám phá {...} bằng {...}.")\nprint(f"Kỷ lục ẩm thực: Ăn hết {...} phần {...}!")\nprint(f"Tổng thiệt hại: {...} VNĐ")',
    ],
    astRules: {
      mustUseNodes: ['Assign', 'Call', 'JoinedStr', 'BinOp'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-milestone-1-2-inputs-calc',
        descriptionVi: 'Milestone 1 & 2: Đọc đủ 5 biến đầu vào và tính đúng biến tong_chi_phi (120000)',
        isHidden: false,
        stdinLines: ['Hội An', 'xe đạp', 'cao lầu', '3', '40000'],
        expectedStdoutContains: ['Tổng thiệt hại: 120000 VNĐ'],
        pythonAssertCode: `assert "dia_danh" in ns and ns["dia_danh"] == "Hội An", "Cần lưu địa danh vào biến dia_danh."
assert "so_to" in ns and type(ns["so_to"]) is int and ns["so_to"] == 3, "Biến so_to phải được ép kiểu sang int."
assert "tong_chi_phi" in ns and ns["tong_chi_phi"] == 120000, "Biến tong_chi_phi phải bằng so_to * gia_moi_to (120000)."`,
      },
      {
        id: 'tc-02-milestone-3-header-journey',
        descriptionVi: 'Milestone 3: In đúng tiêu đề nhật ký và câu mở đầu hành trình khám phá Hội An',
        isHidden: false,
        stdinLines: ['Hội An', 'xe đạp', 'cao lầu', '3', '40000'],
        expectedStdoutContains: [
          '=== NHẬT KÝ MADLIBS DU LỊCH ===',
          'Chuyến đi: Khám phá Hội An bằng xe đạp.',
        ],
      },
      {
        id: 'tc-03-milestone-4-food-record',
        descriptionVi: 'Milestone 4: In đúng dòng kỷ lục ẩm thực và tổng thiệt hại VNĐ',
        isHidden: false,
        stdinLines: ['Hội An', 'xe đạp', 'cao lầu', '3', '40000'],
        expectedStdoutContains: [
          'Kỷ lục ẩm thực: Ăn hết 3 phần cao lầu!',
          'Tổng thiệt hại: 120000 VNĐ',
        ],
      },
      {
        id: 'tc-04-edge-zero-portions',
        descriptionVi: 'Trường hợp biên: chuyến đi Sa Pa với 0 phần ăn trả về Tổng thiệt hại: 0 VNĐ',
        isHidden: false,
        stdinLines: ['Sa Pa', 'cáp treo', 'thắng cố', '0', '50000'],
        expectedStdoutContains: [
          'Chuyến đi: Khám phá Sa Pa bằng cáp treo.',
          'Kỷ lục ẩm thực: Ăn hết 0 phần thắng cố!',
          'Tổng thiệt hại: 0 VNĐ',
        ],
      },
      {
        id: 'tc-05-hidden-hue-scenario',
        descriptionVi: 'Kiểm tra ẩn toàn trình với kịch bản du lịch Huế bằng xích lô và ăn 4 tô bún bò',
        isHidden: true,
        stdinLines: ['Huế', 'xích lô', 'bún bò', '4', '35000'],
        expectedStdoutContains: [
          '=== NHẬT KÝ MADLIBS DU LỊCH ===',
          'Chuyến đi: Khám phá Huế bằng xích lô.',
          'Kỷ lục ẩm thực: Ăn hết 4 phần bún bò!',
          'Tổng thiệt hại: 140000 VNĐ',
        ],
        pythonAssertCode: `tree = ast.parse(user_source)
input_calls = [
    node for node in ast.walk(tree)
    if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id == "input"
]
assert len(input_calls) >= 5, "Cần sử dụng đủ 5 lệnh input() cho 5 dòng dữ liệu đầu vào."`,
      },
    ],
    guidedSteps: [
      {
        id: 'm01-p01-step-1',
        titleVi: 'Milestone 1: Đọc 5 thông tin đầu vào',
        instructionVi:
          'Gọi `input()` đọc 3 biến chuỗi (`dia_danh`, `phuong_tien`, `mon_dac_san`) rồi dùng `int(input())` đọc 2 biến số (`so_to`, `gia_moi_to`).',
        syntaxTipVi: '3 dòng đầu dùng `input()`, 2 dòng cuối dùng `int(input())`.',
        focusMarker: '# Milestone 1: Đọc 5 biến đầu vào',
        starterCode: `# Dự án P1: Trò chơi điền từ Madlibs — Nhật ký du lịch Việt Nam\n# Milestone 1: Đọc 5 biến đầu vào\n`,
        hintVi: 'Thứ tự biến: `dia_danh`, `phuong_tien`, `mon_dac_san`, `so_to = int(input())`, `gia_moi_to = int(input())`.',
        solutionSnippet: `dia_danh = input()\nphuong_tien = input()\nmon_dac_san = input()\nso_to = int(input())\ngia_moi_to = int(input())\n`,
        testCases: [
          {
            id: 'gs-p01-1',
            descriptionVi: 'Đọc đủ 5 biến đầu vào đúng kiểu str/int',
            isHidden: false,
            stdinLines: ['Hội An', 'xe đạp', 'cao lầu', '3', '40000'],
            pythonAssertCode: `assert ns.get("dia_danh") == "Hội An" and ns.get("phuong_tien") == "xe đạp" and ns.get("mon_dac_san") == "cao lầu", "Kiểm tra lại 3 biến chuỗi đầu."
assert type(ns.get("so_to")) is int and ns.get("so_to") == 3 and type(ns.get("gia_moi_to")) is int and ns.get("gia_moi_to") == 40000, "so_to và gia_moi_to phải là int."`,
          },
        ],
      },
      {
        id: 'm01-p01-step-2',
        titleVi: 'Milestone 2: Tính tong_chi_phi',
        instructionVi:
          'Tính tổng tiền ẩm thực bằng phép nhân: `tong_chi_phi = so_to * gia_moi_to`.',
        syntaxTipVi: 'Phép nhân hai biến số nguyên: `tong = a * b`',
        focusMarker: '# Milestone 2: Tính tong_chi_phi = so_to * gia_moi_to',
        scaffoldAppendCode: `# Milestone 2: Tính tong_chi_phi = so_to * gia_moi_to\n`,
        hintVi: 'Gõ: `tong_chi_phi = so_to * gia_moi_to`.',
        solutionSnippet: `dia_danh = input()\nphuong_tien = input()\nmon_dac_san = input()\nso_to = int(input())\ngia_moi_to = int(input())\ntong_chi_phi = so_to * gia_moi_to\n`,
        astRules: { mustUseNodes: ['Assign', 'Call', 'BinOp'] },
        testCases: [
          {
            id: 'gs-p01-2',
            descriptionVi: 'Tính đúng tong_chi_phi = 120000',
            isHidden: false,
            stdinLines: ['Hội An', 'xe đạp', 'cao lầu', '3', '40000'],
            pythonAssertCode: `assert ns.get("tong_chi_phi") == 120000, "tong_chi_phi phải bằng so_to * gia_moi_to."`,
          },
        ],
      },
      {
        id: 'm01-p01-step-3',
        titleVi: 'Milestone 3: In tiêu đề & câu mở đầu hành trình',
        instructionVi:
          'In dòng tiêu đề `=== NHẬT KÝ MADLIBS DU LỊCH ===` rồi dùng `f-string` in `Chuyến đi: Khám phá <dia_danh> bằng <phuong_tien>.` (nhớ dấu chấm cuối câu).',
        syntaxTipVi: 'Cú pháp: `print(f"Chuyến đi: Khám phá {dia_danh} bằng {phuong_tien}.")`',
        focusMarker: '# Milestone 3: In tiêu đề và dòng Chuyến đi',
        scaffoldAppendCode: `# Milestone 3: In tiêu đề và dòng Chuyến đi\n`,
        hintVi: 'Viết:\n`print("=== NHẬT KÝ MADLIBS DU LỊCH ===")`\n`print(f"Chuyến đi: Khám phá {dia_danh} bằng {phuong_tien}.")`',
        solutionSnippet: `dia_danh = input()\nphuong_tien = input()\nmon_dac_san = input()\nso_to = int(input())\ngia_moi_to = int(input())\ntong_chi_phi = so_to * gia_moi_to\nprint("=== NHẬT KÝ MADLIBS DU LỊCH ===")\nprint(f"Chuyến đi: Khám phá {dia_danh} bằng {phuong_tien}.")\n`,
        testCases: [
          {
            id: 'gs-p01-3',
            descriptionVi: 'In đúng tiêu đề và câu mở đầu hành trình',
            isHidden: false,
            stdinLines: ['Hội An', 'xe đạp', 'cao lầu', '3', '40000'],
            expectedStdoutContains: [
              '=== NHẬT KÝ MADLIBS DU LỊCH ===',
              'Chuyến đi: Khám phá Hội An bằng xe đạp.',
            ],
          },
        ],
      },
      {
        id: 'm01-p01-step-4',
        titleVi: 'Milestone 4: In kỷ lục ẩm thực & tổng thiệt hại',
        instructionVi:
          'Hoàn thiện dự án bằng 2 lệnh `print(f"...")`: `Kỷ lục ẩm thực: Ăn hết {so_to} phần {mon_dac_san}!` và `Tổng thiệt hại: {tong_chi_phi} VNĐ`.',
        syntaxTipVi: 'Giữ nguyên dấu `!` cuối dòng kỷ lục và chữ `VNĐ` cuối dòng tổng.',
        focusMarker: '# Milestone 4: In Kỷ lục ẩm thực và Tổng thiệt hại',
        scaffoldAppendCode: `# Milestone 4: In Kỷ lục ẩm thực và Tổng thiệt hại\n`,
        hintVi: 'Viết:\n`print(f"Kỷ lục ẩm thực: Ăn hết {so_to} phần {mon_dac_san}!")`\n`print(f"Tổng thiệt hại: {tong_chi_phi} VNĐ")`',
        solutionSnippet: `dia_danh = input()\nphuong_tien = input()\nmon_dac_san = input()\nso_to = int(input())\ngia_moi_to = int(input())\ntong_chi_phi = so_to * gia_moi_to\nprint("=== NHẬT KÝ MADLIBS DU LỊCH ===")\nprint(f"Chuyến đi: Khám phá {dia_danh} bằng {phuong_tien}.")\nprint(f"Kỷ lục ẩm thực: Ăn hết {so_to} phần {mon_dac_san}!")\nprint(f"Tổng thiệt hại: {tong_chi_phi} VNĐ")\n`,
        astRules: { mustUseNodes: ['Assign', 'Call', 'JoinedStr', 'BinOp'] },
        testCases: [
          {
            id: 'gs-p01-4',
            descriptionVi: 'Xuất đầy đủ 4 dòng Nhật ký Madlibs hoàn chỉnh',
            isHidden: false,
            stdinLines: ['Hội An', 'xe đạp', 'cao lầu', '3', '40000'],
            expectedStdoutContains: [
              '=== NHẬT KÝ MADLIBS DU LỊCH ===',
              'Chuyến đi: Khám phá Hội An bằng xe đạp.',
              'Kỷ lục ẩm thực: Ăn hết 3 phần cao lầu!',
              'Tổng thiệt hại: 120000 VNĐ',
            ],
          },
        ],
      },
    ],
  },
};

export default m01P01Madlibs;
