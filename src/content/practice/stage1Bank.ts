import type { PracticeExercise, PracticeStageMeta } from './practiceTypes';

export const STAGE_1_META: PracticeStageMeta = {
  stageId: 1,
  title: 'Chặng 1: Nhập xuất, Toán học & Rẽ nhánh',
  subtitle: 'Biến, ép kiểu, f-string, toán tử số học, if-elif-else & logic đa nhánh',
  moduleIds: ['m01-basics', 'm02-conditionals'],
  difficultyRange: [1, 4],
};

export const STAGE_1_BANK: PracticeExercise[] = [
  // =========================================================================
  // NHÓM 1: BUGFIX PHẢN XẠ (4 BÀI)
  // =========================================================================
  {
    id: 'ar-c1-01',
    stageId: 1,
    moduleIds: ['m01-basics'],
    order: 1,
    title: 'Bẫy cộng chuỗi từ input()',
    category: 'bugfix',
    difficulty: 1,
    estimatedMinutes: 4,
    tags: ['input', 'type-casting', 'ValueError', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Đoạn mã cho sẵn tính tổng tiền thanh toán của 2 món hàng sau khi trừ đi phần nguyên của khoản giảm giá. Tuy nhiên, chương trình đang bị lỗi nối chuỗi và văng \`ValueError\` khi khoản giảm giá chứa phần thập phân. Hãy sửa lại cho đúng.

**Đầu vào (Input):**
* Dòng 1: Số nguyên $P_1$ là giá món thứ nhất.
* Dòng 2: Số nguyên $P_2$ là giá món thứ hai.
* Dòng 3: Số thực $D$ là số tiền giảm giá (chỉ lấy phần nguyên để trừ).

**Đầu ra (Output):**
* Một số nguyên duy nhất là số tiền cần thanh toán: $P_1 + P_2 - \\lfloor D \\rfloor$.

**Ràng buộc (Constraints):**
* $0 \\le P_1, P_2 \\le 10^9$
* $0 \\le D \\le P_1 + P_2$

**Sample Test Case:**
* **Input:**
\`\`\`text
15000
20000
5000.5
\`\`\`
* **Output:** \`30000\`
* **Giải thích:** Phần nguyên của $5000.5$ là $5000$, nên tổng tiền là $15000 + 20000 - 5000 = 30000$.`,
    starterCode: `# Sửa lỗi ép kiểu trong đoạn mã dưới đây
gia_1 = input()
gia_2 = input()
giam_gia = int(input())
tong = gia_1 + gia_2 - giam_gia
print(tong)
`,
    solutionCode: `gia_1 = int(input())
gia_2 = int(input())
giam_gia = int(float(input()))
tong = gia_1 + gia_2 - giam_gia
print(tong)
`,
    hints: [
      'Hàm input() luôn trả về chuỗi (str), nên phép cộng hai chuỗi sẽ ghép chúng lại thay vì cộng số.',
      'Trong Python, int("5000.5") sẽ gây lỗi ValueError vì chuỗi có dấu chấm thập phân.',
      'Hãy ép sang float() trước rồi mới bọc int() bên ngoài: int(float(input())).',
    ],
    testCases: [
      { id: 't1', input: '15000\n20000\n5000.5', expectedOutput: '30000', isHidden: false, explanation: '15000 + 20000 - 5000 = 30000' },
      { id: 't2', input: '10000\n25000\n0.0', expectedOutput: '35000', isHidden: true },
      { id: 't3', input: '50000\n0\n15.9', expectedOutput: '49985', isHidden: true },
      { id: 't4', input: '12000\n18000\n30000.0', expectedOutput: '0', isHidden: true },
      { id: 't5', input: '99000\n1000\n999.99', expectedOutput: '99001', isHidden: true },
    ],
    astRules: { forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c1-02',
    stageId: 1,
    moduleIds: ['m02-conditionals'],
    order: 2,
    title: 'Bẫy thứ tự nhánh if-elif',
    category: 'bugfix',
    difficulty: 2,
    estimatedMinutes: 4,
    tags: ['if-elif-else', 'branch-order', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Đoạn mã cho sẵn xếp loại học lực theo điểm số $X$, nhưng đang bị đặt sai thứ tự điều kiện khiến học sinh điểm cao bị xếp nhầm thành \`Trung binh\`. Hãy sửa lại thứ tự các nhánh cho chính xác.

**Đầu vào (Input):**
* Một số thực $X$ đại diện cho điểm số.

**Đầu ra (Output):**
* In \`Gioi\` nếu $X \\ge 8.5$.
* In \`Kha\` nếu $7.0 \\le X < 8.5$.
* In \`Trung binh\` nếu $5.0 \\le X < 7.0$.
* In \`Yeu\` nếu $X < 5.0$.

**Ràng buộc (Constraints):**
* $0.0 \\le X \\le 10.0$

**Sample Test Case:**
* **Input:** \`9.0\`
* **Output:** \`Gioi\`
* **Giải thích:** Vì $9.0 \\ge 8.5$ nên kết quả phải là \`Gioi\`.`,
    starterCode: `# Sửa lỗi thứ tự nhánh điều kiện dưới đây
diem = float(input())
if diem >= 5.0:
    print("Trung binh")
elif diem >= 7.0:
    print("Kha")
elif diem >= 8.5:
    print("Gioi")
else:
    print("Yeu")
`,
    solutionCode: `diem = float(input())
if diem >= 8.5:
    print("Gioi")
elif diem >= 7.0:
    print("Kha")
elif diem >= 5.0:
    print("Trung binh")
else:
    print("Yeu")
`,
    hints: [
      'Trong chuỗi if-elif-else, Python chỉ chạy nhánh ĐẦU TIÊN thỏa mãn điều kiện rồi bỏ qua toàn bộ phần sau.',
      'Khi điểm là 9.0, điều kiện diem >= 5.0 đúng ngay lập tức nên các nhánh 7.0 và 8.5 không bao giờ chạy tới.',
      'Hãy kiểm tra ngưỡng cao nhất (>= 8.5) trước, sau đó giảm dần xuống >= 7.0 và >= 5.0.',
    ],
    testCases: [
      { id: 't1', input: '9.0', expectedOutput: 'Gioi', isHidden: false },
      { id: 't2', input: '8.5', expectedOutput: 'Gioi', isHidden: true },
      { id: 't3', input: '7.0', expectedOutput: 'Kha', isHidden: true },
      { id: 't4', input: '6.9', expectedOutput: 'Trung binh', isHidden: true },
      { id: 't5', input: '5.0', expectedOutput: 'Trung binh', isHidden: true },
      { id: 't6', input: '4.9', expectedOutput: 'Yeu', isHidden: true },
    ],
    astRules: { mustUseNodes: ['If'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c1-03',
    stageId: 1,
    moduleIds: ['m02-conditionals'],
    order: 3,
    title: 'Bẫy toán tử logic or',
    category: 'bugfix',
    difficulty: 2,
    estimatedMinutes: 4,
    tags: ['boolean', 'or-operator', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Cửa hàng giảm giá $20\\%$ cho khách hàng thuộc hạng \`VIP\` hoặc \`PRO\`. Tuy nhiên, đoạn mã hiện tại đang giảm giá cho **tất cả mọi người** (kể cả hạng \`FREE\`) do viết sai biểu thức \`or\`. Hãy sửa lỗi này.

**Đầu vào (Input):**
* Dòng 1: Chuỗi $L$ biểu thị hạng thành viên (phân biệt chữ hoa/thường).
* Dòng 2: Số nguyên $T$ là giá trị hóa đơn gốc (luôn chia hết cho $100$).

**Đầu ra (Output):**
* Số nguyên duy nhất là số tiền sau khi áp dụng ưu đãi (nếu có).

**Ràng buộc (Constraints):**
* $0 \\le T \\le 10^9$

**Sample Test Case:**
* **Input:**
\`\`\`text
FREE
100000
\`\`\`
* **Output:** \`100000\`
* **Giải thích:** Hạng \`FREE\` không được giảm giá nên giữ nguyên số tiền $100000$.`,
    starterCode: `# Sửa lỗi biểu thức logic or dưới đây
loai = input().strip()
tien = int(input())
if loai == "VIP" or "PRO":
    tien = tien * 80 // 100
print(tien)
`,
    solutionCode: `loai = input().strip()
tien = int(input())
if loai == "VIP" or loai == "PRO":
    tien = tien * 80 // 100
print(tien)
`,
    hints: [
      'Trong Python, chuỗi khác rỗng như "PRO" luôn có giá trị chân lý là True.',
      'Biểu thức (loai == "VIP") or ("PRO") luôn đánh giá là True bất kể biến loai mang giá trị gì.',
      'Cần viết đầy đủ phép so sánh ở cả hai vế: loai == "VIP" or loai == "PRO" (hoặc loai in ("VIP", "PRO")).',
    ],
    testCases: [
      { id: 't1', input: 'FREE\n100000', expectedOutput: '100000', isHidden: false },
      { id: 't2', input: 'VIP\n100000', expectedOutput: '80000', isHidden: false },
      { id: 't3', input: 'PRO\n250000', expectedOutput: '200000', isHidden: true },
      { id: 't4', input: 'BASIC\n50000', expectedOutput: '50000', isHidden: true },
      { id: 't5', input: 'vip\n100000', expectedOutput: '100000', isHidden: true },
    ],
    astRules: { mustUseNodes: ['If'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c1-04',
    stageId: 1,
    moduleIds: ['m01-basics'],
    order: 4,
    title: 'Bẫy ưu tiên ngoặc & chia lấy nguyên',
    category: 'bugfix',
    difficulty: 2,
    estimatedMinutes: 4,
    tags: ['arithmetic', 'precedence', 'floor-division', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Cho số lượng bánh của 3 khay lần lượt là $a, b, c$. Đoạn mã cần tính trung bình số bánh mỗi khay (làm tròn $2$ chữ số thập phân) và số hộp đầy khi xếp mỗi hộp đúng $6$ chiếc bánh, nhưng đang tính sai do thiếu ngoặc và dùng nhầm toán tử chia. Hãy sửa lại.

**Đầu vào (Input):**
* Dòng 1: Số nguyên $a$.
* Dòng 2: Số nguyên $b$.
* Dòng 3: Số nguyên $c$.

**Đầu ra (Output):**
* Dòng 1: Trung bình cộng $\\frac{a + b + c}{3}$ làm tròn chính xác $2$ chữ số thập phân.
* Dòng 2: Số nguyên là số hộp đầy đóng gói được: $\\lfloor \\frac{a + b + c}{6} \\rfloor$.

**Ràng buộc (Constraints):**
* $0 \\le a, b, c \\le 10^6$

**Sample Test Case:**
* **Input:**
\`\`\`text
10
20
30
\`\`\`
* **Output:**
\`\`\`text
20.00
10
\`\`\`
* **Giải thích:** Trung bình cộng là $\\frac{10 + 20 + 30}{3} = 20.00$; tổng $60$ bánh đóng được $60 \\div 6 = 10$ hộp đầy.`,
    starterCode: `# Sửa lỗi thứ tự ưu tiên phép toán và toán tử chia
a = int(input())
b = int(input())
c = int(input())
trung_binh = a + b + c / 3
so_hop = (a + b + c) / 6
print(f"{trung_binh:.2f}")
print(so_hop)
`,
    solutionCode: `a = int(input())
b = int(input())
c = int(input())
tong = a + b + c
trung_binh = tong / 3
so_hop = tong // 6
print(f"{trung_binh:.2f}")
print(so_hop)
`,
    hints: [
      'Phép chia / có độ ưu tiên cao hơn phép cộng +, nên a + b + c / 3 chỉ chia riêng biến c cho 3.',
      'Phép chia / luôn trả về số thực (float như 10.0) thay vì số nguyên (10).',
      'Bọc tổng trong ngoặc (a + b + c) / 3 và dùng toán tử chia lấy phần nguyên // cho số hộp.',
    ],
    testCases: [
      { id: 't1', input: '10\n20\n30', expectedOutput: '20.00\n10', isHidden: false },
      { id: 't2', input: '5\n6\n7', expectedOutput: '6.00\n3', isHidden: true },
      { id: 't3', input: '1\n2\n4', expectedOutput: '2.33\n1', isHidden: true },
      { id: 't4', input: '0\n0\n0', expectedOutput: '0.00\n0', isHidden: true },
      { id: 't5', input: '100\n200\n50', expectedOutput: '116.67\n58', isHidden: true },
    ],
    astRules: { forbidHardcodedOutput: true },
  },

  // =========================================================================
  // NHÓM 2: LUYỆN ĐỀ CHUẨN LEETCODE (10 BÀI)
  // =========================================================================
  {
    id: 'ar-c1-05',
    stageId: 1,
    moduleIds: ['m01-basics'],
    order: 5,
    title: 'Tính tuổi & Định dạng lời chào',
    category: 'leetcode',
    difficulty: 1,
    estimatedMinutes: 5,
    tags: ['input', 'f-string', 'arithmetic'],
    statementMarkdown: `**Mô tả bài toán:**
Cho họ tên $S$ và năm sinh $Y$ của một người. Hãy tính số tuổi của người đó tính đến năm $2026$ và hiển thị lời chào theo đúng định dạng yêu cầu.

**Đầu vào (Input):**
* Dòng 1: Chuỗi $S$ đại diện cho họ và tên.
* Dòng 2: Số nguyên $Y$ đại diện cho năm sinh.

**Đầu ra (Output):**
* In một dòng duy nhất theo định dạng: \`Xin chao [S], ban [A] tuoi!\` với $A = 2026 - Y$.

**Ràng buộc (Constraints):**
* $1 \\le \\vert S \\vert \\le 100$
* $1900 \\le Y \\le 2026$

**Sample Test Case:**
* **Input:**
\`\`\`text
Nguyen Van A
2000
\`\`\`
* **Output:** \`Xin chao Nguyen Van A, ban 26 tuoi!\`
* **Giải thích:** Tuổi tính đến năm $2026$ là $2026 - 2000 = 26$, ghép vào chuỗi định dạng chuẩn.`,
    starterCode: `# Đọc họ tên và năm sinh, sau đó in lời chào bằng f-string
`,
    solutionCode: `ho_ten = input().strip()
nam_sinh = int(input())
tuoi = 2026 - nam_sinh
print(f"Xin chao {ho_ten}, ban {tuoi} tuoi!")
`,
    hints: [
      'Dùng input() để đọc dòng 1 (chuỗi tên) và int(input()) để đọc dòng 2 (năm sinh).',
      'Tính tuổi bằng phép trừ: tuoi = 2026 - nam_sinh.',
      'Dùng f-string để ghép: print(f"Xin chao {ho_ten}, ban {tuoi} tuoi!").',
    ],
    testCases: [
      { id: 't1', input: 'Nguyen Van A\n2000', expectedOutput: 'Xin chao Nguyen Van A, ban 26 tuoi!', isHidden: false },
      { id: 't2', input: 'Tran Thi B\n2010', expectedOutput: 'Xin chao Tran Thi B, ban 16 tuoi!', isHidden: true },
      { id: 't3', input: 'Le C\n2026', expectedOutput: 'Xin chao Le C, ban 0 tuoi!', isHidden: true },
      { id: 't4', input: 'Pham D\n1990', expectedOutput: 'Xin chao Pham D, ban 36 tuoi!', isHidden: true },
      { id: 't5', input: 'Hoang E\n1900', expectedOutput: 'Xin chao Hoang E, ban 126 tuoi!', isHidden: true },
    ],
    astRules: { mustUseNodes: ['JoinedStr'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c1-06',
    stageId: 1,
    moduleIds: ['m01-basics'],
    order: 6,
    title: 'Chu vi & Diện tích hình chữ nhật',
    category: 'leetcode',
    difficulty: 1,
    estimatedMinutes: 5,
    tags: ['float', 'formatting', 'geometry'],
    statementMarkdown: `**Mô tả bài toán:**
Cho chiều dài $a$ và chiều rộng $b$ của một hình chữ nhật. Hãy tính chu vi và diện tích của hình chữ nhật đó.

**Đầu vào (Input):**
* Dòng 1: Số thực $a$ đại diện cho chiều dài.
* Dòng 2: Số thực $b$ đại diện cho chiều rộng.

**Đầu ra (Output):**
* Dòng 1: Chu vi làm tròn chính xác $2$ chữ số thập phân.
* Dòng 2: Diện tích làm tròn chính xác $2$ chữ số thập phân.

**Ràng buộc (Constraints):**
* $0 < a, b \\le 10^4$

**Sample Test Case:**
* **Input:**
\`\`\`text
5.5
3.2
\`\`\`
* **Output:**
\`\`\`text
17.40
17.60
\`\`\`
* **Giải thích:** Chu vi $= (5.5 + 3.2) \\times 2 = 17.40$, Diện tích $= 5.5 \\times 3.2 = 17.60$.`,
    starterCode: `# Đọc chiều dài, chiều rộng và in chu vi, diện tích (làm tròn 2 chữ số)
`,
    solutionCode: `chieu_dai = float(input())
chieu_rong = float(input())
chu_vi = (chieu_dai + chieu_rong) * 2
dien_tich = chieu_dai * chieu_rong
print(f"{chu_vi:.2f}")
print(f"{dien_tich:.2f}")
`,
    hints: [
      'Đọc hai cạnh bằng float(input()) vì đầu vào có thể là số thập phân.',
      'Chu vi là (a + b) * 2, diện tích là a * b.',
      'Dùng bộ định dạng :.2f trong f-string để luôn hiển thị đủ 2 chữ số sau dấu phẩy (ví dụ 17.40).',
    ],
    testCases: [
      { id: 't1', input: '5.5\n3.2', expectedOutput: '17.40\n17.60', isHidden: false },
      { id: 't2', input: '10\n4', expectedOutput: '28.00\n40.00', isHidden: true },
      { id: 't3', input: '1.25\n2.4', expectedOutput: '7.30\n3.00', isHidden: true },
      { id: 't4', input: '0.5\n0.5', expectedOutput: '2.00\n0.25', isHidden: true },
      { id: 't5', input: '100.125\n20.5', expectedOutput: '241.25\n2052.56', isHidden: true },
    ],
    astRules: { forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c1-07',
    stageId: 1,
    moduleIds: ['m01-basics'],
    order: 7,
    title: 'Trích phần nguyên & Phần thập phân',
    category: 'leetcode',
    difficulty: 2,
    estimatedMinutes: 6,
    tags: ['float', 'type-casting', 'abs'],
    statementMarkdown: `**Mô tả bài toán:**
Cho một chuỗi $S$ biểu diễn một số thực (có thể âm hoặc dương). Hãy tách và in ra phần nguyên (cắt phần thập phân hướng về $0$) cùng độ lớn phần thập phân của số đó.

**Đầu vào (Input):**
* Một chuỗi $S$ biểu diễn số thực.

**Đầu ra (Output):**
* Dòng 1: Số nguyên là phần nguyên của $S$ (ví dụ với $-15.85$ thì in $-15$).
* Dòng 2: Độ lớn phần thập phân làm tròn $2$ chữ số thập phân (luôn không âm, ví dụ với $-15.85$ thì in \`0.85\`).

**Ràng buộc (Constraints):**
* $-10^9 \\le S \\le 10^9$

**Sample Test Case:**
* **Input:** \`-15.85\`
* **Output:**
\`\`\`text
-15
0.85
\`\`\`
* **Giải thích:** Số $-15.85$ có phần nguyên hướng về $0$ là $-15$ và độ lớn phần thập phân là $\\vert -15.85 - (-15) \\vert = 0.85$.`,
    starterCode: `# Tách phần nguyên và độ lớn phần thập phân từ chuỗi số thực
`,
    solutionCode: `so_thuc = float(input())
phan_nguyen = int(so_thuc)
phan_thap_phan = abs(so_thuc - phan_nguyen)
print(phan_nguyen)
print(f"{phan_thap_phan:.2f}")
`,
    hints: [
      'Ép chuỗi sang float() trước, sau đó dùng int() để lấy phần nguyên hướng về 0 (khác với math.floor() ở số âm).',
      'Phần thập phân bằng hiệu giữa số thực ban đầu và phần nguyên vừa tách.',
      'Bọc abs(so_thuc - phan_nguyen) để độ lớn phần thập phân luôn không âm ngay cả khi đầu vào âm.',
    ],
    testCases: [
      { id: 't1', input: '-15.85', expectedOutput: '-15\n0.85', isHidden: false },
      { id: 't2', input: '15.85', expectedOutput: '15\n0.85', isHidden: false },
      { id: 't3', input: '10.0', expectedOutput: '10\n0.00', isHidden: true },
      { id: 't4', input: '-0.75', expectedOutput: '0\n0.75', isHidden: true },
      { id: 't5', input: '0.0', expectedOutput: '0\n0.00', isHidden: true },
    ],
    astRules: { forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c1-08',
    stageId: 1,
    moduleIds: ['m02-conditionals'],
    order: 8,
    title: 'Phân loại Chẵn/Lẻ & Âm/Dương/Không',
    category: 'leetcode',
    difficulty: 2,
    estimatedMinutes: 5,
    tags: ['modulo', 'if-elif-else', 'edge-case'],
    statementMarkdown: `**Mô tả bài toán:**
Cho một số nguyên $N$. Hãy xác định đồng thời tính chẵn/lẻ và dấu (dương, âm hay bằng $0$) của $N$.

**Đầu vào (Input):**
* Một số nguyên $N$.

**Đầu ra (Output):**
* Dòng 1: In \`CHAN\` nếu $N$ chia hết cho $2$, ngược lại in \`LE\`.
* Dòng 2: In \`DUONG\` nếu $N > 0$, \`AM\` nếu $N < 0$, hoặc \`KHONG\` nếu $N = 0$.

**Ràng buộc (Constraints):**
* $-10^9 \\le N \\le 10^9$

**Sample Test Case:**
* **Input:** \`-12\`
* **Output:**
\`\`\`text
CHAN
AM
\`\`\`
* **Giải thích:** Số $-12$ chia hết cho $2$ nên là số chẵn và nhỏ hơn $0$ nên là số âm.`,
    starterCode: `# Kiểm tra chẵn/lẻ và âm/dương/bằng 0 của số nguyên N
`,
    solutionCode: `n = int(input())
print("CHAN" if n % 2 == 0 else "LE")

if n > 0:
    print("DUONG")
elif n < 0:
    print("AM")
else:
    print("KHONG")
`,
    hints: [
      'Dùng toán tử chia lấy dư % để kiểm tra chẵn lẻ: n % 2 == 0.',
      'Chú ý trường hợp biên N = 0: số 0 chia hết cho 2 (CHAN) và mang nhãn KHONG.',
      'Tách thành 2 bước độc lập: dòng 1 xử lý chẵn/lẻ, dòng 2 xử lý dấu bằng if-elif-else.',
    ],
    testCases: [
      { id: 't1', input: '-12', expectedOutput: 'CHAN\nAM', isHidden: false },
      { id: 't2', input: '7', expectedOutput: 'LE\nDUONG', isHidden: false },
      { id: 't3', input: '0', expectedOutput: 'CHAN\nKHONG', isHidden: true },
      { id: 't4', input: '-1', expectedOutput: 'LE\nAM', isHidden: true },
      { id: 't5', input: '1000000000', expectedOutput: 'CHAN\nDUONG', isHidden: true },
    ],
    astRules: { forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c1-09',
    stageId: 1,
    moduleIds: ['m01-basics'],
    order: 9,
    title: 'Hoán đổi 2 giá trị chuẩn Python',
    category: 'leetcode',
    difficulty: 2,
    estimatedMinutes: 4,
    tags: ['variables', 'tuple-unpacking', 'pythonic'],
    statementMarkdown: `**Mô tả bài toán:**
Cho hai giá trị $a$ và $b$ nằm trên hai dòng. Hãy hoán đổi giá trị của biến $a$ và biến $b$ cho nhau theo phong cách Python (không dùng biến trung gian thứ $3$) rồi in kết quả.

**Đầu vào (Input):**
* Dòng 1: Chuỗi $a$.
* Dòng 2: Chuỗi $b$.

**Đầu ra (Output):**
* Dòng 1: Giá trị của $a$ sau khi hoán đổi.
* Dòng 2: Giá trị của $b$ sau khi hoán đổi.

**Ràng buộc (Constraints):**
* $1 \\le \\vert a \\vert, \\vert b \\vert \\le 100$

**Sample Test Case:**
* **Input:**
\`\`\`text
Hello
World
\`\`\`
* **Output:**
\`\`\`text
World
Hello
\`\`\`
* **Giải thích:** Ban đầu $a = \\text{"Hello"}$, $b = \\text{"World"}$. Sau khi tráo đổi, $a = \\text{"World"}$ và $b = \\text{"Hello"}$.`,
    starterCode: `# Hoán đổi 2 biến a và b không dùng biến trung gian
`,
    solutionCode: `a = input()
b = input()
a, b = b, a
print(a)
print(b)
`,
    hints: [
      'Không cần ép kiểu sang int hay float vì dữ liệu có thể là bất kỳ chuỗi nào.',
      'Python hỗ trợ gán đồng thời (tuple unpacking) trên một dòng duy nhất.',
      'Sử dụng cú pháp: a, b = b, a rồi in lần lượt a và b.',
    ],
    testCases: [
      { id: 't1', input: 'Hello\nWorld', expectedOutput: 'World\nHello', isHidden: false },
      { id: 't2', input: '10\n20', expectedOutput: '20\n10', isHidden: true },
      { id: 't3', input: 'Python\nPython', expectedOutput: 'Python\nPython', isHidden: true },
      { id: 't4', input: '-5\n3.14', expectedOutput: '3.14\n-5', isHidden: true },
      { id: 't5', input: 'A B\nC D', expectedOutput: 'C D\nA B', isHidden: true },
    ],
    astRules: { forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c1-10',
    stageId: 1,
    moduleIds: ['m01-basics'],
    order: 10,
    title: 'Quy đổi giây sang HH:MM:SS',
    category: 'leetcode',
    difficulty: 2,
    estimatedMinutes: 6,
    tags: ['floor-division', 'modulo', 'f-string'],
    statementMarkdown: `**Mô tả bài toán:**
Cho tổng thời lượng tính bằng giây $S$. Hãy quy đổi $S$ sang định dạng \`HH:MM:SS\` (Giờ:Phút:Giây), trong đó mỗi thành phần luôn hiển thị tối thiểu $2$ chữ số (bù số $0$ ở đầu nếu nhỏ hơn $10$).

**Đầu vào (Input):**
* Một số nguyên không âm $S$.

**Đầu ra (Output):**
* Một dòng duy nhất theo định dạng \`HH:MM:SS\`.

**Ràng buộc (Constraints):**
* $0 \\le S \\le 10^6$

**Sample Test Case:**
* **Input:** \`3661\`
* **Output:** \`01:01:01\`
* **Giải thích:** $3661 = 1 \\times 3600 + 1 \\times 60 + 1$, định dạng đủ $2$ chữ số cho mỗi phần thành \`01:01:01\`.`,
    starterCode: `# Quy đổi tổng số giây S sang định dạng HH:MM:SS
`,
    solutionCode: `tong_giay = int(input())
gio = tong_giay // 3600
phan_du = tong_giay % 3600
phut = phan_du // 60
giay = phan_du % 60
print(f"{gio:02d}:{phut:02d}:{giay:02d}")
`,
    hints: [
      '1 giờ có 3600 giây, 1 phút có 60 giây. Dùng // để lấy số giờ và % để lấy số giây dư còn lại.',
      'Từ phần giây dư, tiếp tục chia // 60 để lấy phút và % 60 để lấy số giây cuối cùng.',
      'Dùng đặc tả :02d trong f-string (ví dụ {phut:02d}) để số 5 hiển thị thành 05.',
    ],
    testCases: [
      { id: 't1', input: '3661', expectedOutput: '01:01:01', isHidden: false },
      { id: 't2', input: '0', expectedOutput: '00:00:00', isHidden: true },
      { id: 't3', input: '59', expectedOutput: '00:00:59', isHidden: true },
      { id: 't4', input: '3600', expectedOutput: '01:00:00', isHidden: true },
      { id: 't5', input: '86399', expectedOutput: '23:59:59', isHidden: true },
      { id: 't6', input: '90061', expectedOutput: '25:01:01', isHidden: true },
    ],
    astRules: { mustUseNodes: ['JoinedStr'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c1-11',
    stageId: 1,
    moduleIds: ['m02-conditionals'],
    order: 11,
    title: 'Quy đổi điểm hệ 10 sang điểm chữ',
    category: 'leetcode',
    difficulty: 3,
    estimatedMinutes: 6,
    tags: ['if-elif-else', 'validation', 'edge-case'],
    statementMarkdown: `**Mô tả bài toán:**
Cho điểm số hệ $10$ của một sinh viên là số thực $X$. Hãy kiểm tra tính hợp lệ và quy đổi sang thang điểm chữ theo quy tắc:
* $8.5 \\le X \\le 10.0 \\rightarrow$ \`A\`
* $7.0 \\le X < 8.5 \\rightarrow$ \`B\`
* $5.5 \\le X < 7.0 \\rightarrow$ \`C\`
* $4.0 \\le X < 5.5 \\rightarrow$ \`D\`
* $0.0 \\le X < 4.0 \\rightarrow$ \`F\`
* Nếu $X < 0.0$ hoặc $X > 10.0$: In \`Diem khong hop le!\`.

**Đầu vào (Input):**
* Một số thực $X$.

**Đầu ra (Output):**
* Điểm chữ tương ứng (\`A\`, \`B\`, \`C\`, \`D\`, \`F\`) hoặc thông báo \`Diem khong hop le!\`.

**Ràng buộc (Constraints):**
* $-100.0 \\le X \\le 100.0$

**Sample Test Case:**
* **Input:** \`7.8\`
* **Output:** \`B\`
* **Giải thích:** Điểm số $7.8$ nằm trong nửa khoảng $[7.0, 8.5)$ nên đạt điểm \`B\`.`,
    starterCode: `# Kiểm tra hợp lệ và quy đổi điểm hệ 10 sang điểm chữ
`,
    solutionCode: `diem = float(input())
if diem < 0.0 or diem > 10.0:
    print("Diem khong hop le!")
elif diem >= 8.5:
    print("A")
elif diem >= 7.0:
    print("B")
elif diem >= 5.5:
    print("C")
elif diem >= 4.0:
    print("D")
else:
    print("F")
`,
    hints: [
      'Luôn kiểm tra điều kiện không hợp lệ (diem < 0.0 or diem > 10.0) ở nhánh if đầu tiên.',
      'Sau khi đã chắc chắn điểm nằm trong [0, 10], chỉ cần xét giảm dần từ >= 8.5 xuống >= 4.0.',
      'Kiểm tra kỹ các giá trị biên đúng bằng 0.0, 4.0, 5.5, 7.0, 8.5 và 10.0.',
    ],
    testCases: [
      { id: 't1', input: '7.8', expectedOutput: 'B', isHidden: false },
      { id: 't2', input: '10.0', expectedOutput: 'A', isHidden: true },
      { id: 't3', input: '8.5', expectedOutput: 'A', isHidden: true },
      { id: 't4', input: '5.5', expectedOutput: 'C', isHidden: true },
      { id: 't5', input: '4.0', expectedOutput: 'D', isHidden: true },
      { id: 't6', input: '0.0', expectedOutput: 'F', isHidden: true },
      { id: 't7', input: '-0.1', expectedOutput: 'Diem khong hop le!', isHidden: true },
      { id: 't8', input: '10.5', expectedOutput: 'Diem khong hop le!', isHidden: true },
    ],
    astRules: { mustUseNodes: ['If'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c1-12',
    stageId: 1,
    moduleIds: ['m02-conditionals'],
    order: 12,
    title: 'Tìm Max & Min của 3 số (không dùng hàm sẵn)',
    category: 'leetcode',
    difficulty: 3,
    estimatedMinutes: 7,
    tags: ['comparison', 'if-else', 'no-builtins'],
    statementMarkdown: `**Mô tả bài toán:**
Cho ba số thực $a, b, c$. Hãy tìm giá trị lớn nhất (Max) và giá trị nhỏ nhất (Min) trong ba số đó mà **không sử dụng** các hàm có sẵn \`max()\`, \`min()\` hay \`sorted()\`.

**Đầu vào (Input):**
* Dòng 1: Số thực $a$.
* Dòng 2: Số thực $b$.
* Dòng 3: Số thực $c$.

**Đầu ra (Output):**
* Dòng 1: \`Max: [GIA_TRI_MAX]\` làm tròn $2$ chữ số thập phân.
* Dòng 2: \`Min: [GIA_TRI_MIN]\` làm tròn $2$ chữ số thập phân.

**Ràng buộc (Constraints):**
* $-10^9 \\le a, b, c \\le 10^9$

**Sample Test Case:**
* **Input:**
\`\`\`text
3.5
-1.2
8.0
\`\`\`
* **Output:**
\`\`\`text
Max: 8.00
Min: -1.20
\`\`\`
* **Giải thích:** Trong ba số $3.5, -1.2, 8.0$, lớn nhất là $8.00$ và nhỏ nhất là $-1.20$.`,
    starterCode: `# Tìm Max và Min của 3 số bằng lệnh if (không dùng max/min/sorted)
`,
    solutionCode: `a = float(input())
b = float(input())
c = float(input())

lon_nhat = a
if b > lon_nhat:
    lon_nhat = b
if c > lon_nhat:
    lon_nhat = c

nho_nhat = a
if b < nho_nhat:
    nho_nhat = b
if c < nho_nhat:
    nho_nhat = c

print(f"Max: {lon_nhat:.2f}")
print(f"Min: {nho_nhat:.2f}")
`,
    hints: [
      'Đặt lính canh: giả sử ban đầu lon_nhat = a và nho_nhat = a.',
      'So sánh lần lượt b và c với lon_nhat (cập nhật nếu lớn hơn) và tương tự cho nho_nhat.',
      'Cách đặt lính canh chạy đúng cả khi có 2 hoặc 3 số bằng nhau mà không cần lồng nhiều tầng if-else.',
    ],
    testCases: [
      { id: 't1', input: '3.5\n-1.2\n8.0', expectedOutput: 'Max: 8.00\nMin: -1.20', isHidden: false },
      { id: 't2', input: '-5.5\n-5.5\n-5.5', expectedOutput: 'Max: -5.50\nMin: -5.50', isHidden: true },
      { id: 't3', input: '10\n2\n10', expectedOutput: 'Max: 10.00\nMin: 2.00', isHidden: true },
      { id: 't4', input: '0\n-0.5\n0.5', expectedOutput: 'Max: 0.50\nMin: -0.50', isHidden: true },
      { id: 't5', input: '-100.25\n-200.75\n-50.1', expectedOutput: 'Max: -50.10\nMin: -200.75', isHidden: true },
    ],
    astRules: {
      mustUseNodes: ['If'],
      forbidCalls: ['max', 'min', 'sorted'],
      forbidHardcodedOutput: true,
    },
  },

  {
    id: 'ar-c1-13',
    stageId: 1,
    moduleIds: ['m02-conditionals'],
    order: 13,
    title: 'Giải phương trình bậc nhất ax + b = 0',
    category: 'leetcode',
    difficulty: 3,
    estimatedMinutes: 8,
    tags: ['math', 'if-elif-else', 'negative-zero'],
    statementMarkdown: `**Mô tả bài toán:**
Cho hai số thực $a$ và $b$ là hệ số của phương trình bậc nhất $ax + b = 0$. Hãy giải và biện luận nghiệm $x$ của phương trình.

**Đầu vào (Input):**
* Dòng 1: Số thực $a$.
* Dòng 2: Số thực $b$.

**Đầu ra (Output):**
* Nếu $a = 0$ và $b = 0$: In \`Vo so nghiem\`.
* Nếu $a = 0$ và $b \\neq 0$: In \`Vo nghiem\`.
* Nếu $a \\neq 0$: In nghiệm $x = -\\frac{b}{a}$ làm tròn $2$ chữ số thập phân (chú ý nếu $x = 0$ phải in \`0.00\`, không in \`-0.00\`).

**Ràng buộc (Constraints):**
* $-10^9 \\le a, b \\le 10^9$

**Sample Test Case:**
* **Input:**
\`\`\`text
2.0
-4.0
\`\`\`
* **Output:** \`2.00\`
* **Giải thích:** Phương trình $2x - 4 = 0 \\Leftrightarrow x = 2.00$.`,
    starterCode: `# Giải và biện luận phương trình bậc nhất ax + b = 0
`,
    solutionCode: `a = float(input())
b = float(input())

if a == 0:
    if b == 0:
        print("Vo so nghiem")
    else:
        print("Vo nghiem")
else:
    x = -b / a
    if x == 0:
        x = 0.0
    print(f"{x:.2f}")
`,
    hints: [
      'Bắt buộc kiểm tra trường hợp a == 0 trước khi thực hiện phép chia -b / a để tránh ZeroDivisionError.',
      'Trong Python, khi a = 3.0 và b = 0.0 thì -0.0 / 3.0 cho ra -0.0 và f"{x:.2f}" sẽ in sai thành "-0.00".',
      'Xử lý bẫy số 0 âm bằng cách thêm: if x == 0: x = 0.0 (hoặc x = -b / a + 0.0).',
    ],
    testCases: [
      { id: 't1', input: '2.0\n-4.0', expectedOutput: '2.00', isHidden: false },
      { id: 't2', input: '0\n0', expectedOutput: 'Vo so nghiem', isHidden: false },
      { id: 't3', input: '0\n5.5', expectedOutput: 'Vo nghiem', isHidden: true },
      { id: 't4', input: '3.0\n0.0', expectedOutput: '0.00', isHidden: true, explanation: 'Bẫy biên -0.00' },
      { id: 't5', input: '-4.0\n-10.0', expectedOutput: '-2.50', isHidden: true },
    ],
    astRules: { mustUseNodes: ['If'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c1-14',
    stageId: 1,
    moduleIds: ['m02-conditionals'],
    order: 14,
    title: 'Kiểm tra năm nhuận chuẩn lịch Dương',
    category: 'leetcode',
    difficulty: 3,
    estimatedMinutes: 5,
    tags: ['boolean', 'modulo', 'logic'],
    statementMarkdown: `**Mô tả bài toán:**
Cho một số nguyên dương $Y$ đại diện cho năm. Hãy kiểm tra xem $Y$ có phải là năm nhuận theo lịch Dương hay không.

*Quy tắc:* Năm nhuận là năm chia hết cho $400$, **HOẶC** chia hết cho $4$ nhưng đồng thời không chia hết cho $100$.

**Đầu vào (Input):**
* Một số nguyên dương $Y$.

**Đầu ra (Output):**
* In \`True\` nếu $Y$ là năm nhuận, ngược lại in \`False\`.

**Ràng buộc (Constraints):**
* $1 \\le Y \\le 10^5$

**Sample Test Case:**
* **Input:** \`2000\`
* **Output:** \`True\`
* **Giải thích:** Năm $2000$ chia hết cho $400$ nên là năm nhuận.`,
    starterCode: `# Kiểm tra năm Y có phải năm nhuận hay không
`,
    solutionCode: `nam = int(input())
la_nam_nhuan = (nam % 400 == 0) or (nam % 4 == 0 and nam % 100 != 0)
print(la_nam_nhuan)
`,
    hints: [
      'Không chỉ kiểm tra nam % 4 == 0 vì các năm tròn thế kỷ như 1900, 2100 KHÔNG phải năm nhuận.',
      'Ghép hai điều kiện bằng toán tử logic or và and kèm dấu ngoặc rõ ràng.',
      'Biểu thức (nam % 400 == 0) or (nam % 4 == 0 and nam % 100 != 0) trả về thẳng giá trị True/False.',
    ],
    testCases: [
      { id: 't1', input: '2000', expectedOutput: 'True', isHidden: false },
      { id: 't2', input: '1900', expectedOutput: 'False', isHidden: false, explanation: 'Chia hết cho 100 nhưng không chia hết cho 400' },
      { id: 't3', input: '2024', expectedOutput: 'True', isHidden: true },
      { id: 't4', input: '2026', expectedOutput: 'False', isHidden: true },
      { id: 't5', input: '2400', expectedOutput: 'True', isHidden: true },
    ],
    astRules: { forbidHardcodedOutput: true },
  },

  // =========================================================================
  // NHÓM 3: TỔNG HỢP & BẪY BIÊN (4 BÀI)
  // =========================================================================
  {
    id: 'ar-c1-15',
    stageId: 1,
    moduleIds: ['m01-basics', 'm02-conditionals'],
    order: 15,
    title: 'Phân loại tam giác đầy đủ',
    category: 'synthesis',
    difficulty: 4,
    estimatedMinutes: 12,
    tags: ['geometry', 'float-precision', 'if-elif-else'],
    statementMarkdown: `**Mô tả bài toán:**
Cho ba số thực $a, b, c$ là độ dài 3 đoạn thẳng. Hãy kiểm tra chúng có tạo thành một tam giác hợp lệ hay không, và nếu có thì phân loại chính xác dạng tam giác (chấp nhận sai số số thực $\\varepsilon = 10^{-6}$ cho định lý Pytago).

**Đầu vào (Input):**
* Dòng 1: Số thực $a$.
* Dòng 2: Số thực $b$.
* Dòng 3: Số thực $c$.

**Đầu ra (Output):**
* Nếu không tạo thành tam giác hợp lệ: In \`Khong phai tam giac\`.
* Nếu hợp lệ, in đúng một trong 5 kết quả theo thứ tự ưu tiên:
  * \`Tam giac deu\` (3 cạnh bằng nhau)
  * \`Tam giac vuong can\` (vừa vuông vừa cân)
  * \`Tam giac vuong\` (thỏa mãn định lý Pytago)
  * \`Tam giac can\` (có 2 cạnh bằng nhau)
  * \`Tam giac thuong\` (trường hợp còn lại)

**Ràng buộc (Constraints):**
* $-10^4 \\le a, b, c \\le 10^4$

**Sample Test Case:**
* **Input:**
\`\`\`text
3.0
4.0
5.0
\`\`\`
* **Output:** \`Tam giac vuong\`
* **Giải thích:** Ba cạnh dương, thỏa bất đẳng thức tam giác và $3^2 + 4^2 = 5^2$.`,
    starterCode: `# Kiểm tra điều kiện tồn tại và phân loại tam giác đầy đủ
`,
    solutionCode: `a = float(input())
b = float(input())
c = float(input())

eps_side = 1e-9
eps_pytago = 1e-6

if a <= 0 or b <= 0 or c <= 0 or (a + b <= c) or (a + c <= b) or (b + c <= a):
    print("Khong phai tam giac")
elif abs(a - b) < eps_side and abs(b - c) < eps_side:
    print("Tam giac deu")
else:
    x, y, z = sorted([a, b, c])
    la_vuong = abs(x * x + y * y - z * z) < eps_pytago
    la_can = abs(x - y) < eps_side or abs(y - z) < eps_side

    if la_vuong and la_can:
        print("Tam giac vuong can")
    elif la_vuong:
        print("Tam giac vuong")
    elif la_can:
        print("Tam giac can")
    else:
        print("Tam giac thuong")
`,
    hints: [
      'Điều kiện không phải tam giác: có cạnh <= 0 hoặc tổng 2 cạnh <= cạnh còn lại.',
      'Sắp xếp 3 cạnh tăng dần x <= y <= z giúp kiểm tra Pytago chỉ với 1 biểu thức: abs(x*x + y*y - z*z) < 1e-6.',
      'Nhớ xét trường hợp Tam giac vuong can TRƯỚC hai nhánh riêng lẻ vuong và can (ví dụ cạnh 1, 1, 1.41421356).',
    ],
    testCases: [
      { id: 't1', input: '3.0\n4.0\n5.0', expectedOutput: 'Tam giac vuong', isHidden: false },
      { id: 't2', input: '5\n5\n5', expectedOutput: 'Tam giac deu', isHidden: false },
      { id: 't3', input: '1\n1\n1.41421356', expectedOutput: 'Tam giac vuong can', isHidden: true, explanation: 'Bẫy sai số số thực cho tam giác vuông cân' },
      { id: 't4', input: '5\n5\n8', expectedOutput: 'Tam giac can', isHidden: true },
      { id: 't5', input: '4\n5\n6', expectedOutput: 'Tam giac thuong', isHidden: true },
      { id: 't6', input: '1\n2\n3', expectedOutput: 'Khong phai tam giac', isHidden: true },
      { id: 't7', input: '-3\n4\n5', expectedOutput: 'Khong phai tam giac', isHidden: true },
    ],
    astRules: { mustUseNodes: ['If'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c1-16',
    stageId: 1,
    moduleIds: ['m01-basics', 'm02-conditionals'],
    order: 16,
    title: 'Tính tiền điện sinh hoạt lũy tiến 3 nấc',
    category: 'synthesis',
    difficulty: 4,
    estimatedMinutes: 10,
    tags: ['tiered-pricing', 'if-elif-else', 'validation'],
    statementMarkdown: `**Mô tả bài toán:**
Cho số điện tiêu thụ $K$ (kWh) trong tháng. Hãy tính tổng tiền điện theo bảng giá lũy tiến 3 nấc:
* Nấc 1 ($50$ kWh đầu tiên): $1800$ VNĐ/kWh.
* Nấc 2 ($50$ kWh tiếp theo, từ kWh thứ $51$ đến $100$): $2000$ VNĐ/kWh.
* Nấc 3 (phần vượt quá $100$ kWh): $2500$ VNĐ/kWh.

**Đầu vào (Input):**
* Một số thực $K$ đại diện cho số kWh điện tiêu thụ.

**Đầu ra (Output):**
* Nếu $K < 0$: In \`So dien khong hop le!\`.
* Ngược lại: In một số nguyên duy nhất là tổng tiền điện (làm tròn theo \`round()\`).

**Ràng buộc (Constraints):**
* $-100 \\le K \\le 10^6$

**Sample Test Case:**
* **Input:** \`120.0\`
* **Output:** \`240000\`
* **Giải thích:** $50 \\times 1800 + 50 \\times 2000 + 20 \\times 2500 = 90000 + 100000 + 50000 = 240000$.`,
    starterCode: `# Tính tiền điện lũy tiến 3 nấc và chặn số điện âm
`,
    solutionCode: `kwh = float(input())

if kwh < 0:
    print("So dien khong hop le!")
else:
    if kwh <= 50:
        tien = kwh * 1800
    elif kwh <= 100:
        tien = 50 * 1800 + (kwh - 50) * 2000
    else:
        tien = 50 * 1800 + 50 * 2000 + (kwh - 100) * 2500
    print(round(tien))
`,
    hints: [
      'Đừng nhân toàn bộ K với đơn giá của nấc cao nhất — mỗi phần điện trong từng nấc tính theo giá riêng của nấc đó.',
      'Với K > 100: 50 số đầu cố định là 90000đ, 50 số tiếp cố định là 100000đ, chỉ nhân phần (K - 100) với 2500đ.',
      'Nhớ bắt trường hợp biên K < 0 trước khi tính toán và dùng round(tien) khi in.',
    ],
    testCases: [
      { id: 't1', input: '120.0', expectedOutput: '240000', isHidden: false },
      { id: 't2', input: '0', expectedOutput: '0', isHidden: true },
      { id: 't3', input: '50', expectedOutput: '90000', isHidden: true },
      { id: 't4', input: '100', expectedOutput: '190000', isHidden: true },
      { id: 't5', input: '75.5', expectedOutput: '141000', isHidden: true },
      { id: 't6', input: '-5', expectedOutput: 'So dien khong hop le!', isHidden: true },
    ],
    astRules: { mustUseNodes: ['If'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c1-17',
    stageId: 1,
    moduleIds: ['m01-basics', 'm02-conditionals'],
    order: 17,
    title: 'Đổi tiền ATM tối ưu ít tờ nhất',
    category: 'synthesis',
    difficulty: 4,
    estimatedMinutes: 10,
    tags: ['greedy', 'floor-division', 'modulo'],
    statementMarkdown: `**Mô tả bài toán:**
Một cây ATM có 4 khay tiền với các mệnh giá $500\\,000$, $200\\,000$, $100\\,000$ và $50\\,000$ VNĐ. Cho số tiền cần đổi $N$, hãy quy đổi ra **ít tờ tiền nhất** có thể và báo phần tiền dư nhỏ hơn $50\\,000$ không thể đổi.

**Đầu vào (Input):**
* Một số nguyên không âm $N$.

**Đầu ra (Output):**
* In chính xác 5 dòng theo thứ tự:
\`\`\`text
500k: [SO_TO]
200k: [SO_TO]
100k: [SO_TO]
50k: [SO_TO]
Du: [TIEN_DU]
\`\`\`

**Ràng buộc (Constraints):**
* $0 \\le N \\le 10^9$

**Sample Test Case:**
* **Input:** \`1380000\`
* **Output:**
\`\`\`text
500k: 2
200k: 1
100k: 1
50k: 1
Du: 30000
\`\`\`
* **Giải thích:** $1\\,380\\,000 = 2 \\times 500\\text{k} + 1 \\times 200\\text{k} + 1 \\times 100\\text{k} + 1 \\times 50\\text{k} + 30\\,000$ dư.`,
    starterCode: `# Quy đổi số tiền N thành ít tờ tiền nhất (500k, 200k, 100k, 50k) và tiền dư
`,
    solutionCode: `so_tien = int(input())

to_500k = so_tien // 500000
so_tien %= 500000

to_200k = so_tien // 200000
so_tien %= 200000

to_100k = so_tien // 100000
so_tien %= 100000

to_50k = so_tien // 50000
tien_du = so_tien % 50000

print(f"500k: {to_500k}")
print(f"200k: {to_200k}")
print(f"100k: {to_100k}")
print(f"50k: {to_50k}")
print(f"Du: {tien_du}")
`,
    hints: [
      'Để tổng số tờ ít nhất, luôn ưu tiên rút tối đa tờ mệnh giá lớn nhất trước (500k rồi giảm dần).',
      'Với mỗi mệnh giá M: số tờ là so_tien // M, số tiền còn lại cập nhật bằng so_tien %= M.',
      'Phần dư cuối cùng sau khi chia cho 50000 chính là giá trị in ở dòng Du.',
    ],
    testCases: [
      { id: 't1', input: '1380000', expectedOutput: '500k: 2\n200k: 1\n100k: 1\n50k: 1\nDu: 30000', isHidden: false },
      { id: 't2', input: '0', expectedOutput: '500k: 0\n200k: 0\n100k: 0\n50k: 0\nDu: 0', isHidden: true },
      { id: 't3', input: '45000', expectedOutput: '500k: 0\n200k: 0\n100k: 0\n50k: 0\nDu: 45000', isHidden: true },
      { id: 't4', input: '850000', expectedOutput: '500k: 1\n200k: 1\n100k: 1\n50k: 1\nDu: 0', isHidden: true },
      { id: 't5', input: '1000000', expectedOutput: '500k: 2\n200k: 0\n100k: 0\n50k: 0\nDu: 0', isHidden: true },
    ],
    astRules: { forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c1-18',
    stageId: 1,
    moduleIds: ['m01-basics', 'm02-conditionals'],
    order: 18,
    title: 'Đồng hồ cộng thêm 1 giây',
    category: 'synthesis',
    difficulty: 4,
    estimatedMinutes: 10,
    tags: ['time', 'carry-over', 'formatting'],
    statementMarkdown: `**Mô tả bài toán:**
Cho thời điểm hiện tại gồm Giờ $H$, Phút $M$ và Giây $S$. Hãy tính và in ra thời điểm sau đó đúng $1$ giây theo định dạng chuẩn \`HH:MM:SS\`.

**Đầu vào (Input):**
* Dòng 1: Số nguyên $H$ ($0 \\le H \\le 23$).
* Dòng 2: Số nguyên $M$ ($0 \\le M \\le 59$).
* Dòng 3: Số nguyên $S$ ($0 \\le S \\le 59$).

**Đầu ra (Output):**
* Chuỗi thời gian sau $1$ giây theo định dạng \`HH:MM:SS\` (mỗi thành phần luôn có đủ $2$ chữ số).

**Ràng buộc (Constraints):**
* $0 \\le H \\le 23$
* $0 \\le M, S \\le 59$

**Sample Test Case:**
* **Input:**
\`\`\`text
23
59
59
\`\`\`
* **Output:** \`00:00:00\`
* **Giải thích:** Sau $23:59:59$ đồng hồ bước sang ngày mới tại $00:00:00$.`,
    starterCode: `# Tính thời điểm sau đúng 1 giây và in dạng HH:MM:SS
`,
    solutionCode: `gio = int(input())
phut = int(input())
giay = int(input()) + 1

if giay == 60:
    giay = 0
    phut += 1
    if phut == 60:
        phut = 0
        gio += 1
        if gio == 24:
            gio = 0

print(f"{gio:02d}:{phut:02d}:{giay:02d}")
`,
    hints: [
      'Cách 1 (Rẽ nhánh nhớ tràn): Tăng giây lên 1; nếu bằng 60 thì đặt về 0 và tăng phút; tương tự cho giờ và mốc 24.',
      'Cách 2 (Toán học 1 dòng): Quy hết ra tổng giây (gio * 3600 + phut * 60 + giay + 1) % 86400 rồi đổi ngược lại.',
      'Đừng quên định dạng :02d để 0 giờ 0 phút 1 giây in ra 00:00:01.',
    ],
    testCases: [
      { id: 't1', input: '23\n59\n59', expectedOutput: '00:00:00', isHidden: false },
      { id: 't2', input: '12\n30\n45', expectedOutput: '12:30:46', isHidden: false },
      { id: 't3', input: '0\n0\n59', expectedOutput: '00:01:00', isHidden: true },
      { id: 't4', input: '9\n59\n59', expectedOutput: '10:00:00', isHidden: true },
      { id: 't5', input: '0\n0\n0', expectedOutput: '00:00:01', isHidden: true },
    ],
    astRules: { mustUseNodes: ['JoinedStr'], forbidHardcodedOutput: true },
  },
];
