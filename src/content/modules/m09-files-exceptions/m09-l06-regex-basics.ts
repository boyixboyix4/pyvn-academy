import type { LessonSpec } from '../../../types/lesson';

export const m09L06RegexBasics: LessonSpec = {
  id: 'm09-l06-regex-basics',
  moduleId: 'm09-files-exceptions',
  order: 6,
  titleVi: 'Biểu thức chính quy cơ bản với mô-đun re (Kiểm tra SĐT Việt Nam & Trích xuất Mã đơn)',
  broCodeRef: {
    chapter: 62,
    topic: 'Regular expressions (re module) in Python',
  },
  estimatedMinutes: 18,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Hiểu cú pháp chuỗi thô r"..." (raw string) và các ký hiệu khuôn mẫu cơ bản: \\d (chữ số), [35789] (tập ký tự), {n} (số lần lặp).',
    'Sử dụng re.fullmatch(pattern, text) để xác thực định dạng chuẩn tuyệt đối (như số điện thoại di động Việt Nam 10 chữ số).',
    'Sử dụng re.findall(pattern, text) để trích xuất danh sách tất cả các mã đơn hàng từ một đoạn tin nhắn tự do.',
  ],
  conceptMarkdownVi: `### 1. Biểu thức chính quy (\`import re\`) là gì?

Thay vì viết hàng chục dòng vòng lặp \`for\` và \`if\` để kiểm tra xem chuỗi có phải số điện thoại hay tìm các mã đơn hàng ẩn trong đoạn chat, **Biểu thức chính quy (Regular Expression — Regex)** cho phép bạn mô tả **khuôn mẫu (pattern)** chỉ bằng vài ký tự.

> **Quy tắc số 1:** Luôn đặt chữ **\`r\` (raw string)** trước chuỗi Regex (ví dụ \`r"0[35789]\\d{8}"\`) để Python giữ nguyên ký tự gạch chéo ngược \`\\\`.

### 2. Bảng ký hiệu Regex thiết yếu & 2 hàm quan trọng nhất

| Ký hiệu | Ý nghĩa | Ví dụ thực tế |
| :--- | :--- | :--- |
| \`\\d\` | 1 chữ số (\`0\`–\`9\`) | \`r"\\d{4}"\` khớp \`"2026"\` |
| \`[35789]\` | 1 ký tự nằm trong nhóm | Đầu số di động VN (\`03, 05, 07, 08, 09\`) |
| \`{n}\` | Lặp lại đúng \`n\` lần | \`r"0[35789]\\d{8}"\` (SĐT 10 số VN) |

- **\`re.fullmatch(mau, chuoi)\`:** Trả về đối tượng Match nếu **toàn bộ chuỗi** khớp khuôn mẫu (ngược lại trả về \`None\`).
- **\`re.findall(mau, van_ban)\`:** Trả về danh sách \`list[str]\` chứa **mọi cụm con** khớp khuôn mẫu trong văn bản.

\`\`\`python
import re

hop_le = bool(re.fullmatch(r"0[35789]\\d{8}", "0912345678"))  # True
ds_ma = re.findall(r"DH-\\d{4}", "Gửi đơn DH-1024 và DH-8899 nhé")  # ['DH-1024', 'DH-8899']
\`\`\``,
  predictQuiz: {
    code: `import re

tin_nhan = "Mã SP-12, SP-305 và SP-9999 đã nhập kho SP-408."
ket_qua = re.findall(r"SP-\\d{3}\\b", tin_nhan)
print(ket_qua)`,
    options: [
      "['SP-12', 'SP-305', 'SP-9999', 'SP-408']",
      "['SP-305', 'SP-999', 'SP-408']",
      "['SP-305', 'SP-408']",
      'None',
    ],
    correctIndex: 2,
    explanationVi:
      'Mẫu r"SP-\\d{3}\\b" yêu cầu tiền tố "SP-" theo sau bởi đúng 3 chữ số và kết thúc từ (\\b). Do đó "SP-12" (2 chữ số) và "SP-9999" (4 chữ số) bị loại, chỉ còn [\'SP-305\', \'SP-408\'].',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết lời gọi re.fullmatch(r"0[35789]\\d{8}", sdt) để kiểm tra số điện thoại di động Việt Nam 10 chữ số.',
    blocks: [
      'import re',
      'def la_sdt_vn(sdt: str) -> bool:',
      '    khop = re.fullmatch(r"0[35789]\\d{8}", sdt)',
      '    return bool(khop)',
      'print(la_sdt_vn(input().strip()))',
    ],
    distractors: [],
    fadedBlanks: {
      2: 're.fullmatch(r"0[35789]\\d{8}", sdt)',
    },
  },
  codingChallenge: {
    promptVi: `Hệ thống phân tích tin nhắn đặt hàng tự động của **Giao Hàng Tiết Kiệm (GHTK)** cần xác thực số điện thoại người nhận và bóc tách tất cả mã đơn hàng (định dạng \`DH-XXXX\` gồm \`DH-\` và 4 chữ số) từ nội dung ghi chú. Hãy hoàn thiện chương trình theo 3 bước:

1. Nhập \`import re\` và định nghĩa hàm **\`la_sdt_hop_le(sdt: str) -> bool\`**:
   - Dùng \`re.fullmatch(r"0[35789]\\d{8}", sdt)\` để kiểm tra số điện thoại di động Việt Nam (bắt đầu bằng \`0\`, chữ số thứ hai thuộc \`3, 5, 7, 8, 9\` và theo sau là đúng 8 chữ số).
   - Trả về \`bool(re.fullmatch(r"0[35789]\\d{8}", sdt))\`.
2. Định nghĩa hàm **\`trich_xuat_ma_don(noi_dung: str) -> list[str]\`**:
   - Dùng \`re.findall(r"DH-\\d{4}", noi_dung)\` để trả về danh sách các mã đơn có dạng \`"DH-"\` theo sau bởi đúng 4 chữ số.
3. Ở chương trình chính, đọc \`sdt = input().strip()\` và \`tin_nhan = input()\`, gọi 2 hàm trên (\`hop_le = la_sdt_hop_le(sdt)\`, \`ds_ma = trich_xuat_ma_don(tin_nhan)\`) và in ra đúng 2 dòng:
   - Dòng 1: \`SĐT <sdt> hợp lệ: <hop_le>\`
   - Dòng 2: \`Các mã đơn tìm thấy (<len(ds_ma)>): <", ".join(ds_ma) nếu ds_ma khác rỗng, ngược lại "Không có">\``,
    starterFiles: {
      'main.py': `# Kiểm tra SĐT Việt Nam và trích xuất mã đơn hàng bằng mô-đun re
import re


def la_sdt_hop_le(sdt: str) -> bool:
    # TODO 1: Dùng re.fullmatch với mẫu r"0[35789]\\d{8}"
    return False


def trich_xuat_ma_don(noi_dung: str) -> list[str]:
    # TODO 2: Dùng re.findall với mẫu r"DH-\\d{4}"
    return []


# TODO 3: Đọc sdt, tin_nhan và in 2 dòng kết quả theo định dạng đề bài
`,
    },
    solutionCode: `# Kiểm tra SĐT Việt Nam và trích xuất mã đơn hàng bằng mô-đun re
import re


def la_sdt_hop_le(sdt: str) -> bool:
    return bool(re.fullmatch(r"0[35789]\\d{8}", sdt))


def trich_xuat_ma_don(noi_dung: str) -> list[str]:
    return re.findall(r"DH-\\d{4}", noi_dung)


sdt = input().strip()
tin_nhan = input()

hop_le = la_sdt_hop_le(sdt)
ds_ma = trich_xuat_ma_don(tin_nhan)
chuoi_ma = ", ".join(ds_ma) if ds_ma else "Không có"

print(f"SĐT {sdt} hợp lệ: {hop_le}")
print(f"Các mã đơn tìm thấy ({len(ds_ma)}): {chuoi_ma}")
`,
    progressiveHintsVi: [
      'Hàm re.fullmatch(r"0[35789]\\d{8}", sdt) tự động kiểm tra khớp từ ký tự đầu tiên đến ký tự cuối cùng (nên SĐT 9 số hay 11 số đều trả về None -> bool(None) là False).',
      'Hàm re.findall(r"DH-\\d{4}", noi_dung) trả về sẵn một danh sách list[str]. Nếu danh sách khác rỗng, dùng ", ".join(ds_ma) để nối các mã đơn cách nhau bởi dấu phẩy.',
      'Khung điền khuyết tham khảo:\nimport re\n\ndef la_sdt_hop_le(sdt: str) -> bool:\n    return bool(re.fullmatch(r"0[35789]\\d{8}", sdt))\n\ndef trich_xuat_ma_don(noi_dung: str) -> list[str]:\n    return re.findall(r"DH-\\d{4}", ...)\n\nsdt = input().strip()\ntin_nhan = input()\nhop_le = la_sdt_hop_le(sdt)\nds_ma = trich_xuat_ma_don(tin_nhan)\nchuoi_ma = ", ".join(ds_ma) if ds_ma else "Không có"\nprint(f"SĐT {sdt} hợp lệ: {hop_le}")\nprint(f"Các mã đơn tìm thấy ({len(ds_ma)}): {chuoi_ma}")',
    ],
    astRules: {
      mustUseNodes: ['Import', 'FunctionDef', 'Return', 'Assign', 'Call', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-valid-phone-and-two-orders',
        descriptionVi: 'SĐT 0987654321 hợp lệ (True) và trích xuất được 2 mã đơn DH-1025, DH-4890',
        isHidden: false,
        stdinLines: [
          '0987654321',
          'Nhờ shop giao gấp đơn DH-1025 và đơn ghép DH-4890 trước 5h chiều.',
        ],
        expectedStdoutContains: [
          'SĐT 0987654321 hợp lệ: True',
          'Các mã đơn tìm thấy (2): DH-1025, DH-4890',
        ],
      },
      {
        id: 'tc-02-invalid-phone-prefix-and-no-orders',
        descriptionVi: 'SĐT sai đầu số 0123456789 (False) và tin nhắn không có mã đơn hợp lệ ("Không có")',
        isHidden: false,
        stdinLines: [
          '0123456789',
          'Cho mình hỏi phí ship nội thành Hà Nội là bao nhiêu?',
        ],
        expectedStdoutContains: [
          'SĐT 0123456789 hợp lệ: False',
          'Các mã đơn tìm thấy (0): Không có',
        ],
      },
      {
        id: 'tc-03-invalid-phone-length-and-three-orders',
        descriptionVi: 'SĐT thừa chữ số 09123456789 (11 số -> False) và trích xuất 3 mã đơn liên tiếp',
        isHidden: false,
        stdinLines: [
          '09123456789',
          'Tổng hợp kho: DH-0001, DH-2026, lỗi mã DH-99 (thiếu số), chốt DH-9999.',
        ],
        expectedStdoutContains: [
          'SĐT 09123456789 hợp lệ: False',
          'Các mã đơn tìm thấy (3): DH-0001, DH-2026, DH-9999',
        ],
      },
      {
        id: 'tc-04-unit-test-regex-functions',
        descriptionVi: 'Kiểm thử trực tiếp hàm la_sdt_hop_le và trich_xuat_ma_don với các đầu số 03, 05, 07, 08, 09',
        isHidden: false,
        stdinLines: [
          '0356789123',
          'Kiểm tra mã DH-5566 hoàn tất.',
        ],
        expectedStdoutContains: [
          'SĐT 0356789123 hợp lệ: True',
          'Các mã đơn tìm thấy (1): DH-5566',
        ],
        pythonAssertCode: `fn_sdt = ns["la_sdt_hop_le"]
fn_ma = ns["trich_xuat_ma_don"]
assert all(fn_sdt(s) for s in ["0321234567", "0581234567", "0701234567", "0831234567", "0901234567"]), "Cả 5 đầu số 03, 05, 07, 08, 09 (10 chữ số) phải trả về True."
assert not any(fn_sdt(s) for s in ["0241234567", "091234567", "091234567a", "8491234567"]), "Các SĐT sai đầu số, thiếu số hoặc chứa chữ cái phải trả về False."
assert fn_ma("DH-1111 va DH-2222") == ["DH-1111", "DH-2222"], "trich_xuat_ma_don chưa trả về đúng list mã đơn."`,
      },
      {
        id: 'tc-05-hidden-phone-with-letters-rejected',
        descriptionVi: 'Kiểm tra ẩn: SĐT chứa chữ cái bị từ chối và trích xuất mã đơn ở cuối dòng',
        isHidden: true,
        stdinLines: [
          '090123456A',
          'Đã đối soát COD cho vận đơn DH-7788',
        ],
        expectedStdoutContains: [
          'SĐT 090123456A hợp lệ: False',
          'Các mã đơn tìm thấy (1): DH-7788',
        ],
      },
    ],
  },
};

export default m09L06RegexBasics;
