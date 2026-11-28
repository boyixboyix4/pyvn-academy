import type { LessonSpec } from '../../../types/lesson';

export const m08L01ClassesObjects: LessonSpec = {
  id: 'm08-l01-classes-objects',
  moduleId: 'm08-oop',
  order: 1,
  titleVi: 'Class & Object (__init__, self) — Bản vẽ thiết kế và Thực thể',
  broCodeRef: {
    chapter: 46,
    topic: 'Python Object Oriented Programming (Class, Object, __init__)',
  },
  estimatedMinutes: 15,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Hiểu mô hình tư duy cốt lõi của OOP: Class (Lớp) là bản vẽ thiết kế, còn Object (Đối tượng / Thể hiện) là từng sản phẩm thực tế tạo ra từ bản vẽ đó.',
    'Viết phương thức khởi tạo __init__(self, ...) để gán các thuộc tính (attributes) ban đầu cho đối tượng.',
    'Hiểu vai trò của tham số đầu tiên self (đại diện cho chính đối tượng đang được thao tác) và định nghĩa phương thức hành vi (methods).',
  ],
  conceptMarkdownVi: `### 1. Mô hình tư duy: Class = Bản vẽ, Object = Thực thể

Trong **Lập trình Hướng đối tượng (OOP)**, ta gom cả **Dữ liệu (Thuộc tính / Attributes)** lẫn **Hành vi (Phương thức / Methods)** vào chung một khuôn mẫu gọi là **\`class\`**:
- **\`Class\` (Lớp):** Là bản vẽ thiết kế chung (ví dụ: bản vẽ khuôn *Ly Trà Sữa*). Tên lớp viết hoa từng từ theo chuẩn **PEP 8 \`PascalCase\`** (ví dụ: \`TheThuVien\`, \`XeMayDien\`).
- **\`Object\` (Đối tượng / Instance):** Là từng thực thể cụ thể được đúc ra từ lớp đó.

### 2. Hàm khởi tạo \`__init__\` và tham số \`self\`
- **\`__init__(self, ...)\`:** Tự động chạy ngay khi bạn tạo đối tượng mới để gắn các thuộc tính ban đầu.
- **\`self\`:** Luôn là tham số đầu tiên của mọi phương thức thông thường, chỉ đích danh **"chính đối tượng hiện tại"**.

\`\`\`python
class XeMayDien:
    def __init__(self, dong_xe: str, pin_phan_tram: int) -> None:
        self.dong_xe = dong_xe
        self.pin_phan_tram = pin_phan_tram

    def sac_pin(self, them: int) -> int:
        self.pin_phan_tram = min(100, self.pin_phan_tram + them)
        return self.pin_phan_tram

xe_1 = XeMayDien("VinFast Feliz", 65)
print(xe_1.dong_xe, "-> Pin sau sạc:", xe_1.sac_pin(20))
\`\`\``,
  predictQuiz: {
    code: `class TaiKhoan:
    def __init__(self, chu_the: str, so_du: int = 50000):
        self.chu_the = chu_the
        self.so_du = so_du

tk_1 = TaiKhoan("Minh")
tk_2 = TaiKhoan("Lan", 200000)
print(tk_1.so_du, tk_2.chu_the)`,
    options: [
      '200000 Lan',
      '50000 Lan',
      '50000 Minh',
      'TypeError',
    ],
    correctIndex: 1,
    explanationVi:
      'Mỗi đối tượng (tk_1, tk_2) lưu giữ bộ thuộc tính self riêng biệt. tk_1("Minh") dùng giá trị mặc định so_du = 50000, còn tk_2("Lan", 200000) có chu_the là "Lan".',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết phép gán self.don_gia = don_gia trong hàm khởi tạo __init__ của lớp MonAn.',
    blocks: [
      'class MonAn:',
      '    def __init__(self, ten_mon: str, don_gia: int) -> None:',
      '        self.ten_mon = ten_mon',
      '        self.don_gia = don_gia',
      '    def tinh_tien(self, so_luong: int) -> int:',
      '        return self.don_gia * so_luong',
      'pho = MonAn("Phở bò", 45000)',
      'print(pho.ten_mon, pho.tinh_tien(2))',
    ],
    distractors: [],
    fadedBlanks: {
      3: '.don_gia = don_gia',
    },
  },
  codingChallenge: {
    promptVi: `Hệ thống điểm thưởng của **Rạp Phim Lotte Cinema** cần một lớp mô tả thẻ thành viên của khách hàng. Hãy hoàn thiện chương trình theo 3 bước:

1. Định nghĩa lớp **\`TheThanhVien\`** (viết chuẩn \`PascalCase\`):
   - Phương thức \`__init__(self, ho_ten: str, diem_tich_luy: int = 0) -> None\`: gán \`self.ho_ten = ho_ten\` và \`self.diem_tich_luy = diem_tich_luy\`.
   - Phương thức \`tich_diem(self, so_ve: int) -> int\`: mỗi vé mua được cộng \`15\` điểm vào \`self.diem_tich_luy\` (\`self.diem_tich_luy += so_ve * 15\`), sau đó \`return self.diem_tich_luy\`.
   - Phương thức \`thong_tin(self) -> str\`: \`return f"Thẻ: {self.ho_ten} | Điểm hiện có: {self.diem_tich_luy}"\`.
2. Ở chương trình chính, đọc 3 dòng từ \`input()\`:
   - \`ten_khach = input()\`
   - \`diem_ban_dau = int(input())\`
   - \`ve_mua_them = int(input())\`
3. Khởi tạo đối tượng \`the = TheThanhVien(ten_khach, diem_ban_dau)\`, gọi \`the.tich_diem(ve_mua_them)\` rồi in \`print(the.thong_tin())\`.`,
    starterFiles: {
      'main.py': `# Khởi tạo lớp TheThanhVien với __init__ và các phương thức
# TODO 1: Định nghĩa class TheThanhVien gồm __init__, tich_diem(self, so_ve) và thong_tin(self)

# TODO 2: Đọc ten_khach (str), diem_ban_dau (int), ve_mua_them (int)

# TODO 3: Khởi tạo đối tượng the, gọi the.tich_diem(ve_mua_them) và in the.thong_tin()
`,
    },
    solutionCode: `# Khởi tạo lớp TheThanhVien với __init__ và các phương thức
class TheThanhVien:
    def __init__(self, ho_ten: str, diem_tich_luy: int = 0) -> None:
        self.ho_ten = ho_ten
        self.diem_tich_luy = diem_tich_luy

    def tich_diem(self, so_ve: int) -> int:
        self.diem_tich_luy += so_ve * 15
        return self.diem_tich_luy

    def thong_tin(self) -> str:
        return f"Thẻ: {self.ho_ten} | Điểm hiện có: {self.diem_tich_luy}"


ten_khach = input()
diem_ban_dau = int(input())
ve_mua_them = int(input())

the = TheThanhVien(ten_khach, diem_ban_dau)
the.tich_diem(ve_mua_them)
print(the.thong_tin())
`,
    progressiveHintsVi: [
      'Trong mọi phương thức của lớp (__init__, tich_diem, thong_tin), tham số đầu tiên luôn là self, và khi truy cập thuộc tính phải viết self.ho_ten, self.diem_tich_luy.',
      'Trong phương thức tich_diem(self, so_ve), nhớ cập nhật thuộc tính của chính đối tượng bằng self.diem_tich_luy += so_ve * 15 rồi return self.diem_tich_luy.',
      'Khung điền khuyết tham khảo:\nclass TheThanhVien:\n    def __init__(self, ho_ten: str, diem_tich_luy: int = 0) -> None:\n        self.ho_ten = ho_ten\n        self.diem_tich_luy = diem_tich_luy\n\n    def tich_diem(self, so_ve: int) -> int:\n        self.diem_tich_luy += so_ve * ...\n        return self.diem_tich_luy\n\n    def thong_tin(self) -> str:\n        return f"Thẻ: {self.ho_ten} | Điểm hiện có: {self.diem_tich_luy}"\n\nten_khach = input()\ndiem_ban_dau = int(input())\nve_mua_them = int(input())\nthe = TheThanhVien(ten_khach, diem_ban_dau)\nthe.tich_diem(ve_mua_them)\nprint(the.thong_tin())',
    ],
    astRules: {
      mustUseNodes: ['ClassDef', 'FunctionDef', 'Return', 'Assign', 'Call', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-standard-member-points',
        descriptionVi: 'Khởi tạo thẻ Nguyễn Hoàng Nam (100 điểm), mua thêm 4 vé (+60 điểm) -> 160 điểm',
        isHidden: false,
        stdinLines: ['Nguyễn Hoàng Nam', '100', '4'],
        expectedStdoutContains: [
          'Thẻ: Nguyễn Hoàng Nam | Điểm hiện có: 160',
        ],
      },
      {
        id: 'tc-02-new-member-zero-initial',
        descriptionVi: 'Khách hàng mới (0 điểm ban đầu) mua 2 vé nhận 30 điểm',
        isHidden: false,
        stdinLines: ['Trần Bảo Ngọc', '0', '2'],
        expectedStdoutContains: [
          'Thẻ: Trần Bảo Ngọc | Điểm hiện có: 30',
        ],
      },
      {
        id: 'tc-03-zero-tickets-bought-edge',
        descriptionVi: 'Trường hợp biên mua 0 vé giữ nguyên số điểm hiện có (50 điểm)',
        isHidden: false,
        stdinLines: ['Lê Minh Tuấn', '50', '0'],
        expectedStdoutContains: [
          'Thẻ: Lê Minh Tuấn | Điểm hiện có: 50',
        ],
      },
      {
        id: 'tc-04-unit-test-instance-methods',
        descriptionVi: 'Kiểm thử khởi tạo instance TheThanhVien với tham số mặc định diem_tich_luy=0',
        isHidden: false,
        stdinLines: ['Phạm Thu Thủy', '20', '3'],
        expectedStdoutContains: [
          'Thẻ: Phạm Thu Thủy | Điểm hiện có: 65',
        ],
        pythonAssertCode: `assert "TheThanhVien" in ns, "Cần định nghĩa lớp TheThanhVien."
obj = ns["TheThanhVien"]("Khách Thử")
assert obj.diem_tich_luy == 0, "Tham số diem_tich_luy trong __init__ phải có mặc định là 0."
assert obj.tich_diem(3) == 45 and obj.thong_tin() == "Thẻ: Khách Thử | Điểm hiện có: 45", "Phương thức tich_diem hoặc thong_tin chưa trả về đúng kết quả."`,
      },
      {
        id: 'tc-05-hidden-multiple-calls-on-instance',
        descriptionVi: 'Kiểm tra ẩn gọi tich_diem nhiều lần liên tiếp trên cùng một đối tượng',
        isHidden: true,
        stdinLines: ['Đỗ Gia Huy', '10', '5'],
        expectedStdoutContains: [
          'Thẻ: Đỗ Gia Huy | Điểm hiện có: 85',
        ],
        pythonAssertCode: `obj = ns["TheThanhVien"]("Huy", 10)
obj.tich_diem(2)
obj.tich_diem(3)
assert obj.diem_tich_luy == 85, "Thuộc tính self.diem_tich_luy phải cộng dồn đúng sau nhiều lần gọi tich_diem."`,
      },
    ],
  },
};

export default m08L01ClassesObjects;
