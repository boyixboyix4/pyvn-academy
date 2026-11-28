import type { LessonSpec } from '../../../types/lesson';

export const m09P18ExpenseJournal: LessonSpec = {
  id: 'm09-p18-expense-journal',
  moduleId: 'm09-files-exceptions',
  order: 7,
  titleVi: 'Dự án P18: Nhật ký Chi tiêu Lưu trữ Bền vững JSON/CSV (Persistent Expense Journal)',
  broCodeRef: {
    chapter: 61,
    topic: 'Persistent file I/O project (JSON & CSV expense tracker)',
  },
  estimatedMinutes: 30,
  runtimeRequirements: ['core', 'vfs_idbfs'],
  learningObjectives: [
    'Tích hợp xử lý ngoại lệ (try/except ValueError) để lọc sạch dữ liệu chi tiêu thô trước khi lưu tệp.',
    'Lưu trữ danh sách giao dịch bền vững trên trình duyệt (vfs_idbfs / IndexedDB) ở cả hai định dạng .json (ensure_ascii=False) và .csv chuẩn encoding="utf-8".',
    'Xây dựng quy trình ETL thu nhỏ: Đọc & lọc lỗi -> Xuất JSON -> Xuất CSV -> Báo cáo tổng chi tiêu.',
  ],
  conceptMarkdownVi: `### Dự án thực chiến P18: Nhật Ký Chi Tiêu Bền Vững trên Trình Duyệt (\`vfs_idbfs\`)

Khác với bộ nhớ tạm \`MEMFS\` (tự xóa khi đóng tab), hệ thống tệp **\`IDBFS\` (\`vfs_idbfs\`)** của Pyodide gắn kết thư mục làm việc với cơ sở dữ liệu **IndexedDB** ngay trong trình duyệt của bạn (\`autoPersist: true\`). Nhờ đó, tệp \`nhat_ky_chi.json\` và \`bao_cao_chi.csv\` được lưu bền vững qua nhiều phiên học!

### Quy trình 3 bước xử lý dữ liệu thực tế
1. **Làm sạch & Bắt lỗi (\`try / except ValueError\`):** Khi người dùng nhập danh sách các dòng \`"Ngày|Khoản chi|Số tiền"\`, luôn có nguy cơ gõ nhầm chữ vào ô số tiền hoặc nhập số tiền âm. Ta bắt lỗi để **bỏ qua dòng hỏng** thay vì làm sập cả chương trình.
2. **Lưu trữ cấu trúc (\`nhat_ky_chi.json\`):** Dùng \`json.dump(..., ensure_ascii=False, indent=2)\` với \`encoding="utf-8"\`.
3. **Xuất bảng tính (\`bao_cao_chi.csv\`):** Dùng \`csv.writer\` với \`encoding="utf-8", newline=""\` để mở được ngay bằng Excel hoặc Google Sheets.`,
  predictQuiz: {
    code: `def tach_giao_dich(dong: str) -> int:
    try:
        ten, tien_str = dong.split("|")
        tien = int(tien_str)
        if tien <= 0:
            raise ValueError
        return tien
    except ValueError:
        return 0

ds = ["Phở bò|45000", "Trà đá|miễn phí", "Gửi xe|-5000", "Cà phê|30000"]
print(sum(tach_giao_dich(d) for d in ds))`,
    options: [
      '70000',
      '75000',
      'ValueError',
      '45000',
    ],
    correctIndex: 1,
    explanationVi:
      '"Trà đá|miễn phí" gây ValueError khi int("miễn phí") -> trả về 0. "Gửi xe|-5000" bị lệnh raise ValueError bắt lại -> trả về 0. Chỉ có 45000 + 30000 = 75000 được cộng vào tổng.',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết tham số encoding="utf-8" để lưu danh sách khoản chi ra tệp JSON bền vững.',
    blocks: [
      'import json',
      'def luu_nhat_ky_json(ds_chi: list[dict], ten_tep: str = "nhat_ky_chi.json") -> None:',
      '    with open(ten_tep, "w", encoding="utf-8") as f:',
      '        json.dump(ds_chi, f, ensure_ascii=False, indent=2)',
    ],
    distractors: [],
    fadedBlanks: {
      2: 'encoding="utf-8") as f:',
    },
  },
  codingChallenge: {
    promptVi: `Hãy xây dựng **Dự án P18: Nhật ký Chi tiêu Lưu trữ Bền vững JSON/CSV** theo 4 mốc kiểm tra tuần tự (Milestones) sau:

### Milestone 1: Hàm lọc & bắt lỗi \`phan_tich_dong_chi(dong: str) -> dict | None\`
- Mỗi dòng có định dạng \`"Ngày|Danh mục|Số tiền"\` (ví dụ: \`"22/11/2026|Ăn sáng Phở bò|45000"\`).
- Trong khối \`try\`:
  - Tách \`ngay, danh_muc, tien_str = dong.split("|")\`.
  - Ép kiểu \`so_tien = int(tien_str.strip())\`.
  - Nếu \`so_tien <= 0\`: chủ động \`raise ValueError("Số tiền phải > 0")\`.
  - Trả về từ điển: \`{"ngay": ngay.strip(), "danh_muc": danh_muc.strip(), "so_tien": so_tien}\`.
- Trong khối \`except ValueError\`:
  - In ra: \`f"Bỏ qua dòng lỗi: {dong}"\` và \`return None\`.

### Milestone 2: Hàm lưu JSON \`luu_nhat_ky_json(ds_chi: list[dict], ten_tep: str = "nhat_ky_chi.json") -> None\`
- Mở \`ten_tep\` ở chế độ \`"w"\` với \`encoding="utf-8"\` và lưu \`ds_chi\` bằng \`json.dump(ds_chi, f, ensure_ascii=False, indent=2)\`.

### Milestone 3: Hàm xuất CSV \`xuat_bao_cao_csv(ds_chi: list[dict], ten_tep: str = "bao_cao_chi.csv") -> int\`
- Mở \`ten_tep\` ở chế độ \`"w"\` với \`encoding="utf-8", newline=""\` và dùng \`csv.writer(f)\`:
  - Ghi dòng tiêu đề: \`["ngay", "danh_muc", "so_tien"]\`.
  - Duyệt từng mục \`item\` trong \`ds_chi\` và ghi dòng \`[item["ngay"], item["danh_muc"], item["so_tien"]]\`.
- Tính và trả về tổng số tiền \`return sum(item["so_tien"] for item in ds_chi)\`.

### Milestone 4: Điều phối đọc dữ liệu & In tổng kết
- Đọc số dòng \`n = int(input())\`, lặp \`n\` lần đọc từng dòng \`dong = input().strip()\`.
- Gọi \`muc = phan_tich_dong_chi(dong)\`; nếu \`muc is not None\` thì thêm vào danh sách \`ds_hop_le\`.
- Gọi \`luu_nhat_ky_json(ds_hop_le)\` và \`tong_chi = xuat_bao_cao_csv(ds_hop_le)\`.
- In dòng tổng kết cuối cùng:
  \`Đã lưu bền vững <len(ds_hop_le)> khoản chi | Tổng chi tiêu: <tong_chi:,> VNĐ\``,
    starterFiles: {
      'main.py': `# Dự án P18: Nhật ký Chi tiêu Lưu trữ Bền vững JSON/CSV (encoding="utf-8")
import csv
import json


def phan_tich_dong_chi(dong: str) -> dict | None:
    # TODO Milestone 1: Tách "Ngày|Danh mục|Số tiền", bắt ValueError nếu sai định dạng hoặc so_tien <= 0
    return None


def luu_nhat_ky_json(
    ds_chi: list[dict], ten_tep: str = "nhat_ky_chi.json"
) -> None:
    # TODO Milestone 2: Ghi ds_chi ra tệp JSON với encoding="utf-8", ensure_ascii=False
    pass


def xuat_bao_cao_csv(
    ds_chi: list[dict], ten_tep: str = "bao_cao_chi.csv"
) -> int:
    # TODO Milestone 3: Ghi tiêu đề ["ngay", "danh_muc", "so_tien"] và các dòng dữ liệu ra CSV, trả về tổng tiền
    return 0


# TODO Milestone 4: Đọc n dòng, lọc vào ds_hop_le, lưu JSON + CSV và in dòng tổng kết
`,
    },
    solutionCode: `# Dự án P18: Nhật ký Chi tiêu Lưu trữ Bền vững JSON/CSV (encoding="utf-8")
import csv
import json


def phan_tich_dong_chi(dong: str) -> dict | None:
    try:
        ngay, danh_muc, tien_str = dong.split("|")
        so_tien = int(tien_str.strip())
        if so_tien <= 0:
            raise ValueError("Số tiền phải dương")
        return {
            "ngay": ngay.strip(),
            "danh_muc": danh_muc.strip(),
            "so_tien": so_tien,
        }
    except ValueError:
        print(f"Bỏ qua dòng lỗi: {dong}")
        return None


def luu_nhat_ky_json(
    ds_chi: list[dict], ten_tep: str = "nhat_ky_chi.json"
) -> None:
    with open(ten_tep, "w", encoding="utf-8") as f:
        json.dump(ds_chi, f, ensure_ascii=False, indent=2)


def xuat_bao_cao_csv(
    ds_chi: list[dict], ten_tep: str = "bao_cao_chi.csv"
) -> int:
    with open(ten_tep, "w", encoding="utf-8", newline="") as f:
        writer = csv.writer(f)
        writer.writerow(["ngay", "danh_muc", "so_tien"])
        for item in ds_chi:
            writer.writerow([item["ngay"], item["danh_muc"], item["so_tien"]])
    return sum(item["so_tien"] for item in ds_chi)


n = int(input())
ds_hop_le: list[dict] = []
for _ in range(n):
    dong_nhap = input().strip()
    ket_qua = phan_tich_dong_chi(dong_nhap)
    if ket_qua is not None:
        ds_hop_le.append(ket_qua)

luu_nhat_ky_json(ds_hop_le)
tong_chi = xuat_bao_cao_csv(ds_hop_le)
print(
    f"Đã lưu bền vững {len(ds_hop_le)} khoản chi "
    f"| Tổng chi tiêu: {tong_chi:,} VNĐ"
)
`,
    progressiveHintsVi: [
      'Trong phan_tich_dong_chi(dong), phép gán ngay, danh_muc, tien_str = dong.split("|") sẽ tự động phát sinh ValueError nếu dòng không có đủ 3 phần ngăn cách bởi dấu "|".',
      'Khi mở tệp trong luu_nhat_ky_json và xuat_bao_cao_csv, luôn truyền encoding="utf-8". Trong json.dump nhớ truyền ensure_ascii=False.',
      'Khung điền khuyết tham khảo:\ndef phan_tich_dong_chi(dong: str) -> dict | None:\n    try:\n        ngay, danh_muc, tien_str = dong.split("|")\n        so_tien = int(tien_str.strip())\n        if so_tien <= 0:\n            raise ValueError\n        return {"ngay": ngay.strip(), "danh_muc": danh_muc.strip(), "so_tien": so_tien}\n    except ValueError:\n        print(f"Bỏ qua dòng lỗi: {dong}")\n        return None\n\ndef luu_nhat_ky_json(ds_chi: list[dict], ten_tep: str = "nhat_ky_chi.json") -> None:\n    with open(ten_tep, "w", encoding="utf-8") as f:\n        json.dump(ds_chi, f, ensure_ascii=..., indent=2)\n...',
    ],
    astRules: {
      mustUseNodes: ['FunctionDef', 'Try', 'ExceptHandler', 'With', 'For', 'Return', 'Call', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-milestone1-parse-and-filter-errors',
        descriptionVi: 'Milestone 1: Lọc 3 dòng (2 dòng hợp lệ, 1 dòng sai số tiền) và kiểm thử hàm phan_tich_dong_chi()',
        isHidden: false,
        stdinLines: [
          '3',
          '22/11/2026|Ăn sáng Phở bò|45000',
          '22/11/2026|Trà đá vỉa hè|miễn phí',
          '22/11/2026|Mua sách Python|120000',
        ],
        expectedStdoutContains: [
          'Bỏ qua dòng lỗi: 22/11/2026|Trà đá vỉa hè|miễn phí',
          'Đã lưu bền vững 2 khoản chi | Tổng chi tiêu: 165,000 VNĐ',
        ],
        pythonAssertCode: `fn = ns["phan_tich_dong_chi"]
assert fn("01/12/2026|Cà phê|35000") == {"ngay": "01/12/2026", "danh_muc": "Cà phê", "so_tien": 35000}, "Milestone 1: phan_tich_dong_chi chưa trả về đúng từ điển."
assert fn("01/12/2026|Lỗi âm|-10000") is None and fn("Dòng thiếu dấu gạch") is None, "Milestone 1: phan_tich_dong_chi phải trả về None khi số tiền <= 0 hoặc thiếu cột."`,
      },
      {
        id: 'tc-02-milestone2-verify-json-persistence',
        descriptionVi: 'Milestone 2: Kiểm tra tệp nhat_ky_chi.json được ghi chuẩn UTF-8 và giữ nguyên dấu tiếng Việt',
        isHidden: false,
        stdinLines: [
          '2',
          '23/11/2026|Tiền điện tháng 11|850000',
          '23/11/2026|Internet cáp quang|220000',
        ],
        expectedStdoutContains: [
          'Đã lưu bền vững 2 khoản chi | Tổng chi tiêu: 1,070,000 VNĐ',
        ],
        pythonAssertCode: `import json
from pathlib import Path
p = Path("nhat_ky_chi.json")
assert p.exists(), "Milestone 2: Chưa tạo tệp nhat_ky_chi.json."
raw = p.read_text(encoding="utf-8")
assert "Tiền điện tháng 11" in raw, "Milestone 2: Cần dùng ensure_ascii=False và encoding='utf-8' khi ghi nhat_ky_chi.json."
data = json.loads(raw)
assert len(data) == 2 and data[0]["so_tien"] == 850000, "Milestone 2: Dữ liệu trong nhat_ky_chi.json chưa chính xác."`,
      },
      {
        id: 'tc-03-milestone3-verify-csv-report',
        descriptionVi: 'Milestone 3: Kiểm tra tệp bao_cao_chi.csv có đủ tiêu đề, dữ liệu và loại bỏ khoản chi âm/0',
        isHidden: false,
        stdinLines: [
          '3',
          '24/11/2026|Đổ xăng xe máy|70000',
          '24/11/2026|Khoản chi âm vô lý|-20000',
          '24/11/2026|Gửi xe siêu thị|5000',
        ],
        expectedStdoutContains: [
          'Bỏ qua dòng lỗi: 24/11/2026|Khoản chi âm vô lý|-20000',
          'Đã lưu bền vững 2 khoản chi | Tổng chi tiêu: 75,000 VNĐ',
        ],
        pythonAssertCode: `import csv
from pathlib import Path
p_csv = Path("bao_cao_chi.csv")
assert p_csv.exists(), "Milestone 3: Chưa tạo tệp bao_cao_chi.csv."
with open(p_csv, "r", encoding="utf-8", newline="") as f:
    rows = [r for r in csv.reader(f) if r]
assert rows[0] == ["ngay", "danh_muc", "so_tien"] and len(rows) == 3, f"Milestone 3: Nội dung bao_cao_chi.csv chưa đúng: {rows}"`,
      },
      {
        id: 'tc-04-milestone4-all-invalid-lines-edge',
        descriptionVi: 'Milestone 4: Trường hợp biên tất cả các dòng đều lỗi -> 0 khoản chi, Tổng chi tiêu: 0 VNĐ',
        isHidden: false,
        stdinLines: [
          '2',
          'Dòng không hợp lệ',
          '25/11/2026|Mua hàng|0',
        ],
        expectedStdoutContains: [
          'Bỏ qua dòng lỗi: Dòng không hợp lệ',
          'Bỏ qua dòng lỗi: 25/11/2026|Mua hàng|0',
          'Đã lưu bền vững 0 khoản chi | Tổng chi tiêu: 0 VNĐ',
        ],
      },
      {
        id: 'tc-05-hidden-direct-json-csv-functions',
        descriptionVi: 'Kiểm tra ẩn gọi trực tiếp luu_nhat_ky_json và xuat_bao_cao_csv với tệp tùy chỉnh',
        isHidden: true,
        stdinLines: [
          '1',
          '26/11/2026|Vé tàu Tết|950000',
        ],
        expectedStdoutContains: [
          'Đã lưu bền vững 1 khoản chi | Tổng chi tiêu: 950,000 VNĐ',
        ],
        pythonAssertCode: `from pathlib import Path
mau = [{"ngay": "01/01/2026", "danh_muc": "Lì xì", "so_tien": 500000}]
ns["luu_nhat_ky_json"](mau, "test_chi.json")
tong = ns["xuat_bao_cao_csv"](mau, "test_chi.csv")
assert tong == 500000 and Path("test_chi.json").exists() and Path("test_chi.csv").exists()`,
      },
    ],
  },
};

export default m09P18ExpenseJournal;
