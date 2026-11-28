import type { LessonSpec } from '../../../types/lesson';

export const m09L05DatetimeModule: LessonSpec = {
  id: 'm09-l05-datetime-module',
  moduleId: 'm09-files-exceptions',
  order: 5,
  titleVi: 'Xử lý Ngày giờ với mô-đun datetime (Định dạng DD/MM/YYYY & Tính khoảng cách ngày)',
  broCodeRef: {
    chapter: 62,
    topic: 'Dates and times (datetime module) in Python',
  },
  estimatedMinutes: 15,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Chuyển đổi chuỗi ngày tháng chuẩn Việt Nam "DD/MM/YYYY" thành đối tượng datetime bằng datetime.strptime(chuoi, "%d/%m/%Y").',
    'Định dạng đối tượng datetime ra chuỗi hiển thị bằng ngay.strftime("%d/%m/%Y").',
    'Cộng/trừ thời gian với timedelta(days=...) và tính khoảng cách số ngày giữa hai mốc thời gian qua thuộc tính (ngay_2 - ngay_1).days.',
  ],
  conceptMarkdownVi: `### 1. Phân tích & Định dạng ngày chuẩn Việt Nam (\`DD/MM/YYYY\`)

Ở Việt Nam, ngày tháng thường viết theo thứ tự **Ngày/Tháng/Năm** (\`%d/%m/%Y\`, ví dụ \`"02/09/2026"\`). Lớp \`datetime\` trong mô-đun \`datetime\` cung cấp 2 phương thức đối xứng:

- **\`datetime.strptime(chuoi, "%d/%m/%Y")\` (String Parse Time):** Đọc chuỗi văn bản và biến thành đối tượng \`datetime\` để tính toán được.
- **\`ngay.strftime("%d/%m/%Y")\` (String Format Time):** Xuất đối tượng \`datetime\` ngược lại thành chuỗi đẹp mắt.

### 2. Cộng trừ ngày với \`timedelta\`

- **Cộng/trừ thêm số ngày:** \`ngay_het_han = ngay_mua + timedelta(days=30)\`.
- **Khoảng cách giữa 2 ngày:** Phép trừ \`(ngay_2 - ngay_1).days\` trả về số nguyên ngày chênh lệch (tự động tính chính xác cả tháng 28, 29, 30 hay 31 ngày!).

\`\`\`python
from datetime import datetime, timedelta

ngay_mua = datetime.strptime("25/01/2026", "%d/%m/%Y")
han_doi_tra = ngay_mua + timedelta(days=15)
print("Hạn đổi trả:", han_doi_tra.strftime("%d/%m/%Y"))  # 09/02/2026
\`\`\``,
  predictQuiz: {
    code: `from datetime import datetime, timedelta

d1 = datetime.strptime("28/02/2026", "%d/%m/%Y")
d2 = d1 + timedelta(days=5)
print(d2.strftime("%d/%m/%Y"), (d2 - d1).days)`,
    options: [
      '33/02/2026 5',
      '05/03/2026 5',
      '04/03/2026 5',
      '2026-03-05 5',
    ],
    correctIndex: 1,
    explanationVi:
      'Năm 2026 không phải năm nhuận nên tháng 2 có 28 ngày. Cộng thêm 5 ngày vào 28/02/2026 tự động chuyển sang ngày 05/03/2026, và khoảng cách (d2 - d1).days bằng 5.',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết lời gọi datetime.strptime(input().strip(), "%d/%m/%Y") để tính ngày hết hạn gói cước 30 ngày.',
    blocks: [
      'from datetime import datetime, timedelta',
      'ngay_kich_hoat = datetime.strptime(input().strip(), "%d/%m/%Y")',
      'ngay_het_han = ngay_kich_hoat + timedelta(days=30)',
      'chuoi_het_han = ngay_het_han.strftime("%d/%m/%Y")',
      'print(f"Hết hạn vào: {chuoi_het_han}")',
    ],
    distractors: [],
    fadedBlanks: {
      1: 'datetime.strptime(input().strip(), "%d/%m/%Y")',
    },
  },
  codingChallenge: {
    promptVi: `Hệ thống tra cứu bảo hành điện tử của **Thế Giới Di Động** cần tính ngày hết hạn bảo hành và kiểm tra số ngày bảo hành còn lại tại thời điểm khách mang máy đến trạm. Hãy hoàn thiện chương trình theo 4 bước:

1. Nhập \`from datetime import datetime, timedelta\` và đọc 3 dòng dữ liệu từ \`input()\`:
   - \`chuoi_ngay_mua = input().strip()\` (định dạng \`DD/MM/YYYY\`)
   - \`chuoi_ngay_kiem_tra = input().strip()\` (định dạng \`DD/MM/YYYY\`)
   - \`so_ngay_bh = int(input())\` (thời hạn bảo hành tính theo ngày)
2. Chuyển \`chuoi_ngay_mua\` và \`chuoi_ngay_kiem_tra\` thành đối tượng \`ngay_mua\` và \`ngay_kiem_tra\` bằng \`datetime.strptime(..., "%d/%m/%Y")\`.
3. Tính:
   - \`ngay_het_han = ngay_mua + timedelta(days=so_ngay_bh)\`
   - \`da_dung = (ngay_kiem_tra - ngay_mua).days\`
   - \`con_lai = (ngay_het_han - ngay_kiem_tra).days\`
4. In ra đúng 2 dòng:
   - Dòng 1: \`Ngày mua: <ngay_mua định dạng %d/%m/%Y> | Hạn bảo hành: <ngay_het_han định dạng %d/%m/%Y>\`
   - Dòng 2:
     - Nếu \`con_lai >= 0\`: \`Đã dùng: <da_dung> ngày | Trạng thái: Còn hạn (<con_lai> ngày)\`
     - Ngược lại (\`con_lai < 0\`): \`Đã dùng: <da_dung> ngày | Trạng thái: Hết hạn (Quá <abs(con_lai)> ngày)\``,
    starterFiles: {
      'main.py': `# Tra cứu hạn bảo hành với datetime.strptime, strftime và timedelta
from datetime import datetime, timedelta

# TODO 1: Đọc chuoi_ngay_mua, chuoi_ngay_kiem_tra và so_ngay_bh (int)

# TODO 2: Chuyển chuỗi sang đối tượng datetime theo định dạng "%d/%m/%Y"

# TODO 3: Tính ngay_het_han, da_dung (.days) và con_lai (.days)

# TODO 4: In 2 dòng báo cáo hạn bảo hành theo đề bài
`,
    },
    solutionCode: `# Tra cứu hạn bảo hành với datetime.strptime, strftime và timedelta
from datetime import datetime, timedelta

chuoi_ngay_mua = input().strip()
chuoi_ngay_kiem_tra = input().strip()
so_ngay_bh = int(input())

ngay_mua = datetime.strptime(chuoi_ngay_mua, "%d/%m/%Y")
ngay_kiem_tra = datetime.strptime(chuoi_ngay_kiem_tra, "%d/%m/%Y")

ngay_het_han = ngay_mua + timedelta(days=so_ngay_bh)
da_dung = (ngay_kiem_tra - ngay_mua).days
con_lai = (ngay_het_han - ngay_kiem_tra).days

print(
    f"Ngày mua: {ngay_mua.strftime('%d/%m/%Y')} "
    f"| Hạn bảo hành: {ngay_het_han.strftime('%d/%m/%Y')}"
)
if con_lai >= 0:
    print(f"Đã dùng: {da_dung} ngày | Trạng thái: Còn hạn ({con_lai} ngày)")
else:
    print(f"Đã dùng: {da_dung} ngày | Trạng thái: Hết hạn (Quá {abs(con_lai)} ngày)")
`,
    progressiveHintsVi: [
      'Dùng datetime.strptime(chuoi_ngay_mua, "%d/%m/%Y") để phân tích chuỗi ngày tháng. Chú ý %d là ngày (2 chữ số), %m là tháng (2 chữ số) và %Y là năm (4 chữ số, viết hoa chữ Y).',
      'Khi trừ hai đối tượng datetime như (ngay_het_han - ngay_kiem_tra), kết quả là một đối tượng timedelta — hãy lấy thuộc tính .days để được số nguyên ngày.',
      'Khung điền khuyết tham khảo:\nfrom datetime import datetime, timedelta\n\nchuoi_ngay_mua = input().strip()\nchuoi_ngay_kiem_tra = input().strip()\nso_ngay_bh = int(input())\n\nngay_mua = datetime.strptime(chuoi_ngay_mua, "%d/%m/%Y")\nngay_kiem_tra = datetime.strptime(chuoi_ngay_kiem_tra, "%d/%m/%Y")\nngay_het_han = ngay_mua + timedelta(days=so_ngay_bh)\n\nda_dung = (ngay_kiem_tra - ngay_mua).days\ncon_lai = (ngay_het_han - ngay_kiem_tra).days\n\nprint(f"Ngày mua: {ngay_mua.strftime(\'%d/%m/%Y\')} | Hạn bảo hành: {ngay_het_han.strftime(\'%d/%m/%Y\')}")\nif con_lai >= 0:\n    print(f"Đã dùng: {da_dung} ngày | Trạng thái: Còn hạn ({con_lai} ngày)")\nelse:\n    print(f"Đã dùng: {da_dung} ngày | Trạng thái: Hết hạn (Quá {...} ngày)")',
    ],
    astRules: {
      mustUseNodes: ['ImportFrom', 'If', 'Assign', 'Call', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-valid-warranty-within-period',
        descriptionVi: 'Mua 01/03/2026, bảo hành 30 ngày (hạn 31/03/2026), kiểm tra ngày 11/03/2026 -> Đã dùng 10 ngày, Còn hạn (20 ngày)',
        isHidden: false,
        stdinLines: ['01/03/2026', '11/03/2026', '30'],
        expectedStdoutContains: [
          'Ngày mua: 01/03/2026 | Hạn bảo hành: 31/03/2026',
          'Đã dùng: 10 ngày | Trạng thái: Còn hạn (20 ngày)',
        ],
      },
      {
        id: 'tc-02-expired-warranty-cross-month',
        descriptionVi: 'Mua 15/01/2026, bảo hành 30 ngày (hạn 14/02/2026), kiểm tra ngày 20/02/2026 -> Hết hạn (Quá 6 ngày)',
        isHidden: false,
        stdinLines: ['15/01/2026', '20/02/2026', '30'],
        expectedStdoutContains: [
          'Ngày mua: 15/01/2026 | Hạn bảo hành: 14/02/2026',
          'Đã dùng: 36 ngày | Trạng thái: Hết hạn (Quá 6 ngày)',
        ],
      },
      {
        id: 'tc-03-boundary-last-day-of-warranty',
        descriptionVi: 'Trường hợp biên kiểm tra đúng vào ngày cuối cùng của hạn bảo hành (con_lai = 0 ngày -> Còn hạn (0 ngày))',
        isHidden: false,
        stdinLines: ['10/05/2026', '24/05/2026', '14'],
        expectedStdoutContains: [
          'Ngày mua: 10/05/2026 | Hạn bảo hành: 24/05/2026',
          'Đã dùng: 14 ngày | Trạng thái: Còn hạn (0 ngày)',
        ],
      },
      {
        id: 'tc-04-one-year-365-days-warranty',
        descriptionVi: 'Gói bảo hành 365 ngày xuyên năm (10/10/2025 -> 10/10/2026)',
        isHidden: false,
        stdinLines: ['10/10/2025', '10/04/2026', '365'],
        expectedStdoutContains: [
          'Ngày mua: 10/10/2025 | Hạn bảo hành: 10/10/2026',
          'Đã dùng: 182 ngày | Trạng thái: Còn hạn (183 ngày)',
        ],
      },
      {
        id: 'tc-05-hidden-leap-year-2024-february',
        descriptionVi: 'Kiểm tra ẩn tính khoảng cách ngày qua tháng 2 năm nhuận 2024 (29 ngày)',
        isHidden: true,
        stdinLines: ['20/02/2024', '05/03/2024', '10'],
        expectedStdoutContains: [
          'Ngày mua: 20/02/2024 | Hạn bảo hành: 01/03/2024',
          'Đã dùng: 14 ngày | Trạng thái: Hết hạn (Quá 4 ngày)',
        ],
      },
    ],
  },
};

export default m09L05DatetimeModule;
