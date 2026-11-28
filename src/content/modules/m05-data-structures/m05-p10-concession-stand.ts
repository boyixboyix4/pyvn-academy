import type { LessonSpec } from '../../../types/lesson';

export const m05P10ConcessionStand: LessonSpec = {
  id: 'm05-p10-concession-stand',
  moduleId: 'm05-data-structures',
  order: 9,
  titleVi: 'Dự án P10: Quầy đặt món rạp chiếu phim (Concession Stand)',
  broCodeRef: {
    chapter: 26,
    topic: 'Concession stand dictionary program',
  },
  estimatedMinutes: 25,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Sử dụng từ điển dict để quản lý bảng giá thực đơn và duyệt .items() để hiển thị menu.',
    'Kiểm tra món khách gọi bằng toán tử in / phương thức .get() trên từ điển trước khi thêm vào giỏ.',
    'Cộng dồn hóa đơn và in phiếu thanh toán chuyên nghiệp có định dạng hàng nghìn.',
  ],
  conceptMarkdownVi: `### Dự án thực chiến P10: Quầy Đặt Món Rạp Chiếu Phim (Concession Stand)

Tại quầy bắp nước rạp phim, thực đơn cố định được lưu trong một **từ điển \`menu\`** (\`{tên_món: đơn_giá}\`).

### Quy trình xử lý đơn đặt món bằng \`dict\` + \`list\`
1. **Hiển thị thực đơn (\`menu.items()\`):** Duyệt qua từ điển để in bảng giá cho khách xem.
2. **Nhận món khách chọn (\`while True\`):**
   - Đọc \`mon_chon = input().strip()\`. Nếu gặp \`"XONG"\` thì \`break\`.
   - Kiểm tra \`if mon_chon in menu:\` (hoặc \`menu.get(mon_chon) is not None\`):
     - Nếu có trong thực đơn: Thêm vào danh sách \`gio_chon.append(mon_chon)\` và cộng \`tong_tien += menu[mon_chon]\`.
     - Nếu không có trong thực đơn: Báo cho khách biết món đó không phục vụ.
3. **In hóa đơn tổng kết:** Liệt kê các món hợp lệ đã gọi và tổng số tiền cần thanh toán.

\`\`\`python
menu = {"Bắp phô mai": 55000, "Pepsi lớn": 35000}
for ten, gia in menu.items():
    print(f"- {ten}: {gia:,} VNĐ")
\`\`\``,
  predictQuiz: {
    code: `menu = {"Bắp": 45, "Nước": 25}
gio = ["Bắp", "Kem", "Nước"]
tong = 0
for m in gio:
    tong += menu.get(m, 0)
print(tong)`,
    options: [
      'KeyError',
      '70',
      '45',
      '95',
    ],
    correctIndex: 1,
    explanationVi:
      'Món "Bắp" có giá 45, món "Kem" không có trong menu nên menu.get("Kem", 0) trả về 0, món "Nước" có giá 25. Tổng cộng là 45 + 0 + 25 = 70.',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết điều kiện if mon in menu: để chỉ thêm vào giỏ những món có trong thực đơn.',
    blocks: [
      'menu = {"Bắp rang": 45000, "Trà đào": 35000}',
      'gio_hang = []',
      'tong_tien = 0',
      'while True:',
      '    mon = input().strip()',
      '    if mon == "XONG":',
      '        break',
      '    if mon in menu:',
      '        gio_hang.append(mon)',
      '        tong_tien += menu[mon]',
    ],
    distractors: [],
    fadedBlanks: {
      7: 'in menu:',
    },
  },
  codingChallenge: {
    promptVi: `Hãy xây dựng **Dự án P10: Quầy đặt món rạp chiếu phim Galaxy** với thực đơn từ điển cho sẵn:
\`\`\`python
thuc_don = {
    "Bắp rang bơ": 45000,
    "Bắp phô mai": 55000,
    "Nước ngọt": 30000,
    "Trà đào": 35000,
    "Xúc xích": 25000,
}
\`\`\`

Hoàn thiện chương trình theo 3 mốc tuần tự (Milestones) sau:

### Milestone 1: In bảng thực đơn từ \`thuc_don.items()\`
- In dòng tiêu đề: \`=== THỰC ĐƠN QUẦY BẮP NƯỚC ===\`
- Duyệt \`for ten_mon, gia in thuc_don.items():\` và in từng dòng:
  \`- <ten_mon>: <gia:,> VNĐ\`

### Milestone 2: Nhận món khách gọi và lọc món hợp lệ
- Khởi tạo \`ds_da_goi = []\` và \`tong_tien = 0\`.
- Dùng vòng lặp \`while True:\` đọc \`mon_khach = input().strip()\`:
  - Nếu \`mon_khach == "XONG"\`: Dùng \`break\` để kết thúc gọi món.
  - Nếu \`mon_khach in thuc_don\`: Thêm \`ds_da_goi.append(mon_khach)\`, cộng \`tong_tien += thuc_don[mon_khach]\` và in \`Đã thêm: <mon_khach>\`
  - Ngược lại (món không có trong \`thuc_don\`): In \`Xin lỗi, quầy không có món: <mon_khach>\`

### Milestone 3: In phiếu thanh toán cuối cùng
Sau khi kết thúc vòng lặp, in 2 dòng tổng kết:
- \`Các món đã chọn (<len(ds_da_goi)> món): <ds_da_goi>\`
- \`Tổng thanh toán: <tong_tien:,> VNĐ\``,
    starterFiles: {
      'main.py': `# Dự án P10: Quầy đặt món rạp chiếu phim (Concession Stand)
thuc_don = {
    "Bắp rang bơ": 45000,
    "Bắp phô mai": 55000,
    "Nước ngọt": 30000,
    "Trà đào": 35000,
    "Xúc xích": 25000,
}

# TODO Milestone 1: In tiêu đề và duyệt thuc_don.items() in "- <ten_mon>: <gia:,> VNĐ"

# TODO Milestone 2: Lặp while True đọc mon_khach; kiểm tra "XONG" và mon_khach in thuc_don

# TODO Milestone 3: In "Các món đã chọn (<len> món): ..." và "Tổng thanh toán: <tong_tien:,> VNĐ"
`,
    },
    solutionCode: `# Dự án P10: Quầy đặt món rạp chiếu phim (Concession Stand)
thuc_don = {
    "Bắp rang bơ": 45000,
    "Bắp phô mai": 55000,
    "Nước ngọt": 30000,
    "Trà đào": 35000,
    "Xúc xích": 25000,
}

print("=== THỰC ĐƠN QUẦY BẮP NƯỚC ===")
for ten_mon, gia in thuc_don.items():
    print(f"- {ten_mon}: {gia:,} VNĐ")

ds_da_goi = []
tong_tien = 0

while True:
    mon_khach = input().strip()
    if mon_khach == "XONG":
        break
    if mon_khach in thuc_don:
        ds_da_goi.append(mon_khach)
        tong_tien += thuc_don[mon_khach]
        print(f"Đã thêm: {mon_khach}")
    else:
        print(f"Xin lỗi, quầy không có món: {mon_khach}")

print(f"Các món đã chọn ({len(ds_da_goi)} món): {ds_da_goi}")
print(f"Tổng thanh toán: {tong_tien:,} VNĐ")
`,
    progressiveHintsVi: [
      'Ở Milestone 1, dùng vòng lặp for ten_mon, gia in thuc_don.items(): để lấy đồng thời tên món và đơn giá từ từ điển.',
      'Ở Milestone 2, dùng toán tử in (if mon_khach in thuc_don:) để kiểm tra món hợp lệ trước khi cộng thuc_don[mon_khach] vào tong_tien.',
      'Khung điền khuyết tham khảo:\nprint("=== THỰC ĐƠN QUẦY BẮP NƯỚC ===")\nfor ten_mon, gia in thuc_don.items():\n    print(f"- {ten_mon}: {gia:,} VNĐ")\n\nds_da_goi = []\ntong_tien = 0\nwhile True:\n    mon_khach = input().strip()\n    if mon_khach == "XONG":\n        break\n    if mon_khach in thuc_don:\n        ds_da_goi.append(...)\n        tong_tien += thuc_don[...]\n        print(f"Đã thêm: {mon_khach}")\n    else:\n        print(f"Xin lỗi, quầy không có món: {mon_khach}")\n\nprint(f"Các món đã chọn ({len(ds_da_goi)} món): {ds_da_goi}")\nprint(f"Tổng thanh toán: {tong_tien:,} VNĐ")',
    ],
    astRules: {
      mustUseNodes: ['Assign', 'Call', 'For', 'While', 'If', 'Dict', 'List', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-standard-combo-order',
        descriptionVi: 'Milestone 1–3: In thực đơn và đặt 2 món hợp lệ ("Bắp phô mai", "Trà đào") tổng 90,000 VNĐ',
        isHidden: false,
        stdinLines: ['Bắp phô mai', 'Trà đào', 'XONG'],
        expectedStdoutContains: [
          '=== THỰC ĐƠN QUẦY BẮP NƯỚC ===',
          '- Bắp phô mai: 55,000 VNĐ',
          'Đã thêm: Bắp phô mai',
          'Đã thêm: Trà đào',
          "Các món đã chọn (2 món): ['Bắp phô mai', 'Trà đào']",
          'Tổng thanh toán: 90,000 VNĐ',
        ],
      },
      {
        id: 'tc-02-invalid-item-filtered-out',
        descriptionVi: 'Milestone 2: Từ chối món không có trong thực đơn ("Kem ốc quế") và chỉ tính tiền món hợp lệ',
        isHidden: false,
        stdinLines: ['Bắp rang bơ', 'Kem ốc quế', 'Nước ngọt', 'XONG'],
        expectedStdoutContains: [
          'Đã thêm: Bắp rang bơ',
          'Xin lỗi, quầy không có món: Kem ốc quế',
          'Đã thêm: Nước ngọt',
          "Các món đã chọn (2 món): ['Bắp rang bơ', 'Nước ngọt']",
          'Tổng thanh toán: 75,000 VNĐ',
        ],
      },
      {
        id: 'tc-03-empty-order-edge',
        descriptionVi: 'Trường hợp biên: khách xem menu rồi nhập ngay "XONG" (0 món, 0 VNĐ)',
        isHidden: false,
        stdinLines: ['XONG'],
        expectedStdoutContains: [
          'Các món đã chọn (0 món): []',
          'Tổng thanh toán: 0 VNĐ',
        ],
      },
      {
        id: 'tc-04-duplicate-items-order',
        descriptionVi: 'Khách gọi 2 phần "Xúc xích" liên tiếp được tính đúng 50,000 VNĐ',
        isHidden: false,
        stdinLines: ['Xúc xích', 'Xúc xích', 'XONG'],
        expectedStdoutContains: [
          "Các món đã chọn (2 món): ['Xúc xích', 'Xúc xích']",
          'Tổng thanh toán: 50,000 VNĐ',
        ],
      },
      {
        id: 'tc-05-hidden-all-invalid-then-done',
        descriptionVi: 'Kiểm tra ẩn khi khách gọi 2 món ngoài menu rồi kết thúc ("XONG")',
        isHidden: true,
        stdinLines: ['Phở bò', 'Trà sữa', 'XONG'],
        expectedStdoutContains: [
          'Xin lỗi, quầy không có món: Phở bò',
          'Xin lỗi, quầy không có món: Trà sữa',
          'Các món đã chọn (0 món): []',
          'Tổng thanh toán: 0 VNĐ',
        ],
      },
    ],
  },
};

export default m05P10ConcessionStand;
