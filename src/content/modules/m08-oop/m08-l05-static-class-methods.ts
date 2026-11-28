import type { LessonSpec } from '../../../types/lesson';

export const m08L05StaticClassMethods: LessonSpec = {
  id: 'm08-l05-static-class-methods',
  moduleId: 'm08-oop',
  order: 5,
  titleVi: 'Phương thức tĩnh (@staticmethod) & Phương thức lớp (@classmethod)',
  broCodeRef: {
    chapter: 53,
    topic: 'Static methods and Class methods in Python',
  },
  estimatedMinutes: 15,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Phân biệt 3 loại phương thức trong một lớp: Instance method (nhận self), Class method (gắn @classmethod, nhận cls) và Static method (gắn @staticmethod, không nhận self hay cls).',
    'Sử dụng @classmethod làm hàm tạo thay thế (factory method, ví dụ: tu_chuoi_csv(cls, du_lieu)) hoặc thao tác trên biến lớp.',
    'Sử dụng @staticmethod cho các hàm tiện ích kiểm tra tính hợp lệ gắn liền với chủ đề của lớp.',
  ],
  conceptMarkdownVi: `### 1. Khi nào dùng \`@classmethod\` và \`@staticmethod\`?

Bên cạnh phương thức thông thường (nhận \`self\`), Python còn có 2 loại phương thức đặc biệt gọi trực tiếp qua tên lớp \`TenLop.phuong_thuc(...)\`:

1. **\`@classmethod\` (Phương thức lớp — tham số đầu là \`cls\`):**
   - Nhận chính **Lớp (\`cls\`)** làm tham số đầu tiên.
   - Rất hữu ích để viết **Hàm tạo thay thế (Factory Method)** (ví dụ: bóc tách chuỗi \`"Phở bò-45000"\` rồi gọi \`return cls(ten, int(gia))\`) hoặc đọc/sửa biến lớp.
2. **\`@staticmethod\` (Phương thức tĩnh — không có \`self\` hay \`cls\`):**
   - Hoạt động như một hàm tiện ích bình thường được đặt gọn bên trong không gian tên của lớp (ví dụ: \`SanPham.la_ma_hop_le(ma_sp)\`).

\`\`\`python
class MonAn:
    def __init__(self, ten: str, gia: int) -> None:
        self.ten = ten
        self.gia = gia

    @classmethod
    def tu_chuoi(cls, dong_csv: str) -> "MonAn":
        ten, gia_str = dong_csv.split("-")
        return cls(ten.strip(), int(gia_str))

    @staticmethod
    def la_gia_hop_le(gia: int) -> bool:
        return gia >= 0
\`\`\``,
  predictQuiz: {
    code: `class HocSinh:
    truong = "THPT Chu Văn An"

    @classmethod
    def lay_thong_tin_truong(cls) -> str:
        return f"Trường: {cls.truong}"

    @staticmethod
    def la_diem_hop_le(d: float) -> bool:
        return 0.0 <= d <= 10.0

print(HocSinh.la_diem_hop_le(9.5), HocSinh.lay_thong_tin_truong())`,
    options: [
      'TypeError',
      'True Trường: THPT Chu Văn An',
      'False Trường: THPT Chu Văn An',
      'True None',
    ],
    correctIndex: 1,
    explanationVi:
      'Cả @staticmethod và @classmethod đều có thể gọi trực tiếp từ tên lớp HocSinh mà không cần tạo đối tượng trước. 9.5 nằm trong [0.0, 10.0] nên trả về True, và cls.truong truy cập biến lớp trả về "Trường: THPT Chu Văn An".',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết lời gọi return cls(ten, int(gia_str)) trong @classmethod để tạo đối tượng từ chuỗi.',
    blocks: [
      'class VeSuKien:',
      '    def __init__(self, khu_vuc: str, gia: int) -> None:',
      '        self.khu_vuc = khu_vuc',
      '        self.gia = gia',
      '    @classmethod',
      '    def tu_chuoi(cls, du_lieu: str) -> "VeSuKien":',
      '        ten, gia_str = du_lieu.split(":")',
      '        return cls(ten, int(gia_str))',
    ],
    distractors: [],
    fadedBlanks: {
      7: 'return cls(ten, int(gia_str))',
    },
  },
  codingChallenge: {
    promptVi: `Hệ thống nhập kho của **Siêu Thị Điện Máy Nguyễn Kim** đọc dữ liệu sản phẩm từ chuỗi định dạng \`"Tên sản phẩm|Giá tiền"\` (ví dụ: \`"Nồi chiên không dầu|1850000"\`). Hãy định nghĩa lớp **\`SanPham\`** theo 3 bước:

1. Trong lớp **\`SanPham\`**:
   - Phương thức \`__init__(self, ten_sp: str, gia_ban: int) -> None\`: gán \`self.ten_sp = ten_sp\` và \`self.gia_ban = gia_ban\`.
   - Phương thức lớp gắn **\`@classmethod\`** tên là **\`tu_chuoi(cls, chuoi_tho: str)\`**:
     - Tách \`chuoi_tho\` theo ký tự \`"|"\` (\`ten, gia_str = chuoi_tho.split("|")\`).
     - Trả về đối tượng mới bằng \`return cls(ten.strip(), int(gia_str.strip()))\`.
   - Phương thức tĩnh gắn **\`@staticmethod\`** tên là **\`la_gia_hop_le(gia: int) -> bool\`**:
     - \`return gia >= 10000\` (giá bán hợp lệ tối thiểu là \`10000\` VNĐ).
2. Ở chương trình chính, đọc chuỗi \`dong_du_lieu = input()\` và tạo đối tượng \`sp = SanPham.tu_chuoi(dong_du_lieu)\`.
3. Kiểm tra \`hop_le = SanPham.la_gia_hop_le(sp.gia_ban)\` và in ra đúng 2 dòng:
   - Dòng 1: \`Sản phẩm: <sp.ten_sp> | Giá bán: <sp.gia_ban:,> VNĐ\`
   - Dòng 2: \`Kiểm định giá (>= 10,000 VNĐ): <hop_le>\``,
    starterFiles: {
      'main.py': `# Ứng dụng @classmethod và @staticmethod trong lớp SanPham
# TODO 1: Định nghĩa class SanPham gồm:
# - __init__(self, ten_sp: str, gia_ban: int)
# - @classmethod def tu_chuoi(cls, chuoi_tho: str)
# - @staticmethod def la_gia_hop_le(gia: int) -> bool

# TODO 2: Đọc dong_du_lieu = input(), tạo sp = SanPham.tu_chuoi(dong_du_lieu)

# TODO 3: In 2 dòng kết quả theo định dạng đề bài
`,
    },
    solutionCode: `# Ứng dụng @classmethod và @staticmethod trong lớp SanPham
class SanPham:
    def __init__(self, ten_sp: str, gia_ban: int) -> None:
        self.ten_sp = ten_sp
        self.gia_ban = gia_ban

    @classmethod
    def tu_chuoi(cls, chuoi_tho: str) -> "SanPham":
        ten, gia_str = chuoi_tho.split("|")
        return cls(ten.strip(), int(gia_str.strip()))

    @staticmethod
    def la_gia_hop_le(gia: int) -> bool:
        return gia >= 10000


dong_du_lieu = input()
sp = SanPham.tu_chuoi(dong_du_lieu)
hop_le = SanPham.la_gia_hop_le(sp.gia_ban)

print(f"Sản phẩm: {sp.ten_sp} | Giá bán: {sp.gia_ban:,} VNĐ")
print(f"Kiểm định giá (>= 10,000 VNĐ): {hop_le}")
`,
    progressiveHintsVi: [
      'Phương thức tu_chuoi phải được gắn @classmethod ở dòng ngay phía trên và nhận cls làm tham số đầu tiên: def tu_chuoi(cls, chuoi_tho: str):.',
      'Phương thức la_gia_hop_le phải được gắn @staticmethod và chỉ nhận đúng 1 tham số gia: def la_gia_hop_le(gia: int) -> bool: return gia >= 10000.',
      'Khung điền khuyết tham khảo:\nclass SanPham:\n    def __init__(self, ten_sp: str, gia_ban: int) -> None:\n        self.ten_sp = ten_sp\n        self.gia_ban = gia_ban\n\n    @classmethod\n    def tu_chuoi(cls, chuoi_tho: str):\n        ten, gia_str = chuoi_tho.split("|")\n        return cls(ten.strip(), int(gia_str.strip()))\n\n    @staticmethod\n    def la_gia_hop_le(gia: int) -> bool:\n        return gia >= ...\n\ndong_du_lieu = input()\nsp = SanPham.tu_chuoi(dong_du_lieu)\nprint(f"Sản phẩm: {sp.ten_sp} | Giá bán: {sp.gia_ban:,} VNĐ")\nprint(f"Kiểm định giá (>= 10,000 VNĐ): {SanPham.la_gia_hop_le(sp.gia_ban)}")',
    ],
    astRules: {
      mustUseNodes: ['ClassDef', 'FunctionDef', 'Return', 'Assign', 'Call', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-valid-appliance-from-string',
        descriptionVi: 'Tạo đúng đối tượng từ chuỗi "Nồi chiên không dầu|1850000" và kiểm định giá True',
        isHidden: false,
        stdinLines: ['Nồi chiên không dầu|1850000'],
        expectedStdoutContains: [
          'Sản phẩm: Nồi chiên không dầu | Giá bán: 1,850,000 VNĐ',
          'Kiểm định giá (>= 10,000 VNĐ): True',
        ],
      },
      {
        id: 'tc-02-invalid-low-price-edge',
        descriptionVi: 'Trường hợp biên giá 5,000 VNĐ (< 10,000 VNĐ) trả về kết quả kiểm định False',
        isHidden: false,
        stdinLines: ['Pin tiểu AA|5000'],
        expectedStdoutContains: [
          'Sản phẩm: Pin tiểu AA | Giá bán: 5,000 VNĐ',
          'Kiểm định giá (>= 10,000 VNĐ): False',
        ],
      },
      {
        id: 'tc-03-boundary-exact-10000',
        descriptionVi: 'Trường hợp biên giá đúng 10,000 VNĐ trả về kết quả kiểm định True',
        isHidden: false,
        stdinLines: ['Cáp sạc USB|10000'],
        expectedStdoutContains: [
          'Sản phẩm: Cáp sạc USB | Giá bán: 10,000 VNĐ',
          'Kiểm định giá (>= 10,000 VNĐ): True',
        ],
      },
      {
        id: 'tc-04-verify-decorators-ast',
        descriptionVi: 'Xác thực lớp SanPham sử dụng cả @classmethod và @staticmethod trong AST',
        isHidden: false,
        stdinLines: ['Ấm siêu tốc|350000'],
        expectedStdoutContains: [
          'Sản phẩm: Ấm siêu tốc | Giá bán: 350,000 VNĐ',
        ],
        pythonAssertCode: `tree = ast.parse(user_source)
decorator_names = {
    dec.id
    for node in ast.walk(tree)
    if isinstance(node, ast.FunctionDef)
    for dec in node.decorator_list
    if isinstance(dec, ast.Name)
}
assert "classmethod" in decorator_names and "staticmethod" in decorator_names, "Cần sử dụng đủ cả hai decorator @classmethod và @staticmethod."`,
      },
      {
        id: 'tc-05-hidden-whitespace-around-pipe',
        descriptionVi: 'Kiểm tra ẩn với chuỗi có khoảng trắng thừa "  Máy lọc không khí | 4200000  "',
        isHidden: true,
        stdinLines: ['  Máy lọc không khí | 4200000  '],
        expectedStdoutContains: [
          'Sản phẩm: Máy lọc không khí | Giá bán: 4,200,000 VNĐ',
          'Kiểm định giá (>= 10,000 VNĐ): True',
        ],
      },
    ],
  },
};

export default m08L05StaticClassMethods;
