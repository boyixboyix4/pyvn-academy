import type { LessonSpec } from '../../../types/lesson';

export const m06L01FunctionsReturn: LessonSpec = {
  id: 'm06-l01-functions-return',
  moduleId: 'm06-functions-debugging',
  order: 1,
  titleVi: 'Định nghĩa hàm với def & Trả về giá trị bằng return',
  broCodeRef: {
    chapter: 31,
    topic: 'Functions in Python (def and return)',
  },
  estimatedMinutes: 15,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Định nghĩa hàm tái sử dụng bằng từ khóa def ten_ham(tham_so): theo chuẩn snake_case.',
    'Phân biệt rõ sự khác nhau giữa lệnh print() bên trong hàm (chỉ hiển thị, hàm trả về None) và lệnh return (trả kết quả về nơi gọi để tính toán tiếp).',
    'Hiểu cơ chế kết thúc hàm ngay lập tức khi gặp câu lệnh return.',
  ],
  conceptMarkdownVi: `### 1. Vì sao cần chia chương trình thành các Hàm (\`def\`)?

**Hàm (Function)** là một khối mã được đặt tên để thực hiện một nhiệm vụ cụ thể. Thay vì sao chép cùng một công thức ở 10 nơi (vi phạm nguyên tắc **DRY — Don't Repeat Yourself**), bạn chỉ cần định nghĩa hàm 1 lần bằng \`def\` và gọi lại bất cứ khi nào cần.

### 2. Khác biệt sống còn giữa \`return\` và \`print()\`
- **\`print()\` trong hàm:** Chỉ in chữ ra màn hình Terminal, nhưng bản thân lời gọi hàm trả về giá trị rỗng **\`None\`** (không thể đem cộng, nhân tiếp được).
- **\`return <giá_trị>\`:** Gửi kết quả thực sự về cho nơi gọi hàm và **kết thúc hàm ngay lập tức** (mọi dòng mã viết sau \`return\` trong cùng nhánh sẽ không bao giờ chạy).

\`\`\`python
def tinh_tien_dien(so_kwh: int, don_gia: int) -> int:
    thanh_tien = so_kwh * don_gia
    return thanh_tien

kwh = int(input())
hoa_don = tinh_tien_dien(kwh, 3000)
print(f"Tiền điện: {hoa_don:,} VNĐ")
\`\`\``,
  predictQuiz: {
    code: `def gap_doi(x):
    print(x * 2)

ket_qua = gap_doi(5)
print("Giá trị:", ket_qua)`,
    options: [
      '10\nGiá trị: 10',
      '10\nGiá trị: None',
      'Giá trị: 10',
      'TypeError',
    ],
    correctIndex: 1,
    explanationVi:
      'Hàm gap_doi(5) dùng print(x * 2) nên in ra 10 trên dòng đầu. Tuy nhiên vì hàm không có câu lệnh return, Python mặc định trả về None cho biến ket_qua, nên dòng thứ hai in ra "Giá trị: None".',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết từ khóa return để định nghĩa hàm tính diện tích hình chữ nhật rồi in kết quả.',
    blocks: [
      'def tinh_dien_tich(dai, rong):',
      '    ket_qua = dai * rong',
      '    return ket_qua',
      'd = int(input())',
      'r = int(input())',
      'print(f"Diện tích: {tinh_dien_tich(d, r)} m2")',
    ],
    distractors: [],
    fadedBlanks: {
      2: 'return ket_qua',
    },
  },
  codingChallenge: {
    promptVi: `Hệ thống tính cước vận chuyển của **Bưu Chính ViettelPost** cần một hàm tính phí giao hàng chuẩn. Hãy viết chương trình theo 3 bước:

1. Định nghĩa hàm **\`tinh_cuoc_van_chuyen(so_kg, don_gia_kg)\`**:
   - Nhận vào khối lượng \`so_kg\` và đơn giá mỗi kg \`don_gia_kg\`.
   - Phí đóng gói cố định là \`10000\` VNĐ nếu \`so_kg > 0\`, ngược lại bằng \`0\` nếu \`so_kg <= 0\`.
   - Dùng **\`return\`** trả về tổng cước phí: \`so_kg * don_gia_kg + phi_dong_goi\` (không dùng \`print()\` bên trong hàm).
2. Ở chương trình chính, đọc 2 số nguyên từ bàn phím:
   - \`khoi_luong = int(input())\`
   - \`gia_moi_kg = int(input())\`
3. Gọi hàm \`tong_cuoc = tinh_cuoc_van_chuyen(khoi_luong, gia_moi_kg)\` và dùng \`f-string\` in ra:
   \`Tổng cước vận chuyển (<khoi_luong> kg): <tong_cuoc:,> VNĐ\``,
    starterFiles: {
      'main.py': `# Hệ thống tính cước vận chuyển ViettelPost
# TODO 1: Định nghĩa hàm tinh_cuoc_van_chuyen(so_kg, don_gia_kg) trả về tổng cước bằng return

# TODO 2: Đọc khoi_luong (int) và gia_moi_kg (int) từ input()

# TODO 3: Gọi hàm và in "Tổng cước vận chuyển (<khoi_luong> kg): <tong_cuoc:,> VNĐ"
`,
    },
    solutionCode: `# Hệ thống tính cước vận chuyển ViettelPost
def tinh_cuoc_van_chuyen(so_kg: int, don_gia_kg: int) -> int:
    phi_dong_goi = 10000 if so_kg > 0 else 0
    return so_kg * don_gia_kg + phi_dong_goi


khoi_luong = int(input())
gia_moi_kg = int(input())
tong_cuoc = tinh_cuoc_van_chuyen(khoi_luong, gia_moi_kg)

print(f"Tổng cước vận chuyển ({khoi_luong} kg): {tong_cuoc:,} VNĐ")
`,
    progressiveHintsVi: [
      'Bên trong hàm tinh_cuoc_van_chuyen(so_kg, don_gia_kg), hãy tính phi_dong_goi = 10000 if so_kg > 0 else 0 rồi dùng lệnh return so_kg * don_gia_kg + phi_dong_goi.',
      'Tuyệt đối không đặt lệnh print() bên trong hàm tinh_cuoc_van_chuyen vì bộ chấm tự động sẽ gọi trực tiếp hàm của bạn để kiểm tra giá trị return.',
      'Khung điền khuyết tham khảo:\ndef tinh_cuoc_van_chuyen(so_kg, don_gia_kg):\n    phi_dong_goi = 10000 if so_kg > 0 else 0\n    return so_kg * don_gia_kg + ...\n\nkhoi_luong = int(input())\ngia_moi_kg = int(input())\ntong_cuoc = tinh_cuoc_van_chuyen(..., ...)\nprint(f"Tổng cước vận chuyển ({khoi_luong} kg): {tong_cuoc:,} VNĐ")',
    ],
    astRules: {
      mustUseNodes: ['FunctionDef', 'Return', 'Assign', 'Call', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-standard-parcel-3kg',
        descriptionVi: 'Tính đúng cước kiện hàng 3 kg với đơn giá 15,000 VNĐ/kg (+ 10,000 đóng gói = 55,000 VNĐ)',
        isHidden: false,
        stdinLines: ['3', '15000'],
        expectedStdoutContains: ['Tổng cước vận chuyển (3 kg): 55,000 VNĐ'],
        pythonAssertCode: `assert "tinh_cuoc_van_chuyen" in ns and callable(ns["tinh_cuoc_van_chuyen"]), "Cần định nghĩa hàm tinh_cuoc_van_chuyen."
assert ns["tinh_cuoc_van_chuyen"](3, 15000) == 55000, "Hàm tinh_cuoc_van_chuyen(3, 15000) phải return 55000."`,
      },
      {
        id: 'tc-02-zero-weight-edge',
        descriptionVi: 'Trường hợp biên khối lượng 0 kg trả về tổng cước 0 VNĐ (không tính phí đóng gói)',
        isHidden: false,
        stdinLines: ['0', '20000'],
        expectedStdoutContains: ['Tổng cước vận chuyển (0 kg): 0 VNĐ'],
        pythonAssertCode: `assert ns["tinh_cuoc_van_chuyen"](0, 20000) == 0, "Khi so_kg = 0, hàm phải return 0."`,
      },
      {
        id: 'tc-03-heavy-parcel-10kg',
        descriptionVi: 'Kiện hàng 10 kg với đơn giá 12,000 VNĐ/kg trả về 130,000 VNĐ',
        isHidden: false,
        stdinLines: ['10', '12000'],
        expectedStdoutContains: ['Tổng cước vận chuyển (10 kg): 130,000 VNĐ'],
      },
      {
        id: 'tc-04-single-kg-parcel',
        descriptionVi: 'Kiện hàng 1 kg với đơn giá 25,000 VNĐ/kg trả về 35,000 VNĐ',
        isHidden: false,
        stdinLines: ['1', '25000'],
        expectedStdoutContains: ['Tổng cước vận chuyển (1 kg): 35,000 VNĐ'],
      },
      {
        id: 'tc-05-hidden-direct-function-unit-test',
        descriptionVi: 'Kiểm tra ẩn gọi hàm tinh_cuoc_van_chuyen với nhiều bộ tham số độc lập',
        isHidden: true,
        stdinLines: ['5', '18000'],
        expectedStdoutContains: ['Tổng cước vận chuyển (5 kg): 100,000 VNĐ'],
        pythonAssertCode: `fn = ns["tinh_cuoc_van_chuyen"]
assert fn(5, 18000) == 100000 and fn(2, 30000) == 70000 and fn(0, 50000) == 0, "Hàm tinh_cuoc_van_chuyen chưa trả về đúng kết quả cho mọi bộ tham số."`,
      },
    ],
  },
};

export default m06L01FunctionsReturn;
