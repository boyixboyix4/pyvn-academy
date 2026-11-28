import type { LessonSpec } from '../../../types/lesson';

export const m06L07DebuggingAssert: LessonSpec = {
  id: 'm06-l07-debugging-assert',
  moduleId: 'm06-functions-debugging',
  order: 7,
  titleVi: 'Gỡ lỗi từng dòng (sys.settrace) & Kiểm thử tự động với assert',
  broCodeRef: {
    chapter: 31,
    topic: 'Debugging and unit testing functions with assert',
  },
  estimatedMinutes: 15,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Phân biệt lỗi cú pháp (SyntaxError) và lỗi logic (Logic Bug — chương trình vẫn chạy nhưng ra kết quả sai).',
    'Sử dụng công cụ Chạy từng dòng (sys.settrace visualizer) để theo dõi sự biến đổi của biến cục bộ và ngăn xếp hàm (call stack).',
    'Viết các câu lệnh kiểm thử tự động assert <điều_kiện>, "<thông_báo>" để khóa chặt tính đúng đắn của hàm ở các trường hợp biên.',
  ],
  conceptMarkdownVi: `### 1. Lỗi Logic (Logic Bug) & Gỡ lỗi trực quan với \`sys.settrace\`

Khó chịu nhất khi lập trình không phải là lỗi đỏ \`SyntaxError\`, mà là **Lỗi Logic**: chương trình chạy trơn tru nhưng tính sai kết quả (ví dụ: quên chia 100 khi tính phần trăm, hoặc thụt lề lệnh \`return\` nằm ngay trong vòng lặp \`for\` khiến vòng lặp dừng ngay ở lượt đầu tiên!).

> **Mẹo trên PyVN Academy:** Bấm nút **"Chạy từng dòng"** màu tím để kích hoạt bộ theo dõi \`sys.settrace\`, kéo thanh trượt xem từng biến thay đổi qua mỗi dòng lệnh!

### 2. Tự kiểm thử hàm với câu lệnh \`assert\`

Lập trình viên chuyên nghiệp không chỉ thử bằng mắt mà dùng câu lệnh **\`assert\`** để tự động kiểm chứng hàm ngay trong mã:

\`\`\`python
def tinh_gia_giam(gia_goc: int, phan_tram: int) -> int:
    return round(gia_goc * (100 - phan_tram) / 100)

# Bộ kiểm thử đơn vị (Unit tests) bằng assert:
assert tinh_gia_giam(100000, 20) == 80000, "Giảm 20% của 100k phải còn 80k"
assert tinh_gia_giam(50000, 0) == 50000, "Giảm 0% phải giữ nguyên giá"
\`\`\`

Nếu điều kiện sau \`assert\` đúng (\`True\`), chương trình chạy tiếp êm ái; nếu sai (\`False\`), Python lập tức báo lỗi \`AssertionError\` kèm thông điệp của bạn!`,
  predictQuiz: {
    code: `def tinh_tong_danh_sach(ds):
    tong = 0
    for x in ds:
        tong += x
        return tong

print(tinh_tong_danh_sach([10, 20, 30]))`,
    options: [
      '60',
      '10',
      '0',
      '30',
    ],
    correctIndex: 1,
    explanationVi:
      'Đây là lỗi logic kinh điển: lệnh return tong bị thụt lề nằm BÊN TRONG vòng lặp for. Ngay ở lượt lặp đầu tiên (x = 10), hàm cộng tong = 10 rồi gặp return nên kết thúc hàm ngay lập tức và trả về 10 thay vì 60!',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết từ khóa assert để kiểm thử tự động hàm tìm số lớn nhất trước khi chạy với dữ liệu người dùng.',
    blocks: [
      'def lay_diem_cao_nhat(ds_diem):',
      '    cao_nhat = ds_diem[0]',
      '    for d in ds_diem:',
      '        if d > cao_nhat:',
      '            cao_nhat = d',
      '    return cao_nhat',
      'assert lay_diem_cao_nhat([7, 9, 8]) == 9',
      'print("Đã vượt qua kiểm thử assert!")',
    ],
    distractors: [],
    fadedBlanks: {
      6: 'assert lay_diem_cao_nhat([7, 9, 8]) == 9',
    },
  },
  codingChallenge: {
    promptVi: `Trong mã khung bên phải là hàm \`tinh_luong_thuong(doanh_so)\` của **Công Ty Phần Mềm Tinh Vân** đang bị **2 lỗi logic (bugs)**:
- **Quy tắc đúng:**
  - Nếu \`doanh_so <= 0\`: Thưởng bằng \`0\`.
  - Nếu \`0 < doanh_so < 100\`: Thưởng bằng \`doanh_so * 50000\`.
  - Nếu \`doanh_so >= 100\`: Thưởng bằng \`doanh_so * 80000 + 1000000\` (thưởng nóng thêm 1 triệu VNĐ).

Hãy sửa lỗi và viết kiểm thử theo 3 bước:
1. **Sửa lỗi (Debug)** hàm \`tinh_luong_thuong(doanh_so)\` trong mã khung để hàm trả về (\`return\`) đúng theo cả 3 ngưỡng trên.
2. Viết ít nhất **3 câu lệnh \`assert\`** ngay bên dưới hàm để tự kiểm thử 3 trường hợp: \`doanh_so <= 0\` (ví dụ \`0\`), \`0 < doanh_so < 100\` (ví dụ \`10\`), và \`doanh_so >= 100\` (ví dụ \`100\`).
3. Đọc \`ds_nhan_vien = int(input())\` từ bàn phím và in ra:
   \`Tiền thưởng doanh số (<ds_nhan_vien> đơn): <tinh_luong_thuong(ds_nhan_vien):,> VNĐ\``,
    starterFiles: {
      'main.py': `# Gỡ lỗi hàm tính thưởng & viết kiểm thử assert
def tinh_luong_thuong(doanh_so):
    # BUG: Hàm hiện tại đang bị lỗi logic ở trường hợp doanh_so <= 0 và mốc >= 100!
    if doanh_so > 100:
        return doanh_so * 80000
    else:
        return doanh_so * 50000


# TODO 1: Sửa lại hàm tinh_luong_thuong(doanh_so) đúng quy tắc đề bài

# TODO 2: Viết ít nhất 3 câu lệnh assert kiểm thử hàm với doanh_so = 0, 10, 100

# TODO 3: Đọc ds_nhan_vien = int(input()) và in "Tiền thưởng doanh số (<ds_nhan_vien> đơn): <thuong:,> VNĐ"
`,
    },
    solutionCode: `# Gỡ lỗi hàm tính thưởng & viết kiểm thử assert
def tinh_luong_thuong(doanh_so: int) -> int:
    if doanh_so <= 0:
        return 0
    if doanh_so < 100:
        return doanh_so * 50000
    return doanh_so * 80000 + 1000000


assert tinh_luong_thuong(0) == 0, "Doanh số <= 0 phải có thưởng bằng 0"
assert tinh_luong_thuong(10) == 500000, "10 đơn phải nhận 500,000 VNĐ"
assert tinh_luong_thuong(100) == 9000000, "100 đơn phải nhận 9,000,000 VNĐ"

ds_nhan_vien = int(input())
thuong = tinh_luong_thuong(ds_nhan_vien)
print(f"Tiền thưởng doanh số ({ds_nhan_vien} đơn): {thuong:,} VNĐ")
`,
    progressiveHintsVi: [
      'Hãy kiểm tra 2 lỗi trong mã khung: (1) thiếu nhánh if doanh_so <= 0: return 0; (2) điều kiện mốc 100 phải là >= 100 (không phải > 100) và thiếu khoản cộng thưởng nóng + 1000000.',
      'Viết 3 dòng assert ngay sau hàm: assert tinh_luong_thuong(0) == 0, assert tinh_luong_thuong(10) == 500000, và assert tinh_luong_thuong(100) == 9000000.',
      'Khung điền khuyết tham khảo:\ndef tinh_luong_thuong(doanh_so):\n    if doanh_so <= 0:\n        return 0\n    elif doanh_so < 100:\n        return doanh_so * 50000\n    else:\n        return doanh_so * 80000 + ...\n\nassert tinh_luong_thuong(0) == 0\nassert tinh_luong_thuong(10) == ...\nassert tinh_luong_thuong(100) == ...\n\nds_nhan_vien = int(input())\nprint(f"Tiền thưởng doanh số ({ds_nhan_vien} đơn): {tinh_luong_thuong(ds_nhan_vien):,} VNĐ")',
    ],
    astRules: {
      mustUseNodes: ['FunctionDef', 'Return', 'Assert', 'Assign', 'Call', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-boundary-100-orders-fixed',
        descriptionVi: 'Sửa đúng lỗi biên 100 đơn (>= 100): 100 * 80,000 + 1,000,000 = 9,000,000 VNĐ',
        isHidden: false,
        stdinLines: ['100'],
        expectedStdoutContains: [
          'Tiền thưởng doanh số (100 đơn): 9,000,000 VNĐ',
        ],
      },
      {
        id: 'tc-02-zero-and-negative-orders-fixed',
        descriptionVi: 'Sửa đúng lỗi biên doanh số <= 0 (-5 đơn) trả về 0 VNĐ',
        isHidden: false,
        stdinLines: ['-5'],
        expectedStdoutContains: [
          'Tiền thưởng doanh số (-5 đơn): 0 VNĐ',
        ],
        pythonAssertCode: `assert ns["tinh_luong_thuong"](0) == 0 and ns["tinh_luong_thuong"](-5) == 0, "Hàm phải trả về 0 khi doanh_so <= 0."`,
      },
      {
        id: 'tc-03-mid-range-40-orders',
        descriptionVi: 'Tính đúng mức thưởng cho 40 đơn (40 * 50,000 = 2,000,000 VNĐ)',
        isHidden: false,
        stdinLines: ['40'],
        expectedStdoutContains: [
          'Tiền thưởng doanh số (40 đơn): 2,000,000 VNĐ',
        ],
      },
      {
        id: 'tc-04-verify-at-least-three-asserts',
        descriptionVi: 'Mã nguồn có ít nhất 3 câu lệnh assert tự kiểm thử hàm tinh_luong_thuong',
        isHidden: false,
        stdinLines: ['150'],
        expectedStdoutContains: [
          'Tiền thưởng doanh số (150 đơn): 13,000,000 VNĐ',
        ],
        pythonAssertCode: `tree = ast.parse(user_source)
assert_nodes = [node for node in ast.walk(tree) if isinstance(node, ast.Assert)]
assert len(assert_nodes) >= 3, "Hãy viết ít nhất 3 câu lệnh assert để tự kiểm thử 3 nhánh của hàm."`,
      },
      {
        id: 'tc-05-hidden-boundary-99-orders',
        descriptionVi: 'Kiểm tra ẩn sát ngưỡng 99 đơn (99 * 50,000 = 4,950,000 VNĐ)',
        isHidden: true,
        stdinLines: ['99'],
        expectedStdoutContains: [
          'Tiền thưởng doanh số (99 đơn): 4,950,000 VNĐ',
        ],
      },
    ],
  },
};

export default m06L07DebuggingAssert;
