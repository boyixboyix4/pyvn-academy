import type { LessonSpec } from '../../../types/lesson';

export const m06L02DefaultKeywordArgs: LessonSpec = {
  id: 'm06-l02-default-keyword-args',
  moduleId: 'm06-functions-debugging',
  order: 2,
  titleVi: 'Tham số mặc định (Default) & Đối số từ khóa (Keyword Arguments)',
  broCodeRef: {
    chapter: 32,
    topic: 'Default arguments and keyword arguments',
  },
  estimatedMinutes: 15,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Khai báo tham số mặc định trong định nghĩa hàm và tuân thủ quy tắc: tham số có giá trị mặc định luôn đứng SAU tham số bắt buộc.',
    'Truyền đối số theo tên từ khóa (keyword arguments) khi gọi hàm để tăng độ rõ ràng và không phụ thuộc thứ tự.',
    'Kết hợp đối số vị trí (positional) đứng trước và đối số từ khóa (keyword) đứng sau trong lời gọi hàm.',
  ],
  conceptMarkdownVi: `### 1. Tham số mặc định (Default Arguments)

Khi định nghĩa hàm, bạn có thể gán sẵn giá trị mặc định cho các tham số ít thay đổi (ví dụ: thuế VAT mặc định là \`0.08\`). Nếu người gọi không truyền tham số đó, Python tự động dùng giá trị mặc định.

> **Quy tắc cú pháp bắt buộc:** Mọi tham số có giá trị mặc định **phải đứng sau** các tham số bắt buộc (không có mặc định). Nếu viết \`def tinh_gia(thue=0.08, gia_goc):\` sẽ gặp lỗi \`SyntaxError\`!

### 2. Đối số từ khóa (Keyword Arguments)

Khi gọi hàm, bạn có thể chỉ định rõ \`ten_tham_so=gia_tri\`. Các đối số từ khóa có thể đổi thứ tự cho nhau, miễn là chúng đứng **sau** các đối số vị trí:

\`\`\`python
def dat_ca_phe(ten_mon: str, co_ly: str = "M", duong: int = 100) -> str:
    return f"{ten_mon} (Cỡ {co_ly} - {duong}% đường)"

print(dat_ca_phe("Bạc xỉu"))                        # Dùng cả 2 mặc định
print(dat_ca_phe("Cà phê đen", duong=50, co_ly="L")) # Truyền keyword args
\`\`\``,
  predictQuiz: {
    code: `def tinh_ve(gia_goc, giam_gia=10000, phu_thu=5000):
    return gia_goc - giam_gia + phu_thu

print(tinh_ve(100000, phu_thu=20000))`,
    options: [
      '110000',
      '85000',
      '105000',
      '95000',
    ],
    correctIndex: 0,
    explanationVi:
      'gia_goc nhận 100000 theo vị trí. Tham số giam_gia không được truyền nên giữ giá trị mặc định 10000. Tham số phu_thu được truyền theo tên từ khóa phu_thu=20000 ghi đè mặc định 5000. Kết quả: 100000 - 10000 + 20000 = 110000.',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết tham số mặc định thue=0.08 trong định nghĩa hàm tính giá sau thuế.',
    blocks: [
      'def tinh_sau_thue(tien_hang, giam_gia=0, thue=0.08):',
      '    sau_giam = tien_hang - giam_gia',
      '    return round(sau_giam * (1 + thue))',
      'goc = int(input())',
      'print("Mặc định:", tinh_sau_thue(goc))',
      'print("Ưu đãi:", tinh_sau_thue(goc, thue=0.05, giam_gia=20000))',
    ],
    distractors: [],
    fadedBlanks: {
      0: 'thue=0.08):',
    },
  },
  codingChallenge: {
    promptVi: `Hệ thống pha chế tự động của **Tiệm Trà Sữa GongCha Việt** cần một hàm tạo phiếu pha chế linh hoạt. Hãy hoàn thiện chương trình theo 3 bước:

1. Định nghĩa hàm **\`tao_phieu_pha_che(ten_mon, co_ly="M", muc_da=100, muc_duong=70)\`**:
   - Tham số \`ten_mon\` là bắt buộc; 3 tham số sau có giá trị mặc định lần lượt là \`"M"\`, \`100\`, \`70\`.
   - Hàm **\`return\`** chuỗi định dạng:
     \`f"{ten_mon} | Cỡ {co_ly} | Đá {muc_da}% | Đường {muc_duong}%"\`
2. Đọc tên món \`mon_khach = input()\` và mức đường tùy chỉnh \`duong_khach = int(input())\`.
3. In ra đúng 2 dòng:
   - Dòng 1 (Gọi hàm chỉ truyền \`mon_khach\`, dùng toàn bộ tham số mặc định):
     \`Phiếu chuẩn: <tao_phieu_pha_che(mon_khach)>\`
   - Dòng 2 (Gọi hàm truyền \`mon_khach\` kèm **keyword arguments** \`muc_duong=duong_khach\` và \`co_ly="L"\`):
     \`Phiếu tùy chỉnh: <tao_phieu_pha_che(mon_khach, muc_duong=duong_khach, co_ly="L")>\``,
    starterFiles: {
      'main.py': `# Hệ thống tạo phiếu pha chế Tiệm Trà Sữa
# TODO 1: Định nghĩa hàm tao_phieu_pha_che(ten_mon, co_ly="M", muc_da=100, muc_duong=70)

# TODO 2: Đọc mon_khach (str) và duong_khach (int) từ input()

# TODO 3: In dòng "Phiếu chuẩn: ..." và "Phiếu tùy chỉnh: ..." (dùng keyword arguments)
`,
    },
    solutionCode: `# Hệ thống tạo phiếu pha chế Tiệm Trà Sữa
def tao_phieu_pha_che(
    ten_mon: str,
    co_ly: str = "M",
    muc_da: int = 100,
    muc_duong: int = 70,
) -> str:
    return f"{ten_mon} | Cỡ {co_ly} | Đá {muc_da}% | Đường {muc_duong}%"


mon_khach = input()
duong_khach = int(input())

print(f"Phiếu chuẩn: {tao_phieu_pha_che(mon_khach)}")
print(
    f"Phiếu tùy chỉnh: {tao_phieu_pha_che(mon_khach, muc_duong=duong_khach, co_ly='L')}"
)
`,
    progressiveHintsVi: [
      'Trong dòng def tao_phieu_pha_che(ten_mon, co_ly="M", muc_da=100, muc_duong=70):, đặt tham số bắt buộc ten_mon đầu tiên rồi đến 3 tham số có giá trị mặc định.',
      'Ở dòng in thứ hai, truyền đối số từ khóa muc_duong=duong_khach và co_ly="L" để giữ nguyên muc_da=100 mặc định mà không cần truyền lại muc_da.',
      'Khung điền khuyết tham khảo:\ndef tao_phieu_pha_che(ten_mon, co_ly="M", muc_da=100, muc_duong=70):\n    return f"{ten_mon} | Cỡ {co_ly} | Đá {muc_da}% | Đường {muc_duong}%"\n\nmon_khach = input()\nduong_khach = int(input())\n\nprint(f"Phiếu chuẩn: {tao_phieu_pha_che(mon_khach)}")\nprint(f"Phiếu tùy chỉnh: {tao_phieu_pha_che(mon_khach, muc_duong=..., co_ly=...)}")',
    ],
    astRules: {
      mustUseNodes: ['FunctionDef', 'Return', 'Assign', 'Call', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-standard-and-custom-oolong',
        descriptionVi: 'Tạo đúng phiếu chuẩn (Cỡ M, Đá 100%, Đường 70%) và phiếu tùy chỉnh (Cỡ L, Đường 50%)',
        isHidden: false,
        stdinLines: ['Trà Ô Long Kem Sữa', '50'],
        expectedStdoutContains: [
          'Phiếu chuẩn: Trà Ô Long Kem Sữa | Cỡ M | Đá 100% | Đường 70%',
          'Phiếu tùy chỉnh: Trà Ô Long Kem Sữa | Cỡ L | Đá 100% | Đường 50%',
        ],
      },
      {
        id: 'tc-02-zero-sugar-edge',
        descriptionVi: 'Trường hợp biên khách chọn 0% đường cho món Hồng Trà Trân Châu',
        isHidden: false,
        stdinLines: ['Hồng Trà Trân Châu', '0'],
        expectedStdoutContains: [
          'Phiếu chuẩn: Hồng Trà Trân Châu | Cỡ M | Đá 100% | Đường 70%',
          'Phiếu tùy chỉnh: Hồng Trà Trân Châu | Cỡ L | Đá 100% | Đường 0%',
        ],
      },
      {
        id: 'tc-03-full-sugar-100',
        descriptionVi: 'Khách chọn 100% đường cho món Trà Xanh Đào',
        isHidden: false,
        stdinLines: ['Trà Xanh Đào', '100'],
        expectedStdoutContains: [
          'Phiếu tùy chỉnh: Trà Xanh Đào | Cỡ L | Đá 100% | Đường 100%',
        ],
      },
      {
        id: 'tc-04-direct-keyword-call-test',
        descriptionVi: 'Kiểm tra gọi trực tiếp hàm tao_phieu_pha_che với các tổ hợp keyword arguments khác nhau',
        isHidden: false,
        stdinLines: ['Sữa Tươi Trân Châu Đường Đen', '30'],
        expectedStdoutContains: [
          'Phiếu tùy chỉnh: Sữa Tươi Trân Châu Đường Đen | Cỡ L | Đá 100% | Đường 30%',
        ],
        pythonAssertCode: `fn = ns["tao_phieu_pha_che"]
assert fn("Trà Đào", muc_da=50) == "Trà Đào | Cỡ M | Đá 50% | Đường 70%", "Hàm chưa xử lý đúng khi chỉ truyền keyword argument muc_da=50."`,
      },
      {
        id: 'tc-05-hidden-verify-defaults-and-keywords-ast',
        descriptionVi: 'Kiểm tra ẩn xác thực định nghĩa 3 tham số mặc định và dùng keyword arguments khi gọi hàm',
        isHidden: true,
        stdinLines: ['Trà Bí Đao', '30'],
        expectedStdoutContains: [
          'Phiếu chuẩn: Trà Bí Đao | Cỡ M | Đá 100% | Đường 70%',
        ],
        pythonAssertCode: `tree = ast.parse(user_source)
fn_defs = [node for node in ast.walk(tree) if isinstance(node, ast.FunctionDef) and node.name == "tao_phieu_pha_che"]
assert fn_defs and len(fn_defs[0].args.defaults) == 3, "Hàm tao_phieu_pha_che phải có đúng 3 tham số mặc định."
has_kw_call = any(
    isinstance(node, ast.Call)
    and isinstance(node.func, ast.Name)
    and node.func.id == "tao_phieu_pha_che"
    and len(node.keywords) >= 2
    for node in ast.walk(tree)
)
assert has_kw_call, "Hãy truyền đối số từ khóa (muc_duong=..., co_ly=...) ở lần gọi hàm thứ hai."`,
      },
    ],
  },
};

export default m06L02DefaultKeywordArgs;
