import type { LessonSpec } from '../../../types/lesson';

export const m09L02PathlibDetection: LessonSpec = {
  id: 'm09-l02-pathlib-detection',
  moduleId: 'm09-files-exceptions',
  order: 2,
  titleVi: 'Đường dẫn & Phát hiện tệp tin hiện đại với pathlib.Path',
  broCodeRef: {
    chapter: 59,
    topic: 'File detection and pathlib.Path in Python',
  },
  estimatedMinutes: 15,
  runtimeRequirements: ['core', 'stdin_sync', 'vfs_memfs'],
  learningObjectives: [
    'Khởi tạo đối tượng đường dẫn hướng đối tượng bằng from pathlib import Path thay cho mô-đun os.path cũ.',
    'Kiểm tra sự tồn tại và phân loại đường dẫn bằng các phương thức p.exists(), p.is_file() và p.is_dir().',
    'Trích xuất nhanh thành phần tên tệp qua các thuộc tính p.name (tên đầy đủ), p.stem (tên gốc không đuôi) và p.suffix (phần mở rộng).',
  ],
  conceptMarkdownVi: `### 1. Vì sao nên dùng \`pathlib.Path\` thay vì \`os.path\`?

Từ Python 3.4+ đến Python 3.14, thư viện chuẩn **\`pathlib\`** biến mọi đường dẫn thành một **Đối tượng (Object)** thông minh thay vì chuỗi ký tự thô:

- **Nối đường dẫn tự nhiên bằng dấu \`/\`:** \`duong_dan = Path("bao_cao") / "2026" / "doanh_thu.csv"\` (tự động tương thích cả Windows \`\\\` lẫn Linux/Web MEMFS \`/\`).
- **Kiểm tra tệp trước khi mở:**
  - \`p.exists()\`: Trả về \`True\` nếu tệp hoặc thư mục có tồn tại.
  - \`p.is_file()\`: Trả về \`True\` nếu đó là một tệp tin thực sự.
  - \`p.is_dir()\`: Trả về \`True\` nếu đó là một thư mục.

### 2. Bóc tách tên tệp không cần \`split(".")\`
- **\`p.name\`:** Tên tệp kèm đuôi (ví dụ: \`"doanh_thu.csv"\`).
- **\`p.stem\`:** Tên gốc không tính đuôi (ví dụ: \`"doanh_thu"\`).
- **\`p.suffix\`:** Phần mở rộng kèm dấu chấm (ví dụ: \`".csv"\`).

\`\`\`python
from pathlib import Path

tep = Path("hoa_don_thang_11.csv")
if tep.exists() and tep.is_file():
    print(f"Tìm thấy: {tep.name} (Gốc: {tep.stem}, Đuôi: {tep.suffix})")
\`\`\``,
  predictQuiz: {
    code: `from pathlib import Path

p = Path("tai_lieu/hop_dong_lao_dong.pdf")
print(p.stem, "|", p.suffix)`,
    options: [
      'hop_dong_lao_dong.pdf | pdf',
      'hop_dong_lao_dong | .pdf',
      'tai_lieu/hop_dong_lao_dong | .pdf',
      'hop_dong_lao_dong | pdf',
    ],
    correctIndex: 1,
    explanationVi:
      'Thuộc tính p.stem trả về phần tên tệp không kèm phần mở rộng ("hop_dong_lao_dong"), còn p.suffix trả về phần mở rộng có bao gồm dấu chấm ở đầu (".pdf").',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết điều kiện p.exists() and p.is_file() để kiểm tra tệp tin trên hệ thống tệp ảo MEMFS.',
    blocks: [
      'from pathlib import Path',
      'p = Path(input().strip())',
      'if p.exists() and p.is_file():',
      '    print(f"Hợp lệ: {p.stem} ({p.suffix})")',
      'else:',
      '    print(f"Không tìm thấy: {p.name}")',
    ],
    distractors: [],
    fadedBlanks: {
      2: 'if p.exists() and p.is_file():',
    },
  },
  codingChallenge: {
    promptVi: `Trên hệ thống tệp ảo MEMFS của trình soạn thảo đã có sẵn 2 tệp dữ liệu của **Cửa Hàng Sách Fahasa**: \`hoa_don_thang_11.csv\` và \`bao_cao_ton_kho.txt\`. Hãy viết chương trình kiểm tra và phân tích đường dẫn tệp bằng **\`pathlib.Path\`** theo 2 bước:

1. Nhập \`from pathlib import Path\` và định nghĩa hàm **\`kiem_tra_tep(duong_dan_str: str) -> str\`**:
   - Tạo đối tượng \`p = Path(duong_dan_str)\`.
   - Nếu \`p.exists() and p.is_file()\`:
     - Trả về chuỗi: \`f"Tệp hợp lệ: {p.name} | Tên gốc: {p.stem} | Đuôi: {p.suffix}"\`
   - Ngược lại:
     - Trả về chuỗi: \`f"Không tìm thấy tệp: {p.name}"\`
2. Ở chương trình chính, đọc tên tệp \`ten_tep = input().strip()\` và in ra \`print(kiem_tra_tep(ten_tep))\`.`,
    starterFiles: {
      'main.py': `# Kiểm tra sự tồn tại và phân tích đường dẫn với pathlib.Path
from pathlib import Path

# TODO 1: Định nghĩa hàm kiem_tra_tep(duong_dan_str: str) -> str dùng Path

# TODO 2: Đọc ten_tep = input().strip() và in kết quả kiem_tra_tep(ten_tep)
`,
      'hoa_don_thang_11.csv': `ma_hd,ten_sach,thanh_tien
FH01,Dế Mèn Phiêu Lưu Ký,85000
FH02,Tuổi Trẻ Đáng Giá Bao Nhiêu,90000
`,
      'bao_cao_ton_kho.txt': `BÁO CÁO TỒN KHO FAHASA QUẬN 1
Tổng số đầu sách: 1,250 cuốn
`,
    },
    solutionCode: `# Kiểm tra sự tồn tại và phân tích đường dẫn với pathlib.Path
from pathlib import Path


def kiem_tra_tep(duong_dan_str: str) -> str:
    p = Path(duong_dan_str)
    if p.exists() and p.is_file():
        return f"Tệp hợp lệ: {p.name} | Tên gốc: {p.stem} | Đuôi: {p.suffix}"
    return f"Không tìm thấy tệp: {p.name}"


ten_tep = input().strip()
print(kiem_tra_tep(ten_tep))
`,
    progressiveHintsVi: [
      'Khởi tạo đối tượng đường dẫn bằng p = Path(duong_dan_str), sau đó dùng câu lệnh if p.exists() and p.is_file():.',
      'Dùng các thuộc tính có sẵn của đối tượng Path: p.name (tên đầy đủ), p.stem (tên không đuôi) và p.suffix (đuôi tệp có dấu chấm).',
      'Khung điền khuyết tham khảo:\nfrom pathlib import Path\n\ndef kiem_tra_tep(duong_dan_str: str) -> str:\n    p = Path(duong_dan_str)\n    if p.exists() and p.is_file():\n        return f"Tệp hợp lệ: {p.name} | Tên gốc: {p.stem} | Đuôi: {p.suffix}"\n    return f"Không tìm thấy tệp: {p.name}"\n\nten_tep = input().strip()\nprint(kiem_tra_tep(...))',
    ],
    astRules: {
      mustUseNodes: ['ImportFrom', 'FunctionDef', 'If', 'Return', 'Call', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-existing-csv-file',
        descriptionVi: 'Phát hiện đúng tệp có sẵn hoa_don_thang_11.csv trên MEMFS',
        isHidden: false,
        stdinLines: ['hoa_don_thang_11.csv'],
        expectedStdoutContains: [
          'Tệp hợp lệ: hoa_don_thang_11.csv | Tên gốc: hoa_don_thang_11 | Đuôi: .csv',
        ],
      },
      {
        id: 'tc-02-existing-txt-file',
        descriptionVi: 'Phát hiện đúng tệp có sẵn bao_cao_ton_kho.txt trên MEMFS',
        isHidden: false,
        stdinLines: ['bao_cao_ton_kho.txt'],
        expectedStdoutContains: [
          'Tệp hợp lệ: bao_cao_ton_kho.txt | Tên gốc: bao_cao_ton_kho | Đuôi: .txt',
        ],
      },
      {
        id: 'tc-03-non-existent-file',
        descriptionVi: 'Báo không tìm thấy khi nhập tên tệp không tồn tại (mat_khau_admin.json)',
        isHidden: false,
        stdinLines: ['mat_khau_admin.json'],
        expectedStdoutContains: [
          'Không tìm thấy tệp: mat_khau_admin.json',
        ],
      },
      {
        id: 'tc-04-directory-is-not-file-edge',
        descriptionVi: 'Trường hợp biên nhập đường dẫn thư mục hiện tại "." (tồn tại nhưng không phải is_file)',
        isHidden: false,
        stdinLines: ['.'],
        expectedStdoutContains: [
          'Không tìm thấy tệp:',
        ],
        pythonAssertCode: `fn = ns["kiem_tra_tep"]
assert "Tệp hợp lệ: hoa_don_thang_11.csv" in fn("hoa_don_thang_11.csv"), "Hàm kiem_tra_tep phải nhận diện đúng hoa_don_thang_11.csv."
assert "Không tìm thấy tệp: khong_co.py" in fn("khong_co.py"), "Hàm kiem_tra_tep phải báo không tìm thấy với tệp chưa tồn tại."`,
      },
      {
        id: 'tc-05-hidden-nested-missing-path',
        descriptionVi: 'Kiểm tra ẩn với đường dẫn con thu_muc/du_lieu_2026.xlsx không tồn tại (vẫn trích xuất đúng p.name)',
        isHidden: true,
        stdinLines: ['thu_muc/du_lieu_2026.xlsx'],
        expectedStdoutContains: [
          'Không tìm thấy tệp: du_lieu_2026.xlsx',
        ],
      },
    ],
  },
};

export default m09L02PathlibDetection;
