import type { LessonSpec } from '../../../types/lesson';

export const m11P22GuiAppsSuite: LessonSpec = {
  id: 'm11-p22-gui-apps-suite',
  moduleId: 'm11-gui-track',
  order: 3,
  titleVi: 'Dự án P22: Bộ 3 Ứng dụng Giao diện (Đồng hồ số, Đồng hồ bấm giờ & Thẻ Thời tiết Đồ họa)',
  broCodeRef: {
    chapter: 77,
    topic: 'Digital Clock (#75), Stopwatch (#76), and Weather GUI App (#77)',
  },
  estimatedMinutes: 30,
  runtimeRequirements: ['core', 'stdin_sync', 'http_fetch'],
  learningObjectives: [
    'Tái hiện trọn vẹn 3 dự án GUI kinh điển cuối khóa (Đồng hồ số, Đồng hồ bấm giờ, Thẻ Thời tiết đồ họa) chạy 100% trên trình duyệt.',
    'Xử lý toán học thời gian chính xác cho Đồng hồ bấm giờ: đổi tổng tích tắc (centiseconds, 1 giây = 100 tích tắc) sang định dạng MM:SS.CC.',
    'Kết xuất đồng bộ 3 Widget HTML DOM kèm biểu tượng trạng thái trực quan.',
  ],
  conceptMarkdownVi: `### Dự án thực chiến P22: Bộ 3 Ứng Dụng Giao Diện Đồ Họa (Web UI Widget Suite)

Dự án khép lại toàn bộ lộ trình **PyVN Academy** tích hợp 3 ứng dụng giao diện nổi tiếng nhất (#75, #76, #77) thành một bảng điều khiển (Dashboard) gồm 3 Widget HTML DOM:

1. **Ứng dụng 1 — Đồng Hồ Số (\`digital-clock\`):**
   - Định dạng bộ ba \`(gio, phut, giay)\` thành chuẩn 2 chữ số \`HH:MM:SS\` kèm nhãn buổi (\`"SÁNG"\` khi \`gio < 12\`, \`"CHIỀU/TỐI"\` khi \`gio >= 12\`).
2. **Ứng dụng 2 — Đồng Hồ Bấm Giờ Thể Thao (\`stopwatch\`):**
   - Đồng hồ bấm giờ đo theo đơn vị **tích tắc (centiseconds — \`1 giây = 100 tích tắc\`, \`1 phút = 6000 tích tắc\`)**:
     - \`phut = tong_tich_tac // 6000\`
     - \`giay = (tong_tich_tac % 6000) // 100\`
     - \`phan_tram = tong_tich_tac % 100\`
     - Hiển thị chuẩn: \`f"{phut:02d}:{giay:02d}.{phan_tram:02d}"\`
3. **Ứng dụng 3 — Thẻ Thời Tiết Đồ Họa (\`weather-card\`):**
   - Tự động chọn biểu tượng đồ họa theo nhiệt độ (\`"❄️"\` khi \`< 18.0°C\`, \`"☀️"\` khi \`>= 33.0°C\`, \`"⛅"\` khi mát mẻ \`18.0..32.9°C\`).`,
  predictQuiz: {
    code: `tich_tac = 7580
phut = tich_tac // 6000
giay = (tich_tac % 6000) // 100
phan_tram = tich_tac % 100
print(f"{phut:02d}:{giay:02d}.{phan_tram:02d}")`,
    options: [
      '01:15.80',
      '07:58.00',
      '01:25.80',
      '00:75.80',
    ],
    correctIndex: 0,
    explanationVi:
      '7580 // 6000 được 1 phút (dư 1580 tích tắc). 1580 // 100 được 15 giây (dư 80 tích tắc). Kết hợp định dạng :02d ta thu được "01:15.80".',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết công thức giay = (tong_tich_tac % 6000) // 100 để hoàn thiện Widget Đồng hồ bấm giờ.',
    blocks: [
      'def render_bam_gio(tong_tich_tac: int) -> str:',
      '    phut = tong_tich_tac // 6000',
      '    giay = (tong_tich_tac % 6000) // 100',
      '    phan_tram = tong_tich_tac % 100',
      '    return f\'<div class="stopwatch">{phut:02d}:{giay:02d}.{phan_tram:02d}</div>\'',
    ],
    distractors: [],
    fadedBlanks: {
      2: '(tong_tich_tac % 6000) // 100',
    },
  },
  codingChallenge: {
    promptVi: `Hãy xây dựng **Dự án P22: Bộ 3 Ứng dụng Giao diện (Đồng hồ số, Đồng hồ bấm giờ & Thẻ Thời tiết đồ họa)** theo 3 mốc kiểm tra tuần tự (Milestones) sau:

### Milestone 1: Widget Đồng hồ số \`render_dong_ho_so(gio: int, phut: int, giay: int) -> str\`
- Xác định buổi trong ngày: \`buoi = "SÁNG" if gio < 12 else "CHIỀU/TỐI"\`.
- Trả về chuỗi thẻ HTML DOM:
  \`f'<div class="digital-clock">{gio:02d}:{phut:02d}:{giay:02d} ({buoi})</div>'\`

### Milestone 2: Widget Đồng hồ bấm giờ \`render_bam_gio(tong_tich_tac: int) -> str\`
- Quy đổi \`tong_tich_tac\` (\`1 giây = 100 tích tắc\`, \`1 phút = 6000 tích tắc\`):
  - \`phut = tong_tich_tac // 6000\`
  - \`giay = (tong_tich_tac % 6000) // 100\`
  - \`phan_tram = tong_tich_tac % 100\`
- Trả về chuỗi thẻ HTML DOM:
  \`f'<div class="stopwatch">{phut:02d}:{giay:02d}.{phan_tram:02d}</div>'\`

### Milestone 3: Widget Thẻ Thời tiết đồ họa \`render_the_thoi_tiet(thanh_pho: str, nhiet_do_c: float) -> str\` & Kết xuất Dashboard
- Chọn biểu tượng \`icon\`:
  - Nếu \`nhiet_do_c < 18.0\`: \`icon = "❄️"\`
  - Ngược lại nếu \`nhiet_do_c >= 33.0\`: \`icon = "☀️"\`
  - Ngược lại: \`icon = "⛅"\`
- Trả về chuỗi thẻ HTML DOM:
  \`f'<div class="weather-card">{icon} {thanh_pho.strip()}: {nhiet_do_c:.1f}°C</div>'\`
- Ở chương trình chính, đọc 6 dòng từ \`input()\`:
  \`gio = int(input())\`, \`phut = int(input())\`, \`giay = int(input())\`, \`tich_tac = int(input())\`, \`tp = input().strip()\`, \`nhiet_do = float(input())\`.
- In lần lượt 3 dòng kết quả của \`render_dong_ho_so(gio, phut, giay)\`, \`render_bam_gio(tich_tac)\` và \`render_the_thoi_tiet(tp, nhiet_do)\`.`,
    starterFiles: {
      'main.py': `# Dự án P22: Bộ 3 Ứng dụng Giao diện (Đồng hồ số, Đồng hồ bấm giờ, Thẻ Thời tiết đồ họa)
def render_dong_ho_so(gio: int, phut: int, giay: int) -> str:
    # TODO Milestone 1: Trả về '<div class="digital-clock">HH:MM:SS (SÁNG hoặc CHIỀU/TỐI)</div>'
    return ""


def render_bam_gio(tong_tich_tac: int) -> str:
    # TODO Milestone 2: Trả về '<div class="stopwatch">MM:SS.CC</div>'
    return ""


def render_the_thoi_tiet(thanh_pho: str, nhiet_do_c: float) -> str:
    # TODO Milestone 3: Chọn icon ❄️ (<18), ☀️ (>=33), ⛅ (còn lại) và trả về '<div class="weather-card">...</div>'
    return ""


# TODO: Đọc gio, phut, giay, tich_tac, tp, nhiet_do và in 3 dòng Widget DOM
`,
    },
    solutionCode: `# Dự án P22: Bộ 3 Ứng dụng Giao diện (Đồng hồ số, Đồng hồ bấm giờ, Thẻ Thời tiết đồ họa)
def render_dong_ho_so(gio: int, phut: int, giay: int) -> str:
    buoi = "SÁNG" if gio < 12 else "CHIỀU/TỐI"
    return (
        f'<div class="digital-clock">'
        f"{gio:02d}:{phut:02d}:{giay:02d} ({buoi})</div>"
    )


def render_bam_gio(tong_tich_tac: int) -> str:
    phut = tong_tich_tac // 6000
    giay = (tong_tich_tac % 6000) // 100
    phan_tram = tong_tich_tac % 100
    return (
        f'<div class="stopwatch">'
        f"{phut:02d}:{giay:02d}.{phan_tram:02d}</div>"
    )


def render_the_thoi_tiet(thanh_pho: str, nhiet_do_c: float) -> str:
    if nhiet_do_c < 18.0:
        icon = "❄️"
    elif nhiet_do_c >= 33.0:
        icon = "☀️"
    else:
        icon = "⛅"
    return (
        f'<div class="weather-card">'
        f"{icon} {thanh_pho.strip()}: {nhiet_do_c:.1f}°C</div>"
    )


gio = int(input())
phut = int(input())
giay = int(input())
tich_tac = int(input())
tp = input().strip()
nhiet_do = float(input())

print(render_dong_ho_so(gio, phut, giay))
print(render_bam_gio(tich_tac))
print(render_the_thoi_tiet(tp, nhiet_do))
`,
    progressiveHintsVi: [
      'Trong render_dong_ho_so, dùng biểu thức điều kiện buoi = "SÁNG" if gio < 12 else "CHIỀU/TỐI" và định dạng :02d cho cả gio, phut, giay.',
      'Trong render_bam_gio, 1 phút có 60 giây x 100 tích tắc = 6000 tích tắc, nên phut = tong_tich_tac // 6000 và giay = (tong_tich_tac % 6000) // 100.',
      'Khung điền khuyết tham khảo:\ndef render_dong_ho_so(gio: int, phut: int, giay: int) -> str:\n    buoi = "SÁNG" if gio < 12 else "CHIỀU/TỐI"\n    return f\'<div class="digital-clock">{gio:02d}:{phut:02d}:{giay:02d} ({buoi})</div>\'\n\ndef render_bam_gio(tong_tich_tac: int) -> str:\n    phut = tong_tich_tac // 6000\n    giay = (tong_tich_tac % 6000) // 100\n    phan_tram = tong_tich_tac % 100\n    return f\'<div class="stopwatch">{phut:02d}:{giay:02d}.{phan_tram:02d}</div>\'\n\ndef render_the_thoi_tiet(thanh_pho: str, nhiet_do_c: float) -> str:\n    icon = "❄️" if nhiet_do_c < 18.0 else ("☀️" if nhiet_do_c >= 33.0 else "⛅")\n    return f\'<div class="weather-card">{icon} {thanh_pho.strip()}: {...:.1f}°C</div>\'\n...',
    ],
    astRules: {
      mustUseNodes: ['FunctionDef', 'If', 'Return', 'BinOp', 'Call', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-milestone1-morning-clock-and-cold-weather',
        descriptionVi: 'Milestone 1–3: Đồng hồ sáng 07:05:09 (SÁNG), bấm giờ 01:15.80 và thời tiết Sa Pa 12.5°C (❄️)',
        isHidden: false,
        stdinLines: ['7', '5', '9', '7580', 'Sa Pa', '12.5'],
        expectedStdoutContains: [
          '<div class="digital-clock">07:05:09 (SÁNG)</div>',
          '<div class="stopwatch">01:15.80</div>',
          '<div class="weather-card">❄️ Sa Pa: 12.5°C</div>',
        ],
        pythonAssertCode: `fn_dh = ns["render_dong_ho_so"]
assert fn_dh(0, 0, 0) == '<div class="digital-clock">00:00:00 (SÁNG)</div>' and fn_dh(12, 30, 0) == '<div class="digital-clock">12:30:00 (CHIỀU/TỐI)</div>', "Milestone 1: render_dong_ho_so chưa phân biệt đúng mốc 00:00 (SÁNG) và 12:30 (CHIỀU/TỐI)."`,
      },
      {
        id: 'tc-02-milestone2-afternoon-clock-and-hot-weather',
        descriptionVi: 'Milestone 2: Đồng hồ chiều 18:30:00 (CHIỀU/TỐI), bấm giờ 10:00.05 và TP.HCM 35.0°C (☀️)',
        isHidden: false,
        stdinLines: ['18', '30', '0', '60005', 'TP. Hồ Chí Minh', '35.0'],
        expectedStdoutContains: [
          '<div class="digital-clock">18:30:00 (CHIỀU/TỐI)</div>',
          '<div class="stopwatch">10:00.05</div>',
          '<div class="weather-card">☀️ TP. Hồ Chí Minh: 35.0°C</div>',
        ],
        pythonAssertCode: `fn_bg = ns["render_bam_gio"]
assert fn_bg(0) == '<div class="stopwatch">00:00.00</div>' and fn_bg(5999) == '<div class="stopwatch">00:59.99</div>', "Milestone 2: render_bam_gio chưa xử lý đúng mốc 0 và 5999 tích tắc."`,
      },
      {
        id: 'tc-03-milestone3-mild-weather-card',
        descriptionVi: 'Milestone 3: Thời tiết Đà Nẵng 26.8°C (⛅) và đồng hồ bấm giờ 00:09.50',
        isHidden: false,
        stdinLines: ['11', '59', '59', '950', 'Đà Nẵng', '26.8'],
        expectedStdoutContains: [
          '<div class="digital-clock">11:59:59 (SÁNG)</div>',
          '<div class="stopwatch">00:09.50</div>',
          '<div class="weather-card">⛅ Đà Nẵng: 26.8°C</div>',
        ],
        pythonAssertCode: `fn_tt = ns["render_the_thoi_tiet"]
assert "❄️" in fn_tt("Đà Lạt", 17.9) and "⛅" in fn_tt("Hà Nội", 18.0) and "☀️" in fn_tt("Cần Thơ", 33.0), "Milestone 3: Ngưỡng icon thời tiết (<18.0, 18.0..32.9, >=33.0) chưa chính xác."`,
      },
      {
        id: 'tc-04-boundary-noon-12-00-00',
        descriptionVi: 'Trường hợp biên đúng 12:00:00 trưa (CHIỀU/TỐI) và bấm giờ 00:00.00',
        isHidden: false,
        stdinLines: ['12', '0', '0', '0', 'Nha Trang', '28.0'],
        expectedStdoutContains: [
          '<div class="digital-clock">12:00:00 (CHIỀU/TỐI)</div>',
          '<div class="stopwatch">00:00.00</div>',
          '<div class="weather-card">⛅ Nha Trang: 28.0°C</div>',
        ],
      },
      {
        id: 'tc-05-hidden-midnight-and-long-stopwatch',
        descriptionVi: 'Kiểm tra ẩn lúc 00:05:00 sáng và bấm giờ 25 phút 45.12 giây (154512 tích tắc)',
        isHidden: true,
        stdinLines: ['0', '5', '0', '154512', 'Hà Nội', '16.0'],
        expectedStdoutContains: [
          '<div class="digital-clock">00:05:00 (SÁNG)</div>',
          '<div class="stopwatch">25:45.12</div>',
          '<div class="weather-card">❄️ Hà Nội: 16.0°C</div>',
        ],
      },
    ],
  },
};

export default m11P22GuiAppsSuite;
