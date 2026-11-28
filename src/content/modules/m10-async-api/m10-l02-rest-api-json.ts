import type { LessonSpec } from '../../../types/lesson';

export const m10L02RestApiJson: LessonSpec = {
  id: 'm10-l02-rest-api-json',
  moduleId: 'm10-async-api',
  order: 2,
  titleVi: 'Gọi REST API, Phân tích JSON & Mã trạng thái HTTP (200, 404, 500)',
  broCodeRef: {
    chapter: 65,
    topic: 'How to connect to an API using Python',
  },
  estimatedMinutes: 18,
  runtimeRequirements: ['core', 'stdin_sync', 'http_fetch'],
  learningObjectives: [
    'Hiểu cơ chế hoạt động của REST API và ý nghĩa 3 nhóm mã trạng thái HTTP cốt lõi: 200 (OK), 404 (Not Found), 500 (Server Error).',
    'Biết cách gọi API trên trình duyệt Pyodide bằng pyodide.http.pyfetch(url) (hoặc requests.get(url) trên máy cục bộ).',
    'Thiết kế kiến trúc tách bạch hàm truy vấn API / Mock JSON và hàm phân tích phản hồi để kiểm thử ổn định 100% kể cả khi ngoại tuyến (offline).',
  ],
  conceptMarkdownVi: `### 1. REST API & Mã trạng thái HTTP (HTTP Status Codes)

Khi ứng dụng Python hỏi thông tin thời tiết, tỷ giá hay vận đơn từ một máy chủ qua **REST API**, máy chủ sẽ trả về một gói dữ liệu **JSON** kèm theo **Mã trạng thái HTTP (` + '`status`' + `)**:

| Mã HTTP | Tên chuẩn | Ý nghĩa & Cách xử lý trong Python |
| :---: | :--- | :--- |
| **\`200\`** | **OK** | Thành công! Giải mã JSON và trích xuất dữ liệu. |
| **\`404\`** | **Not Found** | Không tìm thấy mã tra cứu. Báo người dùng kiểm tra lại. |
| **\`500\`** | **Server Error** | Máy chủ đối tác đang gặp sự cố hoặc bảo trì. |

### 2. Gọi API trên Trình duyệt (\`pyfetch\`) & Kỹ thuật Mock Offline

Trên Pyodide WebAssembly, ta dùng \`from pyodide.http import pyfetch\` (hoặc \`urllib.request\` / \`requests\` trên máy thật). Trong kỹ thuật phần mềm hiện đại, ta luôn viết một tầng **Mock JSON chuẩn** để bài kiểm thử chạy tức thì mà không sợ đứt cáp hay rớt mạng:

\`\`\`python
# Trên Pyodide trình duyệt khi gọi mạng thực:
# response = await pyfetch("https://pokeapi.co/api/v2/pokemon/pikachu")
# if response.status == 200:
#     data = await response.json()

def phan_tich_ket_qua(phan_hoi: dict) -> str:
    if phan_hoi["status"] == 200:
        d = phan_hoi["data"]
        return f"Thành công: {d['ten']}"
    if phan_hoi["status"] == 404:
        return "Lỗi 404: Không tìm thấy dữ liệu!"
    return f"Lỗi máy chủ: HTTP {phan_hoi['status']}"
\`\`\``,
  predictQuiz: {
    code: `phan_hoi = {
    "status": 200,
    "data": {"buu_cuc": "Quận 1", "phi_ship": 25000},
}
if phan_hoi["status"] == 200:
    print(phan_hoi["data"]["buu_cuc"], phan_hoi["data"]["phi_ship"])
else:
    print("Lỗi HTTP", phan_hoi["status"])`,
    options: [
      'Lỗi HTTP 200',
      'Quận 1 25000',
      "{'buu_cuc': 'Quận 1', 'phi_ship': 25000}",
      'KeyError',
    ],
    correctIndex: 1,
    explanationVi:
      'Do phan_hoi["status"] bằng 200 nên nhánh if được thực thi, truy cập lồng nhau vào từ điển phan_hoi["data"] để in ra "Quận 1 25000".',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết điều kiện if res["status"] == 200: để phân tích gói dữ liệu JSON trả về từ REST API.',
    blocks: [
      'def doc_ty_gia(res: dict) -> str:',
      '    if res["status"] == 200:',
      '        d = res["data"]',
      '        return f"1 {d[\'ngoai_te\']} = {d[\'mua_vao\']:,} VNĐ"',
      '    if res["status"] == 404:',
      '        return "Không hỗ trợ mã ngoại tệ này!"',
      '    return "Máy chủ đang bảo trì!"',
    ],
    distractors: [],
    fadedBlanks: {
      1: 'if res["status"] == 200:',
    },
  },
  codingChallenge: {
    promptVi: `Hệ thống tra cứu vận đơn của **Bưu điện Việt Nam (VNPost)** kết nối tới điểm cuối REST API và nhận về cấu trúc JSON chứa mã trạng thái HTTP (\`200\`, \`404\`, \`500\`). Trong tệp khởi đầu đã có sẵn kho dữ liệu máy chủ \`KHO_VAN_DON\`. Hãy hoàn thiện 2 hàm xử lý API theo các bước sau:

1. Định nghĩa hàm **\`goi_api_van_don(ma_van_don: str) -> dict\`**:
   - Chuẩn hóa \`ma = ma_van_don.strip().upper()\`.
   - Nếu \`ma == "ERR500"\`: trả về \`{"status": 500, "data": None, "error": "Máy chủ quá tải"}\`.
   - Nếu \`ma in KHO_VAN_DON\`: trả về \`{"status": 200, "data": KHO_VAN_DON[ma], "error": None}\`.
   - Ngược lại: trả về \`{"status": 404, "data": None, "error": "Không tìm thấy vận đơn"}\`.
2. Định nghĩa hàm **\`xu_ly_phan_hoi_api(ma_van_don: str) -> str\`**:
   - Gọi \`res = goi_api_van_don(ma_van_don)\` và lấy \`ma_chuan = ma_van_don.strip().upper()\`.
   - Nếu \`res["status"] == 200\`: lấy \`d = res["data"]\` và trả về:
     \`f"[HTTP 200] Nhận: {d['nguoi_nhan']} | Trạng thái: {d['trang_thai']} | COD: {d['cod']:,} VNĐ"\`
   - Nếu \`res["status"] == 404\`: trả về:
     \`f"[HTTP 404] Không tìm thấy vận đơn '{ma_chuan}' trên hệ thống!"\`
   - Ngược lại (ví dụ \`500\`): trả về:
     \`f"[HTTP {res['status']}] Hệ thống gián đoạn: {res['error']}"\`
3. Ở chương trình chính, đọc \`ma_nhap = input().strip()\` và in \`print(xu_ly_phan_hoi_api(ma_nhap))\`.`,
    starterFiles: {
      'main.py': `# Mô phỏng gọi REST API, kiểm tra HTTP Status (200, 404, 500) và bóc tách JSON
KHO_VAN_DON = {
    "VN101": {
        "nguoi_nhan": "Nguyễn Văn An",
        "trang_thai": "Đang giao hàng",
        "cod": 350000,
    },
    "VN102": {
        "nguoi_nhan": "Trần Thị Bình",
        "trang_thai": "Đã giao thành công",
        "cod": 0,
    },
    "VN103": {
        "nguoi_nhan": "Lê Hoàng Nam",
        "trang_thai": "Đã đến bưu cục phát",
        "cod": 1250000,
    },
}


def goi_api_van_don(ma_van_don: str) -> dict:
    # TODO 1: Trả về dict gồm {"status": ..., "data": ..., "error": ...} cho mã 200, 404, 500
    return {"status": 404, "data": None, "error": "Chưa cài đặt"}


def xu_ly_phan_hoi_api(ma_van_don: str) -> str:
    # TODO 2: Gọi goi_api_van_don và định dạng thông báo theo HTTP status 200, 404, 500
    return ""


# TODO 3: Đọc ma_nhap = input().strip() và in kết quả xu_ly_phan_hoi_api(ma_nhap)
`,
    },
    solutionCode: `# Mô phỏng gọi REST API, kiểm tra HTTP Status (200, 404, 500) và bóc tách JSON
KHO_VAN_DON = {
    "VN101": {
        "nguoi_nhan": "Nguyễn Văn An",
        "trang_thai": "Đang giao hàng",
        "cod": 350000,
    },
    "VN102": {
        "nguoi_nhan": "Trần Thị Bình",
        "trang_thai": "Đã giao thành công",
        "cod": 0,
    },
    "VN103": {
        "nguoi_nhan": "Lê Hoàng Nam",
        "trang_thai": "Đã đến bưu cục phát",
        "cod": 1250000,
    },
}


def goi_api_van_don(ma_van_don: str) -> dict:
    ma = ma_van_don.strip().upper()
    if ma == "ERR500":
        return {"status": 500, "data": None, "error": "Máy chủ quá tải"}
    if ma in KHO_VAN_DON:
        return {"status": 200, "data": KHO_VAN_DON[ma], "error": None}
    return {"status": 404, "data": None, "error": "Không tìm thấy vận đơn"}


def xu_ly_phan_hoi_api(ma_van_don: str) -> str:
    ma_chuan = ma_van_don.strip().upper()
    res = goi_api_van_don(ma_chuan)
    if res["status"] == 200:
        d = res["data"]
        return (
            f"[HTTP 200] Nhận: {d['nguoi_nhan']} "
            f"| Trạng thái: {d['trang_thai']} | COD: {d['cod']:,} VNĐ"
        )
    if res["status"] == 404:
        return f"[HTTP 404] Không tìm thấy vận đơn '{ma_chuan}' trên hệ thống!"
    return f"[HTTP {res['status']}] Hệ thống gián đoạn: {res['error']}"


ma_nhap = input().strip()
print(xu_ly_phan_hoi_api(ma_nhap))
`,
    progressiveHintsVi: [
      'Trong goi_api_van_don, hãy chuẩn hóa ma = ma_van_don.strip().upper() để người dùng nhập chữ thường như "vn101" vẫn khớp với khóa "VN101" trong KHO_VAN_DON.',
      'Trong xu_ly_phan_hoi_api, luôn kiểm tra res["status"] == 200 trước khi truy cập vào từ điển con res["data"] (vì khi status là 404 hoặc 500 thì res["data"] có giá trị None).',
      'Khung điền khuyết tham khảo:\ndef goi_api_van_don(ma_van_don: str) -> dict:\n    ma = ma_van_don.strip().upper()\n    if ma == "ERR500":\n        return {"status": 500, "data": None, "error": "Máy chủ quá tải"}\n    if ma in KHO_VAN_DON:\n        return {"status": 200, "data": KHO_VAN_DON[ma], "error": None}\n    return {"status": 404, "data": None, "error": "Không tìm thấy vận đơn"}\n\ndef xu_ly_phan_hoi_api(ma_van_don: str) -> str:\n    ma_chuan = ma_van_don.strip().upper()\n    res = goi_api_van_don(ma_chuan)\n    if res["status"] == 200:\n        d = res["data"]\n        return f"[HTTP 200] Nhận: {d[\'nguoi_nhan\']} | Trạng thái: {d[\'trang_thai\']} | COD: {d[\'cod\']:,} VNĐ"\n    if res["status"] == 404:\n        return f"[HTTP 404] Không tìm thấy vận đơn \'{ma_chuan}\' trên hệ thống!"\n    return f"[HTTP {res[\'status\']}] Hệ thống gián đoạn: {...}"\n\nma_nhap = input().strip()\nprint(xu_ly_phan_hoi_api(ma_nhap))',
    ],
    astRules: {
      mustUseNodes: ['FunctionDef', 'If', 'Return', 'Subscript', 'Call', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-http-200-valid-tracking-code',
        descriptionVi: 'Tra cứu mã VN101 trả về HTTP 200 kèm đầy đủ thông tin người nhận, trạng thái và tiền COD',
        isHidden: false,
        stdinLines: ['VN101'],
        expectedStdoutContains: [
          '[HTTP 200] Nhận: Nguyễn Văn An | Trạng thái: Đang giao hàng | COD: 350,000 VNĐ',
        ],
      },
      {
        id: 'tc-02-http-200-case-insensitive',
        descriptionVi: 'Tra cứu chữ thường "vn103" tự động chuẩn hóa thành "VN103" và trả về HTTP 200',
        isHidden: false,
        stdinLines: ['vn103'],
        expectedStdoutContains: [
          '[HTTP 200] Nhận: Lê Hoàng Nam | Trạng thái: Đã đến bưu cục phát | COD: 1,250,000 VNĐ',
        ],
      },
      {
        id: 'tc-03-http-404-not-found',
        descriptionVi: 'Tra cứu mã không tồn tại "VN999" trả về thông báo lỗi HTTP 404 thân thiện',
        isHidden: false,
        stdinLines: ['VN999'],
        expectedStdoutContains: [
          "[HTTP 404] Không tìm thấy vận đơn 'VN999' trên hệ thống!",
        ],
      },
      {
        id: 'tc-04-http-500-server-error',
        descriptionVi: 'Mô phỏng sự cố máy chủ với mã "ERR500" trả về thông báo HTTP 500',
        isHidden: false,
        stdinLines: ['ERR500'],
        expectedStdoutContains: [
          '[HTTP 500] Hệ thống gián đoạn: Máy chủ quá tải',
        ],
        pythonAssertCode: `res_200 = ns["goi_api_van_don"]("VN102")
res_404 = ns["goi_api_van_don"]("KHONG_CO")
assert res_200["status"] == 200 and res_200["data"]["cod"] == 0, "goi_api_van_don('VN102') phải trả về status 200."
assert res_404["status"] == 404 and res_404["data"] is None, "goi_api_van_don với mã lạ phải trả về status 404."`,
      },
      {
        id: 'tc-05-hidden-zero-cod-delivered',
        descriptionVi: 'Kiểm tra ẩn với đơn VN102 đã giao thành công (COD: 0 VNĐ)',
        isHidden: true,
        stdinLines: ['  vn102  '],
        expectedStdoutContains: [
          '[HTTP 200] Nhận: Trần Thị Bình | Trạng thái: Đã giao thành công | COD: 0 VNĐ',
        ],
      },
    ],
  },
};

export default m10L02RestApiJson;
