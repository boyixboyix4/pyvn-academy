import type { LessonSpec } from '../../../types/lesson';

export const m08P16BudgetApp: LessonSpec = {
  id: 'm08-p16-budget-app',
  moduleId: 'm08-oop',
  order: 9,
  titleVi: 'Dự án P16: Ứng dụng Quản lý Ngân sách Cá nhân OOP (Budget App)',
  broCodeRef: {
    chapter: 57,
    topic: 'OOP Budget App project',
  },
  estimatedMinutes: 30,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Thiết kế lớp HuNganSach (Budget Category) đóng gói số dư, nhật ký giao dịch và các phương thức nap_tien, chi_tieu, chuyen_khoan.',
    'Giao tiếp giữa hai đối tượng cùng lớp trong phương thức chuyen_khoan(self, so_tien, hu_nhan).',
    'Cài đặt __str__ để hiển thị sao kê hũ ngân sách trực quan.',
  ],
  conceptMarkdownVi: `### Dự án thực chiến P16: Ứng dụng Quản Lý Ngân Sách Cá Nhân (OOP Budget App)

Phương pháp quản lý tài chính **"6 chiếc hũ"** chia thu nhập vào các hũ riêng biệt (như *Ăn uống*, *Tiết kiệm*, *Giải trí*). Trong OOP, mỗi chiếc hũ là một đối tượng của lớp **\`HuNganSach\`**:

### Giao tiếp giữa các đối tượng trong \`chuyen_khoan(self, so_tien, hu_nhan)\`
Điểm thú vị nhất của OOP là một đối tượng có thể nhận **một đối tượng khác** làm tham số:
- Khi bạn gọi \`hu_an_uong.chuyen_khoan(50000, hu_tiet_kiem)\`:
  - Nếu \`hu_an_uong\` đủ tiền (\`self.chi_tieu(so_tien)\` trả về \`True\`), nó tự động gọi \`hu_nhan.nap_tien(so_tien)\` để cộng tiền sang \`hu_tiet_kiem\`!

\`\`\`python
class HuNganSach:
    def __init__(self, ten_hu: str, so_du: int = 0) -> None:
        self.ten_hu = ten_hu
        self.so_du = so_du
\`\`\``,
  predictQuiz: {
    code: `class HuTien:
    def __init__(self, ten: str, du: int):
        self.ten = ten
        self.du = du

    def chuyen_sang(self, tien: int, dich: "HuTien") -> bool:
        if tien > self.du:
            return False
        self.du -= tien
        dich.du += tien
        return True

h1 = HuTien("Ăn uống", 200)
h2 = HuTien("Tiết kiệm", 50)
h1.chuyen_sang(80, h2)
print(h1.du, h2.du)`,
    options: [
      '200 130',
      '120 130',
      '120 50',
      '280 50',
    ],
    correctIndex: 1,
    explanationVi:
      'Phương thức h1.chuyen_sang(80, h2) trừ 80 khỏi self.du (200 - 80 = 120) và cộng 80 vào dich.du (50 + 80 = 130), nên kết quả in ra là 120 130.',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết lời gọi hu_nhan.nap_tien(so_tien) để hoàn thiện phương thức chuyển tiền giữa hai hũ ngân sách.',
    blocks: [
      '    def chuyen_khoan(self, so_tien: int, hu_nhan: "HuNganSach") -> bool:',
      '        if self.chi_tieu(so_tien):',
      '            hu_nhan.nap_tien(so_tien)',
      '            return True',
      '        return False',
    ],
    distractors: [],
    fadedBlanks: {
      2: 'hu_nhan.nap_tien(so_tien)',
    },
  },
  codingChallenge: {
    promptVi: `Hãy xây dựng **Dự án P16: Ứng dụng Quản lý Ngân sách Cá nhân OOP (Budget App)** với lớp **\`HuNganSach\`** theo 4 mốc kiểm tra tuần tự (Milestones) sau:

### Milestone 1: Khởi tạo lớp \`HuNganSach\` và phương thức \`nap_tien\`
- \`__init__(self, ten_hu: str, so_du: int = 0) -> None\`:
  - Gán \`self.ten_hu = ten_hu\`, \`self.so_du = so_du\` và \`self.tong_da_chi = 0\`.
- \`nap_tien(self, so_tien: int) -> bool\`:
  - Nếu \`so_tien <= 0\`: \`return False\`.
  - Ngược lại: Cộng \`self.so_du += so_tien\` và \`return True\`.

### Milestone 2: Phương thức \`chi_tieu(self, so_tien: int) -> bool\`
- Nếu \`so_tien <= 0\` hoặc \`so_tien > self.so_du\`: \`return False\` (không thay đổi số dư).
- Ngược lại: Trừ \`self.so_du -= so_tien\`, cộng \`self.tong_da_chi += so_tien\` và \`return True\`.

### Milestone 3: Phương thức \`chuyen_khoan(self, so_tien: int, hu_nhan: "HuNganSach") -> bool\` và \`__str__\`
- Trong \`chuyen_khoan\`:
  - Nếu \`so_tien <= 0\` hoặc \`so_tien > self.so_du\`: \`return False\`.
  - Ngược lại: Trừ \`self.so_du -= so_tien\` (lưu ý chuyển khoản giữa 2 hũ nội bộ **không** cộng vào \`tong_da_chi\`), gọi \`hu_nhan.nap_tien(so_tien)\` và \`return True\`.
- Trong \`__str__(self) -> str\`:
  \`return f"Hũ [{self.ten_hu}] | Số dư: {self.so_du:,} VNĐ | Đã chi: {self.tong_da_chi:,} VNĐ"\`

### Milestone 4: Kịch bản điều phối 2 hũ ngân sách
- Khởi tạo \`hu_an_uong = HuNganSach("Ăn uống", int(input()))\` và \`hu_tiet_kiem = HuNganSach("Tiết kiệm", int(input()))\`.
- Đọc \`tien_an = int(input())\` và \`tien_chuyen = int(input())\`.
- Gọi \`kq_chi = hu_an_uong.chi_tieu(tien_an)\` và \`kq_chuyen = hu_an_uong.chuyen_khoan(tien_chuyen, hu_tiet_kiem)\`.
- In ra đúng 3 dòng:
  - Dòng 1: \`Kết quả chi tiêu: <kq_chi> | Kết quả chuyển khoản: <kq_chuyen>\`
  - Dòng 2: \`print(hu_an_uong)\`
  - Dòng 3: \`print(hu_tiet_kiem)\``,
    starterFiles: {
      'main.py': `# Dự án P16: Ứng dụng Quản lý Ngân sách Cá nhân OOP (Budget App)
class HuNganSach:
    def __init__(self, ten_hu: str, so_du: int = 0) -> None:
        # TODO Milestone 1: Gán self.ten_hu, self.so_du và self.tong_da_chi = 0
        pass

    def nap_tien(self, so_tien: int) -> bool:
        # TODO Milestone 1: Cộng so_du nếu so_tien > 0
        return False

    def chi_tieu(self, so_tien: int) -> bool:
        # TODO Milestone 2: Trừ so_du và cộng tong_da_chi nếu 0 < so_tien <= self.so_du
        return False

    def chuyen_khoan(self, so_tien: int, hu_nhan: "HuNganSach") -> bool:
        # TODO Milestone 3: Chuyển so_tien từ self sang hu_nhan nếu 0 < so_tien <= self.so_du
        return False

    def __str__(self) -> str:
        # TODO Milestone 3: Trả về chuỗi "Hũ [<ten_hu>] | Số dư: <so_du:,> VNĐ | Đã chi: <tong_da_chi:,> VNĐ"
        return ""


# TODO Milestone 4: Khởi tạo hu_an_uong, hu_tiet_kiem, đọc tien_an, tien_chuyen và in 3 dòng kết quả
`,
    },
    solutionCode: `# Dự án P16: Ứng dụng Quản lý Ngân sách Cá nhân OOP (Budget App)
class HuNganSach:
    def __init__(self, ten_hu: str, so_du: int = 0) -> None:
        self.ten_hu = ten_hu
        self.so_du = so_du
        self.tong_da_chi = 0

    def nap_tien(self, so_tien: int) -> bool:
        if so_tien <= 0:
            return False
        self.so_du += so_tien
        return True

    def chi_tieu(self, so_tien: int) -> bool:
        if so_tien <= 0 or so_tien > self.so_du:
            return False
        self.so_du -= so_tien
        self.tong_da_chi += so_tien
        return True

    def chuyen_khoan(self, so_tien: int, hu_nhan: "HuNganSach") -> bool:
        if so_tien <= 0 or so_tien > self.so_du:
            return False
        self.so_du -= so_tien
        hu_nhan.nap_tien(so_tien)
        return True

    def __str__(self) -> str:
        return (
            f"Hũ [{self.ten_hu}] | Số dư: {self.so_du:,} VNĐ "
            f"| Đã chi: {self.tong_da_chi:,} VNĐ"
        )


hu_an_uong = HuNganSach("Ăn uống", int(input()))
hu_tiet_kiem = HuNganSach("Tiết kiệm", int(input()))
tien_an = int(input())
tien_chuyen = int(input())

kq_chi = hu_an_uong.chi_tieu(tien_an)
kq_chuyen = hu_an_uong.chuyen_khoan(tien_chuyen, hu_tiet_kiem)

print(f"Kết quả chi tiêu: {kq_chi} | Kết quả chuyển khoản: {kq_chuyen}")
print(hu_an_uong)
print(hu_tiet_kiem)
`,
    progressiveHintsVi: [
      'Trong phương thức chi_tieu, chỉ khi 0 < so_tien <= self.so_du mới trừ self.so_du -= so_tien và cộng self.tong_da_chi += so_tien.',
      'Trong phương thức chuyen_khoan, khi 0 < so_tien <= self.so_du thì trừ self.so_du -= so_tien và gọi hu_nhan.nap_tien(so_tien) (không cộng vào self.tong_da_chi vì tiền chỉ chuyển sang hũ khác).',
      'Khung điền khuyết tham khảo:\nclass HuNganSach:\n    def __init__(self, ten_hu: str, so_du: int = 0) -> None:\n        self.ten_hu = ten_hu\n        self.so_du = so_du\n        self.tong_da_chi = 0\n\n    def nap_tien(self, so_tien: int) -> bool:\n        if so_tien <= 0:\n            return False\n        self.so_du += so_tien\n        return True\n\n    def chi_tieu(self, so_tien: int) -> bool:\n        if so_tien <= 0 or so_tien > self.so_du:\n            return False\n        self.so_du -= so_tien\n        self.tong_da_chi += ...\n        return True\n\n    def chuyen_khoan(self, so_tien: int, hu_nhan: "HuNganSach") -> bool:\n        if so_tien <= 0 or so_tien > self.so_du:\n            return False\n        self.so_du -= so_tien\n        hu_nhan.nap_tien(...)\n        return True\n\n    def __str__(self) -> str:\n        return f"Hũ [{self.ten_hu}] | Số dư: {self.so_du:,} VNĐ | Đã chi: {self.tong_da_chi:,} VNĐ"\n...',
    ],
    astRules: {
      mustUseNodes: ['ClassDef', 'FunctionDef', 'Return', 'If', 'Assign', 'Call', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-milestone1-init-and-deposit',
        descriptionVi: 'Milestone 1: Khởi tạo đối tượng HuNganSach và kiểm tra phương thức nap_tien()',
        isHidden: false,
        stdinLines: ['1000000', '500000', '300000', '200000'],
        expectedStdoutContains: [
          'Kết quả chi tiêu: True | Kết quả chuyển khoản: True',
          'Hũ [Ăn uống] | Số dư: 500,000 VNĐ | Đã chi: 300,000 VNĐ',
          'Hũ [Tiết kiệm] | Số dư: 700,000 VNĐ | Đã chi: 0 VNĐ',
        ],
        pythonAssertCode: `cls = ns["HuNganSach"]
hu = cls("Quỹ Học Tập", 100000)
assert hu.ten_hu == "Quỹ Học Tập" and hu.so_du == 100000 and hu.tong_da_chi == 0, "Milestone 1: __init__ chưa khởi tạo đúng ten_hu, so_du, tong_da_chi."
assert hu.nap_tien(50000) is True and hu.so_du == 150000, "Milestone 1: nap_tien(50000) phải trả về True và cộng số dư lên 150000."
assert hu.nap_tien(0) is False and hu.nap_tien(-20000) is False and hu.so_du == 150000, "Milestone 1: nap_tien với số tiền <= 0 phải trả về False và giữ nguyên số dư."`,
      },
      {
        id: 'tc-02-milestone2-withdraw-and-overspend',
        descriptionVi: 'Milestone 2: Khởi tạo HuNganSach kiểm tra chi_tieu() hợp lệ và chặn chi vượt số dư',
        isHidden: false,
        stdinLines: ['200000', '100000', '350000', '50000'],
        expectedStdoutContains: [
          'Kết quả chi tiêu: False | Kết quả chuyển khoản: True',
          'Hũ [Ăn uống] | Số dư: 150,000 VNĐ | Đã chi: 0 VNĐ',
          'Hũ [Tiết kiệm] | Số dư: 150,000 VNĐ | Đã chi: 0 VNĐ',
        ],
        pythonAssertCode: `cls = ns["HuNganSach"]
hu = cls("Giải trí", 200000)
assert hu.chi_tieu(80000) is True and hu.so_du == 120000 and hu.tong_da_chi == 80000, "Milestone 2: chi_tieu(80000) phải trừ so_du và cộng tong_da_chi."
assert hu.chi_tieu(150000) is False and hu.so_du == 120000 and hu.tong_da_chi == 80000, "Milestone 2: chi_tieu vượt số dư phải trả về False và không đổi so_du/tong_da_chi."`,
      },
      {
        id: 'tc-03-milestone3-transfer-and-str',
        descriptionVi: 'Milestone 3: Kiểm tra chuyen_khoan() giữa 2 đối tượng HuNganSach và chuỗi sao kê __str__()',
        isHidden: false,
        stdinLines: ['400000', '100000', '300000', '250000'],
        expectedStdoutContains: [
          'Kết quả chi tiêu: True | Kết quả chuyển khoản: False',
          'Hũ [Ăn uống] | Số dư: 100,000 VNĐ | Đã chi: 300,000 VNĐ',
          'Hũ [Tiết kiệm] | Số dư: 100,000 VNĐ | Đã chi: 0 VNĐ',
        ],
        pythonAssertCode: `cls = ns["HuNganSach"]
h1 = cls("Lương", 500000)
h2 = cls("Dự phòng", 100000)
assert h1.chuyen_khoan(200000, h2) is True and h1.so_du == 300000 and h2.so_du == 300000 and h1.tong_da_chi == 0, "Milestone 3: chuyen_khoan phải trừ hũ nguồn, cộng hũ đích và không tính vào tong_da_chi."
assert str(h1) == "Hũ [Lương] | Số dư: 300,000 VNĐ | Đã chi: 0 VNĐ", "Milestone 3: __str__ chưa trả về đúng định dạng sao kê."`,
      },
      {
        id: 'tc-04-milestone4-full-workflow-boundary',
        descriptionVi: 'Milestone 4: Chi tiêu toàn bộ số dư 500,000 VNĐ và kiểm tra tính độc lập giữa các instance',
        isHidden: false,
        stdinLines: ['500000', '0', '500000', '0'],
        expectedStdoutContains: [
          'Kết quả chi tiêu: True | Kết quả chuyển khoản: False',
          'Hũ [Ăn uống] | Số dư: 0 VNĐ | Đã chi: 500,000 VNĐ',
        ],
        pythonAssertCode: `cls = ns["HuNganSach"]
h_a = cls("A", 100)
h_b = cls("B")
assert h_a.nap_tien(-10) is False and h_a.chi_tieu(0) is False, "nap_tien và chi_tieu phải trả về False khi số tiền <= 0."
assert h_a.chuyen_khoan(40, h_b) is True and h_a.so_du == 60 and h_b.so_du == 40, "chuyen_khoan chưa cập nhật đúng số dư của hai hũ."`,
      },
      {
        id: 'tc-05-hidden-zero-and-negative-inputs',
        descriptionVi: 'Kiểm tra ẩn với chi tiêu âm (-50,000) và chuyển khoản âm (-20,000) đều trả về False',
        isHidden: true,
        stdinLines: ['300000', '200000', '-50000', '-20000'],
        expectedStdoutContains: [
          'Kết quả chi tiêu: False | Kết quả chuyển khoản: False',
          'Hũ [Ăn uống] | Số dư: 300,000 VNĐ | Đã chi: 0 VNĐ',
          'Hũ [Tiết kiệm] | Số dư: 200,000 VNĐ | Đã chi: 0 VNĐ',
        ],
        pythonAssertCode: `cls = ns["HuNganSach"]
h_x = cls("X", 50000)
h_y = cls("Y", 10000)
assert h_x.chuyen_khoan(-5000, h_y) is False and h_x.so_du == 50000 and h_y.so_du == 10000, "chuyen_khoan số âm phải trả về False."`,
      },
    ],
  },
};

export default m08P16BudgetApp;
