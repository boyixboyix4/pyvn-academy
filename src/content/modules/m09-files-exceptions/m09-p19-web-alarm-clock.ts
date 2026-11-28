import type { LessonSpec } from '../../../types/lesson';

export const m09P19WebAlarmClock: LessonSpec = {
  id: 'm09-p19-web-alarm-clock',
  moduleId: 'm09-files-exceptions',
  order: 8,
  titleVi: 'Dự án P19: Đồng hồ Báo thức Web (datetime, time.sleep & Cầu nối Web Audio API)',
  broCodeRef: {
    chapter: 63,
    topic: 'Python Alarm Clock project (adapted for Web Audio API)',
  },
  estimatedMinutes: 25,
  runtimeRequirements: ['core', 'sleep_async', 'web_audio'],
  learningObjectives: [
    'Phân tích mốc giờ "HH:MM:SS" bằng datetime.strptime(..., "%H:%M:%S") để tính chính xác số giây cần đếm ngược.',
    'Kết hợp vòng lặp đếm ngược từng giây với time.sleep(1) (chạy mượt trên trình duyệt nhờ cơ chế cắt lát sleep_async).',
    'Kích hoạt âm báo qua hàm cầu nối Web Audio API thay thế cho thư viện pygame.mixer chỉ chạy được trên Desktop.',
  ],
  conceptMarkdownVi: `### Dự án thực chiến P19: Đồng Hồ Báo Thức Web (\`datetime\` + \`sleep_async\` + \`web_audio\`)

Trên máy tính cá nhân, bài tập Đồng hồ báo thức thường dùng \`pygame.mixer\` để phát tệp âm thanh \`.mp3\`. Khi chạy Python 3.14 trực tiếp trên trình duyệt qua WebAssembly, ta thay \`pygame.mixer\` bằng **Cầu nối Web Audio API** để phát sóng âm thanh chuẩn HTML5 mà không cần cài đặt thư viện C/C++ nặng nề!

### Kiến trúc 3 mô-đun của Đồng hồ Báo thức Web
1. **Tính khoảng cách giây (\`datetime.strptime\`):**
   Chuyển chuỗi giờ hiện tại và giờ báo thức (\`"HH:MM:SS"\`) sang đối tượng \`datetime\` với định dạng \`"%H:%M:%S"\`, sau đó lấy \`int((t_bao - t_hien_tai).total_seconds())\`.
2. **Đếm ngược bất đồng bộ (\`time.sleep(1)\`):**
   Trong Pyodide Worker, \`time.sleep(1)\` đã được vá cắt lát \`50ms\` (\`sleep_async\`) nên bạn có thể nhấn nút **Dừng** bất cứ lúc nào; đồng thời khi chấm bài tự động, \`grader.py\` tua nhanh \`time.sleep\` để kiểm thử hoàn tất tức thì!
3. **Phát chuông Web Audio (\`phat_chuong_web_audio\`):**
   Kích hoạt bộ phát âm tần số \`880Hz\` kèm thông điệp nhắc nhở tiếng Việt.`,
  predictQuiz: {
    code: `from datetime import datetime

t1 = datetime.strptime("06:59:50", "%H:%M:%S")
t2 = datetime.strptime("07:00:05", "%H:%M:%S")
so_giay = int((t2 - t1).total_seconds())
print(so_giay)`,
    options: [
      '55',
      '15',
      '-15',
      '45',
    ],
    correctIndex: 1,
    explanationVi:
      'Từ 06:59:50 đến 07:00:00 là 10 giây, cộng thêm 5 giây tới 07:00:05 là tổng cộng 15 giây. Phương thức .total_seconds() của timedelta trả về 15.0, ép kiểu int() được 15.',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết lời gọi time.sleep(1) trong vòng lặp đếm ngược trước khi phát chuông Web Audio.',
    blocks: [
      'import time',
      'def dem_nguoc_bao_thuc(so_giay: int, loi_nhac: str) -> str:',
      '    for con_lai in range(so_giay, 0, -1):',
      '        print(f"Đang chờ báo thức... còn {con_lai} giây")',
      '        time.sleep(1)',
      '    return f"[WEB AUDIO 880Hz] ⏰ {loi_nhac}"',
    ],
    distractors: [],
    fadedBlanks: {
      4: 'time.sleep(1)',
    },
  },
  codingChallenge: {
    promptVi: `Hãy xây dựng **Dự án P19: Đồng hồ Báo thức Web** theo 4 mốc kiểm tra tuần tự (Milestones) sau:

### Milestone 1: Hàm tính số giây chờ \`tinh_so_giay_cho(gio_hien_tai: str, gio_bao_thuc: str) -> int\`
- Dùng \`datetime.strptime(..., "%H:%M:%S")\` để chuyển \`gio_hien_tai\` và \`gio_bao_thuc\` thành đối tượng thời gian \`t_ht\` và \`t_bt\`.
- Tính \`chenh_lech = int((t_bt - t_ht).total_seconds())\`.
- Nếu \`chenh_lech < 0\`: trả về \`0\` (không chờ âm giây). Ngược lại trả về \`chenh_lech\`.

### Milestone 2: Hàm cầu nối âm thanh \`phat_chuong_web_audio(gio_bao_thuc: str, loi_nhac: str, tan_so_hz: int = 880) -> str\`
- Trả về chuỗi tín hiệu kích hoạt chuông Web Audio API theo đúng định dạng:
  \`f"[WEB AUDIO {tan_so_hz}Hz] ⏰ RENG RENG ({gio_bao_thuc}): {loi_nhac}!"\`

### Milestone 3: Hàm điều phối đếm ngược \`chay_dong_ho_bao_thuc(gio_hien_tai: str, gio_bao_thuc: str, loi_nhac: str) -> str\`
- Gọi \`so_giay = tinh_so_giay_cho(gio_hien_tai, gio_bao_thuc)\`.
- Duyệt vòng lặp đếm ngược \`for con_lai in range(so_giay, 0, -1):\`:
  - In ra dòng: \`f"Đang chờ báo thức... còn {con_lai} giây"\`
  - Gọi \`time.sleep(1)\`
- Khi vòng lặp kết thúc, gọi và trả về \`return phat_chuong_web_audio(gio_bao_thuc, loi_nhac)\`.

### Milestone 4: Chương trình chính
- Đọc 3 dòng từ \`input()\`: \`gio_ht = input().strip()\`, \`gio_bt = input().strip()\`, \`loi_nhac = input().strip()\`.
- Gọi \`ket_qua = chay_dong_ho_bao_thuc(gio_ht, gio_bt, loi_nhac)\` và in \`print(ket_qua)\`.`,
    starterFiles: {
      'main.py': `# Dự án P19: Đồng hồ Báo thức Web (datetime, time.sleep & Web Audio API)
from datetime import datetime
import time


def tinh_so_giay_cho(gio_hien_tai: str, gio_bao_thuc: str) -> int:
    # TODO Milestone 1: Dùng datetime.strptime(..., "%H:%M:%S") tính số giây chờ (tối thiểu là 0)
    return 0


def phat_chuong_web_audio(
    gio_bao_thuc: str, loi_nhac: str, tan_so_hz: int = 880
) -> str:
    # TODO Milestone 2: Trả về "[WEB AUDIO <tan_so_hz>Hz] ⏰ RENG RENG (<gio_bao_thuc>): <loi_nhac>!"
    return ""


def chay_dong_ho_bao_thuc(
    gio_hien_tai: str, gio_bao_thuc: str, loi_nhac: str
) -> str:
    # TODO Milestone 3: Đếm ngược từng giây kèm time.sleep(1), sau đó return phat_chuong_web_audio(...)
    return ""


# TODO Milestone 4: Đọc gio_ht, gio_bt, loi_nhac và in kết quả chay_dong_ho_bao_thuc(...)
`,
    },
    solutionCode: `# Dự án P19: Đồng hồ Báo thức Web (datetime, time.sleep & Web Audio API)
from datetime import datetime
import time


def tinh_so_giay_cho(gio_hien_tai: str, gio_bao_thuc: str) -> int:
    t_ht = datetime.strptime(gio_hien_tai, "%H:%M:%S")
    t_bt = datetime.strptime(gio_bao_thuc, "%H:%M:%S")
    chenh_lech = int((t_bt - t_ht).total_seconds())
    return max(0, chenh_lech)


def phat_chuong_web_audio(
    gio_bao_thuc: str, loi_nhac: str, tan_so_hz: int = 880
) -> str:
    return f"[WEB AUDIO {tan_so_hz}Hz] ⏰ RENG RENG ({gio_bao_thuc}): {loi_nhac}!"


def chay_dong_ho_bao_thuc(
    gio_hien_tai: str, gio_bao_thuc: str, loi_nhac: str
) -> str:
    so_giay = tinh_so_giay_cho(gio_hien_tai, gio_bao_thuc)
    for con_lai in range(so_giay, 0, -1):
        print(f"Đang chờ báo thức... còn {con_lai} giây")
        time.sleep(1)
    return phat_chuong_web_audio(gio_bao_thuc, loi_nhac)


gio_ht = input().strip()
gio_bt = input().strip()
loi_nhac = input().strip()

print(chay_dong_ho_bao_thuc(gio_ht, gio_bt, loi_nhac))
`,
    progressiveHintsVi: [
      'Trong tinh_so_giay_cho, dùng datetime.strptime(gio_hien_tai, "%H:%M:%S") và datetime.strptime(gio_bao_thuc, "%H:%M:%S"), sau đó dùng max(0, int((t_bt - t_ht).total_seconds())).',
      'Trong chay_dong_ho_bao_thuc, vòng lặp for con_lai in range(so_giay, 0, -1): sẽ tự động không chạy lần nào nếu so_giay == 0 và phát chuông ngay lập tức!',
      'Khung điền khuyết tham khảo:\nfrom datetime import datetime\nimport time\n\ndef tinh_so_giay_cho(gio_hien_tai: str, gio_bao_thuc: str) -> int:\n    t_ht = datetime.strptime(gio_hien_tai, "%H:%M:%S")\n    t_bt = datetime.strptime(gio_bao_thuc, "%H:%M:%S")\n    return max(0, int((t_bt - t_ht).total_seconds()))\n\ndef phat_chuong_web_audio(gio_bao_thuc: str, loi_nhac: str, tan_so_hz: int = 880) -> str:\n    return f"[WEB AUDIO {tan_so_hz}Hz] ⏰ RENG RENG ({gio_bao_thuc}): {loi_nhac}!"\n\ndef chay_dong_ho_bao_thuc(gio_hien_tai: str, gio_bao_thuc: str, loi_nhac: str) -> str:\n    so_giay = tinh_so_giay_cho(gio_hien_tai, gio_bao_thuc)\n    for con_lai in range(so_giay, 0, -1):\n        print(f"Đang chờ báo thức... còn {con_lai} giây")\n        time.sleep(...)\n    return phat_chuong_web_audio(gio_bao_thuc, loi_nhac)\n...',
    ],
    astRules: {
      mustUseNodes: ['FunctionDef', 'For', 'Return', 'Assign', 'Call', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-milestone1-3-seconds-countdown',
        descriptionVi: 'Milestone 1 & 3: Đếm ngược 3 giây từ 06:59:57 đến 07:00:00 rồi phát chuông Web Audio 880Hz',
        isHidden: false,
        stdinLines: ['06:59:57', '07:00:00', 'Dậy tập thể dục buổi sáng'],
        expectedStdoutContains: [
          'Đang chờ báo thức... còn 3 giây\nĐang chờ báo thức... còn 2 giây\nĐang chờ báo thức... còn 1 giây\n[WEB AUDIO 880Hz] ⏰ RENG RENG (07:00:00): Dậy tập thể dục buổi sáng!',
        ],
        pythonAssertCode: `fn_tinh = ns["tinh_so_giay_cho"]
assert fn_tinh("06:59:57", "07:00:00") == 3 and fn_tinh("08:00:10", "08:00:00") == 0, "Milestone 1: tinh_so_giay_cho chưa tính đúng khoảng cách giây hoặc chưa kẹp >= 0."`,
      },
      {
        id: 'tc-02-milestone2-immediate-alarm-zero-wait',
        descriptionVi: 'Milestone 2: Giờ hiện tại trùng giờ báo thức (0 giây chờ) -> phát chuông ngay không in dòng chờ',
        isHidden: false,
        stdinLines: ['21:30:00', '21:30:00', 'Đến giờ ôn bài Python 3.14'],
        expectedStdoutContains: [
          '[WEB AUDIO 880Hz] ⏰ RENG RENG (21:30:00): Đến giờ ôn bài Python 3.14!',
        ],
        pythonAssertCode: `assert "Đang chờ báo thức" not in stdout, "Khi số giây chờ bằng 0, không được in dòng Đang chờ báo thức."
fn_chuong = ns["phat_chuong_web_audio"]
assert fn_chuong("12:00:00", "Nghỉ trưa", 440) == "[WEB AUDIO 440Hz] ⏰ RENG RENG (12:00:00): Nghỉ trưa!", "Milestone 2: phat_chuong_web_audio chưa hỗ trợ tham số tan_so_hz."`,
      },
      {
        id: 'tc-03-past-time-clamped-to-zero',
        descriptionVi: 'Trường hợp biên giờ báo thức đã qua (08:05:00 -> 08:00:00) kẹp về 0 giây chờ và phát chuông ngay',
        isHidden: false,
        stdinLines: ['08:05:00', '08:00:00', 'Vào ca làm việc sáng'],
        expectedStdoutContains: [
          '[WEB AUDIO 880Hz] ⏰ RENG RENG (08:00:00): Vào ca làm việc sáng!',
        ],
        pythonAssertCode: `assert "Đang chờ báo thức" not in stdout, "Khi giờ báo thức nhỏ hơn giờ hiện tại, số giây chờ phải kẹp về 0."`,
      },
      {
        id: 'tc-04-five-seconds-pomodoro-break',
        descriptionVi: 'Milestone 4: Đếm ngược 5 giây nghỉ giải lao Pomodoro (14:24:55 -> 14:25:00)',
        isHidden: false,
        stdinLines: ['14:24:55', '14:25:00', 'Hết 25 phút Pomodoro, nghỉ 5 phút'],
        expectedStdoutContains: [
          'Đang chờ báo thức... còn 5 giây',
          'Đang chờ báo thức... còn 1 giây',
          '[WEB AUDIO 880Hz] ⏰ RENG RENG (14:25:00): Hết 25 phút Pomodoro, nghỉ 5 phút!',
        ],
      },
      {
        id: 'tc-05-hidden-direct-runner-test',
        descriptionVi: 'Kiểm tra ẩn gọi trực tiếp chay_dong_ho_bao_thuc với khoảng chờ 2 giây',
        isHidden: true,
        stdinLines: ['19:59:58', '20:00:00', 'Đóng cửa hàng'],
        expectedStdoutContains: [
          'Đang chờ báo thức... còn 2 giây\nĐang chờ báo thức... còn 1 giây\n[WEB AUDIO 880Hz] ⏰ RENG RENG (20:00:00): Đóng cửa hàng!',
        ],
        pythonAssertCode: `kq = ns["chay_dong_ho_bao_thuc"]("10:00:00", "10:00:01", "Họp nhóm")
assert kq == "[WEB AUDIO 880Hz] ⏰ RENG RENG (10:00:01): Họp nhóm!"`,
      },
    ],
  },
};

export default m09P19WebAlarmClock;
