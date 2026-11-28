import type { LessonSpec } from '../../../types/lesson';

export const m06L03ArgsKwargs: LessonSpec = {
  id: 'm06-l03-args-kwargs',
  moduleId: 'm06-functions-debugging',
  order: 3,
  titleVi: 'Đối số biến thiên *args (tuple) & **kwargs (dict)',
  broCodeRef: {
    chapter: 34,
    topic: '*args and **kwargs in Python',
  },
  estimatedMinutes: 15,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Sử dụng *args trong định nghĩa hàm để gom số lượng đối số vị trí bất kỳ thành một bộ tuple.',
    'Sử dụng **kwargs để gom số lượng đối số từ khóa bất kỳ thành một từ điển dict.',
    'Kết hợp tham số thường, *args và **kwargs theo đúng thứ tự chuẩn của Python.',
  ],
  conceptMarkdownVi: `### 1. Gom đối số vị trí bất kỳ với \`*args\` (\`tuple\`)

Khi không biết trước người gọi sẽ truyền bao nhiêu con số hay món hàng vào hàm, ta đặt dấu sao \`*\` trước tên tham số (thường đặt là \`*args\` hoặc \`*ds_diem\`). Python sẽ gom toàn bộ các đối số vị trí dư ra thành một **\`tuple\`**:

\`\`\`python
def tinh_tong(*cac_khoan: int) -> int:
    # cac_khoan là một tuple, ví dụ (10000, 25000, 15000)
    return sum(cac_khoan)

print(tinh_tong(10000, 25000))
print(tinh_tong(10000, 25000, 15000, 5000))
\`\`\`

### 2. Gom đối số từ khóa bất kỳ với \`**kwargs\` (\`dict\`)

Đặt hai dấu sao \`**\` trước tên tham số (thường gọi là \`**kwargs\` hoặc \`**thong_tin\`) giúp gom mọi đối số \`khoa=gia_tri\` thành một từ điển **\`dict\`**:

\`\`\`python
def in_ho_so(ten: str, **thong_tin: str) -> None:
    print(f"Hồ sơ: {ten} - Chi tiết: {len(thong_tin)} mục")
\`\`\``,
  predictQuiz: {
    code: `def gom_du_lieu(*args, **kwargs):
    print(type(args).__name__, len(args), len(kwargs))

gom_du_lieu(10, 20, 30, thanh_pho="Hà Nội", quan="Ba Đình")`,
    options: [
      'list 3 2',
      'tuple 3 2',
      'tuple 5 0',
      'dict 3 2',
    ],
    correctIndex: 1,
    explanationVi:
      '*args gom 3 đối số vị trí (10, 20, 30) thành một tuple có độ dài 3. **kwargs gom 2 đối số từ khóa (thanh_pho="Hà Nội", quan="Ba Đình") thành một dict có độ dài 2.',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết tham số *cac_mon, **tuy_chon để định nghĩa hàm tổng hợp đơn đặt món linh hoạt.',
    blocks: [
      'def tom_tat_don(khach, *cac_mon, **tuy_chon):',
      '    ghi_chu = tuy_chon.get("ghi_chu", "Không")',
      '    return f"{khach}: {len(cac_mon)} món (Ghi chú: {ghi_chu})"',
      'ten = input()',
      'print(tom_tat_don(ten, "Phở", "Quẩy", ghi_chu="Ít hành"))',
    ],
    distractors: [],
    fadedBlanks: {
      0: '*cac_mon, **tuy_chon):',
    },
  },
  codingChallenge: {
    promptVi: `Hệ thống quyết toán chi phí công tác của **Tập Đoàn FPT** cần một hàm nhận số lượng khoản chi bất kỳ cùng các tùy chọn phụ cấp. Hãy hoàn thiện chương trình theo 3 bước:

1. Định nghĩa hàm **\`quyet_toan_cong_tac(nhan_vien, *cac_khoan_chi, **phu_cap)\`**:
   - \`nhan_vien\`: Tên nhân viên.
   - \`*cac_khoan_chi\`: Các khoản chi phí truyền theo vị trí (gom thành \`tuple\`).
   - \`**phu_cap\`: Các khoản phụ cấp truyền theo từ khóa (gom thành \`dict\`, ví dụ \`xang_xe=100000, an_trua=50000\`).
   - Tính \`tong_chi = sum(cac_khoan_chi)\` và \`tong_phu_cap = sum(phu_cap.values())\`.
   - Hàm **\`return\`** chuỗi:
     \`f"Nhân viên {nhan_vien} | Số khoản chi: {len(cac_khoan_chi)} | Tổng quyết toán: {tong_chi + tong_phu_cap:,} VNĐ"\`
2. Đọc tên nhân viên \`ten_nv = input()\`, khoản chi 1 \`chi_1 = int(input())\`, khoản chi 2 \`chi_2 = int(input())\` và phụ cấp xăng xe \`tien_xang = int(input())\`.
3. In ra đúng 2 dòng:
   - Dòng 1: Gọi \`quyet_toan_cong_tac(ten_nv, chi_1, chi_2, xang_xe=tien_xang, an_trua=50000)\` và in kết quả.
   - Dòng 2: Gọi \`quyet_toan_cong_tac(ten_nv, chi_1, xang_xe=tien_xang)\` (chỉ 1 khoản chi và 1 phụ cấp) và in kết quả.`,
    starterFiles: {
      'main.py': `# Hệ thống quyết toán chi phí công tác Tập Đoàn FPT
# TODO 1: Định nghĩa hàm quyet_toan_cong_tac(nhan_vien, *cac_khoan_chi, **phu_cap)

# TODO 2: Đọc ten_nv (str), chi_1 (int), chi_2 (int), tien_xang (int)

# TODO 3: In kết quả 2 lần gọi hàm theo yêu cầu đề bài
`,
    },
    solutionCode: `# Hệ thống quyết toán chi phí công tác Tập Đoàn FPT
def quyet_toan_cong_tac(
    nhan_vien: str, *cac_khoan_chi: int, **phu_cap: int
) -> str:
    tong_chi = sum(cac_khoan_chi)
    tong_phu_cap = sum(phu_cap.values())
    tong_cong = tong_chi + tong_phu_cap
    return (
        f"Nhân viên {nhan_vien} | Số khoản chi: {len(cac_khoan_chi)} "
        f"| Tổng quyết toán: {tong_cong:,} VNĐ"
    )


ten_nv = input()
chi_1 = int(input())
chi_2 = int(input())
tien_xang = int(input())

print(quyet_toan_cong_tac(ten_nv, chi_1, chi_2, xang_xe=tien_xang, an_trua=50000))
print(quyet_toan_cong_tac(ten_nv, chi_1, xang_xe=tien_xang))
`,
    progressiveHintsVi: [
      'Trong thân hàm, cac_khoan_chi là một tuple các số nguyên nên dùng sum(cac_khoan_chi) để tính tổng; còn phu_cap là một dict nên dùng sum(phu_cap.values()) để cộng tất cả tiền phụ cấp.',
      'Hãy kiểm tra đúng định dạng chuỗi trả về: f"Nhân viên {nhan_vien} | Số khoản chi: {len(cac_khoan_chi)} | Tổng quyết toán: {tong_chi + tong_phu_cap:,} VNĐ".',
      'Khung điền khuyết tham khảo:\ndef quyet_toan_cong_tac(nhan_vien, *cac_khoan_chi, **phu_cap):\n    tong_chi = sum(...)\n    tong_phu_cap = sum(phu_cap.values())\n    return f"Nhân viên {nhan_vien} | Số khoản chi: {len(cac_khoan_chi)} | Tổng quyết toán: {tong_chi + tong_phu_cap:,} VNĐ"\n\nten_nv = input()\nchi_1 = int(input())\nchi_2 = int(input())\ntien_xang = int(input())\n\nprint(quyet_toan_cong_tac(ten_nv, chi_1, chi_2, xang_xe=tien_xang, an_trua=50000))\nprint(quyet_toan_cong_tac(ten_nv, chi_1, xang_xe=tien_xang))',
    ],
    astRules: {
      mustUseNodes: ['FunctionDef', 'Return', 'Assign', 'Call', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-standard-expense-claim',
        descriptionVi: 'Quyết toán đúng cho nhân viên Hoàng Quân với 2 khoản chi và 1 khoản chi',
        isHidden: false,
        stdinLines: ['Hoàng Quân', '200000', '350000', '100000'],
        expectedStdoutContains: [
          'Nhân viên Hoàng Quân | Số khoản chi: 2 | Tổng quyết toán: 700,000 VNĐ',
          'Nhân viên Hoàng Quân | Số khoản chi: 1 | Tổng quyết toán: 300,000 VNĐ',
        ],
      },
      {
        id: 'tc-02-zero-expenses-edge',
        descriptionVi: 'Trường hợp biên các khoản chi bằng 0, chỉ nhận tiền phụ cấp ăn trưa 50,000 VNĐ',
        isHidden: false,
        stdinLines: ['Minh Thư', '0', '0', '0'],
        expectedStdoutContains: [
          'Nhân viên Minh Thư | Số khoản chi: 2 | Tổng quyết toán: 50,000 VNĐ',
          'Nhân viên Minh Thư | Số khoản chi: 1 | Tổng quyết toán: 0 VNĐ',
        ],
      },
      {
        id: 'tc-03-direct-varargs-call',
        descriptionVi: 'Gọi trực tiếp hàm quyet_toan_cong_tac với 4 khoản chi và 3 khoản phụ cấp bất kỳ',
        isHidden: false,
        stdinLines: ['Bảo Long', '500000', '400000', '150000'],
        expectedStdoutContains: [
          'Nhân viên Bảo Long | Số khoản chi: 2 | Tổng quyết toán: 1,100,000 VNĐ',
        ],
        pythonAssertCode: `fn = ns["quyet_toan_cong_tac"]
res = fn("Lan", 10000, 20000, 30000, 40000, a=5000, b=15000)
assert "Số khoản chi: 4" in res and "120,000 VNĐ" in res, "Hàm phải xử lý được số lượng *args và **kwargs tùy ý."`,
      },
      {
        id: 'tc-04-no-extra-args-call',
        descriptionVi: 'Trường hợp biên gọi hàm chỉ truyền tên nhân viên (0 khoản chi, 0 phụ cấp)',
        isHidden: false,
        stdinLines: ['Thanh Hà', '120000', '80000', '50000'],
        expectedStdoutContains: [
          'Nhân viên Thanh Hà | Số khoản chi: 2 | Tổng quyết toán: 300,000 VNĐ',
        ],
        pythonAssertCode: `fn = ns["quyet_toan_cong_tac"]
assert fn("Khánh") == "Nhân viên Khánh | Số khoản chi: 0 | Tổng quyết toán: 0 VNĐ", "Khi không truyền *args và **kwargs, tổng quyết toán phải là 0 VNĐ."`,
      },
      {
        id: 'tc-05-hidden-verify-vararg-kwarg-ast',
        descriptionVi: 'Kiểm tra ẩn xác thực định nghĩa hàm có cả *args (vararg) và **kwargs (kwarg) trong AST',
        isHidden: true,
        stdinLines: ['Đức Anh', '300000', '200000', '80000'],
        expectedStdoutContains: [
          'Nhân viên Đức Anh | Số khoản chi: 2 | Tổng quyết toán: 630,000 VNĐ',
        ],
        pythonAssertCode: `tree = ast.parse(user_source)
fn_defs = [node for node in ast.walk(tree) if isinstance(node, ast.FunctionDef) and node.name == "quyet_toan_cong_tac"]
assert fn_defs and fn_defs[0].args.vararg is not None and fn_defs[0].args.kwarg is not None, "Định nghĩa hàm quyet_toan_cong_tac phải có cả *args và **kwargs."`,
      },
    ],
  },
};

export default m06L03ArgsKwargs;
