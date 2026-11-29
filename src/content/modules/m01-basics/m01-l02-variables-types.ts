import type { LessonSpec } from '../../../types/lesson';

export const m01L02VariablesTypes: LessonSpec = {
  id: 'm01-l02-variables-types',
  moduleId: 'm01-basics',
  order: 2,
  titleVi: 'Biến & 4 kiểu dữ liệu lõi (str, int, float, bool)',
  broCodeRef: {
    chapter: 2,
    topic: 'Variables and fundamental data types',
  },
  estimatedMinutes: 12,
  runtimeRequirements: ['core'],
  learningObjectives: [
    'Hiểu mô hình gán nhãn trong Python: dấu = gắn tên biến vào giá trị trong bộ nhớ, không phải phương trình toán học.',
    'Phân biệt và khởi tạo đúng 4 kiểu dữ liệu lõi: chuỗi (str), số nguyên (int), số thực (float) và logic (bool).',
    'Đặt tên biến chuẩn PEP 8 theo quy tắc snake_case và kiểm tra kiểu dữ liệu bằng hàm type().',
    'Hiểu cơ chế gán lại (reassignment) khi dời nhãn biến sang giá trị mới.',
  ],
  conceptMarkdownVi: `### 1. Biến và Mô hình "Gán nhãn" với dấu \`=\`

Trong Python, dấu \`=\` **không phải** dấu bằng trong phương trình toán học mà là **phép gán nhãn**. Hãy hình dung biến như một chiếc nhãn dán tên được gắn lên hộp giá trị trong bộ nhớ.

Khi bạn gán lại \`so_ly = 5\` sau dòng \`so_ly = 4\`, Python đơn giản tháo nhãn \`so_ly\` khỏi số \`4\` và dán sang số \`5\`. Tên biến chuẩn **PEP 8** được viết thường, nối các từ bằng dấu gạch dưới (\`snake_case\`), không dấu tiếng Việt và không bắt đầu bằng chữ số.

### 2. Bốn kiểu dữ liệu lõi trong Python
- **\`str\` (Chuỗi văn bản):** Đặt trong dấu nháy kép \`"..."\` hoặc nháy đơn \`'...'\` (ví dụ: \`"Trà đào cam sả"\`).
- **\`int\` (Số nguyên):** Số đếm không có phần thập phân, gồm cả số âm và số \`0\` (ví dụ: \`5\`, \`0\`, \`-10\`).
- **\`float\` (Số thực):** Số có dấu chấm thập phân \`.\` (ví dụ: \`12.5\`, \`0.0\`).
- **\`bool\` (Logic đúng/sai):** Chỉ có đúng 2 giá trị viết hoa chữ cái đầu: \`True\` hoặc \`False\` (không có dấu nháy).

Ta dùng hàm \`type(ten_bien)\` để kiểm tra kiểu dữ liệu hiện tại của một biến.

\`\`\`python
# Thông tin món uống tại tiệm trà
ten_mon = "Trà sen vàng"
so_luong = 2
diem_tich_luy = 4.5
con_hang = True

# Dời nhãn so_luong sang giá trị mới
so_luong = 3
print(ten_mon, "- Số lượng:", so_luong)
print(type(ten_mon), type(so_luong), type(diem_tich_luy), type(con_hang))
\`\`\``,
  predictQuiz: {
    code: `so_luong = 2
tong_coc = so_luong
so_luong = 5
print(tong_coc, type(True))`,
    options: [
      "5 <class 'bool'>",
      "2 <class 'bool'>",
      "2 <class 'str'>",
      "5 <class 'int'>",
    ],
    correctIndex: 1,
    explanationVi:
      'Theo mô hình gán nhãn, dòng tong_coc = so_luong gắn nhãn tong_coc vào giá trị 2 tại thời điểm đó. Khi dòng so_luong = 5 chạy, chỉ có nhãn so_luong dời sang số 5, còn tong_coc vẫn giữ giá trị 2. Từ khóa True không có dấu nháy thuộc kiểu logic <class \'bool\'>.',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các dòng mã sau để khai báo 4 biến lưu thông tin phiếu mượn sách thư viện theo chuẩn snake_case, cập nhật lại số cuốn sách sang 2, rồi in toàn bộ thông tin ra màn hình.',
    blocks: [
      'ten_sach = "Dế Mèn Phiêu Lưu Ký"',
      'so_cuon = 1',
      'phi_muon = 0.0',
      'con_han = True',
      'so_cuon = 2',
      'print(ten_sach, so_cuon, phi_muon, con_han)',
    ],
    distractors: [],
  },
  codingChallenge: {
    promptVi: `Hãy viết chương trình quản lý thẻ thành viên **Tiệm Trà Chanh Phố Cổ** đáp ứng đúng 5 yêu cầu sau:

1. Tạo biến \`ten_khach\` (kiểu \`str\`) gán giá trị \`"Nguyễn Minh Anh"\`.
2. Tạo biến \`so_ly_tich_luy\` (kiểu \`int\`) gán giá trị ban đầu là \`4\`, sau đó ở dòng tiếp theo **gán lại** biến \`so_ly_tich_luy\` thành \`5\`.
3. Tạo biến \`diem_thuong\` (kiểu \`float\`) gán giá trị \`12.5\`.
4. Tạo biến \`la_thanh_vien_vip\` (kiểu \`bool\`) gán giá trị \`True\`.
5. Dùng \`print()\` kết hợp các biến vừa tạo để in ra 5 dòng theo đúng thứ tự:
   - \`Khách hàng: Nguyễn Minh Anh\`
   - \`Số ly tích lũy: 5\`
   - \`Điểm thưởng: 12.5\`
   - \`Thành viên VIP: True\`
   - Dòng 5: In kết quả \`type()\` của cả 4 biến trên cùng một dòng: \`print(type(ten_khach), type(so_ly_tich_luy), type(diem_thuong), type(la_thanh_vien_vip))\`.`,
    starterFiles: {
      'main.py': `# Thẻ thành viên Tiệm Trà Chanh Phố Cổ
# TODO 1: Khai báo biến ten_khach kiểu str

# TODO 2: Khai báo so_ly_tich_luy = 4, rồi gán lại so_ly_tich_luy = 5

# TODO 3: Khai báo biến diem_thuong kiểu float (12.5)

# TODO 4: Khai báo biến la_thanh_vien_vip kiểu bool (True)

# TODO 5: In 4 dòng thông tin và dòng thứ 5 kiểm tra type() của 4 biến
`,
    },
    solutionCode: `# Thẻ thành viên Tiệm Trà Chanh Phố Cổ
ten_khach = "Nguyễn Minh Anh"
so_ly_tich_luy = 4
so_ly_tich_luy = 5
diem_thuong = 12.5
la_thanh_vien_vip = True

print("Khách hàng:", ten_khach)
print("Số ly tích lũy:", so_ly_tich_luy)
print("Điểm thưởng:", diem_thuong)
print("Thành viên VIP:", la_thanh_vien_vip)
print(type(ten_khach), type(so_ly_tich_luy), type(diem_thuong), type(la_thanh_vien_vip))
`,
    progressiveHintsVi: [
      'Hãy chú ý kiểu dữ liệu của từng biến: chuỗi cần dấu ngoặc kép "...", số nguyên và số thực viết trực tiếp (dùng dấu chấm . cho phần thập phân), còn giá trị logic True viết hoa chữ T và không có dấu ngoặc kép.',
      'Để minh họa mô hình gán lại nhãn, hãy viết hai dòng gán liên tiếp cho biến so_ly_tich_luy (dòng trước gán bằng 4, dòng sau gán bằng 5). Khi in, truyền nhãn chuỗi kèm tên biến vào print("Nhãn:", ten_bien).',
      'Khung điền khuyết tham khảo:\nten_khach = "..."\nso_ly_tich_luy = 4\nso_ly_tich_luy = ...\ndiem_thuong = ...\nla_thanh_vien_vip = ...\n\nprint("Khách hàng:", ...)\nprint("Số ly tích lũy:", ...)\nprint("Điểm thưởng:", ...)\nprint("Thành viên VIP:", ...)\nprint(type(...), type(...), type(...), type(...))',
    ],
    astRules: {
      mustUseNodes: ['Assign', 'Call'],
      forbidHardcodedOutput: false,
    },
    testCases: [
      {
        id: 'tc-01-str-var',
        descriptionVi: 'Khai báo đúng biến ten_khach kiểu str và in tên khách hàng',
        isHidden: false,
        expectedStdoutContains: ['Khách hàng: Nguyễn Minh Anh'],
        pythonAssertCode: `assert "ten_khach" in ns, "Cần tạo biến có tên chính xác là ten_khach."
assert isinstance(ns["ten_khach"], str) and ns["ten_khach"] == "Nguyễn Minh Anh", 'Biến ten_khach phải mang kiểu str với giá trị "Nguyễn Minh Anh".'`,
      },
      {
        id: 'tc-02-int-reassignment',
        descriptionVi: 'Khởi tạo so_ly_tich_luy = 4 rồi gán lại nhãn thành 5 (kiểu int)',
        isHidden: false,
        expectedStdoutContains: ['Số ly tích lũy: 5'],
        pythonAssertCode: `tree = ast.parse(user_source)
assigns_to_so_ly = [
    node for node in ast.walk(tree)
    if isinstance(node, ast.Assign)
    and any(isinstance(t, ast.Name) and t.id == "so_ly_tich_luy" for t in node.targets)
]
assert "so_ly_tich_luy" in ns and type(ns["so_ly_tich_luy"]) is int and ns["so_ly_tich_luy"] == 5, "Biến so_ly_tich_luy phải có kiểu int và giá trị cuối cùng bằng 5."
assert len(assigns_to_so_ly) >= 2, "Hãy gán biến so_ly_tich_luy = 4 trước, sau đó gán lại so_ly_tich_luy = 5 ở dòng tiếp theo."`,
      },
      {
        id: 'tc-03-float-var',
        descriptionVi: 'Khai báo đúng biến diem_thuong kiểu float (12.5) và in điểm thưởng',
        isHidden: false,
        expectedStdoutContains: ['Điểm thưởng: 12.5'],
        pythonAssertCode: `assert "diem_thuong" in ns, "Cần tạo biến có tên chính xác là diem_thuong."
assert isinstance(ns["diem_thuong"], float) and ns["diem_thuong"] == 12.5, "Biến diem_thuong phải có kiểu float với giá trị 12.5."`,
      },
      {
        id: 'tc-04-bool-var',
        descriptionVi: 'Khai báo đúng biến la_thanh_vien_vip kiểu bool (True) và in trạng thái VIP',
        isHidden: false,
        expectedStdoutContains: ['Thành viên VIP: True'],
        pythonAssertCode: `assert "la_thanh_vien_vip" in ns, "Cần tạo biến có tên chính xác là la_thanh_vien_vip."
assert type(ns["la_thanh_vien_vip"]) is bool and ns["la_thanh_vien_vip"] is True, 'Biến la_thanh_vien_vip phải có kiểu bool (True), không đặt trong dấu ngoặc kép.'`,
      },
      {
        id: 'tc-05-type-inspection',
        descriptionVi: 'Sử dụng hàm type() để in đủ 4 kiểu dữ liệu lõi trên dòng thứ 5',
        isHidden: true,
        expectedStdoutContains: [
          "<class 'str'> <class 'int'> <class 'float'> <class 'bool'>",
        ],
        pythonAssertCode: `tree = ast.parse(user_source)
type_calls = [
    node for node in ast.walk(tree)
    if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id == "type"
]
assert len(type_calls) >= 4, "Cần gọi hàm type() cho cả 4 biến ở dòng print() cuối cùng."`,
      },
    ],
    guidedSteps: [
      {
        id: 'm01-l02-step-1',
        titleVi: 'Khai báo biến chuỗi ten_khach (str)',
        instructionVi:
          'Tạo biến `ten_khach` mang giá trị chuỗi `"Nguyễn Minh Anh"`. Chuỗi văn bản luôn đặt trong dấu ngoặc kép.',
        syntaxTipVi: 'Cú pháp gán biến: `ten_bien = "Giá trị chuỗi"`',
        focusMarker: '# Bước 1: Tạo biến ten_khach',
        starterCode: `# Thẻ thành viên Tiệm Trà Chanh Phố Cổ\n# Bước 1: Tạo biến ten_khach\n`,
        hintVi: 'Gõ: `ten_khach = "Nguyễn Minh Anh"`.',
        solutionSnippet: `ten_khach = "Nguyễn Minh Anh"\n`,
        testCases: [
          {
            id: 'gs-l02-1',
            descriptionVi: 'Biến ten_khach mang kiểu str "Nguyễn Minh Anh"',
            isHidden: false,
            pythonAssertCode: `assert "ten_khach" in ns and isinstance(ns["ten_khach"], str) and ns["ten_khach"] == "Nguyễn Minh Anh", 'Cần gán ten_khach = "Nguyễn Minh Anh".'`,
          },
        ],
      },
      {
        id: 'm01-l02-step-2',
        titleVi: 'Khởi tạo và gán lại biến int (so_ly_tich_luy)',
        instructionVi:
          'Khai báo `so_ly_tich_luy = 4`, sau đó ở dòng tiếp theo gán lại nhãn sang giá trị mới `so_ly_tich_luy = 5`.',
        syntaxTipVi: 'Gán lại nhãn: viết tên biến cũ kèm `=` và giá trị mới ở dòng sau.',
        focusMarker: '# Bước 2: Gán so_ly_tich_luy = 4 rồi gán lại = 5',
        scaffoldAppendCode: `# Bước 2: Gán so_ly_tich_luy = 4 rồi gán lại = 5\n`,
        hintVi: 'Viết 2 dòng liên tiếp:\n`so_ly_tich_luy = 4`\n`so_ly_tich_luy = 5`',
        solutionSnippet: `ten_khach = "Nguyễn Minh Anh"\nso_ly_tich_luy = 4\nso_ly_tich_luy = 5\n`,
        testCases: [
          {
            id: 'gs-l02-2',
            descriptionVi: 'Gán 2 lần để so_ly_tich_luy kết thúc bằng int 5',
            isHidden: false,
            pythonAssertCode: `import ast\ntree = ast.parse(user_source)\nassigns = [n for n in ast.walk(tree) if isinstance(n, ast.Assign) and any(isinstance(t, ast.Name) and t.id == "so_ly_tich_luy" for t in n.targets)]\nassert type(ns.get("so_ly_tich_luy")) is int and ns.get("so_ly_tich_luy") == 5 and len(assigns) >= 2, "Hãy gán so_ly_tich_luy = 4 rồi gán lại thành 5."`,
          },
        ],
      },
      {
        id: 'm01-l02-step-3',
        titleVi: 'Khai báo biến số thực diem_thuong (float)',
        instructionVi:
          'Tạo biến `diem_thuong` có giá trị số thực `12.5` (dùng dấu chấm thập phân `.`, không có dấu ngoặc kép).',
        syntaxTipVi: 'Cú pháp số thực: `diem = 12.5`',
        focusMarker: '# Bước 3: Tạo biến diem_thuong = 12.5',
        scaffoldAppendCode: `# Bước 3: Tạo biến diem_thuong = 12.5\n`,
        hintVi: 'Gõ: `diem_thuong = 12.5`.',
        solutionSnippet: `ten_khach = "Nguyễn Minh Anh"\nso_ly_tich_luy = 4\nso_ly_tich_luy = 5\ndiem_thuong = 12.5\n`,
        testCases: [
          {
            id: 'gs-l02-3',
            descriptionVi: 'Biến diem_thuong mang kiểu float 12.5',
            isHidden: false,
            pythonAssertCode: `assert isinstance(ns.get("diem_thuong"), float) and ns.get("diem_thuong") == 12.5, "Cần gán diem_thuong = 12.5 (kiểu float)."`,
          },
        ],
      },
      {
        id: 'm01-l02-step-4',
        titleVi: 'Khai báo biến logic la_thanh_vien_vip (bool)',
        instructionVi:
          'Tạo biến `la_thanh_vien_vip` mang giá trị `True` (viết hoa chữ `T`, không đặt trong dấu ngoặc kép).',
        syntaxTipVi: 'Cú pháp bool: `la_vip = True` hoặc `False`',
        focusMarker: '# Bước 4: Tạo biến la_thanh_vien_vip = True',
        scaffoldAppendCode: `# Bước 4: Tạo biến la_thanh_vien_vip = True\n`,
        hintVi: 'Gõ: `la_thanh_vien_vip = True`.',
        solutionSnippet: `ten_khach = "Nguyễn Minh Anh"\nso_ly_tich_luy = 4\nso_ly_tich_luy = 5\ndiem_thuong = 12.5\nla_thanh_vien_vip = True\n`,
        testCases: [
          {
            id: 'gs-l02-4',
            descriptionVi: 'Biến la_thanh_vien_vip mang kiểu bool True',
            isHidden: false,
            pythonAssertCode: `assert type(ns.get("la_thanh_vien_vip")) is bool and ns.get("la_thanh_vien_vip") is True, "Biến la_thanh_vien_vip phải là True (kiểu bool)."`,
          },
        ],
      },
      {
        id: 'm01-l02-step-5',
        titleVi: 'In thông tin thẻ & kiểm tra type()',
        instructionVi:
          'In lần lượt 4 dòng thông tin (`Khách hàng:`, `Số ly tích lũy:`, `Điểm thưởng:`, `Thành viên VIP:`) rồi thêm dòng cuối `print(type(ten_khach), type(so_ly_tich_luy), type(diem_thuong), type(la_thanh_vien_vip))`.',
        syntaxTipVi: 'Cú pháp: `print("Nhãn:", bien)` và `print(type(a), type(b), ...)`',
        focusMarker: '# Bước 5: In 4 dòng thông tin và dòng type()',
        scaffoldAppendCode: `# Bước 5: In 4 dòng thông tin và dòng type()\n`,
        hintVi: 'Viết 5 lệnh `print()` in từng biến rồi gọi `type()` cho cả 4 biến trên cùng một dòng.',
        solutionSnippet: `ten_khach = "Nguyễn Minh Anh"\nso_ly_tich_luy = 4\nso_ly_tich_luy = 5\ndiem_thuong = 12.5\nla_thanh_vien_vip = True\nprint("Khách hàng:", ten_khach)\nprint("Số ly tích lũy:", so_ly_tich_luy)\nprint("Điểm thưởng:", diem_thuong)\nprint("Thành viên VIP:", la_thanh_vien_vip)\nprint(type(ten_khach), type(so_ly_tich_luy), type(diem_thuong), type(la_thanh_vien_vip))\n`,
        astRules: { mustUseNodes: ['Assign', 'Call'] },
        testCases: [
          {
            id: 'gs-l02-5',
            descriptionVi: 'In đủ 5 dòng thông tin & kiểu dữ liệu lõi',
            isHidden: false,
            expectedStdoutContains: [
              'Khách hàng: Nguyễn Minh Anh',
              'Số ly tích lũy: 5',
              'Điểm thưởng: 12.5',
              'Thành viên VIP: True',
              "<class 'str'> <class 'int'> <class 'float'> <class 'bool'>",
            ],
          },
        ],
      },
    ],
  },
};

export default m01L02VariablesTypes;
