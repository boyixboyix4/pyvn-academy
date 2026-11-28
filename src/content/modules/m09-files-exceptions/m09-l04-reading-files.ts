import type { LessonSpec } from '../../../types/lesson';

export const m09L04ReadingFiles: LessonSpec = {
  id: 'm09-l04-reading-files',
  moduleId: 'm09-files-exceptions',
  order: 4,
  titleVi: 'Đọc tệp .txt, .json, .csv tiếng Việt chuẩn encoding="utf-8" & Bắt lỗi FileNotFoundError',
  broCodeRef: {
    chapter: 61,
    topic: 'Reading files (.txt, .json, .csv) in Python',
  },
  estimatedMinutes: 18,
  runtimeRequirements: ['core', 'stdin_sync', 'vfs_memfs'],
  learningObjectives: [
    'Đọc tệp văn bản tiếng Việt an toàn bằng with open(ten_tep, "r", encoding="utf-8") as f: kết hợp bắt ngoại lệ FileNotFoundError.',
    'Chuyển đổi tệp .json thành từ điển/danh sách Python bằng json.load(f).',
    'Đọc bảng dữ liệu .csv theo tên cột tiêu đề bằng csv.DictReader(f) để tính toán tổng hợp.',
  ],
  conceptMarkdownVi: `### 1. Đọc tệp tiếng Việt với \`encoding="utf-8"\` và \`FileNotFoundError\`

Khi mở tệp để đọc (chế độ \`"r"\`), nếu tệp chưa tồn tại Python sẽ văng lỗi **\`FileNotFoundError\`**. Vì vậy, thói quen chuẩn mực của lập trình viên chuyên nghiệp là bọc lệnh đọc tệp trong \`try ... except FileNotFoundError:\` và luôn chỉ định \`encoding="utf-8"\`:

\`\`\`python
import csv
import json

try:
    # 1. Đọc tệp JSON thành dict/list
    with open("thuc_don.json", "r", encoding="utf-8") as f_json:
        du_lieu = json.load(f_json)

    # 2. Đọc tệp CSV theo tên cột bằng csv.DictReader
    with open("doanh_thu.csv", "r", encoding="utf-8") as f_csv:
        for dong in csv.DictReader(f_csv):
            # Mỗi 'dong' là một dict: {"ten_mon": "...", "don_gia": "..."}
            thanh_tien = int(dong["so_luong"]) * int(dong["don_gia"])
except FileNotFoundError:
    print("Không tìm thấy tệp dữ liệu!")
\`\`\`

> **Lưu ý quan trọng khi dùng \`csv.DictReader\`:** Tất cả các giá trị đọc từ tệp CSV đều có kiểu chuỗi (\`str\`), nên bạn nhớ ép kiểu \`int(...)\` hoặc \`float(...)\` trước khi cộng hoặc nhân!`,
  predictQuiz: {
    code: `import io
import csv

du_lieu_csv = "mon,gia\\nPhở bò,45000\\nBún chả,40000"
f = io.StringIO(du_lieu_csv)
ds = list(csv.DictReader(f))
print(ds[0]["mon"], type(ds[0]["gia"]).__name__)`,
    options: [
      'mon str',
      'Phở bò int',
      'Phở bò str',
      'KeyError',
    ],
    correctIndex: 2,
    explanationVi:
      'csv.DictReader tự động lấy dòng đầu tiên ("mon,gia") làm khóa cho từ điển của từng dòng dữ liệu. Do CSV là tệp văn bản thuần nên mọi giá trị đọc ra (kể cả "45000") đều mang kiểu chuỗi (str) cho đến khi ta ép kiểu int().',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết nhánh bắt lỗi except FileNotFoundError: khi đọc tệp cấu hình JSON.',
    blocks: [
      'import json',
      'ten_tep = input().strip()',
      'try:',
      '    with open(ten_tep, "r", encoding="utf-8") as f:',
      '        cau_hinh = json.load(f)',
      '        print(cau_hinh["chi_nhanh"])',
      'except FileNotFoundError:',
      '    print("Không tìm thấy tệp!")',
    ],
    distractors: [],
    fadedBlanks: {
      6: 'except FileNotFoundError:',
    },
  },
  codingChallenge: {
    promptVi: `Trên hệ thống tệp ảo MEMFS đã nạp sẵn 3 tệp dữ liệu cuối ngày của **Cộng Cà Phê**: \`thuc_don.json\`, \`doanh_thu_ca.csv\` và \`ghi_chu_ca.txt\`. Hãy viết hàm đọc đa định dạng có bắt lỗi \`FileNotFoundError\` theo 2 bước:

1. Định nghĩa hàm **\`doc_bao_cao(ten_tep: str) -> str\`**:
   - Sử dụng khối \`try ... except FileNotFoundError:\`:
   - Nếu tệp không tồn tại (\`FileNotFoundError\`): trả về \`f"Lỗi: Không tìm thấy tệp '{ten_tep}'!"\`.
   - Trong khối \`try\`, mở tệp với \`with open(ten_tep, "r", encoding="utf-8") as f:\`:
     - **Nếu \`ten_tep.endswith(".json")\`**: Đọc \`d = json.load(f)\` và trả về:
       \`f"JSON [{d['chi_nhanh']}] Món chủ đạo: {d['mon_chinh']} ({d['gia']:,} VNĐ)"\`
     - **Ngược lại nếu \`ten_tep.endswith(".csv")\`**: Dùng \`csv.DictReader(f)\` duyệt từng dòng để cộng tổng số lượng \`tong_ly += int(dong["so_luong"])\` và tổng tiền \`tong_tien += int(dong["so_luong"]) * int(dong["don_gia"])\`, sau đó trả về:
       \`f"CSV Doanh thu: {tong_ly} ly | Tổng cộng: {tong_tien:,} VNĐ"\`
     - **Ngược lại (tệp \`.txt\`)**: Đọc \`noi_dung = f.read().strip()\` và trả về:
       \`f"TXT Ghi chú: {noi_dung}"\`
2. Ở chương trình chính, đọc \`ten = input().strip()\` và in \`print(doc_bao_cao(ten))\`.`,
    starterFiles: {
      'main.py': `# Đọc tệp .txt, .json, .csv chuẩn encoding="utf-8" và bắt lỗi FileNotFoundError
import csv
import json


def doc_bao_cao(ten_tep: str) -> str:
    # TODO 1: Mở tệp với encoding="utf-8" trong khối try...except FileNotFoundError
    # và xử lý theo đuôi .json, .csv hoặc .txt
    pass


# TODO 2: Đọc ten = input().strip() và in kết quả doc_bao_cao(ten)
`,
      'thuc_don.json': `{
  "chi_nhanh": "Cộng Cà Phê Nhà Thờ",
  "mon_chinh": "Cốt Dừa Cà Phê",
  "gia": 55000
}
`,
      'doanh_thu_ca.csv': `ma_don,ten_mon,so_luong,don_gia
CD01,Cốt Dừa Cà Phê,2,55000
CD02,Bạc Xỉu,3,45000
CD03,Trà Đào Cam Sả,1,50000
`,
      'ghi_chu_ca.txt': `Ca sáng hoàn thành tốt, khách khen Cốt Dừa Cà Phê đậm vị!
`,
    },
    solutionCode: `# Đọc tệp .txt, .json, .csv chuẩn encoding="utf-8" và bắt lỗi FileNotFoundError
import csv
import json


def doc_bao_cao(ten_tep: str) -> str:
    try:
        with open(ten_tep, "r", encoding="utf-8") as f:
            if ten_tep.endswith(".json"):
                d = json.load(f)
                return (
                    f"JSON [{d['chi_nhanh']}] Món chủ đạo: "
                    f"{d['mon_chinh']} ({d['gia']:,} VNĐ)"
                )
            if ten_tep.endswith(".csv"):
                tong_ly = 0
                tong_tien = 0
                for dong in csv.DictReader(f):
                    so_luong = int(dong["so_luong"])
                    don_gia = int(dong["don_gia"])
                    tong_ly += so_luong
                    tong_tien += so_luong * don_gia
                return f"CSV Doanh thu: {tong_ly} ly | Tổng cộng: {tong_tien:,} VNĐ"
            noi_dung = f.read().strip()
            return f"TXT Ghi chú: {noi_dung}"
    except FileNotFoundError:
        return f"Lỗi: Không tìm thấy tệp '{ten_tep}'!"


ten = input().strip()
print(doc_bao_cao(ten))
`,
    progressiveHintsVi: [
      'Mở tệp bằng with open(ten_tep, "r", encoding="utf-8") as f: bên trong khối try:, và bắt except FileNotFoundError: ở bên ngoài.',
      'Khi duyệt for dong in csv.DictReader(f):, nhớ ép kiểu int(dong["so_luong"]) và int(dong["don_gia"]) trước khi cộng dồn.',
      'Khung điền khuyết tham khảo:\nimport csv\nimport json\n\ndef doc_bao_cao(ten_tep: str) -> str:\n    try:\n        with open(ten_tep, "r", encoding="utf-8") as f:\n            if ten_tep.endswith(".json"):\n                d = json.load(f)\n                return f"JSON [{d[\'chi_nhanh\']}] Món chủ đạo: {d[\'mon_chinh\']} ({d[\'gia\']:,} VNĐ)"\n            elif ten_tep.endswith(".csv"):\n                tong_ly = 0\n                tong_tien = 0\n                for dong in csv.DictReader(f):\n                    sl = int(dong["so_luong"])\n                    dg = int(dong["don_gia"])\n                    tong_ly += sl\n                    tong_tien += ...\n                return f"CSV Doanh thu: {tong_ly} ly | Tổng cộng: {tong_tien:,} VNĐ"\n            else:\n                return f"TXT Ghi chú: {f.read().strip()}"\n    except FileNotFoundError:\n        return f"Lỗi: Không tìm thấy tệp \'{ten_tep}\'!"\n\nten = input().strip()\nprint(doc_bao_cao(ten))',
    ],
    astRules: {
      mustUseNodes: ['FunctionDef', 'Try', 'ExceptHandler', 'With', 'If', 'Return', 'Call', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-read-json-menu',
        descriptionVi: 'Đọc và giải mã đúng tệp thuc_don.json chuẩn UTF-8 bằng json.load()',
        isHidden: false,
        stdinLines: ['thuc_don.json'],
        expectedStdoutContains: [
          'JSON [Cộng Cà Phê Nhà Thờ] Món chủ đạo: Cốt Dừa Cà Phê (55,000 VNĐ)',
        ],
      },
      {
        id: 'tc-02-read-csv-sales-summary',
        descriptionVi: 'Đọc tệp doanh_thu_ca.csv và tính đúng tổng 6 ly | Tổng cộng: 295,000 VNĐ',
        isHidden: false,
        stdinLines: ['doanh_thu_ca.csv'],
        expectedStdoutContains: [
          'CSV Doanh thu: 6 ly | Tổng cộng: 295,000 VNĐ',
        ],
      },
      {
        id: 'tc-03-read-txt-shift-note',
        descriptionVi: 'Đọc tệp văn bản ghi_chu_ca.txt chuẩn UTF-8',
        isHidden: false,
        stdinLines: ['ghi_chu_ca.txt'],
        expectedStdoutContains: [
          'TXT Ghi chú: Ca sáng hoàn thành tốt, khách khen Cốt Dừa Cà Phê đậm vị!',
        ],
      },
      {
        id: 'tc-04-catch-file-not-found-error',
        descriptionVi: 'Bắt ngoại lệ FileNotFoundError an toàn khi nhập tên tệp không tồn tại (so_quy_bi_mat.csv)',
        isHidden: false,
        stdinLines: ['so_quy_bi_mat.csv'],
        expectedStdoutContains: [
          "Lỗi: Không tìm thấy tệp 'so_quy_bi_mat.csv'!",
        ],
      },
      {
        id: 'tc-05-hidden-dynamic-file-read-test',
        descriptionVi: 'Kiểm tra ẩn: tạo tệp JSON động trên đĩa ảo và gọi trực tiếp hàm doc_bao_cao()',
        isHidden: true,
        stdinLines: ['khong_ton_tai.json'],
        expectedStdoutContains: [
          "Lỗi: Không tìm thấy tệp 'khong_ton_tai.json'!",
        ],
        pythonAssertCode: `import json
from pathlib import Path
Path("thu_nghiem.json").write_text(json.dumps({"chi_nhanh": "Hồ Gươm", "mon_chinh": "Trà Quất", "gia": 40000}, ensure_ascii=False), encoding="utf-8")
kq = ns["doc_bao_cao"]("thu_nghiem.json")
assert kq == "JSON [Hồ Gươm] Món chủ đạo: Trà Quất (40,000 VNĐ)", f"Hàm doc_bao_cao chưa đọc động từ tệp JSON: {kq}"`,
      },
    ],
  },
};

export default m09L04ReadingFiles;
