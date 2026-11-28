import type { LessonSpec } from '../../../types/lesson';

export const m10L04CodeQualityRuff: LessonSpec = {
  id: 'm10-l04-code-quality-ruff',
  moduleId: 'm10-async-api',
  order: 4,
  titleVi: 'Chuẩn hóa Mã sạch với Linter & Formatter ruff (Refactor PEP 8 & Type Hints)',
  broCodeRef: {
    chapter: 65,
    topic: 'Clean code, PEP 8, Type Hints and Ruff linter',
  },
  estimatedMinutes: 18,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Hiểu vai trò của bộ công cụ ruff (ruff check và ruff format) trong quy trình phát triển Python chuyên nghiệp năm 2026.',
    'Nhận diện và khắc phục triệt để bẫy tham số mặc định khả biến (Mutable Default Argument — mã lỗi Ruff B006: def f(ds=[])).',
    'Tái cấu trúc (Refactor) đoạn mã rối thành mã sạch đạt chuẩn PEP 8: đặt tên snake_case, so sánh is None / is not None (Ruff E711) và bổ sung đầy đủ Type Hints.',
  ],
  conceptMarkdownVi: `### 1. \`ruff\` — Trợ lý Kiểm tra & Định dạng Mã Siêu Tốc

Khi làm việc trong các dự án Python thực tế, mọi đoạn mã trước khi đưa lên GitHub đều được kiểm duyệt tự động bởi **\`ruff\`** (Linter & Formatter viết bằng Rust, nhanh gấp 100 lần công cụ cũ):
- **\`ruff check .\`**: Quét lỗi logic tiềm ẩn và vi phạm PEP 8.
- **\`ruff format .\`**: Tự động căn chỉnh khoảng trắng, dấu ngoặc và ngắt dòng.

### 2. Ba lỗi "Mã Bẩn" kinh điển mà \`ruff\` giúp bạn chặn đứng

1. **Bẫy tham số mặc định kiểu \`list\` / \`dict\` (Mã lỗi \`B006\`):**
   - **Sai:** \`def them_mon(mon: str, gio: list[str] = []) -> list[str]:\` — Danh sách \`[]\` chỉ được tạo **1 lần duy nhất** khi định nghĩa hàm, khiến mọi khách hàng bị dùng chung một giỏ hàng!
   - **Chuẩn \`ruff\`:** Dùng \`gio: list[str] | None = None\`, sau đó bên trong hàm viết \`if gio is None: gio = []\`.
2. **So sánh với \`None\` bằng \`==\` hoặc \`!=\` (Mã lỗi \`E711\`):**
   - Luôn viết **\`if x is None:\`** và **\`if x is not None:\`**.
3. **Đặt tên hàm/biến lộn xộn (\`N802\`) & Thiếu Type Hints:**
   - Luôn dùng \`snake_case\` cho hàm/biến và ghi rõ kiểu tham số + kiểu trả về \`-> ...\`.`,
  predictQuiz: {
    code: `def them_diem(d: int, ds: list[int] = []) -> list[int]:
    ds.append(d)
    return ds

lan_1 = them_diem(8)
lan_2 = them_diem(10)
print(lan_2)`,
    options: [
      '[10]',
      '[8, 10]',
      '[8]',
      'TypeError',
    ],
    correctIndex: 1,
    explanationVi:
      'Đây chính là bẫy Mutable Default Argument (Ruff B006): danh sách mặc định ds=[] được giữ lại giữa các lần gọi hàm! Lần 1 thêm 8 vào ds ([8]), lần 2 không truyền ds nên tiếp tục nối 10 vào chính danh sách đó tạo thành [8, 10].',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết điều kiện if gio_hang is None: để sửa lỗi tham số mặc định khả biến chuẩn Ruff B006.',
    blocks: [
      'def them_vao_gio(mon: str, gio_hang: list[str] | None = None) -> list[str]:',
      '    if gio_hang is None:',
      '        gio_hang = []',
      '    gio_hang.append(mon.strip())',
      '    return gio_hang',
    ],
    distractors: [],
    fadedBlanks: {
      1: 'if gio_hang is None:',
    },
  },
  codingChallenge: {
    promptVi: `Đoạn mã thu ngân của một thực tập sinh bị công cụ **\`ruff check\`** cảnh báo 3 lỗi nghiêm trọng: mắc bẫy tham số mặc định \`gio_hang=[]\` (\`B006\`), so sánh \`ma_giam_gia != None\` (\`E711\`) và thiếu hoàn toàn **Type Hints**. Hãy tái cấu trúc (Refactor) lại thành 2 hàm chuẩn mã sạch theo 3 bước:

1. Định nghĩa hàm **\`them_san_pham(ten_sp: str, gio_hang: list[str] | None = None) -> list[str]\`**:
   - Nếu \`gio_hang is None\`: khởi tạo danh sách mới \`gio_hang = []\`.
   - Chuẩn hóa \`ten_sach = ten_sp.strip()\`; nếu \`ten_sach\` khác rỗng thì \`gio_hang.append(ten_sach)\`.
   - Trả về \`return gio_hang\`.
2. Định nghĩa hàm **\`tinh_thanh_toan(don_gia: int, so_luong: int, ma_voucher: str | None = None) -> int\`**:
   - Tính \`tam_tinh = don_gia * so_luong\`.
   - Nếu \`ma_voucher is not None\` và \`ma_voucher.strip().upper() == "PYVN50"\`:
     - Trả về \`max(0, tam_tinh - 50000)\`.
   - Ngược lại: trả về \`tam_tinh\`.
3. Ở chương trình chính, đọc 4 dòng: \`ten_mon = input().strip()\`, \`gia = int(input())\`, \`sl = int(input())\`, \`ma_nhap = input().strip()\`.
   - Nếu \`ma_nhap.upper() == "NONE"\` thì gán \`voucher = None\`, ngược lại \`voucher = ma_nhap\`.
   - Gọi \`gio = them_san_pham(ten_mon)\` và \`tong = tinh_thanh_toan(gia, sl, voucher)\`, sau đó in ra đúng 2 dòng:
     - Dòng 1: \`Giỏ hàng sạch: <gio>\`
     - Dòng 2: \`Tổng thanh toán: <tong:,> VNĐ\``,
    starterFiles: {
      'main.py': `# Refactor mã bẩn thành mã sạch đạt chuẩn Ruff (B006, E711, PEP 8 & Type Hints)
# MÃ CŨ BỊ RUFF CẢNH BÁO:
# def them_san_pham(ten_sp, gio_hang=[]):  # Lỗi B006: Mutable default argument!
#     gio_hang.append(ten_sp.strip())
#     return gio_hang

# TODO 1: Viết lại hàm them_san_pham(ten_sp: str, gio_hang: list[str] | None = None) -> list[str]

# TODO 2: Viết hàm tinh_thanh_toan(don_gia: int, so_luong: int, ma_voucher: str | None = None) -> int

# TODO 3: Đọc ten_mon, gia, sl, ma_nhap và in 2 dòng kết quả
`,
    },
    solutionCode: `# Refactor mã bẩn thành mã sạch đạt chuẩn Ruff (B006, E711, PEP 8 & Type Hints)
def them_san_pham(
    ten_sp: str, gio_hang: list[str] | None = None
) -> list[str]:
    if gio_hang is None:
        gio_hang = []
    ten_sach = ten_sp.strip()
    if ten_sach:
        gio_hang.append(ten_sach)
    return gio_hang


def tinh_thanh_toan(
    don_gia: int, so_luong: int, ma_voucher: str | None = None
) -> int:
    tam_tinh = don_gia * so_luong
    if ma_voucher is not None and ma_voucher.strip().upper() == "PYVN50":
        return max(0, tam_tinh - 50000)
    return tam_tinh


ten_mon = input().strip()
gia = int(input())
sl = int(input())
ma_nhap = input().strip()

voucher = None if ma_nhap.upper() == "NONE" else ma_nhap
gio = them_san_pham(ten_mon)
tong = tinh_thanh_toan(gia, sl, voucher)

print(f"Giỏ hàng sạch: {gio}")
print(f"Tổng thanh toán: {tong:,} VNĐ")
`,
    progressiveHintsVi: [
      'Để tránh lỗi Ruff B006, chữ ký hàm phải đặt giá trị mặc định là None: def them_san_pham(ten_sp: str, gio_hang: list[str] | None = None) -> list[str]: rồi kiểm tra if gio_hang is None: gio_hang = [].',
      'Khi kiểm tra biến có phải None hay không (Ruff E711), hãy dùng toán tử định danh is None và is not None thay vì == None hay != None.',
      'Khung điền khuyết tham khảo:\ndef them_san_pham(ten_sp: str, gio_hang: list[str] | None = None) -> list[str]:\n    if gio_hang is None:\n        gio_hang = []\n    ten_sach = ten_sp.strip()\n    if ten_sach:\n        gio_hang.append(ten_sach)\n    return gio_hang\n\ndef tinh_thanh_toan(don_gia: int, so_luong: int, ma_voucher: str | None = None) -> int:\n    tam_tinh = don_gia * so_luong\n    if ma_voucher is not None and ma_voucher.strip().upper() == "PYVN50":\n        return max(0, tam_tinh - 50000)\n    return ...\n\nten_mon = input().strip()\ngia = int(input())\nsl = int(input())\nma_nhap = input().strip()\nvoucher = None if ma_nhap.upper() == "NONE" else ma_nhap\nprint(f"Giỏ hàng sạch: {them_san_pham(ten_mon)}")\nprint(f"Tổng thanh toán: {tinh_thanh_toan(gia, sl, voucher):,} VNĐ")',
    ],
    astRules: {
      mustUseNodes: ['FunctionDef', 'If', 'Return', 'Compare', 'Call', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-valid-voucher-pyvn50',
        descriptionVi: 'Áp mã voucher PYVN50 giảm 50,000 VNĐ cho đơn hàng 2 x 85,000 = 170,000 -> còn 120,000 VNĐ',
        isHidden: false,
        stdinLines: ['Chuột Không Dây', '85000', '2', 'PYVN50'],
        expectedStdoutContains: [
          "Giỏ hàng sạch: ['Chuột Không Dây']",
          'Tổng thanh toán: 120,000 VNĐ',
        ],
      },
      {
        id: 'tc-02-no-voucher-none',
        descriptionVi: 'Đơn hàng không dùng mã giảm giá ("NONE" -> voucher = None) giữ nguyên tổng tiền',
        isHidden: false,
        stdinLines: ['Bàn Phím Cơ', '450000', '1', 'NONE'],
        expectedStdoutContains: [
          "Giỏ hàng sạch: ['Bàn Phím Cơ']",
          'Tổng thanh toán: 450,000 VNĐ',
        ],
      },
      {
        id: 'tc-03-verify-no-mutable-default-bug-b006',
        descriptionVi: 'Kiểm chứng đã diệt tận gốc lỗi Ruff B006: gọi them_san_pham() nhiều lần không bị dính giỏ hàng cũ',
        isHidden: false,
        stdinLines: ['Tai Nghe Bluetooth', '300000', '1', 'MA_SAI'],
        expectedStdoutContains: [
          "Giỏ hàng sạch: ['Tai Nghe Bluetooth']",
          'Tổng thanh toán: 300,000 VNĐ',
        ],
        pythonAssertCode: `fn_them = ns["them_san_pham"]
g1 = fn_them("Món 1")
g2 = fn_them("Món 2")
assert g1 == ["Món 1"] and g2 == ["Món 2"], f"Lỗi Ruff B006: Hai lần gọi them_san_pham độc lập bị dùng chung list mặc định ({g2})!"`,
      },
      {
        id: 'tc-04-verify-type-hints-and-ast-cleanliness',
        descriptionVi: 'Kiểm tra AST cả 2 hàm có đầy đủ Type Hints và không dùng [] làm giá trị mặc định',
        isHidden: false,
        stdinLines: ['Cáp Sạc Nhanh', '30000', '1', 'pyvn50'],
        expectedStdoutContains: [
          "Giỏ hàng sạch: ['Cáp Sạc Nhanh']",
          'Tổng thanh toán: 0 VNĐ',
        ],
        pythonAssertCode: `tree = ast.parse(user_source)
fns = [n for n in ast.walk(tree) if isinstance(n, ast.FunctionDef) and n.name in ("them_san_pham", "tinh_thanh_toan")]
assert len(fns) == 2, "Cần định nghĩa đủ 2 hàm them_san_pham và tinh_thanh_toan."
for fn in fns:
    assert fn.returns is not None, f"Hàm {fn.name} cần có Type Hint cho kiểu trả về (-> ...)."
    for arg in fn.args.args:
        assert arg.annotation is not None, f"Tham số '{arg.arg}' của hàm {fn.name} cần có Type Hint."
    for default_val in fn.args.defaults:
        assert not isinstance(default_val, (ast.List, ast.Dict, ast.Set)), f"Ruff B006: Không dùng list/dict/set làm tham số mặc định trong hàm {fn.name}."`,
      },
      {
        id: 'tc-05-hidden-append-to-existing-cart',
        descriptionVi: 'Kiểm tra ẩn: truyền sẵn một giỏ hàng có dữ liệu vào them_san_pham()',
        isHidden: true,
        stdinLines: ['Giá Đỡ Laptop', '150000', '2', 'PYVN50'],
        expectedStdoutContains: [
          "Giỏ hàng sạch: ['Giá Đỡ Laptop']",
          'Tổng thanh toán: 250,000 VNĐ',
        ],
        pythonAssertCode: `gio_cu = ["Bút Cảm Ứng"]
kq = ns["them_san_pham"]("Bao Da", gio_cu)
assert kq == ["Bút Cảm Ứng", "Bao Da"], "Khi truyền gio_hang có sẵn, hàm phải nối thêm sản phẩm mới vào gio_hang đó."`,
      },
    ],
  },
};

export default m10L04CodeQualityRuff;
