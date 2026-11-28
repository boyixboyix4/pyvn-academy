import type { LessonSpec } from '../../../types/lesson';

export const m05L05MembershipOperators: LessonSpec = {
  id: 'm05-l05-membership-operators',
  moduleId: 'm05-data-structures',
  order: 5,
  titleVi: 'Toán tử kiểm tra thành viên (in / not in)',
  broCodeRef: {
    chapter: 36,
    topic: 'Membership operators (in, not in) in Python',
  },
  estimatedMinutes: 12,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Sử dụng toán tử in và not in để kiểm tra sự tồn tại của phần tử trong chuỗi (str), danh sách (list), tập hợp (set) và từ điển (dict).',
    'Hiểu cơ chế mặc định khi dùng in trên dict: Python kiểm tra trong tập hợp KHÓA (keys) chứ không phải giá trị (values).',
    'Ứng dụng tập hợp set kết hợp in / not in để tra cứu danh sách cấm hoặc danh sách hợp lệ nhanh chóng.',
  ],
  conceptMarkdownVi: `### 1. Hai toán tử thành viên: \`in\` và \`not in\`

Để kiểm tra xem một giá trị có nằm trong một chuỗi hay cấu trúc dữ liệu hay không, ta dùng:
- **\`x in tap_hop\`:** Trả về \`True\` nếu tìm thấy \`x\`, ngược lại \`False\`.
- **\`x not in tap_hop\`:** Trả về \`True\` nếu **không** có \`x\`, ngược lại \`False\`.

### 2. Đặc điểm trên từng kiểu dữ liệu
- **Trên \`str\`:** Kiểm tra chuỗi con (\`"Python" in "Học Python 3.14"\` $\\rightarrow$ \`True\`).
- **Trên \`list\`, \`tuple\`, \`set\`:** Kiểm tra phần tử có mặt trong tập hợp hay không (kiểm tra trên \`set\` có tốc độ cực nhanh).
- **Trên \`dict\` (Lưu ý quan trọng):** \`k in tu_dien\` mặc định chỉ kiểm tra xem \`k\` có phải là **khóa (\`key\`)** hay không! Muốn kiểm tra trong giá trị phải viết \`v in tu_dien.values()\`.

\`\`\`python
ma_hop_le = {"FREESHIP", "GIAM20K", "BANMOI"}
danh_sach_khoa = {"user_spam", "bot_123"}

tai_khoan = input()
ma_nhap = input()

if tai_khoan not in danh_sach_khoa and ma_nhap in ma_hop_le:
    print("Áp dụng mã khuyến mãi thành công!")
\`\`\``,
  predictQuiz: {
    code: `diem_so = {"An": 9, "Bình": 10}
print("An" in diem_so, 10 in diem_so)`,
    options: [
      'True True',
      'True False',
      'False True',
      'False False',
    ],
    correctIndex: 1,
    explanationVi:
      'Khi dùng toán tử in trực tiếp trên từ điển dict, Python chỉ kiểm tra trong danh sách các khóa (keys). "An" là khóa nên "An" in diem_so là True; còn 10 là giá trị (value) chứ không phải khóa nên 10 in diem_so trả về False.',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết toán tử not in để kiểm tra biển số xe không nằm trong danh sách vi phạm.',
    blocks: [
      'xe_vi_pham = {"51A-11111", "30E-99999"}',
      'bien_so = input()',
      'if bien_so not in xe_vi_pham:',
      '    print("Phương tiện đủ điều kiện qua trạm")',
      'else:',
      '    print("Cảnh báo: Phương tiện có biên bản phạt nguội!")',
    ],
    distractors: [],
    fadedBlanks: {
      2: 'not in xe_vi_pham:',
    },
  },
  codingChallenge: {
    promptVi: `Hệ thống kiểm soát vé và mã ưu đãi của **Sự Kiện Âm Nhạc Hồ Gươm** có sẵn hai cấu trúc dữ liệu:
- Tập hợp khách bị khóa tài khoản: \`danh_sach_chan = {"spam_01", "ao_99"}\`
- Từ điển mã giảm giá hợp lệ: \`bang_voucher = {"VIP50": 50000, "SV20": 20000}\`

Hãy viết chương trình thực hiện 4 bước:
1. Đọc 2 chuỗi từ \`input()\`:
   - \`ma_khach = input()\`
   - \`ma_voucher = input()\`
2. Dùng toán tử **\`in\`** hoặc **\`not in\`** kiểm tra \`ma_khach\`:
   - Nếu \`ma_khach in danh_sach_chan\`: In \`Từ chối: Tài khoản bị khóa!\`
3. Ngược lại (khi \`ma_khach not in danh_sach_chan\`), kiểm tra tiếp \`ma_voucher\` trên từ điển \`bang_voucher\`:
   - Nếu \`ma_voucher in bang_voucher\`: In \`Hợp lệ: Khách <ma_khach> được giảm <bang_voucher[ma_voucher]> VNĐ\`
   - Ngược lại (\`ma_voucher not in bang_voucher\`): In \`Thông báo: Khách <ma_khach> không dùng mã giảm giá hợp lệ\``,
    starterFiles: {
      'main.py': `# Kiểm soát vé & voucher Sự Kiện Âm Nhạc Hồ Gươm
danh_sach_chan = {"spam_01", "ao_99"}
bang_voucher = {"VIP50": 50000, "SV20": 20000}

# TODO 1: Đọc ma_khach và ma_voucher từ input()

# TODO 2: Dùng toán tử in / not in kiểm tra danh_sach_chan và bang_voucher rồi in kết quả
`,
    },
    solutionCode: `# Kiểm soát vé & voucher Sự Kiện Âm Nhạc Hồ Gươm
danh_sach_chan = {"spam_01", "ao_99"}
bang_voucher = {"VIP50": 50000, "SV20": 20000}

ma_khach = input()
ma_voucher = input()

if ma_khach in danh_sach_chan:
    print("Từ chối: Tài khoản bị khóa!")
elif ma_voucher in bang_voucher:
    print(f"Hợp lệ: Khách {ma_khach} được giảm {bang_voucher[ma_voucher]} VNĐ")
else:
    print(f"Thông báo: Khách {ma_khach} không dùng mã giảm giá hợp lệ")
`,
    progressiveHintsVi: [
      'Kiểm tra ma_khach in danh_sach_chan ở nhánh if đầu tiên để chặn ngay các tài khoản bị khóa.',
      'Ở nhánh elif tiếp theo, dùng ma_voucher in bang_voucher để kiểm tra khóa trong từ điển trước khi truy cập bang_voucher[ma_voucher].',
      'Khung điền khuyết tham khảo:\nma_khach = input()\nma_voucher = input()\n\nif ma_khach in danh_sach_chan:\n    print("Từ chối: Tài khoản bị khóa!")\nelif ma_voucher ... bang_voucher:\n    print(f"Hợp lệ: Khách {ma_khach} được giảm {bang_voucher[ma_voucher]} VNĐ")\nelse:\n    print(f"Thông báo: Khách {ma_khach} không dùng mã giảm giá hợp lệ")',
    ],
    astRules: {
      mustUseNodes: ['Assign', 'Call', 'If', 'Compare', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-valid-customer-valid-vip50',
        descriptionVi: 'Khách hợp lệ "minh_ha" áp dụng mã "VIP50" được giảm 50000 VNĐ',
        isHidden: false,
        stdinLines: ['minh_ha', 'VIP50'],
        expectedStdoutContains: ['Hợp lệ: Khách minh_ha được giảm 50000 VNĐ'],
      },
      {
        id: 'tc-02-blocked-customer-spam01',
        descriptionVi: 'Tài khoản nằm trong danh_sach_chan ("spam_01") bị từ chối ngay cả khi có mã "VIP50"',
        isHidden: false,
        stdinLines: ['spam_01', 'VIP50'],
        expectedStdoutContains: ['Từ chối: Tài khoản bị khóa!'],
      },
      {
        id: 'tc-03-valid-customer-invalid-voucher',
        descriptionVi: 'Khách hợp lệ "tuan_anh" nhập mã không tồn tại ("GIAM100") nhận thông báo không hợp lệ',
        isHidden: false,
        stdinLines: ['tuan_anh', 'GIAM100'],
        expectedStdoutContains: [
          'Thông báo: Khách tuan_anh không dùng mã giảm giá hợp lệ',
        ],
      },
      {
        id: 'tc-04-valid-student-sv20',
        descriptionVi: 'Khách hợp lệ "sv_bach_khoa" dùng mã "SV20" được giảm 20000 VNĐ',
        isHidden: false,
        stdinLines: ['sv_bach_khoa', 'SV20'],
        expectedStdoutContains: ['Hợp lệ: Khách sv_bach_khoa được giảm 20000 VNĐ'],
      },
      {
        id: 'tc-05-hidden-verify-in-operator-ast',
        descriptionVi: 'Kiểm tra ẩn với tài khoản "ao_99" và xác thực dùng toán tử ast.In hoặc ast.NotIn',
        isHidden: true,
        stdinLines: ['ao_99', 'SV20'],
        expectedStdoutContains: ['Từ chối: Tài khoản bị khóa!'],
        pythonAssertCode: `tree = ast.parse(user_source)
cmp_ops = {
    type(op).__name__
    for node in ast.walk(tree)
    if isinstance(node, ast.Compare)
    for op in node.ops
}
assert "In" in cmp_ops or "NotIn" in cmp_ops, "Cần sử dụng toán tử thành viên in hoặc not in."`,
      },
    ],
  },
};

export default m05L05MembershipOperators;
