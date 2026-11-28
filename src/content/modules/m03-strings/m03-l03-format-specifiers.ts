import type { LessonSpec } from '../../../types/lesson';

export const m03L03FormatSpecifiers: LessonSpec = {
  id: 'm03-l03-format-specifiers',
  moduleId: 'm03-strings',
  order: 3,
  titleVi: 'Format Specifiers & Định dạng f-string nâng cao',
  broCodeRef: {
    chapter: 15,
    topic: 'Format specifiers in Python f-strings',
  },
  estimatedMinutes: 15,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Sử dụng cú pháp {giá_trị:định_dạng} trong f-string để kiểm soát cách hiển thị con số và văn bản.',
    'Định dạng số tiền có dấu phẩy phân cách hàng nghìn (,:,.0f), số thực cố định chữ số thập phân (.2f), tỷ lệ phần trăm (.2%) và số nguyên đệm số 0 (04d).',
    'Kết hợp biểu thức và dấu nháy lồng nhau chuẩn PEP 701 bên trong f-string.',
  ],
  conceptMarkdownVi: `### 1. Bộ chỉ định định dạng (Format Specifiers) trong \`f-string\`

Bên trong ngoặc nhọn của \`f-string\`, bạn có thể thêm dấu hai chấm \`:<quy_tắc>\` ngay sau biểu thức (\`f"{gia_tri:quy_tac}"\`) để định dạng đầu ra chuyên nghiệp mà không làm thay đổi giá trị gốc của biến:

- **\`{so:.2f}\`:** Làm tròn và luôn hiển thị đúng **2 chữ số thập phân** (ví dụ: \`3.5\` $\\rightarrow$ \`3.50\`).
- **\`{tien:,.0f}\` hoặc \`{tien:,}\`:** Chèn **dấu phẩy \`,\` ngăn cách hàng nghìn** (ví dụ: \`1250000\` $\\rightarrow$ \`1,250,000\`).
- **\`{ma_so:04d}\`:** Đệm chữ số \`0\` vào bên trái số nguyên cho đủ **4 chữ số** (ví dụ: \`42\` $\\rightarrow$ \`0042\`).
- **\`{ty_le:.2%}\`:** Nhân với \`100\` và gắn ký hiệu \`%\` kèm 2 chữ số lẻ (ví dụ: \`0.075\` $\\rightarrow$ \`7.50%\`).
- **\`{ten:<12}\` / \`{ten:>12}\`:** Căn lề trái / phải trong độ rộng 12 ký tự.

\`\`\`python
ma_hd = 18
tong_tien = 2450000
thue_vat = 0.08

print(f"Hóa đơn: #{ma_hd:04d}")
print(f"Tổng tiền: {tong_tien:,.0f} VNĐ (VAT: {thue_vat:.1%})")
\`\`\``,
  predictQuiz: {
    code: `so_thu_tu = 7
gia_ve = 150000
print(f"Mã #{so_thu_tu:03d} - Giá: {gia_ve:,}đ")`,
    options: [
      'Mã #007 - Giá: 150,000đ',
      'Mã #700 - Giá: 150,000đ',
      'Mã #007 - Giá: 150000.0đ',
      'Mã #3d - Giá: 150,000đ',
    ],
    correctIndex: 0,
    explanationVi:
      'Quy tắc :03d đệm số 0 bên trái số nguyên 7 cho đủ 3 chữ số thành "007". Quy tắc :, tự động chèn dấu phẩy ngăn cách hàng nghìn vào 150000 thành "150,000".',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các dòng mã sau để đọc mã đơn hàng, tổng tiền và điểm trung bình, sau đó in phiếu báo cáo định dạng chuẩn với :04d, :,.0f và :.2f.',
    blocks: [
      'ma_don = int(input())',
      'tong_tien = float(input())',
      'diem_danh_gia = float(input())',
      'print(f"Đơn hàng: #{ma_don:04d}")',
      'print(f"Thanh toán: {tong_tien:,.0f} VNĐ | Điểm: {diem_danh_gia:.2f}/5.00")',
    ],
    distractors: [],
  },
  codingChallenge: {
    promptVi: `Hệ thống in sao kê thanh toán của **Siêu Thị Co.opMart** đọc 3 dòng dữ liệu từ \`input()\`:
1. \`so_hoa_don\` (kiểu \`int\`): Số thứ tự hóa đơn — đọc bằng \`int(input())\`.
2. \`tong_tien\` (kiểu \`float\`): Tổng số tiền thanh toán (VNĐ) — đọc bằng \`float(input())\`.
3. \`ty_le_giam\` (kiểu \`float\`): Tỷ lệ chiết khấu dạng số thập phân (ví dụ \`0.075\` tương ứng \`7.50%\`) — đọc bằng \`float(input())\`.

Hãy sử dụng **Format Specifiers** bên trong \`f-string\` để in ra đúng 3 dòng:
1. Dòng 1: \`Số hóa đơn: #<so_hoa_don định dạng 4 chữ số đệm số 0 :04d>\` *(ví dụ: \`Số hóa đơn: #0042\`)*
2. Dòng 2: \`Tổng thanh toán: <tong_tien có dấu phẩy hàng nghìn và 0 chữ số lẻ :,.0f> VNĐ\` *(ví dụ: \`Tổng thanh toán: 1,250,000 VNĐ\`)*
3. Dòng 3: \`Chiết khấu thành viên: <ty_le_giam định dạng phần trăm 2 chữ số lẻ :.2%>\` *(ví dụ: \`Chiết khấu thành viên: 7.50%\`)*`,
    starterFiles: {
      'main.py': `# Sao kê thanh toán Siêu Thị Co.opMart
so_hoa_don = int(input())
tong_tien = float(input())
ty_le_giam = float(input())

# TODO 1: In "Số hóa đơn: #..." với format specifier :04d

# TODO 2: In "Tổng thanh toán: ... VNĐ" với format specifier :,.0f

# TODO 3: In "Chiết khấu thành viên: ..." với format specifier :.2%
`,
    },
    solutionCode: `# Sao kê thanh toán Siêu Thị Co.opMart
so_hoa_don = int(input())
tong_tien = float(input())
ty_le_giam = float(input())

print(f"Số hóa đơn: #{so_hoa_don:04d}")
print(f"Tổng thanh toán: {tong_tien:,.0f} VNĐ")
print(f"Chiết khấu thành viên: {ty_le_giam:.2%}")
`,
    progressiveHintsVi: [
      'Đặt ký hiệu định dạng ngay sau dấu hai chấm : bên trong ngoặc nhọn {...} của f-string, ví dụ f"#{so_hoa_don:04d}".',
      'Để vừa có dấu phẩy ngăn cách hàng nghìn vừa không hiển thị phần thập phân cho số float, hãy dùng :,.0f. Để đổi 0.075 thành 7.50%, hãy dùng :.2%.',
      'Khung điền khuyết tham khảo:\nso_hoa_don = int(input())\ntong_tien = float(input())\nty_le_giam = float(input())\n\nprint(f"Số hóa đơn: #{so_hoa_don:...}")\nprint(f"Tổng thanh toán: {tong_tien:...} VNĐ")\nprint(f"Chiết khấu thành viên: {ty_le_giam:...}")',
    ],
    astRules: {
      mustUseNodes: ['Assign', 'Call', 'JoinedStr', 'FormattedValue'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-standard-receipt',
        descriptionVi: 'Định dạng đúng hóa đơn #0042, số tiền 1,250,000 VNĐ và chiết khấu 7.50%',
        isHidden: false,
        stdinLines: ['42', '1250000', '0.075'],
        expectedStdoutContains: [
          'Số hóa đơn: #0042',
          'Tổng thanh toán: 1,250,000 VNĐ',
          'Chiết khấu thành viên: 7.50%',
        ],
      },
      {
        id: 'tc-02-single-digit-invoice',
        descriptionVi: 'Hóa đơn số 5 được đệm thành #0005 với tổng tiền 85,000 VNĐ',
        isHidden: false,
        stdinLines: ['5', '85000', '0.05'],
        expectedStdoutContains: [
          'Số hóa đơn: #0005',
          'Tổng thanh toán: 85,000 VNĐ',
          'Chiết khấu thành viên: 5.00%',
        ],
      },
      {
        id: 'tc-03-zero-discount-edge',
        descriptionVi: 'Trường hợp biên chiết khấu bằng 0 hiển thị đúng 0.00% và hóa đơn 4 chữ số #1024',
        isHidden: false,
        stdinLines: ['1024', '9500', '0'],
        expectedStdoutContains: [
          'Số hóa đơn: #1024',
          'Tổng thanh toán: 9,500 VNĐ',
          'Chiết khấu thành viên: 0.00%',
        ],
      },
      {
        id: 'tc-04-large-amount-rounding',
        descriptionVi: 'Định dạng số tiền hàng chục triệu có phần lẻ 15,750,000.4 VNĐ thành 15,750,000 VNĐ',
        isHidden: false,
        stdinLines: ['199', '15750000.4', '0.125'],
        expectedStdoutContains: [
          'Số hóa đơn: #0199',
          'Tổng thanh toán: 15,750,000 VNĐ',
          'Chiết khấu thành viên: 12.50%',
        ],
      },
      {
        id: 'tc-05-hidden-verify-format-spec-ast',
        descriptionVi: 'Kiểm tra ẩn xác thực sử dụng format_spec bên trong ast.FormattedValue của f-string',
        isHidden: true,
        stdinLines: ['88', '3400000', '0.1'],
        expectedStdoutContains: [
          'Số hóa đơn: #0088',
          'Tổng thanh toán: 3,400,000 VNĐ',
          'Chiết khấu thành viên: 10.00%',
        ],
        pythonAssertCode: `tree = ast.parse(user_source)
formatted_with_spec = [
    node for node in ast.walk(tree)
    if isinstance(node, ast.FormattedValue) and node.format_spec is not None
]
assert len(formatted_with_spec) >= 3, "Cần sử dụng Format Specifiers (:04d, :,.0f, :.2%) bên trong ngoặc nhọn {...} của f-string."`,
      },
    ],
  },
};

export default m03L03FormatSpecifiers;
