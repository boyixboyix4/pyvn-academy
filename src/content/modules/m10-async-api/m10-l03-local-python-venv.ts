import type { LessonSpec } from '../../../types/lesson';

export const m10L03LocalPythonVenv: LessonSpec = {
  id: 'm10-l03-local-python-venv',
  moduleId: 'm10-async-api',
  order: 3,
  titleVi: 'Chuyển tiếp ra Máy thật: Cài Python 3.14/3.15, Môi trường ảo venv & Quản lý gói pip / uv',
  broCodeRef: {
    chapter: 65,
    topic: 'Virtual environments (venv), pip/uv and requirements.txt',
  },
  estimatedMinutes: 15,
  runtimeRequirements: ['core', 'stdin_sync', 'vfs_memfs'],
  learningObjectives: [
    'Hiểu tầm quan trọng của môi trường ảo (.venv) để cô lập thư viện giữa các dự án Python trên máy tính cá nhân.',
    'Nắm vững bộ lệnh tạo và kích hoạt môi trường ảo trên Windows (.venv\\Scripts\\activate) và macOS/Linux (source .venv/bin/activate) cũng như công cụ hiện đại uv.',
    'Tự động kiểm tra và xuất tệp cấu hình khóa phiên bản thư viện requirements.txt chuẩn.',
  ],
  conceptMarkdownVi: `### 1. Bước ra khỏi trình duyệt: Môi trường ảo (\`venv\`) là gì?

Khi cài đặt **Python 3.14 / 3.15** trên máy tính cá nhân (từ \`python.org\` hoặc qua trình quản lý siêu tốc **\`uv\`**), quy tắc sống còn của lập trình viên chuyên nghiệp là **không bao giờ cài thư viện thẳng vào Python gốc của hệ điều hành**. Thay vào đó, mỗi dự án phải có một thư mục **Môi trường ảo (\`.venv\`)** riêng biệt:

| Thao tác | Lệnh chuẩn với \`venv\` + \`pip\` | Lệnh siêu tốc với \`uv\` (2026) |
| :--- | :--- | :--- |
| **1. Tạo môi trường ảo** | \`python -m venv .venv\` | \`uv venv\` |
| **2a. Kích hoạt (Windows)** | \`.venv\\Scripts\\activate\` | \`.venv\\Scripts\\activate\` |
| **2b. Kích hoạt (macOS/Linux)** | \`source .venv/bin/activate\` | \`source .venv/bin/activate\` |
| **3. Cài đặt gói từ tệp** | \`pip install -r requirements.txt\` | \`uv pip install -r requirements.txt\` |

### 2. Tệp \`requirements.txt\` khóa phiên bản (\`==\`)
Để đồng nghiệp tải dự án của bạn về chạy không bị lệch phiên bản, mọi thư viện bên ngoài đều được liệt kê trong tệp **\`requirements.txt\`** theo chuẩn \`ten_thu_vien==phien_ban\` (ví dụ: \`requests==2.32.3\`, \`ruff==0.9.0\`).`,
  predictQuiz: {
    code: `lenh_win = r"python -m venv .venv && .venv\\Scripts\\activate"
goi = "requests==2.32.3"
ten_goi, phien_ban = goi.split("==")
print(".venv" in lenh_win, ten_goi, phien_ban)`,
    options: [
      'False requests 2.32.3',
      'True requests 2.32.3',
      'True requests ==2.32.3',
      'ValueError',
    ],
    correctIndex: 1,
    explanationVi:
      'Chuỗi lệnh khởi tạo chứa ".venv" (True), và phương thức split("==") tách chuỗi "requests==2.32.3" thành tên gói "requests" cùng số phiên bản "2.32.3".',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết điều kiện if "==" in dong_sach: để lọc và ghi các thư viện khóa phiên bản vào tệp requirements.txt.',
    blocks: [
      'ds_goi = ["requests==2.32.3", "ban_nhap_loi", "pytest==8.3.4"]',
      'with open("requirements.txt", "w", encoding="utf-8") as f:',
      '    for goi in ds_goi:',
      '        dong_sach = goi.strip()',
      '        if "==" in dong_sach:',
      '            f.write(f"{dong_sach}\\n")',
    ],
    distractors: [],
    fadedBlanks: {
      4: 'if "==" in dong_sach:',
    },
  },
  codingChallenge: {
    promptVi: `Để giúp các thành viên mới trong nhóm dự án khởi tạo nhanh môi trường Python 3.14 cục bộ, hãy viết công cụ sinh lệnh kích hoạt **\`.venv\`** theo hệ điều hành và xuất tệp **\`requirements.txt\`** chuẩn theo 3 bước:

1. Định nghĩa hàm **\`tao_lenh_venv(he_dieu_hanh: str) -> str\`**:
   - Chuẩn hóa \`hdh = he_dieu_hanh.strip().lower()\`.
   - Nếu \`hdh == "windows"\`: trả về chuỗi \`r"python -m venv .venv && .venv\\Scripts\\activate"\`.
   - Ngược lại (cho \`"macos"\`, \`"linux"\`, \`"unix"\`): trả về chuỗi \`"python3 -m venv .venv && source .venv/bin/activate"\`.
2. Định nghĩa hàm **\`xuat_requirements(ds_dong: list[str], ten_tep: str = "requirements.txt") -> int\`**:
   - Lọc các dòng hợp lệ: sau khi \`.strip()\`, dòng phải chứa ký tự khóa phiên bản \`"=="\` và không bắt đầu bằng dấu \`"#"\`.
   - Ghi tất cả các dòng hợp lệ vào tệp \`ten_tep\` (\`encoding="utf-8"\`, mỗi gói 1 dòng kết thúc bằng \`"\\n"\`).
   - Trả về số lượng thư viện hợp lệ đã ghi.
3. Ở chương trình chính:
   - Đọc \`hdh = input().strip()\` và số dòng \`n = int(input())\`.
   - Đọc \`n\` dòng tiếp theo vào danh sách \`ds_nhap\`.
   - Gọi \`lenh = tao_lenh_venv(hdh)\` và \`so_goi = xuat_requirements(ds_nhap)\`, sau đó in ra đúng 2 dòng:
     - Dòng 1: \`Lệnh khởi tạo: <lenh>\`
     - Dòng 2: \`Đã xuất requirements.txt gồm <so_goi> thư viện hợp lệ.\``,
    starterFiles: {
      'main.py': `# Công cụ sinh lệnh môi trường ảo .venv và xuất tệp requirements.txt chuẩn
def tao_lenh_venv(he_dieu_hanh: str) -> str:
    # TODO 1: Trả về chuỗi lệnh tạo & kích hoạt .venv cho "windows" hoặc "macos"/"linux"
    return ""


def xuat_requirements(
    ds_dong: list[str], ten_tep: str = "requirements.txt"
) -> int:
    # TODO 2: Lọc các gói có "==" (không bắt đầu bằng "#"), ghi vào requirements.txt và trả về số lượng
    return 0


# TODO 3: Đọc hdh, n dòng gói thư viện, gọi 2 hàm và in 2 dòng kết quả
`,
    },
    solutionCode: `# Công cụ sinh lệnh môi trường ảo .venv và xuất tệp requirements.txt chuẩn
def tao_lenh_venv(he_dieu_hanh: str) -> str:
    hdh = he_dieu_hanh.strip().lower()
    if hdh == "windows":
        return r"python -m venv .venv && .venv\\Scripts\\activate"
    return "python3 -m venv .venv && source .venv/bin/activate"


def xuat_requirements(
    ds_dong: list[str], ten_tep: str = "requirements.txt"
) -> int:
    hop_le: list[str] = []
    for dong in ds_dong:
        sach = dong.strip()
        if "==" in sach and not sach.startswith("#"):
            hop_le.append(sach)

    with open(ten_tep, "w", encoding="utf-8") as f:
        for goi in hop_le:
            f.write(f"{goi}\\n")

    return len(hop_le)


hdh = input().strip()
n = int(input())
ds_nhap = [input().strip() for _ in range(n)]

lenh = tao_lenh_venv(hdh)
so_goi = xuat_requirements(ds_nhap)

print(f"Lệnh khởi tạo: {lenh}")
print(f"Đã xuất requirements.txt gồm {so_goi} thư viện hợp lệ.")
`,
    progressiveHintsVi: [
      'Với chuỗi lệnh Windows có dấu gạch chéo ngược \\, hãy dùng raw string r"python -m venv .venv && .venv\\Scripts\\activate".',
      'Khi lọc từng dòng cho requirements.txt, kiểm tra if "==" in sach and not sach.startswith("#"): rồi mới ghi vào tệp.',
      'Khung điền khuyết tham khảo:\ndef tao_lenh_venv(he_dieu_hanh: str) -> str:\n    if he_dieu_hanh.strip().lower() == "windows":\n        return r"python -m venv .venv && .venv\\Scripts\\activate"\n    return "python3 -m venv .venv && source .venv/bin/activate"\n\ndef xuat_requirements(ds_dong: list[str], ten_tep: str = "requirements.txt") -> int:\n    hop_le = [d.strip() for d in ds_dong if "==" in d.strip() and not d.strip().startswith("#")]\n    with open(ten_tep, "w", encoding="utf-8") as f:\n        for goi in hop_le:\n            f.write(f"{goi}\\n")\n    return len(...)\n\nhdh = input().strip()\nn = int(input())\nds_nhap = [input().strip() for _ in range(n)]\nprint(f"Lệnh khởi tạo: {tao_lenh_venv(hdh)}")\nprint(f"Đã xuất requirements.txt gồm {xuat_requirements(ds_nhap)} thư viện hợp lệ.")',
    ],
    astRules: {
      mustUseNodes: ['FunctionDef', 'With', 'For', 'If', 'Return', 'Call', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-windows-venv-and-valid-packages',
        descriptionVi: 'Sinh đúng lệnh kích hoạt trên Windows và lọc 3 gói hợp lệ vào requirements.txt',
        isHidden: false,
        stdinLines: [
          'Windows',
          '4',
          'requests==2.32.3',
          '# Ghi chú thư viện kiểm thử',
          'pytest==8.3.4',
          'ruff==0.9.2',
        ],
        expectedStdoutContains: [
          'Lệnh khởi tạo: python -m venv .venv && .venv\\Scripts\\activate',
          'Đã xuất requirements.txt gồm 3 thư viện hợp lệ.',
        ],
        pythonAssertCode: `from pathlib import Path
p = Path("requirements.txt")
assert p.exists(), "Chưa tạo tệp requirements.txt."
dong = [d for d in p.read_text(encoding="utf-8").splitlines() if d.strip()]
assert dong == ["requests==2.32.3", "pytest==8.3.4", "ruff==0.9.2"], f"Nội dung requirements.txt chưa khớp: {dong}"`,
      },
      {
        id: 'tc-02-linux-venv-filter-unpinned-packages',
        descriptionVi: 'Sinh lệnh kích hoạt trên Linux và loại bỏ các dòng thiếu "=="',
        isHidden: false,
        stdinLines: [
          'linux',
          '3',
          'fastapi==0.115.0',
          'thu_vien_chua_khoa_phien_ban',
          'uvicorn==0.34.0',
        ],
        expectedStdoutContains: [
          'Lệnh khởi tạo: python3 -m venv .venv && source .venv/bin/activate',
          'Đã xuất requirements.txt gồm 2 thư viện hợp lệ.',
        ],
      },
      {
        id: 'tc-03-macos-case-insensitive',
        descriptionVi: 'Hỗ trợ hệ điều hành macOS và xử lý khoảng trắng quanh dòng cấu hình',
        isHidden: false,
        stdinLines: [
          'macOS',
          '2',
          '  httpx==0.28.1  ',
          '  pydantic==2.10.4  ',
        ],
        expectedStdoutContains: [
          'Lệnh khởi tạo: python3 -m venv .venv && source .venv/bin/activate',
          'Đã xuất requirements.txt gồm 2 thư viện hợp lệ.',
        ],
      },
      {
        id: 'tc-04-empty-requirements-edge',
        descriptionVi: 'Trường hợp biên không có gói nào hợp lệ -> requirements.txt rỗng (0 thư viện)',
        isHidden: false,
        stdinLines: [
          'WINDOWS',
          '2',
          '# Chỉ có dòng chú thích',
          'goi_khong_co_dau_bang',
        ],
        expectedStdoutContains: [
          'Đã xuất requirements.txt gồm 0 thư viện hợp lệ.',
        ],
        pythonAssertCode: `assert ns["tao_lenh_venv"]("windows").endswith("activate"), "Hàm tao_lenh_venv phải trả về lệnh kết thúc bằng activate."`,
      },
      {
        id: 'tc-05-hidden-direct-requirements-export',
        descriptionVi: 'Kiểm tra ẩn gọi trực tiếp hàm xuat_requirements với tệp tùy chỉnh',
        isHidden: true,
        stdinLines: [
          'unix',
          '1',
          'rich==13.9.4',
        ],
        expectedStdoutContains: [
          'Đã xuất requirements.txt gồm 1 thư viện hợp lệ.',
        ],
        pythonAssertCode: `from pathlib import Path
so = ns["xuat_requirements"](["numpy==2.2.0", "# comment", "pandas"], "req_test.txt")
assert so == 1 and Path("req_test.txt").read_text(encoding="utf-8").strip() == "numpy==2.2.0"`,
      },
    ],
  },
};

export default m10L03LocalPythonVenv;
