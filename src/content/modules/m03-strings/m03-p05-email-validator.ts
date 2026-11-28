import type { LessonSpec } from '../../../types/lesson';

export const m03P05EmailValidator: LessonSpec = {
  id: 'm03-p05-email-validator',
  moduleId: 'm03-strings',
  order: 4,
  titleVi: 'Dự án P5: Trích xuất Username/Domain & Kiểm tra Email hợp lệ',
  broCodeRef: {
    chapter: 14,
    topic: 'Email slicer and validator program',
  },
  estimatedMinutes: 25,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Kết hợp các phương thức chuỗi (.strip(), .lower(), .count(), .find(), .endswith()) với cắt chuỗi (Slicing) trong một dự án thực tế.',
    'Xây dựng bộ quy tắc kiểm tra tính hợp lệ của địa chỉ Email trước khi tách dữ liệu.',
    'Trích xuất chính xác phần tên người dùng (username), tên miền (domain) và phân loại tài khoản giáo dục (.edu.vn).',
  ],
  conceptMarkdownVi: `### Dự án thực chiến P5: Trích xuất & Kiểm tra Email hợp lệ

Khi người dùng đăng ký tài khoản trên website, hệ thống luôn phải thực hiện 3 bước tuần tự với địa chỉ Email:
1. **Milestone 1 — Làm sạch dữ liệu:** Cắt khoảng trắng thừa hai đầu (\`.strip()\`) và đưa về chữ thường (\`.lower()\`).
2. **Milestone 2 — Kiểm tra hợp lệ (Validation):** Một email cơ bản hợp lệ phải không chứa dấu cách \`" "\`, có đúng một ký tự \`"@"\` (\`email.count("@") == 1\`), có phần tên đứng trước \`"@"\` (\`email.find("@") > 0\`), và phần tên miền phía sau \`"@"\` phải chứa dấu chấm \`"."\` (nhưng không bắt đầu hay kết thúc bằng dấu chấm).
3. **Milestone 3 — Bóc tách (Slicing) & Phân loại:** Dựa vào vị trí \`vi_tri_at = email.find("@")\`, ta cắt nhanh:
   - \`username = email[:vi_tri_at]\` *(từ đầu đến trước dấu \`@\`)*
   - \`domain = email[vi_tri_at + 1:]\` *(từ ngay sau dấu \`@\` đến hết chuỗi)*

\`\`\`python
email = input().strip().lower()
vi_tri_at = email.find("@")

if email.count("@") == 1 and " " not in email and vi_tri_at > 0:
    username = email[:vi_tri_at]
    domain = email[vi_tri_at + 1:]
    print(f"User: {username} | Domain: {domain}")
\`\`\``,
  predictQuiz: {
    code: `email = "minh.anh@hust.edu.vn"
at_idx = email.find("@")
print(email[:at_idx], email[at_idx + 1:])`,
    options: [
      'minh.anh @hust.edu.vn',
      'minh.anh hust.edu.vn',
      'minh.anh@ hust.edu.vn',
      'minh.anh@ @hust.edu.vn',
    ],
    correctIndex: 1,
    explanationVi:
      'email[:at_idx] cắt từ đầu đến ngay trước vị trí dấu @ nên thu được "minh.anh". email[at_idx + 1:] bắt đầu từ ký tự liền sau dấu @ đến hết chuỗi nên thu được "hust.edu.vn" (không dính dấu @).',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các dòng mã sau để làm sạch chuỗi email, tìm vị trí ký tự @, tách riêng username cùng domain rồi in kết quả.',
    blocks: [
      'email = input().strip().lower()',
      'vi_tri_at = email.find("@")',
      'username = email[:vi_tri_at]',
      'domain = email[vi_tri_at + 1:]',
      'loai = "Giáo dục" if domain.endswith(".edu.vn") else "Phổ thông"',
      'print(f"User: {username} | Domain: {domain} | Loại: {loai}")',
    ],
    distractors: [],
  },
  codingChallenge: {
    promptVi: `Hãy xây dựng **Dự án P5: Trích xuất Username/Domain & Kiểm tra Email hợp lệ** cho cổng đăng ký sinh viên theo 3 mốc kiểm tra tuần tự (Milestones) sau:

### Milestone 1: Đọc, chuẩn hóa và kiểm tra tính hợp lệ của Email
- Đọc chuỗi \`email_tho\` từ \`input()\` và chuẩn hóa \`email = email_tho.strip().lower()\`.
- Tìm vị trí \`vi_tri_at = email.find("@")\`. Một \`email\` hợp lệ khi thỏa mãn tất cả điều kiện:
  - Có đúng 1 ký tự \`"@"\` (\`email.count("@") == 1\`) và không chứa dấu cách (\`" " not in email\`).
  - Có phần tên trước \`"@"\` (\`vi_tri_at > 0\`).
  - Phần tên miền \`domain = email[vi_tri_at + 1:]\` có chứa dấu chấm (\`"." in domain\`), không bắt đầu bằng \`"."\` (\`not domain.startswith(".")\`) và không kết thúc bằng \`"."\` (\`not domain.endswith(".")\`).
- Nếu **không hợp lệ**, chỉ in duy nhất 1 dòng:
  \`Lỗi: Địa chỉ email không hợp lệ!\`

### Milestone 2: Trích xuất \`username\` và \`domain\` bằng Slicing
Khi email hợp lệ, dùng \`vi_tri_at\` và cú pháp cắt chuỗi \`[:]\` để tách:
- \`username = email[:vi_tri_at]\`
- \`domain = email[vi_tri_at + 1:]\`

### Milestone 3: Phân loại tài khoản và xuất báo cáo 3 dòng
Khi email hợp lệ, xác định \`loai_tk\` là \`"Giáo dục (.edu.vn)"\` nếu \`domain.endswith(".edu.vn")\`, ngược lại là \`"Phổ thông"\`, rồi in đúng 3 dòng:
- Dòng 1: \`Email chuẩn hóa: <email>\`
- Dòng 2: \`Tên người dùng: <username> | Tên miền: <domain>\`
- Dòng 3: \`Loại tài khoản: <loai_tk>\``,
    starterFiles: {
      'main.py': `# Dự án P5: Trích xuất Username/Domain & Kiểm tra Email hợp lệ

# TODO Milestone 1: Đọc email_tho, chuẩn hóa .strip().lower() và kiểm tra tính hợp lệ
# Nếu không hợp lệ, in "Lỗi: Địa chỉ email không hợp lệ!"

# TODO Milestone 2: Dùng Slicing tách username ([:vi_tri_at]) và domain ([vi_tri_at + 1:])

# TODO Milestone 3: Phân loại .edu.vn và in 3 dòng báo cáo phân tích email
`,
    },
    solutionCode: `# Dự án P5: Trích xuất Username/Domain & Kiểm tra Email hợp lệ
email_tho = input()
email = email_tho.strip().lower()

vi_tri_at = email.find("@")
domain_tam = email[vi_tri_at + 1:] if vi_tri_at != -1 else ""

hop_le = (
    email.count("@") == 1
    and " " not in email
    and vi_tri_at > 0
    and "." in domain_tam
    and not domain_tam.startswith(".")
    and not domain_tam.endswith(".")
)

if not hop_le:
    print("Lỗi: Địa chỉ email không hợp lệ!")
else:
    username = email[:vi_tri_at]
    domain = email[vi_tri_at + 1:]
    loai_tk = "Giáo dục (.edu.vn)" if domain.endswith(".edu.vn") else "Phổ thông"

    print(f"Email chuẩn hóa: {email}")
    print(f"Tên người dùng: {username} | Tên miền: {domain}")
    print(f"Loại tài khoản: {loai_tk}")
`,
    progressiveHintsVi: [
      'Hãy làm sạch email = input().strip().lower() trước tiên, sau đó tìm vi_tri_at = email.find("@"). Khi cắt phần domain, nhớ bắt đầu từ vi_tri_at + 1 để bỏ qua ký tự "@".',
      'Kiểm tra email hợp lệ bằng các điều kiện kết hợp với and: email.count("@") == 1, " " not in email, vi_tri_at > 0, "." in domain, not domain.startswith("."), not domain.endswith(".").',
      'Khung điền khuyết tham khảo:\nemail = input().strip().lower()\nvi_tri_at = email.find("@")\ndomain = email[vi_tri_at + 1:] if vi_tri_at > 0 else ""\n\nif email.count("@") == 1 and " " not in email and vi_tri_at > 0 and "." in domain and not domain.startswith(".") and not domain.endswith("."):\n    username = email[:...]\n    loai_tk = "Giáo dục (.edu.vn)" if domain.endswith("...") else "Phổ thông"\n    print(f"Email chuẩn hóa: {email}")\n    print(f"Tên người dùng: {username} | Tên miền: {domain}")\n    print(f"Loại tài khoản: {loai_tk}")\nelse:\n    print("Lỗi: Địa chỉ email không hợp lệ!")',
    ],
    astRules: {
      mustUseNodes: ['Assign', 'Call', 'If', 'Subscript', 'Slice', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-edu-vn-email',
        descriptionVi: 'Milestone 1–3: Chuẩn hóa và tách đúng email sinh viên ".edu.vn" có khoảng trắng và chữ hoa',
        isHidden: false,
        stdinLines: ['   Hoang.Nam2026@HCMUT.EDU.VN  '],
        expectedStdoutContains: [
          'Email chuẩn hóa: hoang.nam2026@hcmut.edu.vn',
          'Tên người dùng: hoang.nam2026 | Tên miền: hcmut.edu.vn',
          'Loại tài khoản: Giáo dục (.edu.vn)',
        ],
      },
      {
        id: 'tc-02-general-email',
        descriptionVi: 'Milestone 2 & 3: Phân tích đúng email phổ thông "linh.nguyen@gmail.com"',
        isHidden: false,
        stdinLines: ['linh.nguyen@gmail.com'],
        expectedStdoutContains: [
          'Email chuẩn hóa: linh.nguyen@gmail.com',
          'Tên người dùng: linh.nguyen | Tên miền: gmail.com',
          'Loại tài khoản: Phổ thông',
        ],
      },
      {
        id: 'tc-03-invalid-missing-at-or-username',
        descriptionVi: 'Milestone 1 (Biên lỗi): Từ chối email thiếu tên người dùng trước dấu @ ("@gmail.com")',
        isHidden: false,
        stdinLines: ['@gmail.com'],
        expectedStdoutContains: ['Lỗi: Địa chỉ email không hợp lệ!'],
      },
      {
        id: 'tc-04-invalid-space-or-bad-domain',
        descriptionVi: 'Milestone 1 (Biên lỗi): Từ chối email có khoảng trắng ở giữa ("nguyen van a@gmail.com")',
        isHidden: false,
        stdinLines: ['nguyen van a@gmail.com'],
        expectedStdoutContains: ['Lỗi: Địa chỉ email không hợp lệ!'],
      },
      {
        id: 'tc-05-hidden-trailing-dot-domain',
        descriptionVi: 'Kiểm tra ẩn: từ chối email có tên miền kết thúc bằng dấu chấm ("user@domain.")',
        isHidden: true,
        stdinLines: ['user@domain.'],
        expectedStdoutContains: ['Lỗi: Địa chỉ email không hợp lệ!'],
      },
    ],
  },
};

export default m03P05EmailValidator;
