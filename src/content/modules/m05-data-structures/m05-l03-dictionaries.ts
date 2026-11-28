import type { LessonSpec } from '../../../types/lesson';

export const m05L03Dictionaries: LessonSpec = {
  id: 'm05-l03-dictionaries',
  moduleId: 'm05-data-structures',
  order: 3,
  titleVi: 'Từ điển (dict) & Truy xuất cặp Khóa - Giá trị (Key - Value)',
  broCodeRef: {
    chapter: 25,
    topic: 'Dictionaries in Python',
  },
  estimatedMinutes: 15,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Khởi tạo từ điển dict {key: value} để ánh xạ khóa duy nhất (key) sang giá trị (value).',
    'Phân biệt truy cập trực tiếp d[key] (gây lỗi KeyError nếu thiếu khóa) và phương thức an toàn d.get(key, mac_dinh).',
    'Thêm hoặc cập nhật cặp khóa-giá trị và duyệt từ điển bằng .keys(), .values(), .items().',
  ],
  conceptMarkdownVi: `### 1. Cấu trúc Từ điển \`dict\` (\`{key: value}\`)

Từ điển lưu trữ dữ liệu theo từng cặp **\`khóa: giá_trị\`** (ví dụ: tên món ăn $\\rightarrow$ giá tiền). Trong một \`dict\`, các **khóa (\`key\`) là duy nhất** và không trùng lặp.

### 2. Tra cứu an toàn với \`.get()\` để tránh lỗi \`KeyError\`
- Nếu dùng \`menu["Bánh cuốn"]\` khi khóa \`"Bánh cuốn"\` không tồn tại, Python sẽ dừng chương trình với lỗi **\`KeyError\`**.
- Thay vào đó, hãy dùng **\`menu.get(ten_mon, 0)\`**: nếu tìm thấy khóa sẽ trả về giá trị tương ứng; nếu không thấy sẽ trả về giá trị mặc định \`0\` (hoặc \`None\`) một cách an toàn!

### 3. Cập nhật và Duyệt \`dict\`
- **Thêm / Sửa:** \`menu["Trà đào"] = 30000\`
- **Duyệt cặp khóa - giá trị:** \`for ten, gia in menu.items():\`

\`\`\`python
bang_gia = {"Phở bò": 45000, "Bún chả": 40000}
bang_gia["Trà đá"] = 5000  # Thêm món mới

mon_hoi = input()
gia_mon = bang_gia.get(mon_hoi, -1)
print(f"Giá {mon_hoi}: {gia_mon}")
\`\`\``,
  predictQuiz: {
    code: `kho_hang = {"Táo": 10, "Cam": 5}
kho_hang["Táo"] = 15
print(kho_hang.get("Táo", 0), kho_hang.get("Xoài", 0))`,
    options: [
      '10 KeyError',
      '15 0',
      '10 0',
      '15 None',
    ],
    correctIndex: 1,
    explanationVi:
      'Dòng kho_hang["Táo"] = 15 cập nhật giá trị của khóa "Táo" từ 10 lên 15. Khi gọi .get("Xoài", 0), vì khóa "Xoài" chưa có trong từ điển nên phương thức trả về giá trị mặc định là 0 thay vì báo lỗi KeyError.',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết phương thức .get(ma_mon, 0) để tra cứu giá đồ uống an toàn mà không bị lỗi KeyError.',
    blocks: [
      'menu = {"CF": 25000, "TS": 35000}',
      'ma_mon = input()',
      'gia = menu.get(ma_mon, 0)',
      'if gia > 0:',
      '    print(f"Món {ma_mon} có giá: {gia} VNĐ")',
      'else:',
      '    print("Không tìm thấy mã món!")',
    ],
    distractors: [],
    fadedBlanks: {
      2: '.get(ma_mon, 0)',
    },
  },
  codingChallenge: {
    promptVi: `Hệ thống tra cứu giá nông sản tại **Chợ Đầu Mối Thủ Đức** khởi tạo sẵn từ điển bảng giá (VNĐ/kg):
\`\`\`python
bang_gia = {
    "Xoài cát": 45000,
    "Sầu riêng": 95000,
    "Thanh long": 20000,
}
\`\`\`

Hãy hoàn thiện chương trình theo 4 bước sau:
1. Đọc 3 dòng dữ liệu từ \`input()\`:
   - \`ten_moi = input()\`: Tên loại trái cây cần thêm hoặc cập nhật giá.
   - \`gia_moi = int(input())\`: Giá tiền mới (VNĐ/kg).
   - \`mon_tra_cuu = input()\`: Tên loại trái cây khách hàng muốn hỏi giá.
2. Cập nhật hoặc thêm cặp \`bang_gia[ten_moi] = gia_moi\` vào từ điển.
3. Dùng phương thức an toàn **\`bang_gia.get(mon_tra_cuu, 0)\`** để lấy giá của \`mon_tra_cuu\` lưu vào biến \`gia_tim_thay\`.
4. Dùng \`f-string\` in ra đúng 2 dòng:
   - Dòng 1: \`Tổng số mặt hàng trong bảng giá: <len(bang_gia)>\`
   - Dòng 2:
     - Nếu \`gia_tim_thay > 0\`: In \`Giá <mon_tra_cuu>: <gia_tim_thay> VNĐ/kg\`
     - Ngược lại (\`gia_tim_thay == 0\`): In \`Mặt hàng <mon_tra_cuu> hiện chưa có báo giá\``,
    starterFiles: {
      'main.py': `# Bảng giá nông sản Chợ Đầu Mối Thủ Đức
bang_gia = {
    "Xoài cát": 45000,
    "Sầu riêng": 95000,
    "Thanh long": 20000,
}

# TODO 1: Đọc ten_moi (str), gia_moi (int) và mon_tra_cuu (str)

# TODO 2: Thêm/cập nhật bang_gia[ten_moi] = gia_moi

# TODO 3: Tra cứu gia_tim_thay = bang_gia.get(mon_tra_cuu, 0)

# TODO 4: In tổng số mặt hàng và kết quả tra cứu theo đề bài
`,
    },
    solutionCode: `# Bảng giá nông sản Chợ Đầu Mối Thủ Đức
bang_gia = {
    "Xoài cát": 45000,
    "Sầu riêng": 95000,
    "Thanh long": 20000,
}

ten_moi = input()
gia_moi = int(input())
mon_tra_cuu = input()

bang_gia[ten_moi] = gia_moi
gia_tim_thay = bang_gia.get(mon_tra_cuu, 0)

print(f"Tổng số mặt hàng trong bảng giá: {len(bang_gia)}")
if gia_tim_thay > 0:
    print(f"Giá {mon_tra_cuu}: {gia_tim_thay} VNĐ/kg")
else:
    print(f"Mặt hàng {mon_tra_cuu} hiện chưa có báo giá")
`,
    progressiveHintsVi: [
      'Để thêm hoặc cập nhật giá trong từ điển, dùng cú pháp bang_gia[ten_moi] = gia_moi. Nếu ten_moi chưa có, len(bang_gia) sẽ tăng lên 4; nếu đã có sẵn thì len(bang_gia) giữ nguyên là 3.',
      'Sử dụng bang_gia.get(mon_tra_cuu, 0) để không bị lỗi KeyError khi khách hỏi mặt hàng không có trong từ điển.',
      'Khung điền khuyết tham khảo:\nten_moi = input()\ngia_moi = int(input())\nmon_tra_cuu = input()\n\nbang_gia[...] = gia_moi\ngia_tim_thay = bang_gia.get(..., 0)\n\nprint(f"Tổng số mặt hàng trong bảng giá: {len(bang_gia)}")\nif gia_tim_thay > 0:\n    print(f"Giá {mon_tra_cuu}: {gia_tim_thay} VNĐ/kg")\nelse:\n    print(f"Mặt hàng {mon_tra_cuu} hiện chưa có báo giá")',
    ],
    astRules: {
      mustUseNodes: ['Assign', 'Call', 'Dict', 'Subscript', 'If', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-add-new-and-lookup-existing',
        descriptionVi: 'Thêm mặt hàng mới "Măng cụt" (65000) làm bảng giá tăng lên 4 món và tra cứu "Sầu riêng"',
        isHidden: false,
        stdinLines: ['Măng cụt', '65000', 'Sầu riêng'],
        expectedStdoutContains: [
          'Tổng số mặt hàng trong bảng giá: 4',
          'Giá Sầu riêng: 95000 VNĐ/kg',
        ],
      },
      {
        id: 'tc-02-overwrite-existing-key',
        descriptionVi: 'Cập nhật lại giá của khóa đã tồn tại "Xoài cát" lên 50000 (số mặt hàng vẫn là 3)',
        isHidden: false,
        stdinLines: ['Xoài cát', '50000', 'Xoài cát'],
        expectedStdoutContains: [
          'Tổng số mặt hàng trong bảng giá: 3',
          'Giá Xoài cát: 50000 VNĐ/kg',
        ],
      },
      {
        id: 'tc-03-missing-key-safe-get',
        descriptionVi: 'Trường hợp biên: tra cứu mặt hàng không tồn tại ("Dâu tây") không gây lỗi KeyError',
        isHidden: false,
        stdinLines: ['Bưởi da xanh', '40000', 'Dâu tây'],
        expectedStdoutContains: [
          'Tổng số mặt hàng trong bảng giá: 4',
          'Mặt hàng Dâu tây hiện chưa có báo giá',
        ],
      },
      {
        id: 'tc-04-lookup-newly-added-item',
        descriptionVi: 'Thêm mặt hàng mới "Vải thiều" (35000) và tra cứu ngay mặt hàng vừa thêm',
        isHidden: false,
        stdinLines: ['Vải thiều', '35000', 'Vải thiều'],
        expectedStdoutContains: [
          'Tổng số mặt hàng trong bảng giá: 4',
          'Giá Vải thiều: 35000 VNĐ/kg',
        ],
      },
      {
        id: 'tc-05-hidden-verify-dict-get-ast',
        descriptionVi: 'Kiểm tra ẩn xác thực sử dụng phương thức .get() trên từ điển',
        isHidden: true,
        stdinLines: ['Nhãn lồng', '55000', 'Nho xanh'],
        expectedStdoutContains: [
          'Tổng số mặt hàng trong bảng giá: 4',
          'Mặt hàng Nho xanh hiện chưa có báo giá',
        ],
        pythonAssertCode: `tree = ast.parse(user_source)
has_get = any(isinstance(node, ast.Attribute) and node.attr == "get" for node in ast.walk(tree))
assert has_get, "Hãy sử dụng phương thức .get() để tra cứu từ điển an toàn."`,
      },
    ],
  },
};

export default m05L03Dictionaries;
