import type { LessonSpec } from '../../../types/lesson';

export const m01L03TypeCasting: LessonSpec = {
  id: 'm01-l03-type-casting',
  moduleId: 'm01-basics',
  order: 3,
  titleVi: 'Ép kiểu dữ liệu (Type Casting) & nhận diện lỗi ValueError',
  broCodeRef: {
    chapter: 3,
    topic: 'Type casting in Python',
  },
  estimatedMinutes: 12,
  runtimeRequirements: ['core'],
  learningObjectives: [
    'Sử dụng 4 hàm int(), float(), str(), bool() để chuyển đổi tường minh giữa các kiểu dữ liệu.',
    'Hiểu quy tắc cắt bỏ phần thập phân khi ép từ float sang int() và quy tắc giá trị rỗng khi ép sang bool().',
    'Nhận diện nguyên nhân gây lỗi ValueError khi ép chuỗi sang số và cách xử lý chuỗi số thực qua bước trung gian float().',
  ],
  conceptMarkdownVi: `### 1. Vì sao cần Ép kiểu (Type Casting)?

Dữ liệu đọc từ biểu mẫu web hay bàn phím luôn ở dạng **chuỗi (\`str\`)**. Nếu bạn cộng hai chuỗi \`"25000" + "5000"\`, Python sẽ nối đuôi thành \`"250005000"\` thay vì ra \`30000\`. Để tính toán đúng, ta phải **ép kiểu tường minh**:

- **\`int(x)\`:** Chuyển sang số nguyên. Nếu \`x\` là số thực như \`39.9\`, \`int(39.9)\` sẽ **cắt bỏ phần thập phân** còn \`39\` (không làm tròn lên).
- **\`float(x)\`:** Chuyển sang số thực (ví dụ: \`float("18.5")\` thành \`18.5\`, \`float(10)\` thành \`10.0\`).
- **\`str(x)\`:** Chuyển số hoặc giá trị logic sang chuỗi để ghép văn bản bằng dấu \`+\`.
- **\`bool(x)\`:** Số \`0\`, \`0.0\` và chuỗi rỗng \`""\` trở thành \`False\`; mọi giá trị khác (kể cả chuỗi \`"0"\` hay \`"False"\`) đều trở thành \`True\`.

### 2. Nhận diện và phòng tránh lỗi \`ValueError\`
Hàm \`int()\` chỉ nhận chuỗi chứa các chữ số nguyên thuần túy. Nếu truyền chuỗi có chữ cái (\`int("45k")\`) hoặc chuỗi chứa dấu chấm thập phân (\`int("15.8")\`), Python sẽ báo lỗi **\`ValueError\`**.

> **Mẹo xử lý:** Khi gặp chuỗi số thập phân như \`"15.8"\`, hãy ép sang \`float()\` trước rồi mới bọc \`int()\` bên ngoài: \`int(float("15.8"))\` $\\rightarrow$ \`15\`.

\`\`\`python
gia_mon_str = "35000"
giam_gia_str = "4500.75"
ghi_chu_str = ""

gia_mon = int(gia_mon_str)
giam_gia = int(float(giam_gia_str))
thanh_toan = gia_mon - giam_gia

print("Cần trả: " + str(thanh_toan) + "đ")
print("Có ghi chú:", bool(ghi_chu_str))
\`\`\``,
  predictQuiz: {
    code: `gia_chuoi = "29.9"
gia_nguyen = int(float(gia_chuoi))
kiem_tra = bool("0")
print(gia_nguyen, kiem_tra)`,
    options: [
      '30 False',
      '29 True',
      '29 False',
      'ValueError',
    ],
    correctIndex: 1,
    explanationVi:
      'float("29.9") chuyển chuỗi thành số thực 29.9, sau đó int(29.9) cắt bỏ phần lẻ còn 29 (nếu gọi thẳng int("29.9") mới bị lỗi ValueError). Hàm bool("0") trả về True vì "0" là chuỗi có 1 ký tự (không rỗng), chỉ chuỗi rỗng "" mới trả về False.',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các dòng mã sau để chuyển đổi dữ liệu chuỗi thô từ trạm khí tượng Đà Lạt sang đúng kiểu số, lấy phần nguyên của nhiệt độ và in báo cáo.',
    blocks: [
      'nhiet_do_tho = "18.7"',
      'do_am_tho = "85"',
      'nhiet_do_thuc = float(nhiet_do_tho)',
      'nhiet_do_nguyen = int(nhiet_do_thuc)',
      'do_am = int(do_am_tho)',
      'print("Nhiệt độ nguyên:", nhiet_do_nguyen, "- Độ ẩm:", str(do_am) + "%")',
    ],
    distractors: [],
  },
  codingChallenge: {
    promptVi: `Biểu mẫu đặt sách trực tuyến của **Nhà Sách Phương Nam** gửi về 4 biến chuỗi thô:
- \`gia_bia_str = "85000"\`
- \`so_luong_str = "2"\`
- \`giam_gia_str = "15500.75"\` *(chuỗi chứa phần thập phân — gọi thẳng \`int()\` sẽ gây \`ValueError\`)*
- \`ghi_chu_str = ""\` *(chuỗi rỗng)*

Hãy hoàn thiện chương trình theo 5 bước sau:
1. Ép kiểu \`gia_bia_str\` và \`so_luong_str\` sang số nguyên \`int\`, lưu vào hai biến \`gia_bia\` và \`so_luong\`.
2. Chuyển \`giam_gia_str\` qua \`float()\` rồi ép tiếp sang \`int()\` để cắt bỏ phần lẻ mà không bị lỗi \`ValueError\`, lưu vào biến \`giam_gia_nguyen\`.
3. Tính \`tong_thanh_toan = gia_bia * so_luong - giam_gia_nguyen\`.
4. Ép kiểu \`ghi_chu_str\` sang \`bool()\`, lưu vào biến \`co_ghi_chu\`.
5. In ra đúng 3 dòng:
   - Dòng 1: Dùng \`str()\` ghép chuỗi bằng toán tử \`+\` để in \`Mã giảm đã áp dụng: 15500đ\`.
   - Dòng 2: In \`Tổng thanh toán:\` kèm biến \`tong_thanh_toan\` (\`Tổng thanh toán: 154500\`).
   - Dòng 3: In \`Có ghi chú giao hàng:\` kèm biến \`co_ghi_chu\` (\`Có ghi chú giao hàng: False\`).`,
    starterFiles: {
      'main.py': `# Dữ liệu thô từ biểu mẫu Nhà Sách Phương Nam
gia_bia_str = "85000"
so_luong_str = "2"
giam_gia_str = "15500.75"
ghi_chu_str = ""

# TODO 1: Ép kiểu gia_bia_str và so_luong_str sang int

# TODO 2: Ép giam_gia_str qua float() rồi sang int() lưu vào giam_gia_nguyen

# TODO 3: Tính tong_thanh_toan = gia_bia * so_luong - giam_gia_nguyen

# TODO 4: Ép ghi_chu_str sang bool() lưu vào co_ghi_chu

# TODO 5: In 3 dòng kết quả theo yêu cầu đề bài
`,
    },
    solutionCode: `# Dữ liệu thô từ biểu mẫu Nhà Sách Phương Nam
gia_bia_str = "85000"
so_luong_str = "2"
giam_gia_str = "15500.75"
ghi_chu_str = ""

gia_bia = int(gia_bia_str)
so_luong = int(so_luong_str)
giam_gia_nguyen = int(float(giam_gia_str))
tong_thanh_toan = gia_bia * so_luong - giam_gia_nguyen
co_ghi_chu = bool(ghi_chu_str)

print("Mã giảm đã áp dụng: " + str(giam_gia_nguyen) + "đ")
print("Tổng thanh toán:", tong_thanh_toan)
print("Có ghi chú giao hàng:", co_ghi_chu)
`,
    progressiveHintsVi: [
      'Vì giam_gia_str = "15500.75" có dấu chấm thập phân, bạn không thể gọi int(giam_gia_str) trực tiếp (sẽ gặp lỗi ValueError). Hãy đổi nó sang số thực bằng float() trước rồi mới dùng int().',
      'Khi ghép một số nguyên vào giữa hai chuỗi bằng dấu +, bạn cần bọc biến số trong hàm str(ten_bien), ví dụ: "Mã giảm đã áp dụng: " + str(giam_gia_nguyen) + "đ".',
      'Khung điền khuyết tham khảo:\ngia_bia = int(...)\nso_luong = int(...)\ngiam_gia_nguyen = int(float(...))\ntong_thanh_toan = gia_bia * so_luong - ...\nco_ghi_chu = bool(...)\n\nprint("Mã giảm đã áp dụng: " + str(...) + "đ")\nprint("Tổng thanh toán:", ...)\nprint("Có ghi chú giao hàng:", ...)',
    ],
    astRules: {
      mustUseNodes: ['Assign', 'Call', 'BinOp'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-int-cast',
        descriptionVi: 'Ép kiểu thành công gia_bia và so_luong sang kiểu số nguyên int',
        isHidden: false,
        expectedStdoutContains: ['Tổng thanh toán: 154500'],
        pythonAssertCode: `assert "gia_bia" in ns and type(ns["gia_bia"]) is int and ns["gia_bia"] == 85000, "Biến gia_bia phải được ép kiểu sang int (85000)."
assert "so_luong" in ns and type(ns["so_luong"]) is int and ns["so_luong"] == 2, "Biến so_luong phải được ép kiểu sang int (2)."`,
      },
      {
        id: 'tc-02-avoid-valueerror',
        descriptionVi: 'Xử lý chuỗi số thực "15500.75" qua float() rồi sang int() và ghép chuỗi bằng str()',
        isHidden: false,
        expectedStdoutContains: ['Mã giảm đã áp dụng: 15500đ'],
        pythonAssertCode: `assert "giam_gia_nguyen" in ns and type(ns["giam_gia_nguyen"]) is int and ns["giam_gia_nguyen"] == 15500, "Biến giam_gia_nguyen phải có kiểu int và giá trị 15500."`,
      },
      {
        id: 'tc-03-computed-total',
        descriptionVi: 'Tính đúng tổng thanh toán 154500 bằng biểu thức số học (không gõ cứng)',
        isHidden: false,
        expectedStdoutContains: ['Tổng thanh toán: 154500'],
        pythonAssertCode: `tree = ast.parse(user_source)
has_hardcoded_154500 = any(
    isinstance(node, ast.Constant) and (node.value == 154500 or (isinstance(node.value, str) and "154500" in node.value))
    for node in ast.walk(tree)
)
assert "tong_thanh_toan" in ns and ns["tong_thanh_toan"] == 154500 and not has_hardcoded_154500, "Hãy tính tong_thanh_toan bằng công thức gia_bia * so_luong - giam_gia_nguyen thay vì gõ cứng 154500."`,
      },
      {
        id: 'tc-04-bool-empty-string',
        descriptionVi: 'Kiểm tra trường hợp biên ép chuỗi rỗng "" sang bool() trả về False',
        isHidden: false,
        expectedStdoutContains: ['Có ghi chú giao hàng: False'],
        pythonAssertCode: `assert "co_ghi_chu" in ns and type(ns["co_ghi_chu"]) is bool and ns["co_ghi_chu"] is False, "Biến co_ghi_chu phải nhận kết quả False từ bool(ghi_chu_str)."`,
      },
      {
        id: 'tc-05-all-cast-functions',
        descriptionVi: 'Sử dụng đầy đủ cả 4 hàm ép kiểu int(), float(), str(), bool() trong mã nguồn',
        isHidden: true,
        expectedStdoutContains: [
          'Mã giảm đã áp dụng: 15500đ',
          'Tổng thanh toán: 154500',
          'Có ghi chú giao hàng: False',
        ],
        pythonAssertCode: `tree = ast.parse(user_source)
called_names = {
    node.func.id
    for node in ast.walk(tree)
    if isinstance(node, ast.Call) and isinstance(node.func, ast.Name)
}
missing = {"int", "float", "str", "bool"} - called_names
assert not missing, f"Mã nguồn cần sử dụng đủ 4 hàm ép kiểu (còn thiếu: {', '.join(sorted(missing))})."`,
      },
    ],
    guidedSteps: [
      {
        id: 'm01-l03-step-1',
        titleVi: 'Ép chuỗi số nguyên bằng int()',
        instructionVi:
          'Từ `gia_bia_str` và `so_luong_str` có sẵn, hãy ép kiểu sang số nguyên `int` và lưu vào hai biến `gia_bia` và `so_luong`.',
        syntaxTipVi: 'Cú pháp: `so = int(chuoi_so)`',
        focusMarker: '# Bước 1: Ép kiểu gia_bia và so_luong sang int',
        starterCode: `# Dữ liệu thô từ biểu mẫu Nhà Sách Phương Nam\ngia_bia_str = "85000"\nso_luong_str = "2"\ngiam_gia_str = "15500.75"\nghi_chu_str = ""\n\n# Bước 1: Ép kiểu gia_bia và so_luong sang int\n`,
        hintVi: 'Viết:\n`gia_bia = int(gia_bia_str)`\n`so_luong = int(so_luong_str)`',
        solutionSnippet: `gia_bia_str = "85000"\nso_luong_str = "2"\ngiam_gia_str = "15500.75"\nghi_chu_str = ""\ngia_bia = int(gia_bia_str)\nso_luong = int(so_luong_str)\n`,
        testCases: [
          {
            id: 'gs-l03-1',
            descriptionVi: 'Ép kiểu thành công gia_bia (85000) và so_luong (2)',
            isHidden: false,
            pythonAssertCode: `assert type(ns.get("gia_bia")) is int and ns.get("gia_bia") == 85000 and type(ns.get("so_luong")) is int and ns.get("so_luong") == 2, "Hãy dùng int() để tạo gia_bia và so_luong."`,
          },
        ],
      },
      {
        id: 'm01-l03-step-2',
        titleVi: 'Tránh ValueError bằng int(float(...))',
        instructionVi:
          'Chuỗi `giam_gia_str = "15500.75"` có dấu chấm thập phân nên gọi thẳng `int()` sẽ lỗi. Bọc `float(giam_gia_str)` rồi mới bọc `int()` bên ngoài để gán vào `giam_gia_nguyen`.',
        syntaxTipVi: 'Mẹo: `int(float("15500.75"))` sẽ cắt phần lẻ còn `15500`.',
        focusMarker: '# Bước 2: Ép giam_gia_str qua float() rồi sang int()',
        scaffoldAppendCode: `# Bước 2: Ép giam_gia_str qua float() rồi sang int()\n`,
        hintVi: 'Gõ: `giam_gia_nguyen = int(float(giam_gia_str))`.',
        solutionSnippet: `gia_bia_str = "85000"\nso_luong_str = "2"\ngiam_gia_str = "15500.75"\nghi_chu_str = ""\ngia_bia = int(gia_bia_str)\nso_luong = int(so_luong_str)\ngiam_gia_nguyen = int(float(giam_gia_str))\n`,
        testCases: [
          {
            id: 'gs-l03-2',
            descriptionVi: 'Biến giam_gia_nguyen có giá trị nguyên 15500',
            isHidden: false,
            pythonAssertCode: `assert type(ns.get("giam_gia_nguyen")) is int and ns.get("giam_gia_nguyen") == 15500, "Hãy dùng int(float(giam_gia_str)) để lấy 15500."`,
          },
        ],
      },
      {
        id: 'm01-l03-step-3',
        titleVi: 'Tính tổng tiền thanh toán',
        instructionVi:
          'Tính số tiền cần trả theo công thức `tong_thanh_toan = gia_bia * so_luong - giam_gia_nguyen`.',
        syntaxTipVi: 'Thứ tự ưu tiên: nhân `*` chạy trước trừ `-`.',
        focusMarker: '# Bước 3: Tính tong_thanh_toan',
        scaffoldAppendCode: `# Bước 3: Tính tong_thanh_toan\n`,
        hintVi: 'Gõ: `tong_thanh_toan = gia_bia * so_luong - giam_gia_nguyen`.',
        solutionSnippet: `gia_bia_str = "85000"\nso_luong_str = "2"\ngiam_gia_str = "15500.75"\nghi_chu_str = ""\ngia_bia = int(gia_bia_str)\nso_luong = int(so_luong_str)\ngiam_gia_nguyen = int(float(giam_gia_str))\ntong_thanh_toan = gia_bia * so_luong - giam_gia_nguyen\n`,
        astRules: { mustUseNodes: ['Assign', 'Call', 'BinOp'] },
        testCases: [
          {
            id: 'gs-l03-3',
            descriptionVi: 'Biến tong_thanh_toan bằng 154500',
            isHidden: false,
            pythonAssertCode: `assert ns.get("tong_thanh_toan") == 154500, "Biến tong_thanh_toan phải bằng 154500."`,
          },
        ],
      },
      {
        id: 'm01-l03-step-4',
        titleVi: 'Kiểm tra chuỗi rỗng bằng bool()',
        instructionVi:
          'Ép kiểu `ghi_chu_str` sang kiểu logic bằng `bool()` và lưu vào biến `co_ghi_chu`. Chuỗi rỗng `""` sẽ cho kết quả `False`.',
        syntaxTipVi: 'Cú pháp: `co_gia_tri = bool(chuoi)`',
        focusMarker: '# Bước 4: Ép ghi_chu_str sang bool() vào co_ghi_chu',
        scaffoldAppendCode: `# Bước 4: Ép ghi_chu_str sang bool() vào co_ghi_chu\n`,
        hintVi: 'Gõ: `co_ghi_chu = bool(ghi_chu_str)`.',
        solutionSnippet: `gia_bia_str = "85000"\nso_luong_str = "2"\ngiam_gia_str = "15500.75"\nghi_chu_str = ""\ngia_bia = int(gia_bia_str)\nso_luong = int(so_luong_str)\ngiam_gia_nguyen = int(float(giam_gia_str))\ntong_thanh_toan = gia_bia * so_luong - giam_gia_nguyen\nco_ghi_chu = bool(ghi_chu_str)\n`,
        testCases: [
          {
            id: 'gs-l03-4',
            descriptionVi: 'Biến co_ghi_chu nhận False từ bool("")',
            isHidden: false,
            pythonAssertCode: `assert type(ns.get("co_ghi_chu")) is bool and ns.get("co_ghi_chu") is False, "Cần gán co_ghi_chu = bool(ghi_chu_str)."`,
          },
        ],
      },
      {
        id: 'm01-l03-step-5',
        titleVi: 'Ghép chuỗi str() và in 3 dòng hóa đơn',
        instructionVi:
          'Dùng `str(giam_gia_nguyen)` ghép bằng dấu `+` để in `"Mã giảm đã áp dụng: 15500đ"`, rồi in thêm `"Tổng thanh toán:"` (`154500`) và `"Có ghi chú giao hàng:"` (`False`).',
        syntaxTipVi: 'Ghép chuỗi: `print("Nhãn: " + str(so) + "đ")`',
        focusMarker: '# Bước 5: In 3 dòng kết quả',
        scaffoldAppendCode: `# Bước 5: In 3 dòng kết quả\n`,
        hintVi: 'Viết:\n`print("Mã giảm đã áp dụng: " + str(giam_gia_nguyen) + "đ")`\n`print("Tổng thanh toán:", tong_thanh_toan)`\n`print("Có ghi chú giao hàng:", co_ghi_chu)`',
        solutionSnippet: `gia_bia_str = "85000"\nso_luong_str = "2"\ngiam_gia_str = "15500.75"\nghi_chu_str = ""\ngia_bia = int(gia_bia_str)\nso_luong = int(so_luong_str)\ngiam_gia_nguyen = int(float(giam_gia_str))\ntong_thanh_toan = gia_bia * so_luong - giam_gia_nguyen\nco_ghi_chu = bool(ghi_chu_str)\nprint("Mã giảm đã áp dụng: " + str(giam_gia_nguyen) + "đ")\nprint("Tổng thanh toán:", tong_thanh_toan)\nprint("Có ghi chú giao hàng:", co_ghi_chu)\n`,
        astRules: { mustUseNodes: ['Assign', 'Call', 'BinOp'] },
        testCases: [
          {
            id: 'gs-l03-5',
            descriptionVi: 'In đủ 3 dòng hóa đơn chuẩn dùng đủ int/float/str/bool',
            isHidden: false,
            expectedStdoutContains: [
              'Mã giảm đã áp dụng: 15500đ',
              'Tổng thanh toán: 154500',
              'Có ghi chú giao hàng: False',
            ],
          },
        ],
      },
    ],
  },
};

export default m01L03TypeCasting;
