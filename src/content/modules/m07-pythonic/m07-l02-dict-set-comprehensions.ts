import type { LessonSpec } from '../../../types/lesson';

export const m07L02DictSetComprehensions: LessonSpec = {
  id: 'm07-l02-dict-set-comprehensions',
  moduleId: 'm07-pythonic',
  order: 2,
  titleVi: 'Dict & Set Comprehensions — Biến đổi từ điển và lọc trùng tinh gọn',
  broCodeRef: {
    chapter: 37,
    topic: 'Dictionary and Set comprehensions in Python',
  },
  estimatedMinutes: 15,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Sử dụng Dict Comprehension {k_moi: v_moi for k, v in d.items() if ...} để biến đổi hoặc lọc từ điển trên 1 dòng.',
    'Sử dụng Set Comprehension {bieu_thuc for x in ds if ...} để vừa biến đổi vừa tự động khử trùng lặp.',
    'Phân biệt rõ cú pháp Dict Comprehension (có dấu hai chấm k: v trong {...}) và Set Comprehension (không có dấu hai chấm trong {...}).',
  ],
  conceptMarkdownVi: `### 1. Dict Comprehension (\`{khóa: giá_trị for ...}\`)

Tương tự như List Comprehension, bạn có thể tạo nhanh một từ điển mới bằng cặp ngoặc nhọn \`{...}\` có chứa dấu hai chấm \`khóa: giá_trị\`:

\`\`\`python
gia_usd = {"Bàn phím": 20, "Chuột": 10, "Tai nghe": 35}

# Quy đổi sang VNĐ cho các món có giá >= 15 USD
gia_vnd = {ten: usd * 25000 for ten, usd in gia_usd.items() if usd >= 15}
\`\`\`

### 2. Set Comprehension (\`{biểu_thuc for ...}\`)

Nếu bên trong cặp ngoặc nhọn \`{...}\` chỉ có một biểu thức đơn (không có dấu \`: \`), Python sẽ tạo ra một **\`set\` (tập hợp không trùng lặp)**:

\`\`\`python
don_hang = ["Hà Nội", "Đà Nẵng", "hà nội", "TP.HCM", "ĐÀ NẴNG"]

# Chuẩn hóa chữ và tự động lọc bỏ tỉnh thành trùng lặp
tinh_duy_nhat = {t.title() for t in don_hang}
\`\`\``,
  predictQuiz: {
    code: `diem = {"An": 7, "Bình": 9, "Chi": 8}
gioi = {ten: d + 1 for ten, d in diem.items() if d >= 8}
print(gioi)`,
    options: [
      "{'Bình': 10, 'Chi': 9}",
      "{'An': 8, 'Bình': 10, 'Chi': 9}",
      "[10, 9]",
      "{'Bình': 9, 'Chi': 8}",
    ],
    correctIndex: 0,
    explanationVi:
      'Điều kiện if d >= 8 giữ lại 2 học sinh "Bình" (9) và "Chi" (8). Biểu thức ten: d + 1 cộng thêm 1 điểm thưởng cho mỗi người nên tạo ra từ điển {\'Bình\': 10, \'Chi\': 9}.',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết biểu thức ten: gia + phu_phi để tạo bảng giá giao hàng bằng Dict Comprehension.',
    blocks: [
      'menu_goc = {"Phở bò": 45000, "Bún chả": 40000, "Quẩy": 5000}',
      'phu_phi = int(input())',
      'menu_ship = {ten: gia + phu_phi for ten, gia in menu_goc.items() if gia >= 20000}',
      'print(f"Thực đơn giao hàng: {menu_ship}")',
    ],
    distractors: [],
    fadedBlanks: {
      2: '{ten: gia + phu_phi for ten, gia in menu_goc.items() if gia >= 20000}',
    },
  },
  codingChallenge: {
    promptVi: `Hệ thống quản lý kho của **Cửa Hàng Nông Sản Đà Lạt** có sẵn bảng tồn kho (kg) và danh sách mã vùng nhập hàng:
\`\`\`python
ton_kho = {"Dâu tây": 12, "Bơ sáp": 45, "Atiso": 8, "Hồng giòn": 30}
ma_vung_nhap = ["  dl-01 ", "DL-02", "dl-01", "  DL-03 "]
\`\`\`

Đọc mức tồn kho tối thiểu \`nguong_ton = int(input())\`. Hãy bắt buộc sử dụng **Dict Comprehension** và **Set Comprehension** để thực hiện 3 bước:
1. Dùng **Dict Comprehension** tạo từ điển \`kho_du_hang\` chỉ giữ lại các mặt hàng \`ten: so_kg\` trong \`ton_kho.items()\` có \`so_kg >= nguong_ton\`.
2. Dùng **Set Comprehension** tạo tập hợp \`vung_chuan_hoa\` bằng cách gọi \`m.strip().upper()\` cho mỗi mã \`m\` trong \`ma_vung_nhap\` (tự động loại bỏ mã trùng).
3. Dùng \`f-string\` in ra đúng 2 dòng:
   - Dòng 1: \`Mặt hàng đủ tồn kho (>= <nguong_ton> kg): <kho_du_hang>\`
   - Dòng 2: \`Số mã vùng duy nhất: <len(vung_chuan_hoa)> -> <sorted(vung_chuan_hoa)>\``,
    starterFiles: {
      'main.py': `# Ứng dụng Dict Comprehension & Set Comprehension
ton_kho = {"Dâu tây": 12, "Bơ sáp": 45, "Atiso": 8, "Hồng giòn": 30}
ma_vung_nhap = ["  dl-01 ", "DL-02", "dl-01", "  DL-03 "]
nguong_ton = int(input())

# TODO 1: Dùng Dict Comprehension tạo kho_du_hang (so_kg >= nguong_ton)

# TODO 2: Dùng Set Comprehension tạo vung_chuan_hoa (m.strip().upper())

# TODO 3: In 2 dòng kết quả theo định dạng đề bài
`,
    },
    solutionCode: `# Ứng dụng Dict Comprehension & Set Comprehension
ton_kho = {"Dâu tây": 12, "Bơ sáp": 45, "Atiso": 8, "Hồng giòn": 30}
ma_vung_nhap = ["  dl-01 ", "DL-02", "dl-01", "  DL-03 "]
nguong_ton = int(input())

kho_du_hang = {
    ten: so_kg for ten, so_kg in ton_kho.items() if so_kg >= nguong_ton
}
vung_chuan_hoa = {m.strip().upper() for m in ma_vung_nhap}

print(f"Mặt hàng đủ tồn kho (>= {nguong_ton} kg): {kho_du_hang}")
print(
    f"Số mã vùng duy nhất: {len(vung_chuan_hoa)} -> {sorted(vung_chuan_hoa)}"
)
`,
    progressiveHintsVi: [
      'Cú pháp Dict Comprehension: kho_du_hang = {ten: so_kg for ten, so_kg in ton_kho.items() if so_kg >= nguong_ton}.',
      'Cú pháp Set Comprehension: vung_chuan_hoa = {m.strip().upper() for m in ma_vung_nhap}. Khi in dùng sorted(vung_chuan_hoa) để thứ tự các mã vùng luôn cố định theo bảng chữ cái.',
      'Khung điền khuyết tham khảo:\nton_kho = {"Dâu tây": 12, "Bơ sáp": 45, "Atiso": 8, "Hồng giòn": 30}\nma_vung_nhap = ["  dl-01 ", "DL-02", "dl-01", "  DL-03 "]\nnguong_ton = int(input())\n\nkho_du_hang = {ten: so_kg for ten, so_kg in ton_kho.items() if so_kg >= ...}\nvung_chuan_hoa = {m.strip().upper() for m in ...}\n\nprint(f"Mặt hàng đủ tồn kho (>= {nguong_ton} kg): {kho_du_hang}")\nprint(f"Số mã vùng duy nhất: {len(vung_chuan_hoa)} -> {sorted(vung_chuan_hoa)}")',
    ],
    astRules: {
      mustUseNodes: ['Assign', 'Call', 'DictComp', 'SetComp', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-threshold-20kg',
        descriptionVi: 'Lọc đúng 2 mặt hàng >= 20 kg (Bơ sáp: 45, Hồng giòn: 30) và 3 mã vùng duy nhất',
        isHidden: false,
        stdinLines: ['20'],
        expectedStdoutContains: [
          "Mặt hàng đủ tồn kho (>= 20 kg): {'Bơ sáp': 45, 'Hồng giòn': 30}",
          "Số mã vùng duy nhất: 3 -> ['DL-01', 'DL-02', 'DL-03']",
        ],
      },
      {
        id: 'tc-02-boundary-12kg',
        descriptionVi: 'Trường hợp biên ngưỡng đúng bằng 12 kg giữ lại 3 mặt hàng (Dâu tây, Bơ sáp, Hồng giòn)',
        isHidden: false,
        stdinLines: ['12'],
        expectedStdoutContains: [
          "Mặt hàng đủ tồn kho (>= 12 kg): {'Dâu tây': 12, 'Bơ sáp': 45, 'Hồng giòn': 30}",
        ],
      },
      {
        id: 'tc-03-high-threshold-50kg-empty-dict',
        descriptionVi: 'Trường hợp biên ngưỡng 50 kg trả về từ điển rỗng {}',
        isHidden: false,
        stdinLines: ['50'],
        expectedStdoutContains: [
          'Mặt hàng đủ tồn kho (>= 50 kg): {}',
          "Số mã vùng duy nhất: 3 -> ['DL-01', 'DL-02', 'DL-03']",
        ],
      },
      {
        id: 'tc-04-zero-threshold-all-items',
        descriptionVi: 'Ngưỡng 0 kg giữ lại toàn bộ 4 mặt hàng nông sản',
        isHidden: false,
        stdinLines: ['0'],
        expectedStdoutContains: [
          "Mặt hàng đủ tồn kho (>= 0 kg): {'Dâu tây': 12, 'Bơ sáp': 45, 'Atiso': 8, 'Hồng giòn': 30}",
        ],
      },
      {
        id: 'tc-05-hidden-verify-dictcomp-setcomp-ast',
        descriptionVi: 'Kiểm tra ẩn xác thực sử dụng cả ast.DictComp và ast.SetComp',
        isHidden: true,
        stdinLines: ['30'],
        expectedStdoutContains: [
          "Mặt hàng đủ tồn kho (>= 30 kg): {'Bơ sáp': 45, 'Hồng giòn': 30}",
        ],
        pythonAssertCode: `tree = ast.parse(user_source)
has_dict_comp = any(isinstance(node, ast.DictComp) for node in ast.walk(tree))
has_set_comp = any(isinstance(node, ast.SetComp) for node in ast.walk(tree))
assert has_dict_comp and has_set_comp, "Hãy sử dụng cả Dict Comprehension và Set Comprehension."`,
      },
    ],
  },
};

export default m07L02DictSetComprehensions;
