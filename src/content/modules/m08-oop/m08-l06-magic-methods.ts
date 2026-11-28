import type { LessonSpec } from '../../../types/lesson';

export const m08L06MagicMethods: LessonSpec = {
  id: 'm08-l06-magic-methods',
  moduleId: 'm08-oop',
  order: 6,
  titleVi: 'Phương thức đặc biệt Magic / Dunder Methods (__str__, __eq__, __len__)',
  broCodeRef: {
    chapter: 55,
    topic: 'Magic methods (dunder methods) in Python',
  },
  estimatedMinutes: 15,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Hiểu cơ chế tự động gọi của các phương thức có 2 dấu gạch dưới hai đầu (Dunder / Magic Methods).',
    'Định nghĩa __str__(self) -> str để tùy chỉnh chuỗi hiển thị thân thiện khi truyền đối tượng vào print() hoặc f-string.',
    'Định nghĩa __eq__(self, other) -> bool cho toán tử == và __len__(self) -> int cho hàm len().',
  ],
  conceptMarkdownVi: `### 1. Magic Methods (Dunder Methods) là gì?

Các phương thức có hai dấu gạch dưới ở đầu và cuối (như \`__init__\`, \`__str__\`, \`__eq__\`) được gọi là **Dunder Methods (Double UNDERscore)**. Bạn không gọi trực tiếp \`sp.__str__()\`, mà Python **tự động gọi chúng** khi bạn dùng các hàm hoặc toán tử quen thuộc:

- **\`__str__(self) -> str\`:** Tự động chạy khi gọi \`print(doi_tuong)\`, \`str(doi_tuong)\` hoặc nhúng \`{doi_tuong}\` vào \`f-string\`. Nếu thiếu \`__str__\`, Python chỉ in ra địa chỉ bộ nhớ khó hiểu như \`<__main__.MonAn object at 0x...>\`.
- **\`__eq__(self, other) -> bool\`:** Tự động chạy khi so sánh **\`obj_1 == obj_2\`**.
- **\`__len__(self) -> int\`:** Tự động chạy khi gọi **\`len(obj)\`**.
- **\`__add__(self, other)\`:** Tự động chạy khi cộng **\`obj_1 + obj_2\`**.

\`\`\`python
class PhieuMuaHang:
    def __init__(self, ma_code: str, menh_gia: int) -> None:
        self.ma_code = ma_code
        self.menh_gia = menh_gia

    def __str__(self) -> str:
        return f"Voucher [{self.ma_code}]: {self.menh_gia:,} VNĐ"

    def __eq__(self, other: object) -> bool:
        return isinstance(other, PhieuMuaHang) and self.menh_gia == other.menh_gia
\`\`\``,
  predictQuiz: {
    code: `class Sach:
    def __init__(self, tua_de: str, so_trang: int):
        self.tua_de = tua_de
        self.so_trang = so_trang

    def __str__(self) -> str:
        return f"《{self.tua_de}》"

    def __len__(self) -> int:
        return self.so_trang

s = Sach("Dế Mèn", 148)
print(s, len(s))`,
    options: [
      '<Sach object> 148',
      '《Dế Mèn》 148',
      'Dế Mèn TypeError',
      '《Dế Mèn》 6',
    ],
    correctIndex: 1,
    explanationVi:
      'Khi truyền s vào print(s), Python tự động gọi phương thức s.__str__() trả về "《Dế Mèn》". Khi gọi len(s), Python tự động gọi s.__len__() trả về số nguyên 148.',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết định nghĩa def __str__(self) -> str: để đối tượng Hộp Quà tự hiển thị đẹp mắt khi in.',
    blocks: [
      'class HopQua:',
      '    def __init__(self, ten_qua: str, gia_tri: int) -> None:',
      '        self.ten_qua = ten_qua',
      '        self.gia_tri = gia_tri',
      '    def __str__(self) -> str:',
      '        return f"Hộp quà {self.ten_qua} ({self.gia_tri:,} VNĐ)"',
      'q = HopQua(input(), int(input()))',
      'print(q)',
    ],
    distractors: [],
    fadedBlanks: {
      4: 'def __str__(self) -> str:',
    },
  },
  codingChallenge: {
    promptVi: `Hệ thống ví điểm thưởng của **Chuỗi Cửa Hàng Bách Hóa Xanh** cần một lớp **\`ViDiemThuong\`** hỗ trợ in trực tiếp bằng \`print()\`, so sánh bằng \`==\` và lấy số điểm bằng hàm \`len()\`. Hãy hoàn thiện chương trình theo 3 bước:

1. Định nghĩa lớp **\`ViDiemThuong\`**:
   - \`__init__(self, chu_vi: str, so_diem: int) -> None\`: gán \`self.chu_vi = chu_vi\` và \`self.so_diem = so_diem\`.
   - \`__str__(self) -> str\`: \`return f"Ví [{self.chu_vi}]: {self.so_diem} điểm"\`.
   - \`__eq__(self, other: object) -> bool\`: trả về \`True\` nếu \`other\` là \`ViDiemThuong\` và có \`self.so_diem == other.so_diem\`, ngược lại \`False\`.
   - \`__len__(self) -> int\`: trả về số điểm hiện có \`return self.so_diem\`.
2. Đọc thông tin 2 ví từ \`input()\`:
   - \`ten_1 = input()\`, \`diem_1 = int(input())\`
   - \`ten_2 = input()\`, \`diem_2 = int(input())\`
3. Khởi tạo \`vi_1 = ViDiemThuong(ten_1, diem_1)\` và \`vi_2 = ViDiemThuong(ten_2, diem_2)\`, sau đó in ra đúng 3 dòng:
   - Dòng 1: \`print(vi_1)\` *(tự động kích hoạt \`__str__\`)*
   - Dòng 2: \`print(vi_2)\` *(tự động kích hoạt \`__str__\`)*
   - Dòng 3: \`print(f"Hai ví bằng điểm: {vi_1 == vi_2} | Tổng gộp: {len(vi_1) + len(vi_2)} điểm")\` *(kích hoạt \`__eq__\` và \`__len__\`)*`,
    starterFiles: {
      'main.py': `# Cài đặt Magic Methods (__str__, __eq__, __len__) cho lớp ViDiemThuong
# TODO 1: Định nghĩa class ViDiemThuong với __init__, __str__, __eq__, __len__

# TODO 2: Đọc ten_1, diem_1, ten_2, diem_2 và khởi tạo vi_1, vi_2

# TODO 3: In vi_1, vi_2 và dòng so sánh == kèm tổng len(vi_1) + len(vi_2)
`,
    },
    solutionCode: `# Cài đặt Magic Methods (__str__, __eq__, __len__) cho lớp ViDiemThuong
class ViDiemThuong:
    def __init__(self, chu_vi: str, so_diem: int) -> None:
        self.chu_vi = chu_vi
        self.so_diem = so_diem

    def __str__(self) -> str:
        return f"Ví [{self.chu_vi}]: {self.so_diem} điểm"

    def __eq__(self, other: object) -> bool:
        if not isinstance(other, ViDiemThuong):
            return False
        return self.so_diem == other.so_diem

    def __len__(self) -> int:
        return self.so_diem


ten_1 = input()
diem_1 = int(input())
ten_2 = input()
diem_2 = int(input())

vi_1 = ViDiemThuong(ten_1, diem_1)
vi_2 = ViDiemThuong(ten_2, diem_2)

print(vi_1)
print(vi_2)
print(f"Hai ví bằng điểm: {vi_1 == vi_2} | Tổng gộp: {len(vi_1) + len(vi_2)} điểm")
`,
    progressiveHintsVi: [
      'Phương thức __str__(self) bắt buộc phải dùng return để trả về một chuỗi (str), tuyệt đối không dùng print() bên trong __str__.',
      'Trong __eq__(self, other), so sánh self.so_diem == other.so_diem. Trong __len__(self), trả về số nguyên self.so_diem.',
      'Khung điền khuyết tham khảo:\nclass ViDiemThuong:\n    def __init__(self, chu_vi: str, so_diem: int) -> None:\n        self.chu_vi = chu_vi\n        self.so_diem = so_diem\n\n    def __str__(self) -> str:\n        return f"Ví [{self.chu_vi}]: {self.so_diem} điểm"\n\n    def __eq__(self, other: object) -> bool:\n        return isinstance(other, ViDiemThuong) and self.so_diem == other.so_diem\n\n    def __len__(self) -> int:\n        return ...\n\nten_1 = input()\ndiem_1 = int(input())\nten_2 = input()\ndiem_2 = int(input())\nvi_1 = ViDiemThuong(ten_1, diem_1)\nvi_2 = ViDiemThuong(ten_2, diem_2)\nprint(vi_1)\nprint(vi_2)\nprint(f"Hai ví bằng điểm: {vi_1 == vi_2} | Tổng gộp: {len(vi_1) + len(vi_2)} điểm")',
    ],
    astRules: {
      mustUseNodes: ['ClassDef', 'FunctionDef', 'Return', 'Assign', 'Call', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-different-points-wallets',
        descriptionVi: 'In đúng __str__ cho 2 ví khác điểm (150 và 200 -> bằng điểm: False | Tổng gộp: 350 điểm)',
        isHidden: false,
        stdinLines: ['Minh Anh', '150', 'Quốc Bảo', '200'],
        expectedStdoutContains: [
          'Ví [Minh Anh]: 150 điểm',
          'Ví [Quốc Bảo]: 200 điểm',
          'Hai ví bằng điểm: False | Tổng gộp: 350 điểm',
        ],
      },
      {
        id: 'tc-02-equal-points-wallets',
        descriptionVi: 'Hai ví khác tên chủ nhưng cùng có 300 điểm -> vi_1 == vi_2 trả về True, Tổng gộp: 600 điểm',
        isHidden: false,
        stdinLines: ['Thu Hà', '300', 'Hải Nam', '300'],
        expectedStdoutContains: [
          'Ví [Thu Hà]: 300 điểm',
          'Ví [Hải Nam]: 300 điểm',
          'Hai ví bằng điểm: True | Tổng gộp: 600 điểm',
        ],
      },
      {
        id: 'tc-03-zero-points-edge',
        descriptionVi: 'Trường hợp biên cả hai ví đều có 0 điểm -> bằng điểm: True | Tổng gộp: 0 điểm',
        isHidden: false,
        stdinLines: ['Khách A', '0', 'Khách B', '0'],
        expectedStdoutContains: [
          'Ví [Khách A]: 0 điểm',
          'Ví [Khách B]: 0 điểm',
          'Hai ví bằng điểm: True | Tổng gộp: 0 điểm',
        ],
      },
      {
        id: 'tc-04-verify-dunder-methods-ast',
        descriptionVi: 'Kiểm tra lớp ViDiemThuong định nghĩa đủ 3 magic methods __str__, __eq__, __len__',
        isHidden: false,
        stdinLines: ['Lan', '50', 'Mai', '75'],
        expectedStdoutContains: [
          'Hai ví bằng điểm: False | Tổng gộp: 125 điểm',
        ],
        pythonAssertCode: `tree = ast.parse(user_source)
fn_names = {node.name for node in ast.walk(tree) if isinstance(node, ast.FunctionDef)}
missing = {"__str__", "__eq__", "__len__"} - fn_names
assert not missing, f"Lớp ViDiemThuong cần định nghĩa đủ các magic methods (thiếu: {', '.join(sorted(missing))})."`,
      },
      {
        id: 'tc-05-hidden-direct-dunder-unit-test',
        descriptionVi: 'Kiểm tra ẩn gọi str(v), v1 == v2 và len(v1) trên đối tượng độc lập',
        isHidden: true,
        stdinLines: ['Tùng', '500', 'Vân', '250'],
        expectedStdoutContains: [
          'Hai ví bằng điểm: False | Tổng gộp: 750 điểm',
        ],
        pythonAssertCode: `cls = ns["ViDiemThuong"]
a = cls("X", 99)
b = cls("Y", 99)
assert str(a) == "Ví [X]: 99 điểm" and (a == b) is True and len(a) == 99, "Một trong các phương thức __str__, __eq__, __len__ chưa hoạt động đúng."`,
      },
    ],
  },
};

export default m08L06MagicMethods;
