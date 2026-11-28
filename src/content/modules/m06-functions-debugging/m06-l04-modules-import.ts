import type { LessonSpec } from '../../../types/lesson';

export const m06L04ModulesImport: LessonSpec = {
  id: 'm06-l04-modules-import',
  moduleId: 'm06-functions-debugging',
  order: 4,
  titleVi: 'Mô-đun (import) & Tổ chức chương trình đa tệp trên MEMFS',
  broCodeRef: {
    chapter: 39,
    topic: 'Modules and import statements in Python',
  },
  estimatedMinutes: 15,
  runtimeRequirements: ['core', 'stdin_sync', 'vfs_memfs'],
  learningObjectives: [
    'Phân biệt các cách nhập mô-đun: import ten_module, import ten_module as bi_danh và from ten_module import ten_ham.',
    'Tách mã nguồn thành nhiều tệp .py trên hệ thống tệp ảo MEMFS và nhập hàm từ tệp phụ sang main.py.',
    'Tránh dùng from module import * để giữ không gian tên (namespace) rõ ràng theo chuẩn PEP 8.',
  ],
  conceptMarkdownVi: `### 1. Mô-đun (Module) là gì?

Mỗi tệp \`.py\` trong Python chính là một **Mô-đun (Module)**. Khi dự án lớn dần, thay vì nhồi hàng nghìn dòng vào một tệp \`main.py\`, ta tách các hàm tính toán sang tệp riêng (ví dụ \`thue_phi.py\`) rồi nhập vào \`main.py\` bằng từ khóa **\`import\`**.

### 2. Ba cách \`import\` chuẩn PEP 8
1. **\`import thue_phi\`:** Nhập cả mô-đun, gọi qua tên mô-đun \`thue_phi.tinh_vat(100000)\`.
2. **\`import thue_phi as tp\`:** Đặt bí danh ngắn gọn \`tp.tinh_vat(100000)\`.
3. **\`from thue_phi import tinh_vat, TY_LE_VAT\`:** Nhập trực tiếp các hàm/hằng số cần dùng.

> **Quy tắc PEP 8:** Tránh viết \`from thue_phi import *\` vì dễ gây đè tên hàm ngoài ý muốn. *(Ở khung bên phải, bạn có thể bấm vào tệp \`thue_phi.py\` trên thanh **Cây tệp ảo MEMFS** để xem mã nguồn mô-đun phụ!).*

\`\`\`python
# Trong tệp main.py:
from thue_phi import TY_LE_VAT, tinh_tong_sau_vat

gia_goc = int(input())
print(f"Thuế {TY_LE_VAT:.0%} -> Tổng: {tinh_tong_sau_vat(gia_goc):,} VNĐ")
\`\`\``,
  predictQuiz: {
    code: `import math as m
from math import sqrt

print(m.floor(4.9), int(sqrt(16)))`,
    options: [
      '5 4',
      '4 4',
      '4 4.0',
      'NameError',
    ],
    correctIndex: 1,
    explanationVi:
      'import math as m đặt bí danh m cho mô-đun math nên m.floor(4.9) trả về 4. Dòng from math import sqrt nhập trực tiếp hàm sqrt vào không gian tên hiện tại nên int(sqrt(16)) trả về 4.',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết câu lệnh from thue_phi import tinh_thue_tncn để nhập hàm từ mô-đun thue_phi.py.',
    blocks: [
      'from thue_phi import MIEN_TRU_CA_NHAN, tinh_thue_tncn',
      'thu_nhap = int(input())',
      'thue = tinh_thue_tncn(thu_nhap)',
      'print(f"Mức miễn trừ: {MIEN_TRU_CA_NHAN:,} VNĐ")',
      'print(f"Thuế phải nộp: {thue:,} VNĐ")',
    ],
    distractors: [],
    fadedBlanks: {
      0: 'import MIEN_TRU_CA_NHAN, tinh_thue_tncn',
    },
  },
  codingChallenge: {
    promptVi: `Trong không gian tệp ảo **MEMFS** của bài học này đã có sẵn tệp mô-đun phụ **\`thue_phi.py\`** chứa:
- Hằng số \`PHI_BAO_TRI = 15000\`
- Hàm \`tinh_vat(so_tien)\`: trả về \`round(so_tien * 0.08)\` (thuế VAT 8%)
- Hàm \`tinh_tong_hoa_don(so_tien)\`: trả về \`so_tien + tinh_vat(so_tien) + PHI_BAO_TRI\`

Tại tệp chính **\`main.py\`**, hãy thực hiện 3 bước sau:
1. Dùng \`import thue_phi\` hoặc \`from thue_phi import ...\` để nhập các hàm và hằng số từ mô-đun \`thue_phi\`.
2. Đọc số nguyên \`tien_dich_vu = int(input())\` từ bàn phím.
3. Gọi các hàm trong \`thue_phi\` và in ra đúng 2 dòng:
   - Dòng 1: \`Thuế VAT (8%): <tinh_vat(tien_dich_vu):,> VNĐ | Phí bảo trì: <PHI_BAO_TRI:,> VNĐ\`
   - Dòng 2: \`Tổng hóa đơn thanh toán: <tinh_tong_hoa_don(tien_dich_vu):,> VNĐ\``,
    starterFiles: {
      'main.py': `# Tệp chính main.py — Nhập mô-đun thue_phi.py trên MEMFS
# TODO 1: Nhập PHI_BAO_TRI, tinh_vat, tinh_tong_hoa_don từ mô-đun thue_phi

# TODO 2: Đọc số nguyên tien_dich_vu từ input()

# TODO 3: Gọi hàm từ mô-đun thue_phi và in 2 dòng kết quả
`,
      'thue_phi.py': `"""Mô-đun tính thuế VAT và phí bảo trì dịch vụ."""

PHI_BAO_TRI: int = 15000


def tinh_vat(so_tien: int) -> int:
    return round(so_tien * 0.08)


def tinh_tong_hoa_don(so_tien: int) -> int:
    return so_tien + tinh_vat(so_tien) + PHI_BAO_TRI
`,
    },
    solutionCode: `# Tệp chính main.py — Nhập mô-đun thue_phi.py trên MEMFS
from thue_phi import PHI_BAO_TRI, tinh_tong_hoa_don, tinh_vat

tien_dich_vu = int(input())
tien_thue = tinh_vat(tien_dich_vu)
tong_cong = tinh_tong_hoa_don(tien_dich_vu)

print(f"Thuế VAT (8%): {tien_thue:,} VNĐ | Phí bảo trì: {PHI_BAO_TRI:,} VNĐ")
print(f"Tổng hóa đơn thanh toán: {tong_cong:,} VNĐ")
`,
    progressiveHintsVi: [
      'Bạn có thể viết from thue_phi import PHI_BAO_TRI, tinh_vat, tinh_tong_hoa_don ở dòng đầu tiên của main.py.',
      'Sau khi import, gọi trực tiếp tinh_vat(tien_dich_vu) và tinh_tong_hoa_don(tien_dich_vu) rồi định dạng kết quả với :, trong f-string.',
      'Khung điền khuyết tham khảo:\nfrom thue_phi import PHI_BAO_TRI, tinh_vat, tinh_tong_hoa_don\n\ntien_dich_vu = int(input())\ntien_thue = tinh_vat(...)\ntong_cong = tinh_tong_hoa_don(...)\n\nprint(f"Thuế VAT (8%): {tien_thue:,} VNĐ | Phí bảo trì: {PHI_BAO_TRI:,} VNĐ")\nprint(f"Tổng hóa đơn thanh toán: {tong_cong:,} VNĐ")',
    ],
    astRules: {
      mustUseNodes: ['Assign', 'Call', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-standard-service-500k',
        descriptionVi: 'Nhập mô-đun thue_phi và tính đúng hóa đơn dịch vụ 500,000 VNĐ (VAT 40,000 -> Tổng 555,000 VNĐ)',
        isHidden: false,
        stdinLines: ['500000'],
        expectedStdoutContains: [
          'Thuế VAT (8%): 40,000 VNĐ | Phí bảo trì: 15,000 VNĐ',
          'Tổng hóa đơn thanh toán: 555,000 VNĐ',
        ],
      },
      {
        id: 'tc-02-service-1m',
        descriptionVi: 'Tính đúng hóa đơn dịch vụ 1,000,000 VNĐ (VAT 80,000 -> Tổng 1,095,000 VNĐ)',
        isHidden: false,
        stdinLines: ['1000000'],
        expectedStdoutContains: [
          'Thuế VAT (8%): 80,000 VNĐ | Phí bảo trì: 15,000 VNĐ',
          'Tổng hóa đơn thanh toán: 1,095,000 VNĐ',
        ],
      },
      {
        id: 'tc-03-zero-service-fee-edge',
        descriptionVi: 'Trường hợp biên tiền dịch vụ 0 VNĐ: VAT 0 VNĐ, Tổng hóa đơn chỉ gồm phí bảo trì 15,000 VNĐ',
        isHidden: false,
        stdinLines: ['0'],
        expectedStdoutContains: [
          'Thuế VAT (8%): 0 VNĐ | Phí bảo trì: 15,000 VNĐ',
          'Tổng hóa đơn thanh toán: 15,000 VNĐ',
        ],
      },
      {
        id: 'tc-04-small-service-125k',
        descriptionVi: 'Tính đúng hóa đơn 125,000 VNĐ (VAT 10,000 -> Tổng 150,000 VNĐ)',
        isHidden: false,
        stdinLines: ['125000'],
        expectedStdoutContains: [
          'Thuế VAT (8%): 10,000 VNĐ | Phí bảo trì: 15,000 VNĐ',
          'Tổng hóa đơn thanh toán: 150,000 VNĐ',
        ],
      },
      {
        id: 'tc-05-hidden-verify-import-thue-phi-ast',
        descriptionVi: 'Kiểm tra ẩn xác thực sử dụng lệnh import hoặc from ... import mô-đun thue_phi',
        isHidden: true,
        stdinLines: ['250000'],
        expectedStdoutContains: [
          'Thuế VAT (8%): 20,000 VNĐ | Phí bảo trì: 15,000 VNĐ',
          'Tổng hóa đơn thanh toán: 285,000 VNĐ',
        ],
        pythonAssertCode: `tree = ast.parse(user_source)
has_thue_phi_import = any(
    (isinstance(node, ast.Import) and any(alias.name == "thue_phi" for alias in node.names))
    or (isinstance(node, ast.ImportFrom) and node.module == "thue_phi")
    for node in ast.walk(tree)
)
assert has_thue_phi_import, "Cần nhập mô-đun thue_phi bằng câu lệnh import thue_phi hoặc from thue_phi import ..."`,
      },
    ],
  },
};

export default m06L04ModulesImport;
