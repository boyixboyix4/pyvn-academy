import type { LessonSpec } from '../../../types/lesson';

export const m09L03WritingFiles: LessonSpec = {
  id: 'm09-l03-writing-files',
  moduleId: 'm09-files-exceptions',
  order: 3,
  titleVi: 'Ghi tệp .txt, .json, .csv chuẩn encoding="utf-8"',
  broCodeRef: {
    chapter: 60,
    topic: 'Writing files (.txt, .json, .csv) in Python',
  },
  estimatedMinutes: 18,
  runtimeRequirements: ['core', 'stdin_sync', 'vfs_memfs'],
  learningObjectives: [
    'Sử dụng trình quản lý ngữ cảnh with open(..., "w", encoding="utf-8") as f: để ghi tệp tiếng Việt an toàn và tự động đóng tệp.',
    'Xuất từ điển/danh sách Python ra tệp .json bằng json.dump(..., f, ensure_ascii=False, indent=2) giữ nguyên dấu tiếng Việt.',
    'Xuất bảng dữ liệu ra tệp .csv bằng csv.writer(f) kèm tham số newline="".',
  ],
  conceptMarkdownVi: `### 1. Ghi tệp an toàn với \`with open(..., encoding="utf-8")\`

Luôn dùng khối **\`with open(...) as f:\`** để Python **tự động đóng tệp** ngay cả khi có lỗi xảy ra giữa chừng. Khi làm việc với tiếng Việt, **bắt buộc** truyền \`encoding="utf-8"\`:

- Chế độ **\`"w"\` (Write):** Tạo tệp mới hoặc ghi đè toàn bộ nội dung cũ.
- Chế độ **\`"a"\` (Append):** Ghi nối thêm vào cuối tệp mà không xóa dữ liệu cũ.

### 2. Ba định dạng tệp thực tế phổ biến nhất

\`\`\`python
import csv
import json

# 1. Ghi tệp văn bản (.txt)
with open("ghi_chu.txt", "w", encoding="utf-8") as f:
    f.write("Xin chào PyVN Academy!\\n")

# 2. Ghi tệp cấu trúc (.json) — nhớ ensure_ascii=False để giữ dấu tiếng Việt!
ho_so = {"ten": "Trần Minh", "diem": 9.5}
with open("ho_so.json", "w", encoding="utf-8") as f:
    json.dump(ho_so, f, ensure_ascii=False, indent=2)

# 3. Ghi bảng tính (.csv) — nhớ newline="" để tránh dòng trống thừa
with open("bang_diem.csv", "w", encoding="utf-8", newline="") as f:
    writer = csv.writer(f)
    writer.writerow(["ho_ten", "diem"])
    writer.writerow(["Trần Minh", 9.5])
\`\`\``,
  predictQuiz: {
    code: `import json

du_lieu = {"mon": "Phở bò"}
s1 = json.dumps(du_lieu)
s2 = json.dumps(du_lieu, ensure_ascii=False)
print("Phở bò" in s1, "Phở bò" in s2)`,
    options: [
      'True True',
      'False True',
      'True False',
      'False False',
    ],
    correctIndex: 1,
    explanationVi:
      'Mặc định ensure_ascii=True của json.dump/dumps sẽ mã hóa các ký tự tiếng Việt có dấu thành chuỗi thoát Unicode (như "\\u1edf"), nên "Phở bò" không nằm trực tiếp trong s1 (False). Khi truyền ensure_ascii=False, tiếng Việt có dấu được giữ nguyên vẹn trong s2 (True).',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết tham số ensure_ascii=False để xuất từ điển tiếng Việt ra tệp JSON chuẩn UTF-8.',
    blocks: [
      'import json',
      'don_hang = {"khach": "Lê Lan", "tong": 85000}',
      'with open("don_hang.json", "w", encoding="utf-8") as f:',
      '    json.dump(don_hang, f, ensure_ascii=False)',
      'print("Đã lưu JSON!")',
    ],
    distractors: [],
    fadedBlanks: {
      3: 'ensure_ascii=False)',
    },
  },
  codingChallenge: {
    promptVi: `Hệ thống quầy thu ngân của **Highlands Coffee** cần xuất đồng thời 3 tệp dữ liệu sau mỗi giao dịch: biên lai văn bản (\`bien_lai.txt\`), đối tượng JSON (\`don_hang.json\`) và dòng thống kê CSV (\`thong_ke.csv\`). Hãy hoàn thiện chương trình theo 4 bước:

1. Đọc 3 dòng dữ liệu từ \`input()\`:
   - \`ten_khach = input().strip()\`
   - \`mon_uong = input().strip()\`
   - \`gia_tien = int(input())\`
2. **Ghi tệp \`"bien_lai.txt"\`** với \`encoding="utf-8"\` gồm đúng 2 dòng:
   - Dòng 1: \`Khách hàng: <ten_khach>\`
   - Dòng 2: \`Món: <mon_uong> | Giá: <gia_tien:,} VNĐ\`
3. **Ghi tệp \`"don_hang.json"\`** với \`encoding="utf-8"\` và \`json.dump(..., f, ensure_ascii=False)\` chứa từ điển:
   \`{"khach_hang": ten_khach, "mon": mon_uong, "gia": gia_tien}\`
4. **Ghi tệp \`"thong_ke.csv"\`** với \`encoding="utf-8", newline=""\` bằng \`csv.writer(f)\` gồm 2 hàng:
   - Hàng tiêu đề: \`["khach_hang", "mon", "gia"]\`
   - Hàng dữ liệu: \`[ten_khach, mon_uong, gia_tien]\`
   Cuối cùng, in ra màn hình dòng xác nhận:
   \`Đã xuất 3 tệp cho khách <ten_khach>: bien_lai.txt, don_hang.json, thong_ke.csv (<gia_tien:,> VNĐ)\``,
    starterFiles: {
      'main.py': `# Xuất dữ liệu ra 3 định dạng .txt, .json, .csv với encoding="utf-8"
import csv
import json

# TODO 1: Đọc ten_khach, mon_uong, gia_tien (int)

# TODO 2: Ghi tệp "bien_lai.txt" (encoding="utf-8")

# TODO 3: Ghi tệp "don_hang.json" (encoding="utf-8", ensure_ascii=False)

# TODO 4: Ghi tệp "thong_ke.csv" (encoding="utf-8", newline="") và in dòng xác nhận
`,
      'README_QUAY_THU_NGAN.txt': `QUY CHUẨN XUẤT TỆP THU NGÂN HIGHLANDS COFFEE:
1. bien_lai.txt  - Biên lai in nhiệt cho khách hàng (UTF-8)
2. don_hang.json - Dữ liệu đồng bộ lên máy chủ (UTF-8, ensure_ascii=False)
3. thong_ke.csv  - Bảng tổng hợp kế toán cuối ca (UTF-8, 2 dòng)
`,
    },
    solutionCode: `# Xuất dữ liệu ra 3 định dạng .txt, .json, .csv với encoding="utf-8"
import csv
import json

ten_khach = input().strip()
mon_uong = input().strip()
gia_tien = int(input())

with open("bien_lai.txt", "w", encoding="utf-8") as f_txt:
    f_txt.write(f"Khách hàng: {ten_khach}\\n")
    f_txt.write(f"Món: {mon_uong} | Giá: {gia_tien:,} VNĐ\\n")

du_lieu_json = {
    "khach_hang": ten_khach,
    "mon": mon_uong,
    "gia": gia_tien,
}
with open("don_hang.json", "w", encoding="utf-8") as f_json:
    json.dump(du_lieu_json, f_json, ensure_ascii=False, indent=2)

with open("thong_ke.csv", "w", encoding="utf-8", newline="") as f_csv:
    writer = csv.writer(f_csv)
    writer.writerow(["khach_hang", "mon", "gia"])
    writer.writerow([ten_khach, mon_uong, gia_tien])

print(
    f"Đã xuất 3 tệp cho khách {ten_khach}: "
    f"bien_lai.txt, don_hang.json, thong_ke.csv ({gia_tien:,} VNĐ)"
)
`,
    progressiveHintsVi: [
      'Sử dụng with open("bien_lai.txt", "w", encoding="utf-8") as f_txt: rồi gọi f_txt.write(...) để ghi 2 dòng biên lai tiếng Việt.',
      'Khi ghi don_hang.json, nhớ truyền ensure_ascii=False vào json.dump(du_lieu_json, f_json, ensure_ascii=False) để tên khách và tên món giữ nguyên dấu tiếng Việt.',
      'Khung điền khuyết tham khảo:\nimport csv\nimport json\n\nten_khach = input().strip()\nmon_uong = input().strip()\ngia_tien = int(input())\n\nwith open("bien_lai.txt", "w", encoding="utf-8") as f_txt:\n    f_txt.write(f"Khách hàng: {ten_khach}\\n")\n    f_txt.write(f"Món: {mon_uong} | Giá: {gia_tien:,} VNĐ\\n")\n\nwith open("don_hang.json", "w", encoding="utf-8") as f_json:\n    json.dump({"khach_hang": ten_khach, "mon": mon_uong, "gia": gia_tien}, f_json, ensure_ascii=...)\n\nwith open("thong_ke.csv", "w", encoding="utf-8", newline="") as f_csv:\n    writer = csv.writer(f_csv)\n    writer.writerow(["khach_hang", "mon", "gia"])\n    writer.writerow([ten_khach, mon_uong, gia_tien])\n\nprint(f"Đã xuất 3 tệp cho khách {ten_khach}: bien_lai.txt, don_hang.json, thong_ke.csv ({gia_tien:,} VNĐ)")',
    ],
    astRules: {
      mustUseNodes: ['With', 'Assign', 'Call', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-write-txt-receipt-utf8',
        descriptionVi: 'Kiểm tra tệp bien_lai.txt được tạo và chứa đúng thông tin tiếng Việt UTF-8',
        isHidden: false,
        stdinLines: ['Nguyễn Thảo', 'Phin Sữa Đá', '45000'],
        expectedStdoutContains: [
          'Đã xuất 3 tệp cho khách Nguyễn Thảo: bien_lai.txt, don_hang.json, thong_ke.csv (45,000 VNĐ)',
        ],
        pythonAssertCode: `from pathlib import Path
p_txt = Path("bien_lai.txt")
assert p_txt.exists(), "Chưa tạo tệp bien_lai.txt."
noi_dung = p_txt.read_text(encoding="utf-8")
assert "Khách hàng: Nguyễn Thảo" in noi_dung and "Món: Phin Sữa Đá | Giá: 45,000 VNĐ" in noi_dung, "Nội dung tệp bien_lai.txt chưa khớp yêu cầu."`,
      },
      {
        id: 'tc-02-write-json-ensure-ascii-false',
        descriptionVi: 'Kiểm tra tệp don_hang.json lưu đúng cấu trúc dict và giữ nguyên dấu tiếng Việt (ensure_ascii=False)',
        isHidden: false,
        stdinLines: ['Trần Bảo', 'Trà Sen Vàng', '55000'],
        expectedStdoutContains: [
          'Đã xuất 3 tệp cho khách Trần Bảo: bien_lai.txt, don_hang.json, thong_ke.csv (55,000 VNĐ)',
        ],
        pythonAssertCode: `import json
from pathlib import Path
p_json = Path("don_hang.json")
assert p_json.exists(), "Chưa tạo tệp don_hang.json."
raw_json = p_json.read_text(encoding="utf-8")
assert "Trần Bảo" in raw_json and "Trà Sen Vàng" in raw_json, "Cần truyền ensure_ascii=False vào json.dump để giữ nguyên chữ tiếng Việt có dấu."
data = json.loads(raw_json)
assert data == {"khach_hang": "Trần Bảo", "mon": "Trà Sen Vàng", "gia": 55000}, "Cấu trúc từ điển trong don_hang.json chưa chính xác."`,
      },
      {
        id: 'tc-03-write-csv-header-and-row',
        descriptionVi: 'Kiểm tra tệp thong_ke.csv có đủ dòng tiêu đề và dòng dữ liệu chuẩn UTF-8',
        isHidden: false,
        stdinLines: ['Lê Minh', 'Bạc Xỉu', '39000'],
        expectedStdoutContains: [
          'Đã xuất 3 tệp cho khách Lê Minh: bien_lai.txt, don_hang.json, thong_ke.csv (39,000 VNĐ)',
        ],
        pythonAssertCode: `import csv
from pathlib import Path
p_csv = Path("thong_ke.csv")
assert p_csv.exists(), "Chưa tạo tệp thong_ke.csv."
with open(p_csv, "r", encoding="utf-8", newline="") as f:
    rows = [r for r in csv.reader(f) if r]
assert rows == [["khach_hang", "mon", "gia"], ["Lê Minh", "Bạc Xỉu", "39000"]], f"Nội dung thong_ke.csv chưa khớp: {rows}"`,
      },
      {
        id: 'tc-04-free-voucher-zero-price-edge',
        descriptionVi: 'Trường hợp biên đơn hàng khuyến mãi 0 VNĐ vẫn ghi đủ cả 3 tệp',
        isHidden: false,
        stdinLines: ['Phạm Hương', 'Bánh Mì Que', '0'],
        expectedStdoutContains: [
          'Đã xuất 3 tệp cho khách Phạm Hương: bien_lai.txt, don_hang.json, thong_ke.csv (0 VNĐ)',
        ],
        pythonAssertCode: `from pathlib import Path
assert Path("bien_lai.txt").exists() and Path("don_hang.json").exists() and Path("thong_ke.csv").exists(), "Phải tạo đủ cả 3 tệp bien_lai.txt, don_hang.json, thong_ke.csv."`,
      },
      {
        id: 'tc-05-hidden-combo-order-all-three-files',
        descriptionVi: 'Kiểm tra ẩn đồng thời cả 3 tệp với đơn hàng Combo Gia Đình 250,000 VNĐ',
        isHidden: true,
        stdinLines: ['Đặng Quốc', 'Combo Trà & Bánh', '250000'],
        expectedStdoutContains: [
          'Đã xuất 3 tệp cho khách Đặng Quốc: bien_lai.txt, don_hang.json, thong_ke.csv (250,000 VNĐ)',
        ],
        pythonAssertCode: `import json
from pathlib import Path
assert "250,000 VNĐ" in Path("bien_lai.txt").read_text(encoding="utf-8")
assert json.loads(Path("don_hang.json").read_text(encoding="utf-8"))["gia"] == 250000`,
      },
    ],
  },
};

export default m09L03WritingFiles;
