import type { LessonSpec } from '../../../types/lesson';

export const m08L02ClassVsInstanceVars: LessonSpec = {
  id: 'm08-l02-class-vs-instance-vars',
  moduleId: 'm08-oop',
  order: 2,
  titleVi: 'Biến lớp (Class Variables) vs Biến thể hiện (Instance Variables)',
  broCodeRef: {
    chapter: 47,
    topic: 'Class variables vs instance variables in Python',
  },
  estimatedMinutes: 15,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Phân biệt Biến thể hiện (Instance Variable — gắn với self., riêng biệt cho từng đối tượng) và Biến lớp (Class Variable — khai báo ngay trong thân class, dùng chung cho mọi đối tượng).',
    'Sử dụng biến lớp TenLop.ten_bien bên trong __init__ để đếm tổng số đối tượng đã được khởi tạo.',
    'Tránh bẫy gán self.bien_lop = ... vô tình tạo biến thể hiện che khuất biến lớp.',
  ],
  conceptMarkdownVi: `### 1. Biến thể hiện (\`self.x\`) khác Biến lớp (\`TenLop.x\`) ra sao?

- **Biến thể hiện (Instance Variable):** Khai báo bên trong \`__init__\` qua \`self.ten_bien\`. Mỗi đối tượng sở hữu một bản sao riêng (ví dụ: \`self.ho_ten\`, \`self.so_du\`).
- **Biến lớp (Class Variable):** Khai báo ngay bên dưới dòng \`class TenLop:\` (ngoài mọi phương thức). **Tất cả các đối tượng của lớp đó đều chia sẻ chung biến này** (ví dụ: \`lai_suat_chung\`, \`tong_so_tai_khoan\`).

### 2. Đếm số lượng đối tượng bằng Biến lớp

Khi muốn cập nhật biến lớp (như tăng bộ đếm mỗi khi có một đối tượng mới ra đời), hãy truy cập qua **tên lớp** \`TenLop.tong_so += 1\` bên trong \`__init__\`:

\`\`\`python
class HocVien:
    truong = "PyVN Academy"  # Biến lớp dùng chung
    tong_hoc_vien = 0        # Biến lớp đếm số lượng

    def __init__(self, ten: str) -> None:
        self.ten = ten       # Biến thể hiện riêng
        HocVien.tong_hoc_vien += 1

hv1 = HocVien("An")
hv2 = HocVien("Bình")
print(HocVien.truong, "- Tổng số:", HocVien.tong_hoc_vien)
\`\`\``,
  predictQuiz: {
    code: `class CuaHang:
    thue_vat = 0.08
    so_chi_nhanh = 0

    def __init__(self, quan: str):
        self.quan = quan
        CuaHang.so_chi_nhanh += 1

ch1 = CuaHang("Quận 1")
ch2 = CuaHang("Cầu Giấy")
print(ch1.thue_vat, CuaHang.so_chi_nhanh)`,
    options: [
      '0.08 1',
      '0.08 2',
      '0.08 0',
      'AttributeError',
    ],
    correctIndex: 1,
    explanationVi:
      'Mỗi lần gọi CuaHang(...) thì hàm __init__ chạy và tăng biến lớp CuaHang.so_chi_nhanh thêm 1. Sau khi tạo ch1 và ch2, biến lớp CuaHang.so_chi_nhanh bằng 2, và mọi đối tượng đều đọc được biến lớp thue_vat là 0.08.',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết câu lệnh VeXe.tong_ve_da_ban += 1 để đếm tổng số vé xe đã phát hành bằng biến lớp.',
    blocks: [
      'class VeXe:',
      '    nha_xe = "Phương Trang"',
      '    tong_ve_da_ban = 0',
      '    def __init__(self, hanh_khach: str) -> None:',
      '        self.hanh_khach = hanh_khach',
      '        VeXe.tong_ve_da_ban += 1',
      'v1 = VeXe(input())',
      'print(f"{VeXe.nha_xe} - Đã bán: {VeXe.tong_ve_da_ban} vé")',
    ],
    distractors: [],
    fadedBlanks: {
      5: 'VeXe.tong_ve_da_ban += 1',
    },
  },
  codingChallenge: {
    promptVi: `Hệ thống quản lý sổ tiết kiệm của **Ngân Hàng Techcombank** cần chia sẻ cùng một mức lãi suất năm cho toàn bộ sổ tiết kiệm và tự động đếm tổng số sổ đã mở. Hãy viết chương trình theo 3 bước:

1. Định nghĩa lớp **\`SoTietKiem\`**:
   - Có **2 biến lớp (Class Variables)**:
     - \`lai_suat_nam: float = 0.06\` (tương ứng 6%/năm)
     - \`tong_so_so: int = 0\` (đếm số lượng sổ tiết kiệm đã mở)
   - Phương thức \`__init__(self, chu_so: str, tien_gui: int) -> None\`:
     - Gán 2 biến thể hiện \`self.chu_so = chu_so\` và \`self.tien_gui = tien_gui\`.
     - Tăng biến lớp \`SoTietKiem.tong_so_so += 1\`.
   - Phương thức \`tinh_lai_mot_nam(self) -> int\`:
     - \`return round(self.tien_gui * SoTietKiem.lai_suat_nam)\`.
2. Ở chương trình chính, đọc thông tin của 2 sổ tiết kiệm từ \`input()\`:
   - \`khach_1 = input()\`, \`tien_1 = int(input())\`
   - \`khach_2 = input()\`, \`tien_2 = int(input())\`
3. Khởi tạo \`so_1 = SoTietKiem(khach_1, tien_1)\` và \`so_2 = SoTietKiem(khach_2, tien_2)\`, sau đó in ra đúng 3 dòng:
   - Dòng 1: \`Tổng số sổ đã mở: <SoTietKiem.tong_so_so>\`
   - Dòng 2: \`Sổ 1 (<so_1.chu_so>): Lãi <so_1.tinh_lai_mot_nam():,> VNĐ\`
   - Dòng 3: \`Sổ 2 (<so_2.chu_so>): Lãi <so_2.tinh_lai_mot_nam():,> VNĐ\``,
    starterFiles: {
      'main.py': `# Phân biệt Biến lớp (Class Variables) và Biến thể hiện (Instance Variables)
# TODO 1: Định nghĩa class SoTietKiem với 2 biến lớp lai_suat_nam = 0.06, tong_so_so = 0
# cùng __init__(self, chu_so, tien_gui) và tinh_lai_mot_nam(self)

# TODO 2: Đọc khach_1, tien_1, khach_2, tien_2 và khởi tạo so_1, so_2

# TODO 3: In 3 dòng kết quả theo định dạng đề bài
`,
    },
    solutionCode: `# Phân biệt Biến lớp (Class Variables) và Biến thể hiện (Instance Variables)
class SoTietKiem:
    lai_suat_nam: float = 0.06
    tong_so_so: int = 0

    def __init__(self, chu_so: str, tien_gui: int) -> None:
        self.chu_so = chu_so
        self.tien_gui = tien_gui
        SoTietKiem.tong_so_so += 1

    def tinh_lai_mot_nam(self) -> int:
        return round(self.tien_gui * SoTietKiem.lai_suat_nam)


khach_1 = input()
tien_1 = int(input())
khach_2 = input()
tien_2 = int(input())

so_1 = SoTietKiem(khach_1, tien_1)
so_2 = SoTietKiem(khach_2, tien_2)

print(f"Tổng số sổ đã mở: {SoTietKiem.tong_so_so}")
print(f"Sổ 1 ({so_1.chu_so}): Lãi {so_1.tinh_lai_mot_nam():,} VNĐ")
print(f"Sổ 2 ({so_2.chu_so}): Lãi {so_2.tinh_lai_mot_nam():,} VNĐ")
`,
    progressiveHintsVi: [
      'Đặt lai_suat_nam = 0.06 và tong_so_so = 0 ngay bên dưới dòng class SoTietKiem: (thụt lề 4 dấu cách, ngoài __init__).',
      'Bên trong __init__, nhớ viết SoTietKiem.tong_so_so += 1 (dùng tên lớp SoTietKiem thay vì self) để tăng bộ đếm chung của cả lớp.',
      'Khung điền khuyết tham khảo:\nclass SoTietKiem:\n    lai_suat_nam = 0.06\n    tong_so_so = 0\n\n    def __init__(self, chu_so: str, tien_gui: int) -> None:\n        self.chu_so = chu_so\n        self.tien_gui = tien_gui\n        SoTietKiem.tong_so_so += ...\n\n    def tinh_lai_mot_nam(self) -> int:\n        return round(self.tien_gui * SoTietKiem.lai_suat_nam)\n\nkhach_1 = input()\ntien_1 = int(input())\nkhach_2 = input()\ntien_2 = int(input())\nso_1 = SoTietKiem(khach_1, tien_1)\nso_2 = SoTietKiem(khach_2, tien_2)\nprint(f"Tổng số sổ đã mở: {SoTietKiem.tong_so_so}")\nprint(f"Sổ 1 ({so_1.chu_so}): Lãi {so_1.tinh_lai_mot_nam():,} VNĐ")\nprint(f"Sổ 2 ({so_2.chu_so}): Lãi {so_2.tinh_lai_mot_nam():,} VNĐ")',
    ],
    astRules: {
      mustUseNodes: ['ClassDef', 'FunctionDef', 'Return', 'Assign', 'Call', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-two-accounts-created',
        descriptionVi: 'Mở 2 sổ tiết kiệm (10,000,000 và 50,000,000 VNĐ): tong_so_so = 2, lãi 600,000 và 3,000,000 VNĐ',
        isHidden: false,
        stdinLines: ['Nguyễn Minh', '10000000', 'Trần Lan', '50000000'],
        expectedStdoutContains: [
          'Tổng số sổ đã mở: 2',
          'Sổ 1 (Nguyễn Minh): Lãi 600,000 VNĐ',
          'Sổ 2 (Trần Lan): Lãi 3,000,000 VNĐ',
        ],
      },
      {
        id: 'tc-02-zero-deposit-edge',
        descriptionVi: 'Trường hợp biên sổ tiết kiệm có số dư 0 VNĐ vẫn được đếm vào tong_so_so (2) với lãi 0 VNĐ',
        isHidden: false,
        stdinLines: ['Lê Hải', '0', 'Phạm Hương', '20000000'],
        expectedStdoutContains: [
          'Tổng số sổ đã mở: 2',
          'Sổ 1 (Lê Hải): Lãi 0 VNĐ',
          'Sổ 2 (Phạm Hương): Lãi 1,200,000 VNĐ',
        ],
      },
      {
        id: 'tc-03-shared-class-variable-update',
        descriptionVi: 'Khi thay đổi biến lớp SoTietKiem.lai_suat_nam, mọi sổ tiết kiệm đều tính theo lãi suất mới',
        isHidden: false,
        stdinLines: ['Vũ Tùng', '1000000', 'Đỗ Mai', '2000000'],
        expectedStdoutContains: [
          'Sổ 1 (Vũ Tùng): Lãi 60,000 VNĐ',
          'Sổ 2 (Đỗ Mai): Lãi 120,000 VNĐ',
        ],
        pythonAssertCode: `cls = ns["SoTietKiem"]
assert hasattr(cls, "lai_suat_nam") and hasattr(cls, "tong_so_so"), "Lớp SoTietKiem phải có 2 biến lớp lai_suat_nam và tong_so_so."
s_test = cls("Test", 1000000)
assert cls.tong_so_so == 3, "Tạo thêm 1 đối tượng SoTietKiem phải tăng SoTietKiem.tong_so_so lên 3."`,
      },
      {
        id: 'tc-04-large-savings-100m',
        descriptionVi: 'Tính đúng lãi 1 năm cho sổ 100,000,000 VNĐ (6,000,000 VNĐ) và 250,000,000 VNĐ (15,000,000 VNĐ)',
        isHidden: false,
        stdinLines: ['Hoàng Bách', '100000000', 'Ngô Thảo', '250000000'],
        expectedStdoutContains: [
          'Sổ 1 (Hoàng Bách): Lãi 6,000,000 VNĐ',
          'Sổ 2 (Ngô Thảo): Lãi 15,000,000 VNĐ',
        ],
      },
      {
        id: 'tc-05-hidden-rate-change-test',
        descriptionVi: 'Kiểm tra ẩn tính chia sẻ của biến lớp lai_suat_nam khi ngân hàng điều chỉnh lãi suất',
        isHidden: true,
        stdinLines: ['Khánh', '5000000', 'Linh', '15000000'],
        expectedStdoutContains: [
          'Sổ 1 (Khánh): Lãi 300,000 VNĐ',
          'Sổ 2 (Linh): Lãi 900,000 VNĐ',
        ],
      },
    ],
  },
};

export default m08L02ClassVsInstanceVars;
