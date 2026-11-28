import type { LessonSpec } from '../../../types/lesson';

export const m08L03InheritanceSuper: LessonSpec = {
  id: 'm08-l03-inheritance-super',
  moduleId: 'm08-oop',
  order: 3,
  titleVi: 'Kế thừa (Inheritance) & Tái sử dụng lớp cha với hàm super()',
  broCodeRef: {
    chapter: 48,
    topic: 'Inheritance and super() in Python',
  },
  estimatedMinutes: 15,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Tạo lớp con (Child/Subclass) kế thừa thuộc tính và phương thức từ lớp cha (Parent/Superclass) bằng cú pháp class LopCon(LopCha):.',
    'Sử dụng super().__init__(...) trong lớp con để tái sử dụng logic khởi tạo của lớp cha và bổ sung thuộc tính riêng.',
    'Ghi đè (override) hoặc mở rộng phương thức của lớp cha trong lớp con.',
  ],
  conceptMarkdownVi: `### 1. Kế thừa (Inheritance) giúp chống lặp mã như thế nào?

Khi nhiều lớp có chung một nhóm thuộc tính và phương thức gốc (ví dụ: \`NhanVienFullTime\` và \`CongTacVien\` đều là \`NhanVien\` có \`ho_ten\`, \`luong_co_ban\`), ta đặt phần chung vào **Lớp cha (Parent Class)** rồi cho các **Lớp con (Child Classes)** kế thừa:

\`\`\`text
class LopCon(LopCha):
\`\`\`

### 2. Gọi lại Lớp cha bằng hàm \`super()\`

Khi lớp con cần thêm thuộc tính riêng (ví dụ \`phu_cap_trach_nhiem\`), bên trong \`__init__\` của lớp con ta gọi **\`super().__init__(...)\`** để nhờ lớp cha gán giúp các thuộc tính chung trước:

\`\`\`python
class NhanVien:
    def __init__(self, ho_ten: str, luong_cb: int) -> None:
        self.ho_ten = ho_ten
        self.luong_cb = luong_cb

class QuanLy(NhanVien):
    def __init__(self, ho_ten: str, luong_cb: int, phu_cap: int) -> None:
        super().__init__(ho_ten, luong_cb)
        self.phu_cap = phu_cap
\`\`\``,
  predictQuiz: {
    code: `class PhuongTien:
    def __init__(self, hang: str):
        self.hang = hang

class OToDien(PhuongTien):
    def __init__(self, hang: str, tam_xa_km: int):
        super().__init__(hang)
        self.tam_xa_km = tam_xa_km

xe = OToDien("VinFast VF7", 450)
print(xe.hang, isinstance(xe, PhuongTien))`,
    options: [
      'VinFast VF7 False',
      'VinFast VF7 True',
      'AttributeError',
      'None True',
    ],
    correctIndex: 1,
    explanationVi:
      'Nhờ gọi super().__init__(hang), đối tượng xe thuộc lớp con OToDien được gán thuộc tính self.hang = "VinFast VF7". Vì OToDien kế thừa từ PhuongTien nên isinstance(xe, PhuongTien) trả về True.',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết lời gọi super().__init__(ten_mon, gia_goc) để lớp DoUongLanh kế thừa từ lớp MonMenu.',
    blocks: [
      'class MonMenu:',
      '    def __init__(self, ten_mon: str, gia_goc: int) -> None:',
      '        self.ten_mon = ten_mon',
      '        self.gia_goc = gia_goc',
      'class DoUongLanh(MonMenu):',
      '    def __init__(self, ten_mon: str, gia_goc: int, phi_topping: int) -> None:',
      '        super().__init__(ten_mon, gia_goc)',
      '        self.phi_topping = phi_topping',
    ],
    distractors: [],
    fadedBlanks: {
      6: 'super().__init__(ten_mon, gia_goc)',
    },
  },
  codingChallenge: {
    promptVi: `Hệ thống tính lương nhân sự của **Công Ty Công Nghệ VNG** gồm lớp cha \`NhanVien\` và lớp con \`KySuPhanMem\`. Hãy hoàn thiện chương trình theo 3 bước:

1. Định nghĩa lớp cha **\`NhanVien\`**:
   - \`__init__(self, ho_ten: str, luong_co_ban: int) -> None\`: gán \`self.ho_ten = ho_ten\` và \`self.luong_co_ban = luong_co_ban\`.
   - \`tinh_thu_nhap(self) -> int\`: \`return self.luong_co_ban\`.
2. Định nghĩa lớp con **\`KySuPhanMem(NhanVien)\`** kế thừa từ \`NhanVien\`:
   - \`__init__(self, ho_ten: str, luong_co_ban: int, thuong_du_an: int) -> None\`:
     - Gọi **\`super().__init__(ho_ten, luong_co_ban)\`**.
     - Gán thêm thuộc tính riêng \`self.thuong_du_an = thuong_du_an\`.
   - Ghi đè phương thức \`tinh_thu_nhap(self) -> int\`:
     - \`return super().tinh_thu_nhap() + self.thuong_du_an\` (hoặc \`self.luong_co_ban + self.thuong_du_an\`).
   - Phương thức \`mo_ta(self) -> str\`:
     - \`return f"Kỹ sư: {self.ho_ten} | Tổng thu nhập: {self.tinh_thu_nhap():,} VNĐ"\`.
3. Ở chương trình chính, đọc \`ten = input()\`, \`luong_cb = int(input())\`, \`thuong = int(input())\`, khởi tạo \`ks = KySuPhanMem(ten, luong_cb, thuong)\` và in \`print(ks.mo_ta())\`.`,
    starterFiles: {
      'main.py': `# Kế thừa (Inheritance) và hàm super()
# TODO 1: Định nghĩa lớp cha NhanVien(ho_ten, luong_co_ban) với phương thức tinh_thu_nhap(self)

# TODO 2: Định nghĩa lớp con KySuPhanMem(NhanVien) dùng super().__init__(...) và ghi đè tinh_thu_nhap(self), mo_ta(self)

# TODO 3: Đọc ten, luong_cb, thuong từ input(), tạo đối tượng KySuPhanMem và in ks.mo_ta()
`,
    },
    solutionCode: `# Kế thừa (Inheritance) và hàm super()
class NhanVien:
    def __init__(self, ho_ten: str, luong_co_ban: int) -> None:
        self.ho_ten = ho_ten
        self.luong_co_ban = luong_co_ban

    def tinh_thu_nhap(self) -> int:
        return self.luong_co_ban


class KySuPhanMem(NhanVien):
    def __init__(
        self, ho_ten: str, luong_co_ban: int, thuong_du_an: int
    ) -> None:
        super().__init__(ho_ten, luong_co_ban)
        self.thuong_du_an = thuong_du_an

    def tinh_thu_nhap(self) -> int:
        return super().tinh_thu_nhap() + self.thuong_du_an

    def mo_ta(self) -> str:
        return (
            f"Kỹ sư: {self.ho_ten} "
            f"| Tổng thu nhập: {self.tinh_thu_nhap():,} VNĐ"
        )


ten = input()
luong_cb = int(input())
thuong = int(input())

ks = KySuPhanMem(ten, luong_cb, thuong)
print(ks.mo_ta())
`,
    progressiveHintsVi: [
      'Để lớp KySuPhanMem kế thừa từ NhanVien, hãy khai báo class KySuPhanMem(NhanVien):.',
      'Bên trong __init__ của KySuPhanMem, gọi super().__init__(ho_ten, luong_co_ban) ở dòng đầu tiên rồi mới gán self.thuong_du_an = thuong_du_an.',
      'Khung điền khuyết tham khảo:\nclass NhanVien:\n    def __init__(self, ho_ten: str, luong_co_ban: int) -> None:\n        self.ho_ten = ho_ten\n        self.luong_co_ban = luong_co_ban\n\n    def tinh_thu_nhap(self) -> int:\n        return self.luong_co_ban\n\nclass KySuPhanMem(NhanVien):\n    def __init__(self, ho_ten: str, luong_co_ban: int, thuong_du_an: int) -> None:\n        super().__init__(..., ...)\n        self.thuong_du_an = thuong_du_an\n\n    def tinh_thu_nhap(self) -> int:\n        return super().tinh_thu_nhap() + self.thuong_du_an\n\n    def mo_ta(self) -> str:\n        return f"Kỹ sư: {self.ho_ten} | Tổng thu nhập: {self.tinh_thu_nhap():,} VNĐ"\n\nten = input()\nluong_cb = int(input())\nthuong = int(input())\nks = KySuPhanMem(ten, luong_cb, thuong)\nprint(ks.mo_ta())',
    ],
    astRules: {
      mustUseNodes: ['ClassDef', 'FunctionDef', 'Return', 'Assign', 'Call', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-engineer-total-income',
        descriptionVi: 'Tính đúng thu nhập Kỹ sư Trần Quốc Tuấn (Lương 20,000,000 + Thưởng 5,000,000 = 25,000,000 VNĐ)',
        isHidden: false,
        stdinLines: ['Trần Quốc Tuấn', '20000000', '5000000'],
        expectedStdoutContains: [
          'Kỹ sư: Trần Quốc Tuấn | Tổng thu nhập: 25,000,000 VNĐ',
        ],
      },
      {
        id: 'tc-02-zero-bonus-edge',
        descriptionVi: 'Trường hợp biên thưởng dự án bằng 0 VNĐ giữ nguyên lương cơ bản 18,000,000 VNĐ',
        isHidden: false,
        stdinLines: ['Lê Minh Anh', '18000000', '0'],
        expectedStdoutContains: [
          'Kỹ sư: Lê Minh Anh | Tổng thu nhập: 18,000,000 VNĐ',
        ],
      },
      {
        id: 'tc-03-inheritance-issubclass-check',
        descriptionVi: 'Kiểm tra KySuPhanMem kế thừa đúng từ lớp cha NhanVien (issubclass là True)',
        isHidden: false,
        stdinLines: ['Phạm Hoàng', '25000000', '8000000'],
        expectedStdoutContains: [
          'Kỹ sư: Phạm Hoàng | Tổng thu nhập: 33,000,000 VNĐ',
        ],
        pythonAssertCode: `assert "NhanVien" in ns and "KySuPhanMem" in ns, "Cần định nghĩa đủ 2 lớp NhanVien và KySuPhanMem."
assert issubclass(ns["KySuPhanMem"], ns["NhanVien"]), "Lớp KySuPhanMem phải kế thừa từ lớp cha NhanVien."
nv_cha = ns["NhanVien"]("A", 10000000)
assert nv_cha.tinh_thu_nhap() == 10000000, "Phương thức tinh_thu_nhap của lớp cha NhanVien phải trả về luong_co_ban."`,
      },
      {
        id: 'tc-04-verify-super-call-ast',
        descriptionVi: 'Xác thực lớp con gọi hàm super() trong mã nguồn AST',
        isHidden: false,
        stdinLines: ['Nguyễn Hà', '22000000', '3000000'],
        expectedStdoutContains: [
          'Kỹ sư: Nguyễn Hà | Tổng thu nhập: 25,000,000 VNĐ',
        ],
        pythonAssertCode: `tree = ast.parse(user_source)
has_super = any(
    isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id == "super"
    for node in ast.walk(tree)
)
assert has_super, "Hãy sử dụng hàm super() bên trong lớp con KySuPhanMem."`,
      },
      {
        id: 'tc-05-hidden-senior-engineer',
        descriptionVi: 'Kiểm tra ẩn với kỹ sư trưởng (Lương 40,000,000 + Thưởng 15,000,000 = 55,000,000 VNĐ)',
        isHidden: true,
        stdinLines: ['Đặng Vũ', '40000000', '15000000'],
        expectedStdoutContains: [
          'Kỹ sư: Đặng Vũ | Tổng thu nhập: 55,000,000 VNĐ',
        ],
      },
    ],
  },
};

export default m08L03InheritanceSuper;
