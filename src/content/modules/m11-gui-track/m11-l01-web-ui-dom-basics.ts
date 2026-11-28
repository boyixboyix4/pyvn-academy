import type { LessonSpec } from '../../../types/lesson';

export const m11L01WebUiDomBasics: LessonSpec = {
  id: 'm11-l01-web-ui-dom-basics',
  moduleId: 'm11-gui-track',
  order: 1,
  titleVi: 'Nhánh A — Điều khiển HTML/DOM bằng Python qua FFI của Pyodide (Nhãn, Nút bấm, Sự kiện & CSS)',
  broCodeRef: {
    chapter: 66,
    topic: 'GUI development: Labels, buttons, click events and CSS styling',
  },
  estimatedMinutes: 18,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Hiểu cơ chế Foreign Function Interface (FFI) của Pyodide (import js, pyodide.ffi.create_proxy) cho phép Python điều khiển trực tiếp cây HTML DOM trên trình duyệt.',
    'Mô hình hóa phần tử giao diện (Widget / DOM Element) bằng lớp Python đóng gói tên thẻ, nội dung văn bản, lớp CSS và bộ đếm sự kiện click.',
    'Kết xuất (render) trạng thái đối tượng Python thành chuỗi thẻ HTML chuẩn trong vùng Sandbox.',
  ],
  conceptMarkdownVi: `### 1. Từ Cửa sổ Desktop sang Giao diện Web UI (Pyodide FFI DOM)

Trong khóa học truyền thống trên máy tính, các bài từ #66–#74 sử dụng thư viện \`PyQt5\` để vẽ nhãn (\`QLabel\`), nút bấm (\`QPushButton\`) và tô màu bằng bảng kiểu dáng CSS. Khi chạy Python 3.14 trực tiếp trên trình duyệt, bạn sở hữu một công cụ giao diện còn mạnh mẽ hơn: **cây HTML5 & CSS3 DOM** qua cầu nối **Pyodide FFI**!

- **Truy cập phần tử trang web:** \`import js\` -> \`nut = js.document.getElementById("btn-dat-mon")\`
- **Gắn hàm Python vào sự kiện Click:** Dùng \`create_proxy(ham_python)\` để trình duyệt giữ hàm callback không bị thu gom rác:
  \`\`\`python
  from pyodide.ffi import create_proxy
  # nut.addEventListener("click", create_proxy(khi_bam_nut))
  \`\`\`

### 2. Mô hình Hóa Phần Tử DOM trong Vùng Sandbox (\`TheGiaoDienDOM\`)

Để vừa kết xuất giao diện an toàn trong vùng Sandbox vừa kiểm thử tự động được mọi trạng thái trước và sau khi người dùng click, ta đóng gói mỗi thành phần UI thành một đối tượng Python:

\`\`\`python
class TheGiaoDienDOM:
    def __init__(self, ten_the: str, noi_dung: str, css_class: str) -> None:
        self.ten_the = ten_the
        self.noi_dung = noi_dung
        self.css_class = css_class
        self.so_lan_click = 0

    def render_html(self) -> str:
        return f'<{self.ten_the} class="{self.css_class}">{self.noi_dung}</{self.ten_the}>'
\`\`\``,
  predictQuiz: {
    code: `class NutBamDOM:
    def __init__(self, nhan: str):
        self.nhan = nhan
        self.dem = 0

    def click(self) -> None:
        self.dem += 1
        self.nhan = f"Đã chọn ({self.dem})"

b = NutBamDOM("Đặt món")
b.click()
b.click()
print(f"<button>{b.nhan}</button>")`,
    options: [
      '<button>Đặt món</button>',
      '<button>Đã chọn (1)</button>',
      '<button>Đã chọn (2)</button>',
      'AttributeError',
    ],
    correctIndex: 2,
    explanationVi:
      'Mỗi lần gọi b.click() sẽ tăng self.dem thêm 1 và cập nhật lại nhãn self.nhan. Sau 2 lần gọi click(), self.dem bằng 2 nên chuỗi kết xuất là "<button>Đã chọn (2)</button>".',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết thuộc tính self.so_lan_click += 1 trong phương thức xử lý sự kiện click của phần tử DOM.',
    blocks: [
      'class TheGiaoDienDOM:',
      '    def __init__(self, ten_the: str, noi_dung: str) -> None:',
      '        self.ten_the = ten_the',
      '        self.noi_dung = noi_dung',
      '        self.so_lan_click = 0',
      '    def kich_hoat_click(self, nhan_moi: str) -> None:',
      '        self.so_lan_click += 1',
      '        self.noi_dung = nhan_moi',
    ],
    distractors: [],
    fadedBlanks: {
      6: 'self.so_lan_click += 1',
    },
  },
  codingChallenge: {
    promptVi: `Hệ thống Kiosk tự phục vụ của **Rạp Chiếu Phim CGV** sử dụng lớp **\`TheGiaoDienDOM\`** để quản lý trạng thái nút bấm đặt vé trong vùng Sandbox Web UI. Hãy hoàn thiện chương trình theo 3 bước:

1. Định nghĩa lớp **\`TheGiaoDienDOM\`**:
   - \`__init__(self, ten_the: str, noi_dung: str, css_class: str = "pyvn-btn") -> None\`:
     - Gán \`self.ten_the = ten_the\`, \`self.noi_dung = noi_dung\`, \`self.css_class = css_class\` và \`self.so_lan_click = 0\`.
   - Phương thức \`kich_hoat_click(self, nhan_moi: str) -> None\`:
     - Tăng \`self.so_lan_click += 1\` và cập nhật \`self.noi_dung = nhan_moi\`.
   - Phương thức \`render_html(self) -> str\`:
     - Trả về chuỗi thẻ HTML có thuộc tính \`class\` và \`data-clicks\`:
       \`f'<{self.ten_the} class="{self.css_class}" data-clicks="{self.so_lan_click}">{self.noi_dung}</{self.ten_the}>'\`
2. Ở chương trình chính, đọc 3 dòng từ \`input()\`:
   - \`nhan_ban_dau = input().strip()\`
   - \`lop_css = input().strip()\`
   - \`nhan_sau_click = input().strip()\`
3. Khởi tạo \`nut_dat_ve = TheGiaoDienDOM("button", nhan_ban_dau, lop_css)\`:
   - In dòng 1: \`f"Trước click: {nut_dat_ve.render_html()}"\`
   - Gọi \`nut_dat_ve.kich_hoat_click(nhan_sau_click)\`
   - In dòng 2: \`f"Sau click: {nut_dat_ve.render_html()}"\``,
    starterFiles: {
      'main.py': `# Nhánh A: Điều khiển phần tử HTML/DOM và sự kiện Click trong vùng Sandbox
class TheGiaoDienDOM:
    # TODO 1: Cài đặt __init__, kich_hoat_click(self, nhan_moi) và render_html(self)
    pass


# TODO 2: Đọc nhan_ban_dau, lop_css, nhan_sau_click
# TODO 3: Tạo nut_dat_ve = TheGiaoDienDOM("button", ...), in trước và sau khi gọi kich_hoat_click
`,
    },
    solutionCode: `# Nhánh A: Điều khiển phần tử HTML/DOM và sự kiện Click trong vùng Sandbox
class TheGiaoDienDOM:
    def __init__(
        self, ten_the: str, noi_dung: str, css_class: str = "pyvn-btn"
    ) -> None:
        self.ten_the = ten_the
        self.noi_dung = noi_dung
        self.css_class = css_class
        self.so_lan_click = 0

    def kich_hoat_click(self, nhan_moi: str) -> None:
        self.so_lan_click += 1
        self.noi_dung = nhan_moi

    def render_html(self) -> str:
        return (
            f'<{self.ten_the} class="{self.css_class}" '
            f'data-clicks="{self.so_lan_click}">{self.noi_dung}</{self.ten_the}>'
        )


nhan_ban_dau = input().strip()
lop_css = input().strip()
nhan_sau_click = input().strip()

nut_dat_ve = TheGiaoDienDOM("button", nhan_ban_dau, lop_css)
print(f"Trước click: {nut_dat_ve.render_html()}")
nut_dat_ve.kich_hoat_click(nhan_sau_click)
print(f"Sau click: {nut_dat_ve.render_html()}")
`,
    progressiveHintsVi: [
      'Trong render_html(self), hãy dùng dấu nháy đơn bao ngoài f-string: f\'<{self.ten_the} class="{self.css_class}" data-clicks="{self.so_lan_click}">{self.noi_dung}</{self.ten_the}>\' để sử dụng dấu nháy kép bên trong thuộc tính HTML tự nhiên.',
      'Phương thức kich_hoat_click(self, nhan_moi) cần tăng self.so_lan_click += 1 đồng thời gán self.noi_dung = nhan_moi.',
      'Khung điền khuyết tham khảo:\nclass TheGiaoDienDOM:\n    def __init__(self, ten_the: str, noi_dung: str, css_class: str = "pyvn-btn") -> None:\n        self.ten_the = ten_the\n        self.noi_dung = noi_dung\n        self.css_class = css_class\n        self.so_lan_click = 0\n\n    def kich_hoat_click(self, nhan_moi: str) -> None:\n        self.so_lan_click += 1\n        self.noi_dung = ...\n\n    def render_html(self) -> str:\n        return f\'<{self.ten_the} class="{self.css_class}" data-clicks="{self.so_lan_click}">{self.noi_dung}</{self.ten_the}>\'\n\nnhan_ban_dau = input().strip()\nlop_css = input().strip()\nnhan_sau_click = input().strip()\nnut_dat_ve = TheGiaoDienDOM("button", nhan_ban_dau, lop_css)\nprint(f"Trước click: {nut_dat_ve.render_html()}")\nnut_dat_ve.kich_hoat_click(nhan_sau_click)\nprint(f"Sau click: {nut_dat_ve.render_html()}")',
    ],
    astRules: {
      mustUseNodes: ['ClassDef', 'FunctionDef', 'Return', 'AugAssign', 'Call', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-cgv-ticket-button-click',
        descriptionVi: 'Kết xuất đúng thẻ <button> trước khi click (data-clicks="0") và sau khi click (data-clicks="1")',
        isHidden: false,
        stdinLines: ['Chọn ghế VIP G12', 'btn-cgv-red', 'Đã giữ ghế VIP G12'],
        expectedStdoutContains: [
          'Trước click: <button class="btn-cgv-red" data-clicks="0">Chọn ghế VIP G12</button>',
          'Sau click: <button class="btn-cgv-red" data-clicks="1">Đã giữ ghế VIP G12</button>',
        ],
      },
      {
        id: 'tc-02-popcorn-combo-button',
        descriptionVi: 'Cập nhật nhãn nút bấm thêm Combo Bắp Nước và lớp CSS tùy chỉnh',
        isHidden: false,
        stdinLines: ['Thêm Combo Bắp Phô Mai', 'btn-combo-gold', 'Đã thêm 1 Combo Bắp Phô Mai'],
        expectedStdoutContains: [
          'Trước click: <button class="btn-combo-gold" data-clicks="0">Thêm Combo Bắp Phô Mai</button>',
          'Sau click: <button class="btn-combo-gold" data-clicks="1">Đã thêm 1 Combo Bắp Phô Mai</button>',
        ],
      },
      {
        id: 'tc-03-multiple-clicks-unit-test',
        descriptionVi: 'Kiểm thử trực tiếp đối tượng TheGiaoDienDOM với thẻ <span> và nhiều lần click liên tiếp',
        isHidden: false,
        stdinLines: ['Thanh toán ngay', 'btn-pay', 'Đang xử lý QR...'],
        expectedStdoutContains: [
          'Sau click: <button class="btn-pay" data-clicks="1">Đang xử lý QR...</button>',
        ],
        pythonAssertCode: `cls = ns["TheGiaoDienDOM"]
the = cls("span", "Nhãn gốc")
the.kich_hoat_click("Lần 1")
the.kich_hoat_click("Lần 2")
assert the.so_lan_click == 2 and the.render_html() == '<span class="pyvn-btn" data-clicks="2">Lần 2</span>', "TheGiaoDienDOM chưa đếm đúng số lần click hoặc thiếu giá trị mặc định css_class='pyvn-btn'."`,
      },
      {
        id: 'tc-04-custom-css-classes',
        descriptionVi: 'Hỗ trợ chuỗi nhiều lớp CSS kiểu Tailwind ("px-4 py-2 bg-emerald-600")',
        isHidden: false,
        stdinLines: ['Xác nhận đơn', 'px-4 py-2 bg-emerald-600', 'Hoàn tất!'],
        expectedStdoutContains: [
          'Trước click: <button class="px-4 py-2 bg-emerald-600" data-clicks="0">Xác nhận đơn</button>',
          'Sau click: <button class="px-4 py-2 bg-emerald-600" data-clicks="1">Hoàn tất!</button>',
        ],
      },
      {
        id: 'tc-05-hidden-div-element-render',
        descriptionVi: 'Kiểm tra ẩn khởi tạo thẻ <div> thông báo trạng thái',
        isHidden: true,
        stdinLines: ['In vé điện tử', 'btn-print', 'Đã in vé thành công'],
        expectedStdoutContains: [
          'Sau click: <button class="btn-print" data-clicks="1">Đã in vé thành công</button>',
        ],
      },
    ],
  },
};

export default m11L01WebUiDomBasics;
