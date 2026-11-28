import type { LessonSpec } from '../../../types/lesson';

export const m11L02LocalPyqt5Guide: LessonSpec = {
  id: 'm11-l02-local-pyqt5-guide',
  moduleId: 'm11-gui-track',
  order: 2,
  titleVi: 'Nhánh B — Lộ trình chuyển đổi sang PyQt5 cục bộ & Kiến trúc tách biệt Dữ liệu Giao diện',
  broCodeRef: {
    chapter: 70,
    topic: 'PyQt5 local desktop GUI architecture & ViewModel separation',
  },
  estimatedMinutes: 18,
  runtimeRequirements: ['core', 'stdin_sync', 'vfs_memfs'],
  learningObjectives: [
    'Nắm vững cấu trúc 4 thành phần của một ứng dụng Desktop PyQt5 trên máy tính cá nhân: QApplication, QMainWindow/QWidget, Layout (QVBoxLayout) và kết nối tín hiệu .clicked.connect(...).',
    'Hiểu nguyên lý thiết kế ViewModel (tách biệt hoàn toàn lớp dữ liệu/logic giao diện ra khỏi thư viện vẽ cửa sổ) để tái sử dụng cho cả Web UI và PyQt5.',
    'Tham khảo và tải tệp khung mau_cua_so_pyqt5.py đi kèm trong không gian tệp ảo để chạy ngay trên máy cục bộ.',
  ],
  conceptMarkdownVi: `### 1. Lộ trình chạy PyQt5 trên Máy tính cá nhân (Nhánh B)

Do \`PyQt5\` phụ thuộc vào thư viện đồ họa C++ \`Qt5\` của hệ điều hành Desktop nên không chạy trực tiếp trong trình duyệt. Tuy nhiên, khi bạn mở môi trường ảo \`.venv\` trên máy tính cá nhân (đã học ở M10), chỉ cần 1 lệnh là chạy được ngay tệp **\`mau_cua_so_pyqt5.py\`** đi kèm trong bài học này:

\`\`\`bash
pip install PyQt5
python mau_cua_so_pyqt5.py
\`\`\`

### 2. Kiến trúc ViewModel: Viết 1 Lần, Chạy trên cả Web UI & PyQt5!

Sai lầm phổ biến nhất của người mới học \`PyQt5\` là viết thẳng công thức tính tiền hay kiểm tra lỗi vào bên trong hàm của \`QPushButton\`, khiến mã không thể kiểm thử tự động được. Lập trình viên chuyên nghiệp luôn tách riêng một lớp **\`ViewModel\`** bằng Python thuần:

\`\`\`python
class BoDieuKhienChuyenDoi:
    def __init__(self, ty_gia_usd: int = 25400) -> None:
        self.ty_gia_usd = ty_gia_usd
        self.nhan_ket_qua = "Sẵn sàng"
        self.mau_sac = "gray"
\`\`\`
- Trên **Trình duyệt (Nhánh A):** Gắn \`BoDieuKhienChuyenDoi\` vào thẻ HTML DOM.
- Trên **Máy tính (Nhánh B):** Gắn \`BoDieuKhienChuyenDoi\` vào \`QLabel\` và \`QLineEdit\` của \`PyQt5\`!`,
  predictQuiz: {
    code: `# Giả sử trong lớp CuaSoChinh(QWidget) của PyQt5:
# Cách nào kết nối đúng sự kiện bấm nút với phương thức self.xu_ly_bam?
lenh_A = "self.nut_bam.clicked.connect(self.xu_ly_bam())"
lenh_B = "self.nut_bam.clicked.connect(self.xu_ly_bam)"
print("Lệnh đúng không có ngoặc tròn sau tên hàm:", "()" not in lenh_B.split("connect")[1])`,
    options: [
      'Lệnh đúng không có ngoặc tròn sau tên hàm: False',
      'Lệnh đúng không có ngoặc tròn sau tên hàm: True',
      'Cả hai lệnh A và B đều đúng',
      'SyntaxError',
    ],
    correctIndex: 1,
    explanationVi:
      'Trong PyQt5 (cũng như create_proxy trên Web), khi truyền hàm callback vào .clicked.connect(self.xu_ly_bam), ta truyền THAM CHIẾU HÀM (không có dấu ngoặc tròn ()). Nếu viết self.xu_ly_bam() có ngoặc tròn, hàm sẽ bị gọi ngay lúc khởi tạo cửa sổ chứ không đợi người dùng bấm nút!',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết gán self.mau_sac = "green" trong phương thức cập nhật trạng thái ViewModel khi đổi tiền thành công.',
    blocks: [
      'class BoDieuKhienTyGia:',
      '    def __init__(self, ty_gia: int = 25400) -> None:',
      '        self.ty_gia = ty_gia',
      '        self.mau_sac = "gray"',
      '    def doi_sang_usd(self, vnd: int) -> str:',
      '        self.mau_sac = "green"',
      '        return f"[{self.mau_sac.upper()}] {vnd / self.ty_gia:.2f} USD"',
    ],
    distractors: [],
    fadedBlanks: {
      5: 'self.mau_sac = "green"',
    },
  },
  codingChallenge: {
    promptVi: `Trong cây tệp ảo bên cạnh đã có sẵn tệp **\`mau_cua_so_pyqt5.py\`** minh họa cách dựng cửa sổ \`QWidget\` trên máy tính cá nhân. Nhiệm vụ của bạn trong **\`main.py\`** là hoàn thiện lớp dữ liệu giao diện **\`BoDieuKhienChuyenDoi\` (ViewModel)** dùng chung cho cả Web UI và PyQt5 theo 2 bước:

1. Định nghĩa lớp **\`BoDieuKhienChuyenDoi\`**:
   - \`__init__(self, ty_gia_usd: int = 25400) -> None\`:
     - Gán \`self.ty_gia_usd = ty_gia_usd\`, \`self.nhan_ket_qua = "Sẵn sàng"\` và \`self.mau_sac = "gray"\`.
   - Phương thức \`xu_ly_nhap_vnd(self, chuoi_vnd: str) -> str\`:
     - Dùng \`try ... except ValueError:\` để ép kiểu \`so_tien = int(chuoi_vnd.strip())\`.
     - Nếu \`so_tien < 0\`: chủ động \`raise ValueError("Số tiền âm")\`.
     - Nếu hợp lệ:
       - Tính \`usd = so_tien / self.ty_gia_usd\`.
       - Cập nhật \`self.nhan_ket_qua = f"{so_tien:,} VNĐ = {usd:.2f} USD"\` và \`self.mau_sac = "green"\`.
     - Trong khối \`except ValueError\`:
       - Cập nhật \`self.nhan_ket_qua = "Lỗi: Số tiền VNĐ không hợp lệ!"\` và \`self.mau_sac = "red"\`.
     - Cuối phương thức, trả về chuỗi trạng thái hiển thị:
       \`return f"[{self.mau_sac.upper()}] {self.nhan_ket_qua}"\`
2. Ở chương trình chính, đọc \`ty_gia = int(input())\` và \`chuoi_nhap = input()\`, khởi tạo \`vm = BoDieuKhienChuyenDoi(ty_gia)\`, sau đó in \`print(vm.xu_ly_nhap_vnd(chuoi_nhap))\`.`,
    starterFiles: {
      'main.py': `# Nhánh B: Thiết kế lớp ViewModel tách biệt khỏi UI (dùng chung cho Web DOM & PyQt5)
class BoDieuKhienChuyenDoi:
    # TODO 1: Cài đặt __init__(self, ty_gia_usd: int = 25400)
    # và xu_ly_nhap_vnd(self, chuoi_vnd: str) -> str
    pass


# TODO 2: Đọc ty_gia = int(input()), chuoi_nhap = input() và in kết quả vm.xu_ly_nhap_vnd(chuoi_nhap)
`,
      'mau_cua_so_pyqt5.py': `"""Tệp mẫu chạy PyQt5 trên máy tính cá nhân (Windows / macOS / Linux).
Cách chạy trên máy thật sau khi tạo môi trường ảo .venv:
    pip install PyQt5
    python mau_cua_so_pyqt5.py
"""
# import sys
# from PyQt5.QtWidgets import QApplication, QLabel, QLineEdit, QPushButton, QVBoxLayout, QWidget
# from main import BoDieuKhienChuyenDoi
#
# class CuaSoDoiTien(QWidget):
#     def __init__(self) -> None:
#         super().__init__()
#         self.vm = BoDieuKhienChuyenDoi(25400)
#         self.setWindowTitle("PyVN - Đổi VNĐ sang USD (PyQt5)")
#         self.o_nhap = QLineEdit(self)
#         self.nut_doi = QPushButton("Quy đổi ngay", self)
#         self.nhan_kq = QLabel(self.vm.nhan_ket_qua, self)
#         self.nut_doi.clicked.connect(self.khi_bam_nut)
`,
    },
    solutionCode: `# Nhánh B: Thiết kế lớp ViewModel tách biệt khỏi UI (dùng chung cho Web DOM & PyQt5)
class BoDieuKhienChuyenDoi:
    def __init__(self, ty_gia_usd: int = 25400) -> None:
        self.ty_gia_usd = ty_gia_usd
        self.nhan_ket_qua = "Sẵn sàng"
        self.mau_sac = "gray"

    def xu_ly_nhap_vnd(self, chuoi_vnd: str) -> str:
        try:
            so_tien = int(chuoi_vnd.strip())
            if so_tien < 0:
                raise ValueError("Số tiền không được âm")
            usd = so_tien / self.ty_gia_usd
            self.nhan_ket_qua = f"{so_tien:,} VNĐ = {usd:.2f} USD"
            self.mau_sac = "green"
        except ValueError:
            self.nhan_ket_qua = "Lỗi: Số tiền VNĐ không hợp lệ!"
            self.mau_sac = "red"
        return f"[{self.mau_sac.upper()}] {self.nhan_ket_qua}"


ty_gia = int(input())
chuoi_nhap = input()

vm = BoDieuKhienChuyenDoi(ty_gia)
print(vm.xu_ly_nhap_vnd(chuoi_nhap))
`,
    progressiveHintsVi: [
      'Trong khối try của xu_ly_nhap_vnd, sau khi ép kiểu so_tien = int(chuoi_vnd.strip()), hãy kiểm tra if so_tien < 0: raise ValueError để dùng chung nhánh except ValueError.',
      'Đừng quên cập nhật cả 2 thuộc tính self.nhan_ket_qua và self.mau_sac ("green" khi thành công, "red" khi gặp lỗi) trước khi return.',
      'Khung điền khuyết tham khảo:\nclass BoDieuKhienChuyenDoi:\n    def __init__(self, ty_gia_usd: int = 25400) -> None:\n        self.ty_gia_usd = ty_gia_usd\n        self.nhan_ket_qua = "Sẵn sàng"\n        self.mau_sac = "gray"\n\n    def xu_ly_nhap_vnd(self, chuoi_vnd: str) -> str:\n        try:\n            so_tien = int(chuoi_vnd.strip())\n            if so_tien < 0:\n                raise ValueError\n            usd = so_tien / self.ty_gia_usd\n            self.nhan_ket_qua = f"{so_tien:,} VNĐ = {usd:.2f} USD"\n            self.mau_sac = "green"\n        except ValueError:\n            self.nhan_ket_qua = "Lỗi: Số tiền VNĐ không hợp lệ!"\n            self.mau_sac = ...\n        return f"[{self.mau_sac.upper()}] {self.nhan_ket_qua}"\n\nty_gia = int(input())\nchuoi_nhap = input()\nvm = BoDieuKhienChuyenDoi(ty_gia)\nprint(vm.xu_ly_nhap_vnd(chuoi_nhap))',
    ],
    astRules: {
      mustUseNodes: ['ClassDef', 'FunctionDef', 'Try', 'ExceptHandler', 'Return', 'Call', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-valid-currency-conversion-green',
        descriptionVi: 'Quy đổi hợp lệ 2,540,000 VNĐ ở tỷ giá 25,400 -> [GREEN] 2,540,000 VNĐ = 100.00 USD',
        isHidden: false,
        stdinLines: ['25400', '2540000'],
        expectedStdoutContains: [
          '[GREEN] 2,540,000 VNĐ = 100.00 USD',
        ],
      },
      {
        id: 'tc-02-invalid-text-input-red',
        descriptionVi: 'Nhập chữ không hợp lệ ("hai triệu") -> [RED] Lỗi: Số tiền VNĐ không hợp lệ!',
        isHidden: false,
        stdinLines: ['25400', 'hai triệu'],
        expectedStdoutContains: [
          '[RED] Lỗi: Số tiền VNĐ không hợp lệ!',
        ],
      },
      {
        id: 'tc-03-negative-amount-rejected-red',
        descriptionVi: 'Nhập số tiền âm ("-500000") bị chặn và chuyển trạng thái màu sang [RED]',
        isHidden: false,
        stdinLines: ['25000', '-500000'],
        expectedStdoutContains: [
          '[RED] Lỗi: Số tiền VNĐ không hợp lệ!',
        ],
      },
      {
        id: 'tc-04-verify-viewmodel-state-transitions',
        descriptionVi: 'Kiểm thử trực tiếp đối tượng BoDieuKhienChuyenDoi chuyển trạng thái gray -> green -> red',
        isHidden: false,
        stdinLines: ['25000', '0'],
        expectedStdoutContains: [
          '[GREEN] 0 VNĐ = 0.00 USD',
        ],
        pythonAssertCode: `cls = ns["BoDieuKhienChuyenDoi"]
v = cls()
assert v.mau_sac == "gray" and v.nhan_ket_qua == "Sẵn sàng", "Trạng thái khởi tạo phải là mau_sac='gray' và nhan_ket_qua='Sẵn sàng'."
v.xu_ly_nhap_vnd("25400")
assert v.mau_sac == "green", "Sau khi nhập số hợp lệ, v.mau_sac phải bằng 'green'."
v.xu_ly_nhap_vnd("abc")
assert v.mau_sac == "red", "Sau khi nhập chuỗi lỗi, v.mau_sac phải bằng 'red'."`,
      },
      {
        id: 'tc-05-hidden-fractional-usd-rounding',
        descriptionVi: 'Kiểm tra ẩn làm tròn 2 chữ số thập phân với 1,000,000 VNĐ ở tỷ giá 25,300 (39.53 USD)',
        isHidden: true,
        stdinLines: ['25300', '1000000'],
        expectedStdoutContains: [
          '[GREEN] 1,000,000 VNĐ = 39.53 USD',
        ],
      },
    ],
  },
};

export default m11L02LocalPyqt5Guide;
