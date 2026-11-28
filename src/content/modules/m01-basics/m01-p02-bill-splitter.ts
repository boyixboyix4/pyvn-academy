import type { LessonSpec } from '../../../types/lesson';

export const m01P02BillSplitter: LessonSpec = {
  id: 'm01-p02-bill-splitter',
  moduleId: 'm01-basics',
  order: 7,
  titleVi: 'Dự án P2: Ứng dụng Chia hóa đơn quán ăn (Bill Splitter)',
  broCodeRef: {
    chapter: 6,
    topic: 'Bill Splitter arithmetic and math project',
  },
  estimatedMinutes: 25,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Xây dựng công cụ chia hóa đơn thực tế kết hợp toàn bộ kiến thức Học phần M1: biến, ép kiểu, input(), f-string và thư viện math.',
    'Tính chính xác tiền tip/phí phục vụ theo tỷ lệ phần trăm và tổng giá trị hóa đơn.',
    'Sử dụng hàm math.ceil() để làm tròn lên số tiền mỗi người cần góp khi phép chia đầu người bị lẻ.',
  ],
  conceptMarkdownVi: `### Dự án thực chiến P2: Ứng dụng Chia Hóa Đơn (Bill Splitter)

Khi đi ăn lẩu, nướng hay uống cà phê theo nhóm, việc tính tổng tiền món ăn cộng thêm phí phục vụ (tiền tip theo \`%\`) rồi chia đều cho số người tham gia thường dễ nhầm lẫn — nhất là khi tổng tiền không chia hết cho số người.

### Ba công thức cốt lõi của ứng dụng Bill Splitter
1. **Tiền tip (phí phục vụ):**
   $$\\text{tien\\_tip} = \\text{round}\\left(\\text{tien\\_mon} \\times \\frac{\\text{phan\\_tram\\_tip}}{100}\\right)$$
2. **Tổng hóa đơn cần thanh toán:**
   $$\\text{tong\\_hoa\\_don} = \\text{tien\\_mon} + \\text{tien\\_tip}$$
3. **Số tiền mỗi người cần góp (làm tròn lên bằng \`math.ceil\`):**
   Nếu chia \`200000\` VNĐ cho \`3\` người, phép chia thực \`200000 / 3\` ra \`66666.666...\`. Ta dùng \`math.ceil(tong_hoa_don / so_nguoi)\` để làm tròn lên \`66667\` VNĐ, đảm bảo quỹ gom lại không bị thiếu tiền trả quán.

\`\`\`python
import math

tien_mon = int(input())
phan_tram_tip = int(input())
so_nguoi = int(input())

tien_tip = round(tien_mon * phan_tram_tip / 100)
tong_hoa_don = tien_mon + tien_tip
moi_nguoi_gop = math.ceil(tong_hoa_don / so_nguoi)

print(f"Tổng bill: {tong_hoa_don} VNĐ -> Mỗi người góp: {moi_nguoi_gop} VNĐ")
\`\`\``,
  predictQuiz: {
    code: `import math

tong_bill = 300000
tien_tip = round(tong_bill * (10 / 100))
moi_nguoi = math.ceil((tong_bill + tien_tip) / 4)
print(tien_tip, moi_nguoi)`,
    options: [
      '30000 82500',
      '30000.0 82500.0',
      '3000 75750',
      '30000 75000',
    ],
    correctIndex: 0,
    explanationVi:
      'Biểu thức 300000 * (10 / 100) cho kết quả 30000.0, hàm round() không truyền chữ số thập phân trả về số nguyên 30000. Tổng hóa đơn là 330000 chia cho 4 người được 82500.0, qua hàm math.ceil() trả về số nguyên 82500.',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các dòng mã sau để nhập thư viện math, đọc tiền món, phần trăm tip và số người, tính tiền tip và tổng cộng rồi in số tiền mỗi người cần đóng.',
    blocks: [
      'import math',
      'tien_mon = int(input())',
      'phan_tram_tip = int(input())',
      'so_nguoi = int(input())',
      'tien_tip = round(tien_mon * phan_tram_tip / 100)',
      'tong_cong = tien_mon + tien_tip',
      'print(f"Tổng: {tong_cong} VNĐ - Mỗi người: {math.ceil(tong_cong / so_nguoi)} VNĐ")',
    ],
    distractors: [],
  },
  codingChallenge: {
    promptVi: `Hãy xây dựng **Dự án P2: Ứng dụng Chia hóa đơn quán ăn (Bill Splitter)** theo 4 mốc tuần tự (Milestones) dưới đây:

### Milestone 1: Nhập thư viện \`math\` và đọc 4 thông số bàn ăn
Khai báo \`import math\` ở đầu chương trình và đọc lần lượt 4 dòng dữ liệu từ \`input()\`:
1. \`ten_nhom\` (kiểu \`str\`): Tên bàn hoặc tên nhóm bạn (ví dụ: \`"Bàn Lẩu Thái 05"\`).
2. \`tien_mon\` (kiểu \`int\`): Tổng tiền món ăn gốc (VNĐ) — ép kiểu bằng \`int(input())\`.
3. \`phan_tram_tip\` (kiểu \`int\`): Phần trăm tiền tip/phục vụ (ví dụ \`10\` là 10%) — ép kiểu bằng \`int(input())\`.
4. \`so_nguoi\` (kiểu \`int\`): Số người cùng chia hóa đơn — ép kiểu bằng \`int(input())\`.

### Milestone 2: Tính tiền tip và tổng hóa đơn
- Tính \`tien_tip = round(tien_mon * phan_tram_tip / 100)\`.
- Tính \`tong_hoa_don = tien_mon + tien_tip\`.

### Milestone 3: Tính số tiền mỗi người cần góp
- Dùng \`math.ceil()\` và phép chia thực \`/\` để làm tròn lên số tiền mỗi người:
  \`moi_nguoi_gop = math.ceil(tong_hoa_don / so_nguoi)\`

### Milestone 4: In phiếu chia hóa đơn 4 dòng bằng \`f-string\`
In ra đúng 4 dòng theo định dạng chuẩn sau:
- Dòng 1: \`=== PHIẾU CHIA HÓA ĐƠN: <ten_nhom> ===\`
- Dòng 2: \`Tiền món: <tien_mon> VNĐ | Tiền tip (<phan_tram_tip>%): <tien_tip> VNĐ\`
- Dòng 3: \`Tổng hóa đơn: <tong_hoa_don> VNĐ\`
- Dòng 4: \`Mỗi người cần góp (<so_nguoi> người): <moi_nguoi_gop> VNĐ\``,
    starterFiles: {
      'main.py': `# Dự án P2: Ứng dụng Chia hóa đơn quán ăn (Bill Splitter)

# TODO Milestone 1: Khai báo import math và đọc ten_nhom, tien_mon, phan_tram_tip, so_nguoi

# TODO Milestone 2: Tính tien_tip = round(tien_mon * phan_tram_tip / 100) và tong_hoa_don

# TODO Milestone 3: Tính moi_nguoi_gop = math.ceil(tong_hoa_don / so_nguoi)

# TODO Milestone 4: In 4 dòng phiếu chia hóa đơn bằng f-string
`,
    },
    solutionCode: `# Dự án P2: Ứng dụng Chia hóa đơn quán ăn (Bill Splitter)
import math

ten_nhom = input()
tien_mon = int(input())
phan_tram_tip = int(input())
so_nguoi = int(input())

tien_tip = round(tien_mon * phan_tram_tip / 100)
tong_hoa_don = tien_mon + tien_tip
moi_nguoi_gop = math.ceil(tong_hoa_don / so_nguoi)

print(f"=== PHIẾU CHIA HÓA ĐƠN: {ten_nhom} ===")
print(f"Tiền món: {tien_mon} VNĐ | Tiền tip ({phan_tram_tip}%): {tien_tip} VNĐ")
print(f"Tổng hóa đơn: {tong_hoa_don} VNĐ")
print(f"Mỗi người cần góp ({so_nguoi} người): {moi_nguoi_gop} VNĐ")
`,
    progressiveHintsVi: [
      'Ở Milestone 1, dòng đầu tiên (ten_nhom) giữ kiểu str, còn 3 dòng sau (tien_mon, phan_tram_tip, so_nguoi) cần bọc trong int(input()) để tính toán số học.',
      'Ở Milestone 2 và 3, dùng round(tien_mon * phan_tram_tip / 100) để lấy số nguyên cho tien_tip, cộng với tien_mon ra tong_hoa_don, rồi truyền tong_hoa_don / so_nguoi vào math.ceil().',
      'Khung điền khuyết tham khảo:\nimport math\n\nten_nhom = input()\ntien_mon = int(...)\nphan_tram_tip = int(...)\nso_nguoi = int(...)\n\ntien_tip = round(tien_mon * ... / 100)\ntong_hoa_don = tien_mon + ...\nmoi_nguoi_gop = math.ceil(... / so_nguoi)\n\nprint(f"=== PHIẾU CHIA HÓA ĐƠN: {...} ===")\nprint(f"Tiền món: {...} VNĐ | Tiền tip ({...}%): {...} VNĐ")\nprint(f"Tổng hóa đơn: {...} VNĐ")\nprint(f"Mỗi người cần góp ({...} người): {...} VNĐ")',
    ],
    astRules: {
      mustUseNodes: ['Import', 'Assign', 'Call', 'JoinedStr', 'BinOp'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-milestone-1-2-tip-and-total',
        descriptionVi: 'Milestone 1 & 2: Đọc thông tin Bàn Lẩu Thái 05 (400000 VNĐ, tip 10%) và tính đúng tiền tip (40000), tổng hóa đơn (440000)',
        isHidden: false,
        stdinLines: ['Bàn Lẩu Thái 05', '400000', '10', '4'],
        expectedStdoutContains: [
          'Tiền món: 400000 VNĐ | Tiền tip (10%): 40000 VNĐ',
          'Tổng hóa đơn: 440000 VNĐ',
        ],
        pythonAssertCode: `assert "tien_tip" in ns and ns["tien_tip"] == 40000, "Biến tien_tip phải bằng 40000."
assert "tong_hoa_don" in ns and ns["tong_hoa_don"] == 440000, "Biến tong_hoa_don phải bằng 440000."`,
      },
      {
        id: 'tc-02-milestone-3-4-even-split',
        descriptionVi: 'Milestone 3 & 4: In tiêu đề phiếu và chia đều 440000 VNĐ cho 4 người (110000 VNĐ/người)',
        isHidden: false,
        stdinLines: ['Bàn Lẩu Thái 05', '400000', '10', '4'],
        expectedStdoutContains: [
          '=== PHIẾU CHIA HÓA ĐƠN: Bàn Lẩu Thái 05 ===',
          'Mỗi người cần góp (4 người): 110000 VNĐ',
        ],
        pythonAssertCode: `assert "moi_nguoi_gop" in ns and ns["moi_nguoi_gop"] == 110000, "Biến moi_nguoi_gop phải bằng 110000."`,
      },
      {
        id: 'tc-03-odd-split-and-zero-tip',
        descriptionVi: 'Trường hợp biên: tip 0% và chia lẻ 200000 VNĐ cho 3 người làm tròn lên 66667 VNĐ bằng math.ceil()',
        isHidden: false,
        stdinLines: ['Nhóm Bạn Cấp 3', '200000', '0', '3'],
        expectedStdoutContains: [
          '=== PHIẾU CHIA HÓA ĐƠN: Nhóm Bạn Cấp 3 ===',
          'Tiền món: 200000 VNĐ | Tiền tip (0%): 0 VNĐ',
          'Tổng hóa đơn: 200000 VNĐ',
          'Mỗi người cần góp (3 người): 66667 VNĐ',
        ],
      },
      {
        id: 'tc-04-single-diner-edge',
        descriptionVi: 'Trường hợp biên: bàn 1 khách lẻ (150000 VNĐ, tip 8%) trả toàn bộ 162000 VNĐ',
        isHidden: false,
        stdinLines: ['Khách Lẻ Bàn 01', '150000', '8', '1'],
        expectedStdoutContains: [
          'Tiền món: 150000 VNĐ | Tiền tip (8%): 12000 VNĐ',
          'Tổng hóa đơn: 162000 VNĐ',
          'Mỗi người cần góp (1 người): 162000 VNĐ',
        ],
      },
      {
        id: 'tc-05-hidden-weekend-party',
        descriptionVi: 'Kiểm tra ẩn với bàn tiệc 7 người (1250000 VNĐ, tip 12%) và xác thực dùng math.ceil()',
        isHidden: true,
        stdinLines: ['Tiệc Cuối Tuần', '1250000', '12', '7'],
        expectedStdoutContains: [
          '=== PHIẾU CHIA HÓA ĐƠN: Tiệc Cuối Tuần ===',
          'Tiền món: 1250000 VNĐ | Tiền tip (12%): 150000 VNĐ',
          'Tổng hóa đơn: 1400000 VNĐ',
          'Mỗi người cần góp (7 người): 200000 VNĐ',
        ],
        pythonAssertCode: `tree = ast.parse(user_source)
has_ceil = any(
    isinstance(node, ast.Call)
    and isinstance(node.func, ast.Attribute)
    and node.func.attr == "ceil"
    for node in ast.walk(tree)
)
assert has_ceil, "Cần sử dụng hàm math.ceil() để làm tròn lên số tiền mỗi người cần góp."`,
      },
    ],
  },
};

export default m01P02BillSplitter;
