import type { LessonSpec } from '../../../types/lesson';

export const m10P21WeatherApiCard: LessonSpec = {
  id: 'm10-p21-weather-api-card',
  moduleId: 'm10-async-api',
  order: 6,
  titleVi: 'Dự án P21: Ứng dụng Dự báo Thời tiết Việt Nam (Mock Weather JSON API & Không lộ API Key)',
  broCodeRef: {
    chapter: 65,
    topic: 'Weather API application project in Python',
  },
  estimatedMinutes: 30,
  runtimeRequirements: ['core', 'stdin_sync', 'http_fetch'],
  learningObjectives: [
    'Nắm vững nguyên tắc bảo mật ứng dụng Web: tuyệt đối không nhúng cứng (hardcode) khóa API_KEY bí mật trong mã phía trình duyệt.',
    'Bóc tách cấu trúc JSON thời tiết chuẩn (main.temp, main.humidity, weather[0].description) cho các thành phố Việt Nam.',
    'Xây dựng hệ thống khuyến nghị trang phục & di chuyển thông minh dựa trên ngưỡng nhiệt độ và độ ẩm.',
  ],
  conceptMarkdownVi: `### Dự án thực chiến P21: Ứng dụng Dự Báo Thời Tiết Việt Nam (Chuẩn Bảo Mật Web)

Khi viết ứng dụng chạy trên trình duyệt (Client-side), quy tắc bảo mật số 1 là **tuyệt đối không nhúng khóa \`API_KEY\` trả phí** trực tiếp vào mã nguồn, vì bất kỳ ai mở trình duyệt cũng có thể lấy cắp khóa đó. Thay vào đó, ta gọi qua **Proxy / Open API không cần khóa** hoặc sử dụng **Bộ dữ liệu Mock Weather JSON** chuẩn cấu trúc quốc tế:

\`\`\`json
{
  "name": "Hà Nội",
  "main": { "temp": 16.5, "humidity": 78 },
  "weather": [{ "description": "rét ngọt và có sương nhẹ" }]
}
\`\`\`

### Cách truy xuất cấu trúc JSON kết hợp Từ điển & Danh sách
- **Nhiệt độ & Độ ẩm** nằm trong từ điển con \`"main"\`:
  \`nhiet_do = d["main"]["temp"]\`, \`do_am = d["main"]["humidity"]\`
- **Mô tả bầu trời** nằm trong phần tử đầu tiên (\`[0]\`) của danh sách \`"weather"\`:
  \`mo_ta = d["weather"][0]["description"]\``,
  predictQuiz: {
    code: `du_lieu = {
    "name": "Đà Lạt",
    "main": {"temp": 15.2, "humidity": 88},
    "weather": [{"description": "sương mù sáng sớm"}],
}
print(du_lieu["name"], "|", du_lieu["weather"][0]["description"])`,
    options: [
      'Đà Lạt | weather',
      'Đà Lạt | sương mù sáng sớm',
      "Đà Lạt | {'description': 'sương mù sáng sớm'}",
      'TypeError',
    ],
    correctIndex: 1,
    explanationVi:
      'du_lieu["weather"] là một danh sách (list) chứa 1 từ điển. Truy cập chỉ mục [0] lấy ra từ điển đó, rồi lấy khóa ["description"] được chuỗi "sương mù sáng sớm".',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết biểu thức d["weather"][0]["description"] để trích xuất mô tả bầu trời từ gói JSON thời tiết.',
    blocks: [
      'def tom_tat_thoi_tiet(d: dict) -> str:',
      '    ten_tp = d["name"]',
      '    nhiet_do = d["main"]["temp"]',
      '    mo_ta = d["weather"][0]["description"]',
      '    return f"{ten_tp}: {nhiet_do:.1f}°C ({mo_ta})"',
    ],
    distractors: [],
    fadedBlanks: {
      3: 'd["weather"][0]["description"]',
    },
  },
  codingChallenge: {
    promptVi: `Hãy xây dựng **Dự án P21: Ứng dụng Dự báo Thời tiết các Thành phố Việt Nam** (sử dụng kho \`MOCK_WEATHER_API\` chuẩn cấu trúc JSON, không dùng API key cứng) theo 4 mốc kiểm tra tuần tự (Milestones) sau:

### Milestone 1: Hàm truy vấn \`truy_van_thoi_tiet_api(thanh_pho: str) -> dict\`
- Chuẩn hóa \`khoa = thanh_pho.strip().lower()\`.
- Nếu \`khoa in MOCK_WEATHER_API\`: trả về \`{"cod": 200, "data": MOCK_WEATHER_API[khoa]}\`.
- Ngược lại: trả về \`{"cod": 404, "data": None}\`.

### Milestone 2: Hàm tư vấn \`khuyen_nghi_trang_phuc(nhiet_do_c: float, do_am: int) -> str\`
- Kiểm tra theo thứ tự ưu tiên từ trên xuống:
  1. Nếu \`nhiet_do_c < 18.0\`: trả về \`"Trời lạnh, nhớ mặc áo ấm!"\`
  2. Ngược lại nếu \`nhiet_do_c >= 33.0\`: trả về \`"Trời nắng nóng, nhớ uống nhiều nước!"\`
  3. Ngược lại nếu \`do_am >= 85\`: trả về \`"Độ ẩm cao, nên mang theo áo mưa!"\`
  4. Ngược lại: trả về \`"Thời tiết dễ chịu, thuận lợi di chuyển."\`

### Milestone 3: Hàm tạo thẻ \`tao_the_thoi_tiet(thanh_pho: str) -> str\`
- Gọi \`res = truy_van_thoi_tiet_api(thanh_pho)\`.
- Nếu \`res["cod"] != 200\`:
  - Trả về: \`f"[Weather API 404] Không tìm thấy dữ liệu thời tiết cho '{thanh_pho.strip()}'!"\`
- Nếu \`res["cod"] == 200\`:
  - Lấy \`d = res["data"]\`, \`ten_tp = d["name"]\`, \`nhiet_do = d["main"]["temp"]\`, \`do_am = d["main"]["humidity"]\`, \`mo_ta = d["weather"][0]["description"]\`.
  - Gọi \`loi_khuyen = khuyen_nghi_trang_phuc(nhiet_do, do_am)\`.
  - Trả về chuỗi 3 dòng (ngăn cách bởi \`\\n\`):
    - Dòng 1: \`f"=== THỜI TIẾT: {ten_tp.upper()} ==="\`
    - Dòng 2: \`f"Nhiệt độ: {nhiet_do:.1f}°C | Độ ẩm: {do_am}% | Bầu trời: {mo_ta}"\`
    - Dòng 3: \`f"Lời khuyên: {loi_khuyen}"\`

### Milestone 4: Chương trình chính
- Đọc \`tp_nhap = input().strip()\` và in \`print(tao_the_thoi_tiet(tp_nhap))\`.`,
    starterFiles: {
      'main.py': `# Dự án P21: Ứng dụng Dự báo Thời tiết Việt Nam (Mock Weather JSON API - Không lộ API Key)
MOCK_WEATHER_API = {
    "ha noi": {
        "name": "Hà Nội",
        "main": {"temp": 16.5, "humidity": 75},
        "weather": [{"description": "rét ngọt, sương nhẹ"}],
    },
    "da nang": {
        "name": "Đà Nẵng",
        "main": {"temp": 26.0, "humidity": 70},
        "weather": [{"description": "nắng đẹp, gió biển nhẹ"}],
    },
    "tp hcm": {
        "name": "TP. Hồ Chí Minh",
        "main": {"temp": 34.5, "humidity": 65},
        "weather": [{"description": "nắng nóng gay gắt"}],
    },
    "hue": {
        "name": "Huế",
        "main": {"temp": 23.0, "humidity": 90},
        "weather": [{"description": "mưa phùn rải rác"}],
    },
}


def truy_van_thoi_tiet_api(thanh_pho: str) -> dict:
    # TODO Milestone 1: Trả về {"cod": 200, "data": ...} hoặc {"cod": 404, "data": None}
    return {"cod": 404, "data": None}


def khuyen_nghi_trang_phuc(nhiet_do_c: float, do_am: int) -> str:
    # TODO Milestone 2: Phân loại lời khuyên theo nhiet_do_c và do_am
    return ""


def tao_the_thoi_tiet(thanh_pho: str) -> str:
    # TODO Milestone 3: Bóc tách JSON và định dạng thẻ thời tiết 3 dòng
    return ""


# TODO Milestone 4: Đọc tp_nhap = input().strip() và in kết quả tao_the_thoi_tiet(tp_nhap)
`,
    },
    solutionCode: `# Dự án P21: Ứng dụng Dự báo Thời tiết Việt Nam (Mock Weather JSON API - Không lộ API Key)
MOCK_WEATHER_API = {
    "ha noi": {
        "name": "Hà Nội",
        "main": {"temp": 16.5, "humidity": 75},
        "weather": [{"description": "rét ngọt, sương nhẹ"}],
    },
    "da nang": {
        "name": "Đà Nẵng",
        "main": {"temp": 26.0, "humidity": 70},
        "weather": [{"description": "nắng đẹp, gió biển nhẹ"}],
    },
    "tp hcm": {
        "name": "TP. Hồ Chí Minh",
        "main": {"temp": 34.5, "humidity": 65},
        "weather": [{"description": "nắng nóng gay gắt"}],
    },
    "hue": {
        "name": "Huế",
        "main": {"temp": 23.0, "humidity": 90},
        "weather": [{"description": "mưa phùn rải rác"}],
    },
}


def truy_van_thoi_tiet_api(thanh_pho: str) -> dict:
    khoa = thanh_pho.strip().lower()
    if khoa in MOCK_WEATHER_API:
        return {"cod": 200, "data": MOCK_WEATHER_API[khoa]}
    return {"cod": 404, "data": None}


def khuyen_nghi_trang_phuc(nhiet_do_c: float, do_am: int) -> str:
    if nhiet_do_c < 18.0:
        return "Trời lạnh, nhớ mặc áo ấm!"
    if nhiet_do_c >= 33.0:
        return "Trời nắng nóng, nhớ uống nhiều nước!"
    if do_am >= 85:
        return "Độ ẩm cao, nên mang theo áo mưa!"
    return "Thời tiết dễ chịu, thuận lợi di chuyển."


def tao_the_thoi_tiet(thanh_pho: str) -> str:
    res = truy_van_thoi_tiet_api(thanh_pho)
    if res["cod"] != 200:
        return (
            f"[Weather API 404] Không tìm thấy dữ liệu thời tiết "
            f"cho '{thanh_pho.strip()}'!"
        )
    d = res["data"]
    ten_tp = d["name"]
    nhiet_do = d["main"]["temp"]
    do_am = d["main"]["humidity"]
    mo_ta = d["weather"][0]["description"]
    loi_khuyen = khuyen_nghi_trang_phuc(nhiet_do, do_am)
    return (
        f"=== THỜI TIẾT: {ten_tp.upper()} ===\\n"
        f"Nhiệt độ: {nhiet_do:.1f}°C | Độ ẩm: {do_am}% | Bầu trời: {mo_ta}\\n"
        f"Lời khuyên: {loi_khuyen}"
    )


tp_nhap = input().strip()
print(tao_the_thoi_tiet(tp_nhap))
`,
    progressiveHintsVi: [
      'Để lấy mô tả thời tiết từ danh sách "weather", hãy nhớ truy cập chỉ mục [0] trước rồi mới tới khóa ["description"]: d["weather"][0]["description"].',
      'Trong khuyen_nghi_trang_phuc, sử dụng cấu trúc if / elif / else theo đúng thứ tự: < 18.0 -> >= 33.0 -> do_am >= 85 -> còn lại.',
      'Khung điền khuyết tham khảo:\ndef truy_van_thoi_tiet_api(thanh_pho: str) -> dict:\n    khoa = thanh_pho.strip().lower()\n    if khoa in MOCK_WEATHER_API:\n        return {"cod": 200, "data": MOCK_WEATHER_API[khoa]}\n    return {"cod": 404, "data": None}\n\ndef khuyen_nghi_trang_phuc(nhiet_do_c: float, do_am: int) -> str:\n    if nhiet_do_c < 18.0:\n        return "Trời lạnh, nhớ mặc áo ấm!"\n    if nhiet_do_c >= 33.0:\n        return "Trời nắng nóng, nhớ uống nhiều nước!"\n    if do_am >= 85:\n        return "Độ ẩm cao, nên mang theo áo mưa!"\n    return "Thời tiết dễ chịu, thuận lợi di chuyển."\n\ndef tao_the_thoi_tiet(thanh_pho: str) -> str:\n    res = truy_van_thoi_tiet_api(thanh_pho)\n    if res["cod"] != 200:\n        return f"[Weather API 404] Không tìm thấy dữ liệu thời tiết cho \'{thanh_pho.strip()}\'!"\n    d = res["data"]\n    ten_tp = d["name"]\n    nhiet_do = d["main"]["temp"]\n    do_am = d["main"]["humidity"]\n    mo_ta = d["weather"][0]["description"]\n    loi_khuyen = khuyen_nghi_trang_phuc(nhiet_do, do_am)\n    return f"=== THỜI TIẾT: {ten_tp.upper()} ===\\nNhiệt độ: {nhiet_do:.1f}°C | Độ ẩm: {do_am}% | Bầu trời: {...}\\nLời khuyên: {loi_khuyen}"\n...',
    ],
    astRules: {
      mustUseNodes: ['FunctionDef', 'If', 'Return', 'Subscript', 'Call', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-milestone1-2-hanoi-cold-weather',
        descriptionVi: 'Milestone 1 & 2: Tra cứu Hà Nội (16.5°C < 18°C) -> Khuyến nghị mặc áo ấm',
        isHidden: false,
        stdinLines: ['ha noi'],
        expectedStdoutContains: [
          '=== THỜI TIẾT: HÀ NỘI ===',
          'Nhiệt độ: 16.5°C | Độ ẩm: 75% | Bầu trời: rét ngọt, sương nhẹ',
          'Lời khuyên: Trời lạnh, nhớ mặc áo ấm!',
        ],
        pythonAssertCode: `res = ns["truy_van_thoi_tiet_api"]("Ha Noi")
assert res["cod"] == 200 and res["data"]["name"] == "Hà Nội", "Milestone 1: truy_van_thoi_tiet_api chưa trả về đúng cod 200 cho 'Ha Noi'."`,
      },
      {
        id: 'tc-02-milestone2-3-tphcm-hot-weather',
        descriptionVi: 'Milestone 2 & 3: Tra cứu TP. Hồ Chí Minh (34.5°C >= 33°C) -> Khuyến nghị uống nhiều nước',
        isHidden: false,
        stdinLines: ['TP HCM'],
        expectedStdoutContains: [
          '=== THỜI TIẾT: TP. HỒ CHÍ MINH ===',
          'Nhiệt độ: 34.5°C | Độ ẩm: 65% | Bầu trời: nắng nóng gay gắt',
          'Lời khuyên: Trời nắng nóng, nhớ uống nhiều nước!',
        ],
        pythonAssertCode: `fn_kn = ns["khuyen_nghi_trang_phuc"]
assert "áo ấm" in fn_kn(15.0, 90) and "nhiều nước" in fn_kn(35.0, 90) and "áo mưa" in fn_kn(24.0, 85) and "dễ chịu" in fn_kn(25.0, 70), "Milestone 2: Thứ tự ưu tiên trong khuyen_nghi_trang_phuc chưa chính xác."`,
      },
      {
        id: 'tc-03-milestone3-hue-high-humidity',
        descriptionVi: 'Milestone 3: Tra cứu Huế (23.0°C, độ ẩm 90% >= 85%) -> Khuyến nghị mang theo áo mưa',
        isHidden: false,
        stdinLines: ['hue'],
        expectedStdoutContains: [
          '=== THỜI TIẾT: HUẾ ===',
          'Nhiệt độ: 23.0°C | Độ ẩm: 90% | Bầu trời: mưa phùn rải rác',
          'Lời khuyên: Độ ẩm cao, nên mang theo áo mưa!',
        ],
      },
      {
        id: 'tc-04-milestone4-404-unknown-city',
        descriptionVi: 'Milestone 4: Tra cứu thành phố không có trong kho ("Atlantis") trả về lỗi 404',
        isHidden: false,
        stdinLines: ['Atlantis'],
        expectedStdoutContains: [
          "[Weather API 404] Không tìm thấy dữ liệu thời tiết cho 'Atlantis'!",
        ],
      },
      {
        id: 'tc-05-hidden-danang-pleasant-weather',
        descriptionVi: 'Kiểm tra ẩn với Đà Nẵng (26.0°C, độ ẩm 70%) -> Thời tiết dễ chịu, thuận lợi di chuyển',
        isHidden: true,
        stdinLines: ['  da nang  '],
        expectedStdoutContains: [
          '=== THỜI TIẾT: ĐÀ NẴNG ===',
          'Nhiệt độ: 26.0°C | Độ ẩm: 70% | Bầu trời: nắng đẹp, gió biển nhẹ',
          'Lời khuyên: Thời tiết dễ chịu, thuận lợi di chuyển.',
        ],
      },
    ],
  },
};

export default m10P21WeatherApiCard;
