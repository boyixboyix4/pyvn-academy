import type { LessonSpec } from '../../../types/lesson';

export const m08L08DecoratorsBasics: LessonSpec = {
  id: 'm08-l08-decorators-basics',
  moduleId: 'm08-oop',
  order: 8,
  titleVi: 'Bộ trang trí hàm cơ bản (Function Decorators @decorator)',
  broCodeRef: {
    chapter: 57,
    topic: 'Decorators in Python',
  },
  estimatedMinutes: 15,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Hiểu bản chất của Decorator: một hàm nhận vào một hàm gốc và trả về một hàm bọc (wrapper) để mở rộng tính năng mà không sửa mã của hàm gốc.',
    'Viết hàm bọc def wrapper(*args, **kwargs): chuyển tiếp đối số và giá trị return của hàm gốc.',
    'Gắn cú pháp @ten_decorator lên phía trên định nghĩa hàm.',
  ],
  conceptMarkdownVi: `### 1. Decorator (\`@ten_decorator\`) là gì?

Ở các bài trước, bạn đã dùng các Decorator có sẵn như \`@dataclass\`, \`@staticmethod\`, \`@classmethod\`, \`@property\`. Thực chất, **Decorator** là một hàm dùng để **"bọc" thêm tính năng trước và sau một hàm gốc** (như ghi nhật ký log, kiểm tra quyền, đo thời gian chạy) mà không cần chạm vào mã bên trong hàm gốc!

### 2. Mẫu khung chuẩn của một Decorator

Để một Decorator có thể bọc bất kỳ hàm nào (dù hàm đó có bao nhiêu tham số hay có \`return\` giá trị), ta dùng \`*args, **kwargs\` bên trong hàm con \`wrapper\`:

\`\`\`python
def ghi_nhat_ky(ham_goc):
    def wrapper(*args, **kwargs):
        print(f"[LOG] Bắt đầu gọi hàm: {ham_goc.__name__}")
        ket_qua = ham_goc(*args, **kwargs)
        print("[LOG] Hoàn tất!")
        return ket_qua
    return wrapper

@ghi_nhat_ky
def chuyen_khoan(nguoi_nhan: str, so_tien: int) -> str:
    return f"Đã chuyển {so_tien:,} VNĐ tới {nguoi_nhan}"
\`\`\``,
  predictQuiz: {
    code: `def boc_khung(ham):
    def wrapper(*args, **kwargs):
        kq = ham(*args, **kwargs)
        return f"*** {kq} ***"
    return wrapper

@boc_khung
def chao(ten: str) -> str:
    return f"Xin chào {ten}"

print(chao("Việt Nam"))`,
    options: [
      'Xin chào Việt Nam',
      '*** Xin chào Việt Nam ***',
      '*** Việt Nam ***',
      'None',
    ],
    correctIndex: 1,
    explanationVi:
      'Do hàm chao được gắn @boc_khung, khi gọi chao("Việt Nam") thực chất Python gọi hàm wrapper("Việt Nam"). Hàm wrapper lấy kết quả kq = "Xin chào Việt Nam" từ hàm gốc rồi bọc thêm "*** ... ***" trước khi return.',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết lệnh return wrapper ở cuối hàm decorator để hoàn thiện bộ trang trí ghi log.',
    blocks: [
      'def bao_ve_giao_dich(ham_goc):',
      '    def wrapper(*args, **kwargs):',
      '        print("[BẢO MẬT] Đang xác thực OTP...")',
      '        ket_qua = ham_goc(*args, **kwargs)',
      '        return ket_qua',
      '    return wrapper',
      '@bao_ve_giao_dich',
      'def thanh_toan(so_tien: int) -> str:',
      '    return f"Thanh toán thành công: {so_tien:,} VNĐ"',
    ],
    distractors: [],
    fadedBlanks: {
      5: 'return wrapper',
    },
  },
  codingChallenge: {
    promptVi: `Hệ thống cổng thanh toán **VNPay** cần một Decorator tự động ghi nhận nhật ký kiểm toán (Audit Log) mỗi khi hàm xử lý giao dịch được gọi. Hãy hoàn thiện chương trình theo 3 bước:

1. Định nghĩa Decorator **\`nhat_ky_kiem_toan(ham_goc)\`**:
   - Bên trong định nghĩa hàm con **\`wrapper(*args, **kwargs)\`**:
     - Bước 1: In \`[AUDIT] Kích hoạt hàm: <ham_goc.__name__>\`
     - Bước 2: Gọi \`ket_qua = ham_goc(*args, **kwargs)\`.
     - Bước 3: In \`[AUDIT] Giao dịch hoàn tất!\`
     - Bước 4: \`return ket_qua\`.
   - Hàm \`nhat_ky_kiem_toan\` trả về \`return wrapper\`.
2. Gắn **\`@nhat_ky_kiem_toan\`** ngay phía trên hàm **\`xu_ly_thanh_toan(ma_don: str, so_tien: int) -> str\`**:
   - Hàm này chỉ \`return f"Đơn {ma_don}: Đã thu {so_tien:,} VNĐ"\`.
3. Đọc \`ma = input()\` và \`tien = int(input())\`, gọi \`thong_bao = xu_ly_thanh_toan(ma, tien)\` rồi in \`print(thong_bao)\`.`,
    starterFiles: {
      'main.py': `# Tự viết Function Decorator @nhat_ky_kiem_toan
# TODO 1: Định nghĩa decorator nhat_ky_kiem_toan(ham_goc) có hàm con wrapper(*args, **kwargs)

# TODO 2: Gắn @nhat_ky_kiem_toan lên hàm xu_ly_thanh_toan(ma_don: str, so_tien: int) -> str

# TODO 3: Đọc ma (str), tien (int), gọi xu_ly_thanh_toan(ma, tien) và in kết quả trả về
`,
    },
    solutionCode: `# Tự viết Function Decorator @nhat_ky_kiem_toan
def nhat_ky_kiem_toan(ham_goc):
    def wrapper(*args, **kwargs):
        print(f"[AUDIT] Kích hoạt hàm: {ham_goc.__name__}")
        ket_qua = ham_goc(*args, **kwargs)
        print("[AUDIT] Giao dịch hoàn tất!")
        return ket_qua

    return wrapper


@nhat_ky_kiem_toan
def xu_ly_thanh_toan(ma_don: str, so_tien: int) -> str:
    return f"Đơn {ma_don}: Đã thu {so_tien:,} VNĐ"


ma = input()
tien = int(input())
thong_bao = xu_ly_thanh_toan(ma, tien)
print(thong_bao)
`,
    progressiveHintsVi: [
      'Một decorator có 2 lệnh return ở 2 cấp thụt lề khác nhau: bên trong wrapper thì return ket_qua; còn ở cuối hàm nhat_ky_kiem_toan thì return wrapper (không có dấu ngoặc tròn sau wrapper!).',
      'Thuộc tính ham_goc.__name__ lấy tên chuỗi của hàm gốc được bọc (ví dụ "xu_ly_thanh_toan").',
      'Khung điền khuyết tham khảo:\ndef nhat_ky_kiem_toan(ham_goc):\n    def wrapper(*args, **kwargs):\n        print(f"[AUDIT] Kích hoạt hàm: {ham_goc.__name__}")\n        ket_qua = ham_goc(*args, **kwargs)\n        print("[AUDIT] Giao dịch hoàn tất!")\n        return ket_qua\n    return ...\n\n@nhat_ky_kiem_toan\ndef xu_ly_thanh_toan(ma_don: str, so_tien: int) -> str:\n    return f"Đơn {ma_don}: Đã thu {so_tien:,} VNĐ"\n\nma = input()\ntien = int(input())\nprint(xu_ly_thanh_toan(ma, tien))',
    ],
    astRules: {
      mustUseNodes: ['FunctionDef', 'Return', 'Assign', 'Call', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-decorated-payment-order',
        descriptionVi: 'Decorator tự động in 2 dòng [AUDIT] bao quanh lời gọi xu_ly_thanh_toan và trả về kết quả đúng',
        isHidden: false,
        stdinLines: ['VN2026-01', '450000'],
        expectedStdoutContains: [
          '[AUDIT] Kích hoạt hàm: xu_ly_thanh_toan\n[AUDIT] Giao dịch hoàn tất!\nĐơn VN2026-01: Đã thu 450,000 VNĐ',
        ],
      },
      {
        id: 'tc-02-zero-amount-payment-edge',
        descriptionVi: 'Trường hợp biên đơn hàng 0 VNĐ vẫn kích hoạt đầy đủ nhật ký kiểm toán',
        isHidden: false,
        stdinLines: ['KM-00', '0'],
        expectedStdoutContains: [
          '[AUDIT] Kích hoạt hàm: xu_ly_thanh_toan',
          '[AUDIT] Giao dịch hoàn tất!',
          'Đơn KM-00: Đã thu 0 VNĐ',
        ],
      },
      {
        id: 'tc-03-reusable-decorator-on-any-function',
        descriptionVi: 'Decorator nhat_ky_kiem_toan có thể bọc bất kỳ hàm nào khác và in đúng ham_goc.__name__',
        isHidden: false,
        stdinLines: ['HD-99', '1200000'],
        expectedStdoutContains: [
          'Đơn HD-99: Đã thu 1,200,000 VNĐ',
        ],
        pythonAssertCode: `assert "nhat_ky_kiem_toan" in ns and callable(ns["nhat_ky_kiem_toan"]), "Cần định nghĩa hàm decorator nhat_ky_kiem_toan."
def _ham_thu(x):
    return x * 2
boc = ns["nhat_ky_kiem_toan"](_ham_thu)
assert boc(21) == 42, "Hàm wrapper trong decorator phải return lại giá trị của hàm gốc."`,
      },
      {
        id: 'tc-04-verify-decorator-syntax-ast',
        descriptionVi: 'Xác thực hàm xu_ly_thanh_toan được gắn cú pháp @nhat_ky_kiem_toan trong AST',
        isHidden: false,
        stdinLines: ['VNP-88', '75000'],
        expectedStdoutContains: [
          'Đơn VNP-88: Đã thu 75,000 VNĐ',
        ],
        pythonAssertCode: `tree = ast.parse(user_source)
fn_nodes = [node for node in ast.walk(tree) if isinstance(node, ast.FunctionDef) and node.name == "xu_ly_thanh_toan"]
assert fn_nodes and len(fn_nodes[0].decorator_list) >= 1, "Hàm xu_ly_thanh_toan cần được gắn @nhat_ky_kiem_toan."`,
      },
      {
        id: 'tc-05-hidden-large-transaction',
        descriptionVi: 'Kiểm tra ẩn với giao dịch lớn 25,000,000 VNĐ',
        isHidden: true,
        stdinLines: ['VIP-2026', '25000000'],
        expectedStdoutContains: [
          '[AUDIT] Kích hoạt hàm: xu_ly_thanh_toan',
          'Đơn VIP-2026: Đã thu 25,000,000 VNĐ',
        ],
      },
    ],
  },
};

export default m08L08DecoratorsBasics;
