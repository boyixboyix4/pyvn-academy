import type { LessonSpec } from '../../../types/lesson';

export const m06P12CliBanking: LessonSpec = {
  id: 'm06-p12-cli-banking',
  moduleId: 'm06-functions-debugging',
  order: 9,
  titleVi: 'Dự án P12: Ứng dụng Ngân hàng CLI (Modular Banking Program)',
  broCodeRef: {
    chapter: 42,
    topic: 'Python banking program project',
  },
  estimatedMinutes: 25,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Thiết kế chương trình theo kiến trúc hướng hàm (Modular Functions): tách biệt hàm xem số dư, hàm nạp tiền, hàm rút tiền và vòng lặp điều phối giao dịch.',
    'Xác thực các điều kiện an toàn tài chính trong từng hàm: số tiền nạp/rút > 0 và không rút vượt quá số dư hiện có.',
    'Áp dụng Type Hints chuẩn Python 3.14 và trả về số dư mới qua return.',
  ],
  conceptMarkdownVi: `### Dự án thực chiến P12: Ứng dụng Ngân Hàng CLI (Modular Banking)

Trong một ứng dụng ngân hàng chuẩn mực, thay vì viết toàn bộ logic nạp/rút tiền rối rắm trong một vòng lặp \`while\` khổng lồ, ta chia chương trình thành các **hàm độc lập có Type Hints**:

1. **\`xem_so_du(so_du: int) -> None\`:**
   In \`f"Số dư hiện tại: {so_du:,} VNĐ"\`.
2. **\`nap_tien(so_du: int, so_tien: int) -> int\`:**
   - Nếu \`so_tien <= 0\`: In \`"Lỗi: Số tiền nạp phải lớn hơn 0!"\` và trả về \`so_du\` cũ.
   - Ngược lại: In \`f"Nạp thành công: +{so_tien:,} VNĐ"\` và trả về \`so_du + so_tien\`.
3. **\`rut_tien(so_du: int, so_tien: int) -> int\`:**
   - Nếu \`so_tien <= 0\`: In \`"Lỗi: Số tiền rút phải lớn hơn 0!"\` và trả về \`so_du\`.
   - Nếu \`so_tien > so_du\`: In \`"Lỗi: Số dư không đủ để thực hiện giao dịch!"\` và trả về \`so_du\`.
   - Ngược lại: In \`f"Rút thành công: -{so_tien:,} VNĐ"\` và trả về \`so_du - so_tien\`.
4. **Vòng lặp điều phối menu (\`"1"\`: Xem số dư, \`"2"\`: Nạp, \`"3"\`: Rút, \`"4"\`: Thoát).**`,
  predictQuiz: {
    code: `def rut_tien(so_du: int, tien_rut: int) -> int:
    if tien_rut > so_du:
        print("Không đủ số dư!")
        return so_du
    return so_du - tien_rut

du = 100000
du = rut_tien(du, 150000)
print(du)`,
    options: [
      '-50000',
      'Không đủ số dư!\n100000',
      'Không đủ số dư!\nNone',
      '100000',
    ],
    correctIndex: 1,
    explanationVi:
      'Vì tien_rut (150000) > so_du (100000), hàm in ra "Không đủ số dư!" rồi lập tức return so_du (100000) ban đầu. Biến du nhận lại giá trị 100000 và được in ở dòng cuối.',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết lệnh return so_du - so_tien cho hàm rút tiền ngân hàng an toàn.',
    blocks: [
      'def rut_tien(so_du: int, so_tien: int) -> int:',
      '    if so_tien <= 0:',
      '        print("Lỗi: Số tiền rút phải lớn hơn 0!")',
      '        return so_du',
      '    if so_tien > so_du:',
      '        print("Lỗi: Số dư không đủ để thực hiện giao dịch!")',
      '        return so_du',
      '    return so_du - so_tien',
    ],
    distractors: [],
    fadedBlanks: {
      7: 'so_du - so_tien',
    },
  },
  codingChallenge: {
    promptVi: `Hãy xây dựng **Dự án P12: Ứng dụng Ngân hàng CLI Vietcombank Mini** theo 4 mốc kiểm tra tuần tự (Milestones) sau:

### Milestone 1: Hoàn thiện hàm \`xem_so_du(so_du: int) -> None\`
- In dòng thông báo có định dạng dấu phẩy hàng nghìn \`,\`:
  \`Số dư hiện tại: <so_du:,> VNĐ\`

### Milestone 2: Hoàn thiện hàm \`nap_tien(so_du: int, so_tien: int) -> int\`
- Nếu \`so_tien <= 0\`: In \`Lỗi: Số tiền nạp phải lớn hơn 0!\` và \`return so_du\`.
- Ngược lại: In \`Nạp thành công: +<so_tien:,> VNĐ\` và \`return so_du + so_tien\`.

### Milestone 3: Hoàn thiện hàm \`rut_tien(so_du: int, so_tien: int) -> int\`
- Nếu \`so_tien <= 0\`: In \`Lỗi: Số tiền rút phải lớn hơn 0!\` và \`return so_du\`.
- Nếu \`so_tien > so_du\`: In \`Lỗi: Số dư không đủ để thực hiện giao dịch!\` và \`return so_du\`.
- Ngược lại: In \`Rút thành công: -<so_tien:,> VNĐ\` và \`return so_du - so_tien\`.

### Milestone 4: Vòng lặp điều phối giao dịch CLI
- Đọc số dư ban đầu \`so_du = int(input())\`.
- Dùng vòng lặp \`while True:\` đọc mã lệnh \`lenh = input().strip()\`:
  - \`"1"\` (Xem số dư): Gọi \`xem_so_du(so_du)\`.
  - \`"2"\` (Nạp tiền): Đọc \`tien = int(input())\` và cập nhật \`so_du = nap_tien(so_du, tien)\`.
  - \`"3"\` (Rút tiền): Đọc \`tien = int(input())\` và cập nhật \`so_du = rut_tien(so_du, tien)\`.
  - \`"4"\` (Thoát): In \`Cảm ơn quý khách! Số dư cuối kỳ: <so_du:,> VNĐ\` rồi \`break\`.`,
    starterFiles: {
      'main.py': `# Dự án P12: Ứng dụng Ngân hàng CLI (Modular Banking Program)
def xem_so_du(so_du: int) -> None:
    # TODO Milestone 1: In "Số dư hiện tại: <so_du:,> VNĐ"
    pass


def nap_tien(so_du: int, so_tien: int) -> int:
    # TODO Milestone 2: Kiểm tra so_tien <= 0, in thông báo và return số dư mới
    return so_du


def rut_tien(so_du: int, so_tien: int) -> int:
    # TODO Milestone 3: Kiểm tra so_tien <= 0, so_tien > so_du, in thông báo và return số dư mới
    return so_du


# TODO Milestone 4: Đọc so_du ban đầu và chạy vòng lặp while True xử lý các lệnh "1", "2", "3", "4"
`,
    },
    solutionCode: `# Dự án P12: Ứng dụng Ngân hàng CLI (Modular Banking Program)
def xem_so_du(so_du: int) -> None:
    print(f"Số dư hiện tại: {so_du:,} VNĐ")


def nap_tien(so_du: int, so_tien: int) -> int:
    if so_tien <= 0:
        print("Lỗi: Số tiền nạp phải lớn hơn 0!")
        return so_du
    print(f"Nạp thành công: +{so_tien:,} VNĐ")
    return so_du + so_tien


def rut_tien(so_du: int, so_tien: int) -> int:
    if so_tien <= 0:
        print("Lỗi: Số tiền rút phải lớn hơn 0!")
        return so_du
    if so_tien > so_du:
        print("Lỗi: Số dư không đủ để thực hiện giao dịch!")
        return so_du
    print(f"Rút thành công: -{so_tien:,} VNĐ")
    return so_du - so_tien


so_du = int(input())

while True:
    lenh = input().strip()
    match lenh:
        case "1":
            xem_so_du(so_du)
        case "2":
            tien = int(input())
            so_du = nap_tien(so_du, tien)
        case "3":
            tien = int(input())
            so_du = rut_tien(so_du, tien)
        case "4":
            print(f"Cảm ơn quý khách! Số dư cuối kỳ: {so_du:,} VNĐ")
            break
`,
    progressiveHintsVi: [
      'Cả hai hàm nap_tien và rut_tien đều phải return số dư sau giao dịch (nếu giao dịch lỗi thì return lại so_du cũ). Ở vòng lặp chính, nhớ gán lại so_du = nap_tien(so_du, tien).',
      'Khi xử lý lệnh "2" và "3", chỉ đọc thêm dòng tien = int(input()) bên trong nhánh lệnh đó. Lệnh "1" gọi xem_so_du(so_du) và lệnh "4" thoát bằng break.',
      'Khung điền khuyết tham khảo:\ndef xem_so_du(so_du: int) -> None:\n    print(f"Số dư hiện tại: {so_du:,} VNĐ")\n\ndef nap_tien(so_du: int, so_tien: int) -> int:\n    if so_tien <= 0:\n        print("Lỗi: Số tiền nạp phải lớn hơn 0!")\n        return so_du\n    print(f"Nạp thành công: +{so_tien:,} VNĐ")\n    return so_du + ...\n\ndef rut_tien(so_du: int, so_tien: int) -> int:\n    if so_tien <= 0:\n        print("Lỗi: Số tiền rút phải lớn hơn 0!")\n        return so_du\n    if so_tien > so_du:\n        print("Lỗi: Số dư không đủ để thực hiện giao dịch!")\n        return so_du\n    print(f"Rút thành công: -{so_tien:,} VNĐ")\n    return so_du - ...\n\nso_du = int(input())\nwhile True:\n    lenh = input().strip()\n    ...',
    ],
    astRules: {
      mustUseNodes: ['FunctionDef', 'Return', 'While', 'If', 'Break', 'Assign', 'Call', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-deposit-withdraw-check-exit',
        descriptionVi: 'Milestone 1–4: Số dư 500,000 -> Nạp 300,000 -> Rút 200,000 -> Xem số dư (600,000) -> Thoát',
        isHidden: false,
        stdinLines: ['500000', '2', '300000', '3', '200000', '1', '4'],
        expectedStdoutContains: [
          'Nạp thành công: +300,000 VNĐ',
          'Rút thành công: -200,000 VNĐ',
          'Số dư hiện tại: 600,000 VNĐ',
          'Cảm ơn quý khách! Số dư cuối kỳ: 600,000 VNĐ',
        ],
      },
      {
        id: 'tc-02-insufficient-balance-guard',
        descriptionVi: 'Milestone 3: Chặn rút quá số dư (có 100,000 nhưng đòi rút 250,000) và giữ nguyên số dư',
        isHidden: false,
        stdinLines: ['100000', '3', '250000', '4'],
        expectedStdoutContains: [
          'Lỗi: Số dư không đủ để thực hiện giao dịch!',
          'Cảm ơn quý khách! Số dư cuối kỳ: 100,000 VNĐ',
        ],
      },
      {
        id: 'tc-03-negative-or-zero-deposit-withdraw',
        descriptionVi: 'Milestone 2 & 3 (Biên <= 0): Chặn nạp 0 VNĐ và rút -50,000 VNĐ',
        isHidden: false,
        stdinLines: ['200000', '2', '0', '3', '-50000', '4'],
        expectedStdoutContains: [
          'Lỗi: Số tiền nạp phải lớn hơn 0!',
          'Lỗi: Số tiền rút phải lớn hơn 0!',
          'Cảm ơn quý khách! Số dư cuối kỳ: 200,000 VNĐ',
        ],
      },
      {
        id: 'tc-04-withdraw-exact-zero-balance',
        descriptionVi: 'Trường hợp biên: rút toàn bộ 100% số dư hiện có về 0 VNĐ',
        isHidden: false,
        stdinLines: ['450000', '3', '450000', '1', '4'],
        expectedStdoutContains: [
          'Rút thành công: -450,000 VNĐ',
          'Số dư hiện tại: 0 VNĐ',
          'Cảm ơn quý khách! Số dư cuối kỳ: 0 VNĐ',
        ],
      },
      {
        id: 'tc-05-hidden-unit-test-banking-functions',
        descriptionVi: 'Kiểm tra ẩn gọi trực tiếp các hàm nap_tien và rut_tien',
        isHidden: true,
        stdinLines: ['0', '2', '1000000', '4'],
        expectedStdoutContains: [
          'Nạp thành công: +1,000,000 VNĐ',
          'Cảm ơn quý khách! Số dư cuối kỳ: 1,000,000 VNĐ',
        ],
        pythonAssertCode: `assert "nap_tien" in ns and "rut_tien" in ns, "Cần định nghĩa đủ các hàm nap_tien và rut_tien."
assert ns["nap_tien"](100, 50) == 150 and ns["rut_tien"](100, 120) == 100, "Hàm nap_tien hoặc rut_tien trả về số dư chưa đúng."`,
      },
    ],
  },
};

export default m06P12CliBanking;
