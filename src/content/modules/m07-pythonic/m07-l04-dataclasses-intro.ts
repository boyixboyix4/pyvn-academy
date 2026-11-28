import type { LessonSpec } from '../../../types/lesson';

export const m07L04DataclassesIntro: LessonSpec = {
  id: 'm07-l04-dataclasses-intro',
  moduleId: 'm07-pythonic',
  order: 4,
  titleVi: 'Nhận diện & Mô hình hóa dữ liệu sạch với @dataclass',
  broCodeRef: {
    chapter: 37,
    topic: 'Modern Python dataclasses',
  },
  estimatedMinutes: 15,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Hiểu lợi ích của @dataclass (từ mô-đun chuẩn dataclasses) so với việc lưu dữ liệu bằng tuple chỉ mục số khó nhớ (hs[0], hs[1]).',
    'Khai báo một lớp dữ liệu @dataclass với các trường có Type Hints và giá trị mặc định.',
    'Truy cập thuộc tính trực quan qua dấu chấm (mon.ten_mon, mon.don_gia) trước khi bước sang Học phần OOP chuyên sâu M8.',
  ],
  conceptMarkdownVi: `### 1. Vì sao \`@dataclass\` tốt hơn \`tuple\` chỉ mục số?

Khi lưu thông tin bằng \`tuple\` như \`sp = ("Cà phê", 25000, 2)\`, bạn phải nhớ \`sp[0]\` là tên, \`sp[1]\` là giá, \`sp[2]\` là số lượng — rất dễ nhầm lẫn!

Thư viện chuẩn \`dataclasses\` của Python cung cấp bộ trang trí **\`@dataclass\`** kết hợp cùng **Type Hints** đã học ở M6 để tạo kiểu dữ liệu có tên thuộc tính rõ ràng chỉ trong vài dòng:

\`\`\`python
from dataclasses import dataclass

@dataclass
class MonUong:
    ten_mon: str
    don_gia: int
    so_luong: int = 1

ly_tra = MonUong(ten_mon="Trà đào", don_gia=35000, so_luong=2)
print(f"{ly_tra.ten_mon}: {ly_tra.don_gia * ly_tra.so_luong:,} VNĐ")
\`\`\`

### 2. Đặc quyền tự động của \`@dataclass\`
Python tự động sinh sẵn hàm khởi tạo, hàm in đẹp mắt \`print(ly_tra)\` và cả phép so sánh bằng \`==\` giữa hai đối tượng dữ liệu!`,
  predictQuiz: {
    code: `from dataclasses import dataclass

@dataclass
class VeTau:
    ga_den: str
    gia_ve: int = 150000

ve_1 = VeTau("Huế")
ve_2 = VeTau("Huế", 150000)
print(ve_1.gia_ve, ve_1 == ve_2)`,
    options: [
      '150000 False',
      '150000 True',
      'None True',
      'TypeError',
    ],
    correctIndex: 1,
    explanationVi:
      've_1("Huế") dùng giá trị mặc định gia_ve = 150000. Đặc biệt, @dataclass tự động định nghĩa phép so sánh == dựa trên giá trị các trường, nên ve_1 == ve_2 trả về True.',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết bộ trang trí @dataclass để tạo lớp dữ liệu HocSinh gọn gàng.',
    blocks: [
      'from dataclasses import dataclass',
      '@dataclass',
      'class HocSinh:',
      '    ho_ten: str',
      '    diem_tb: float',
      'hs = HocSinh(input(), float(input()))',
      'print(f"Học sinh: {hs.ho_ten} - Điểm: {hs.diem_tb}")',
    ],
    distractors: [],
    fadedBlanks: {
      1: '@dataclass',
    },
  },
  codingChallenge: {
    promptVi: `Hệ thống quản lý vé máy bay của **Vietnam Airlines** sử dụng \`@dataclass\` để lưu thông tin vé hành khách rõ ràng. Hãy hoàn thiện chương trình theo 3 bước:

1. Nhập \`from dataclasses import dataclass\` và khai báo lớp dữ liệu **\`VeMayBay\`** được gắn **\`@dataclass\`** với 3 trường có Type Hints:
   - \`hanh_khach: str\`
   - \`chang_bay: str\`
   - \`gia_ve: int = 1200000\` (mặc định là \`1200000\` VNĐ)
2. Đọc 3 dòng dữ liệu từ \`input()\`:
   - \`ten_khach = input()\`
   - \`chang = input()\`
   - \`gia_tuy_chinh = int(input())\`
3. Tạo 2 đối tượng \`VeMayBay\` và in ra đúng 2 dòng:
   - Tạo \`ve_tieu_chuan = VeMayBay(ten_khach, chang)\` (dùng giá vé mặc định) và in:
     \`Vé tiêu chuẩn: <ve_tieu_chuan.hanh_khach> | Chặng <ve_tieu_chuan.chang_bay> | Giá: <ve_tieu_chuan.gia_ve:,> VNĐ\`
   - Tạo \`ve_thuong_gia = VeMayBay(ten_khach, chang, gia_tuy_chinh)\` và in:
     \`Vé tùy chỉnh: <ve_thuong_gia.hanh_khach> | Chặng <ve_thuong_gia.chang_bay> | Giá: <ve_thuong_gia.gia_ve:,> VNĐ\``,
    starterFiles: {
      'main.py': `# Mô hình hóa dữ liệu vé máy bay với @dataclass
from dataclasses import dataclass

# TODO 1: Khai báo @dataclass class VeMayBay với hanh_khach: str, chang_bay: str, gia_ve: int = 1200000

# TODO 2: Đọc ten_khach (str), chang (str), gia_tuy_chinh (int)

# TODO 3: Khởi tạo ve_tieu_chuan, ve_thuong_gia và in 2 dòng kết quả
`,
    },
    solutionCode: `# Mô hình hóa dữ liệu vé máy bay với @dataclass
from dataclasses import dataclass


@dataclass
class VeMayBay:
    hanh_khach: str
    chang_bay: str
    gia_ve: int = 1200000


ten_khach = input()
chang = input()
gia_tuy_chinh = int(input())

ve_tieu_chuan = VeMayBay(ten_khach, chang)
ve_thuong_gia = VeMayBay(ten_khach, chang, gia_tuy_chinh)

print(
    f"Vé tiêu chuẩn: {ve_tieu_chuan.hanh_khach} "
    f"| Chặng {ve_tieu_chuan.chang_bay} | Giá: {ve_tieu_chuan.gia_ve:,} VNĐ"
)
print(
    f"Vé tùy chỉnh: {ve_thuong_gia.hanh_khach} "
    f"| Chặng {ve_thuong_gia.chang_bay} | Giá: {ve_thuong_gia.gia_ve:,} VNĐ"
)
`,
    progressiveHintsVi: [
      'Đặt dòng @dataclass ngay phía trên dòng class VeMayBay:. Bên trong lớp, khai báo 3 thuộc tính có chú thích kiểu dữ liệu (Type Hints) trên 3 dòng thụt lề.',
      'Khi tạo ve_tieu_chuan = VeMayBay(ten_khach, chang), thuộc tính ve_tieu_chuan.gia_ve sẽ tự động nhận giá trị mặc định 1200000.',
      'Khung điền khuyết tham khảo:\nfrom dataclasses import dataclass\n\n@dataclass\nclass VeMayBay:\n    hanh_khach: str\n    chang_bay: str\n    gia_ve: int = ...\n\nten_khach = input()\nchang = input()\ngia_tuy_chinh = int(input())\n\nve_tieu_chuan = VeMayBay(ten_khach, chang)\nve_thuong_gia = VeMayBay(ten_khach, chang, gia_tuy_chinh)\nprint(f"Vé tiêu chuẩn: {ve_tieu_chuan.hanh_khach} | Chặng {ve_tieu_chuan.chang_bay} | Giá: {ve_tieu_chuan.gia_ve:,} VNĐ")\nprint(f"Vé tùy chỉnh: {ve_thuong_gia.hanh_khach} | Chặng {ve_thuong_gia.chang_bay} | Giá: {ve_thuong_gia.gia_ve:,} VNĐ")',
    ],
    astRules: {
      mustUseNodes: ['ClassDef', 'AnnAssign', 'Assign', 'Call', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-standard-and-business-ticket',
        descriptionVi: 'Khởi tạo đúng vé tiêu chuẩn (1,200,000 VNĐ) và vé thương gia (3,500,000 VNĐ) chặng HAN-SGN',
        isHidden: false,
        stdinLines: ['Lê Minh Khôi', 'HAN-SGN', '3500000'],
        expectedStdoutContains: [
          'Vé tiêu chuẩn: Lê Minh Khôi | Chặng HAN-SGN | Giá: 1,200,000 VNĐ',
          'Vé tùy chỉnh: Lê Minh Khôi | Chặng HAN-SGN | Giá: 3,500,000 VNĐ',
        ],
      },
      {
        id: 'tc-02-promo-zero-ticket-edge',
        descriptionVi: 'Trường hợp biên vé khuyến mãi 0 đồng cho chặng SGN-DAD',
        isHidden: false,
        stdinLines: ['Trần Thu Hà', 'SGN-DAD', '0'],
        expectedStdoutContains: [
          'Vé tiêu chuẩn: Trần Thu Hà | Chặng SGN-DAD | Giá: 1,200,000 VNĐ',
          'Vé tùy chỉnh: Trần Thu Hà | Chặng SGN-DAD | Giá: 0 VNĐ',
        ],
      },
      {
        id: 'tc-03-dataclass-equality-check',
        descriptionVi: 'Lớp VeMayBay được gắn @dataclass hỗ trợ so sánh == giữa hai vé có cùng giá trị',
        isHidden: false,
        stdinLines: ['Phạm Gia Bảo', 'HAN-PQC', '1200000'],
        expectedStdoutContains: [
          'Vé tùy chỉnh: Phạm Gia Bảo | Chặng HAN-PQC | Giá: 1,200,000 VNĐ',
        ],
        pythonAssertCode: `assert "VeMayBay" in ns, "Cần định nghĩa lớp VeMayBay."
cls = ns["VeMayBay"]
assert cls("A", "B") == cls("A", "B", 1200000), "VeMayBay phải được gắn @dataclass với gia_ve mặc định là 1200000."`,
      },
      {
        id: 'tc-04-verify-dataclass-decorator-ast',
        descriptionVi: 'Xác thực lớp VeMayBay sử dụng decorator @dataclass trong AST',
        isHidden: false,
        stdinLines: ['Nguyễn Hải Yến', 'DAD-CXR', '950000'],
        expectedStdoutContains: [
          'Vé tùy chỉnh: Nguyễn Hải Yến | Chặng DAD-CXR | Giá: 950,000 VNĐ',
        ],
        pythonAssertCode: `tree = ast.parse(user_source)
class_nodes = [node for node in ast.walk(tree) if isinstance(node, ast.ClassDef) and node.name == "VeMayBay"]
assert class_nodes and len(class_nodes[0].decorator_list) >= 1, "Lớp VeMayBay phải được gắn @dataclass."`,
      },
      {
        id: 'tc-05-hidden-international-route',
        descriptionVi: 'Kiểm tra ẩn với chặng quốc tế SGN-NRT (8,900,000 VNĐ)',
        isHidden: true,
        stdinLines: ['Đặng Quốc Tuấn', 'SGN-NRT', '8900000'],
        expectedStdoutContains: [
          'Vé tiêu chuẩn: Đặng Quốc Tuấn | Chặng SGN-NRT | Giá: 1,200,000 VNĐ',
          'Vé tùy chỉnh: Đặng Quốc Tuấn | Chặng SGN-NRT | Giá: 8,900,000 VNĐ',
        ],
      },
    ],
  },
};

export default m07L04DataclassesIntro;
