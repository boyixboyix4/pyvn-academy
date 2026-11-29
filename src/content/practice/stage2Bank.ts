import type { PracticeExercise, PracticeStageMeta } from './practiceTypes';

export const STAGE_2_META: PracticeStageMeta = {
  stageId: 2,
  title: 'Chặng 2: Xử lý Chuỗi & Vòng lặp',
  subtitle: 'String methods, Slicing, Format Specifier, while/for, tối ưu vòng lặp & Prefix Sum',
  moduleIds: ['m03-strings', 'm04-loops'],
  difficultyRange: [2, 5],
};

export const STAGE_2_BANK: PracticeExercise[] = [
  // =========================================================================
  // NHÓM 1: BUGFIX PHẢN XẠ (4 BÀI)
  // =========================================================================
  {
    id: 'ar-c2-01',
    stageId: 2,
    moduleIds: ['m03-strings'],
    order: 1,
    title: 'Bẫy chuỗi bất biến (Immutable)',
    category: 'bugfix',
    difficulty: 2,
    estimatedMinutes: 4,
    tags: ['string', 'immutable', 'strip', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Đoạn mã cho sẵn cần chuẩn hóa một tên nhãn sản phẩm: xóa khoảng trắng thừa ở hai đầu, chuyển toàn bộ sang chữ thường rồi viết hoa riêng chữ cái đầu tiên. Tuy nhiên, chương trình đang quên gán lại kết quả và cố sửa trực tiếp \`s[0]\` gây lỗi \`TypeError\`. Hãy sửa lại cho đúng.

**Đầu vào (Input):**
* Một dòng chứa chuỗi $S$ (có thể chứa khoảng trắng thừa ở hai đầu hoặc chỉ gồm khoảng trắng).

**Đầu ra (Output):**
* Chuỗi sau khi đã xóa khoảng trắng hai đầu, viết hoa ký tự đầu tiên và viết thường các ký tự còn lại. Nếu sau khi xóa khoảng trắng chuỗi rỗng thì in dòng trống.

**Ràng buộc (Constraints):**
* $0 \\le \\vert S \\vert \\le 200$

**Sample Test Case:**
* **Input:** \`   pYTHON   \`
* **Output:** \`Python\`
* **Giải thích:** Sau khi bỏ khoảng trắng hai đầu được \`pYTHON\`, chuyển về \`Python\`.`,
    starterCode: `# Sửa lỗi thao tác trên chuỗi bất biến (str) dưới đây
s = input()
s.strip().lower()
if len(s) > 0:
    s[0] = s[0].upper()
print(s)
`,
    solutionCode: `s = input().strip().lower()
if len(s) > 0:
    s = s[0].upper() + s[1:]
print(s)
`,
    hints: [
      'Chuỗi (str) trong Python là bất biến (immutable): mọi phương thức như .strip(), .lower() đều trả về chuỗi MỚI chứ không tự sửa chuỗi cũ.',
      'Không thể gán trực tiếp s[0] = ... vì Python cấm thay đổi ký tự tại chỗ trên chuỗi.',
      'Hãy gán lại s = input().strip().lower(), sau đó ghép s = s[0].upper() + s[1:] (hoặc dùng s.capitalize()).',
    ],
    testCases: [
      { id: 't1', input: '   pYTHON   ', expectedOutput: 'Python', isHidden: false },
      { id: 't2', input: '  hELLO wORLD  ', expectedOutput: 'Hello world', isHidden: true },
      { id: 't3', input: '  a  ', expectedOutput: 'A', isHidden: true },
      { id: 't4', input: '     ', expectedOutput: '', isHidden: true, explanation: 'Bẫy biên chuỗi chỉ gồm khoảng trắng' },
      { id: 't5', input: 'LAPTRINH', expectedOutput: 'Laptrinh', isHidden: true },
    ],
    astRules: { forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c2-02',
    stageId: 2,
    moduleIds: ['m04-loops'],
    order: 2,
    title: 'Bẫy vòng lặp while vô hạn với continue',
    category: 'bugfix',
    difficulty: 2,
    estimatedMinutes: 4,
    tags: ['while', 'continue', 'infinite-loop', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Đoạn mã cho sẵn sử dụng vòng lặp \`while\` để tính tổng các số nguyên từ $1$ đến $N$ mà **không chia hết cho $3$**. Tuy nhiên, chương trình sẽ bị treo vô hạn khi gặp số chia hết cho $3$ do quên tăng biến đếm trước lệnh \`continue\`. Hãy sửa lỗi này.

**Đầu vào (Input):**
* Một số nguyên không âm $N$.

**Đầu ra (Output):**
* Một số nguyên duy nhất là tổng các số từ $1$ đến $N$ không chia hết cho $3$.

**Ràng buộc (Constraints):**
* $0 \\le N \\le 10^4$

**Sample Test Case:**
* **Input:** \`5\`
* **Output:** \`12\`
* **Giải thích:** Các số từ $1$ đến $5$ không chia hết cho $3$ là $1, 2, 4, 5$, có tổng bằng $1 + 2 + 4 + 5 = 12$.`,
    starterCode: `# Sửa lỗi vòng lặp while bị kẹt vô hạn khi gặp continue
n = int(input())
tong = 0
i = 1
while i <= n:
    if i % 3 == 0:
        continue
    tong += i
    i += 1
print(tong)
`,
    solutionCode: `n = int(input())
tong = 0
i = 1
while i <= n:
    if i % 3 == 0:
        i += 1
        continue
    tong += i
    i += 1
print(tong)
`,
    hints: [
      'Khi i = 3, lệnh continue nhảy thẳng về đầu vòng while và bỏ qua dòng i += 1 ở cuối khối.',
      'Biến i bị giữ mãi ở giá trị 3 khiến điều kiện i <= n luôn đúng mãi mãi.',
      'Hãy tăng i += 1 ngay trước lệnh continue (hoặc đảo logic thành if i % 3 != 0: tong += i).',
    ],
    testCases: [
      { id: 't1', input: '5', expectedOutput: '12', isHidden: false },
      { id: 't2', input: '0', expectedOutput: '0', isHidden: true },
      { id: 't3', input: '3', expectedOutput: '3', isHidden: true },
      { id: 't4', input: '10', expectedOutput: '37', isHidden: true },
      { id: 't5', input: '1', expectedOutput: '1', isHidden: true },
    ],
    astRules: { mustUseNodes: ['While'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c2-03',
    stageId: 2,
    moduleIds: ['m04-loops'],
    order: 3,
    title: 'Bẫy lệch 1 bước (Off-by-one) của range()',
    category: 'bugfix',
    difficulty: 2,
    estimatedMinutes: 4,
    tags: ['for', 'range', 'off-by-one', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Đoạn mã cho sẵn cần tính tổng các số từ $1$ đến $N$ (dòng 1) và in dãy số đếm ngược từ $N$ về $1$ (dòng 2). Do hiểu nhầm điểm dừng của hàm \`range()\`, cả hai vòng lặp đều bị thiếu đúng $1$ phần tử ở cuối. Hãy sửa lại cho chính xác.

**Đầu vào (Input):**
* Một số nguyên dương $N$.

**Đầu ra (Output):**
* Dòng 1: Tổng $1 + 2 + \\dots + N$.
* Dòng 2: Các số từ $N$ giảm dần về $1$, cách nhau bởi một dấu cách.

**Ràng buộc (Constraints):**
* $1 \\le N \\le 1000$

**Sample Test Case:**
* **Input:** \`5\`
* **Output:**
\`\`\`text
15
5 4 3 2 1
\`\`\`
* **Giải thích:** Tổng $1+2+3+4+5 = 15$ và dãy đếm ngược đủ từ $5$ xuống $1$.`,
    starterCode: `# Sửa lỗi thiếu 1 phần tử ở điểm dừng của range()
n = int(input())

tong = 0
for i in range(1, n):
    tong += i
print(tong)

dem_nguoc = []
for i in range(n, 1, -1):
    dem_nguoc.append(str(i))
print(" ".join(dem_nguoc))
`,
    solutionCode: `n = int(input())

tong = 0
for i in range(1, n + 1):
    tong += i
print(tong)

dem_nguoc = []
for i in range(n, 0, -1):
    dem_nguoc.append(str(i))
print(" ".join(dem_nguoc))
`,
    hints: [
      'Trong Python, range(start, stop, step) luôn dừng TRƯỚC giá trị stop (không bao gồm stop).',
      'Để duyệt từ 1 đến n (lấy cả n), tham số thứ hai phải là n + 1.',
      'Để đếm ngược từ n về 1 (lấy cả 1) với bước -1, điểm dừng phải là 0: range(n, 0, -1).',
    ],
    testCases: [
      { id: 't1', input: '5', expectedOutput: '15\n5 4 3 2 1', isHidden: false },
      { id: 't2', input: '1', expectedOutput: '1\n1', isHidden: true, explanation: 'Bẫy biên N = 1' },
      { id: 't3', input: '3', expectedOutput: '6\n3 2 1', isHidden: true },
      { id: 't4', input: '10', expectedOutput: '55\n10 9 8 7 6 5 4 3 2 1', isHidden: true },
    ],
    astRules: { mustUseNodes: ['For'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c2-04',
    stageId: 2,
    moduleIds: ['m03-strings'],
    order: 4,
    title: 'Bẫy cắt chuỗi Slicing ngược & chỉ số âm',
    category: 'bugfix',
    difficulty: 2,
    estimatedMinutes: 4,
    tags: ['slicing', 'negative-index', 'string', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Cho chuỗi $S$ có độ dài tối thiểu $4$ ký tự. Đoạn mã cần in ra chuỗi đảo ngược hoàn toàn (dòng 1) và đúng $4$ ký tự cuối cùng của chuỗi gốc (dòng 2), nhưng cả hai biểu thức Slicing đều đang bị sót mất ký tự biên. Hãy sửa lại.

**Đầu vào (Input):**
* Một chuỗi $S$ có ít nhất $4$ ký tự.

**Đầu ra (Output):**
* Dòng 1: Chuỗi $S$ đảo ngược từ cuối về đầu.
* Dòng 2: Đúng $4$ ký tự cuối cùng của $S$.

**Ràng buộc (Constraints):**
* $4 \\le \\vert S \\vert \\le 200$

**Sample Test Case:**
* **Input:** \`Python314\`
* **Output:**
\`\`\`text
413nohtyP
n314
\`\`\`
* **Giải thích:** Đảo ngược \`Python314\` được \`413nohtyP\` và $4$ ký tự cuối là \`n314\`.`,
    starterCode: `# Sửa hai lỗi cắt lát chuỗi (Slicing) dưới đây
s = input()
dao_nguoc = s[len(s):0:-1]
bon_ky_tu_cuoi = s[-4:-1]
print(dao_nguoc)
print(bon_ky_tu_cuoi)
`,
    solutionCode: `s = input()
dao_nguoc = s[::-1]
bon_ky_tu_cuoi = s[-4:]
print(dao_nguoc)
print(bon_ky_tu_cuoi)
`,
    hints: [
      'Cắt lát s[start:stop:step] không bao gồm vị trí stop, nên stop = 0 sẽ bỏ sót ký tự đầu tiên s[0].',
      'Tương tự, s[-4:-1] dừng trước ký tự cuối cùng s[-1] nên chỉ lấy được 3 ký tự.',
      'Để lấy chạm tới biên cuối/đầu, hãy bỏ trống vị trí stop: s[::-1] và s[-4:].',
    ],
    testCases: [
      { id: 't1', input: 'Python314', expectedOutput: '413nohtyP\nn314', isHidden: false },
      { id: 't2', input: 'abcd', expectedOutput: 'dcba\nabcd', isHidden: true },
      { id: 't3', input: '12345', expectedOutput: '54321\n2345', isHidden: true },
      { id: 't4', input: 'VN-2026', expectedOutput: '6202-NV\n2026', isHidden: true },
    ],
    astRules: { forbidHardcodedOutput: true },
  },

  // =========================================================================
  // NHÓM 2: LUYỆN ĐỀ CHUẨN LEETCODE (8 BÀI)
  // =========================================================================
  {
    id: 'ar-c2-05',
    stageId: 2,
    moduleIds: ['m03-strings'],
    order: 5,
    title: 'Ẩn số thẻ ngân hàng & Địa chỉ Email',
    category: 'leetcode',
    difficulty: 2,
    estimatedMinutes: 6,
    tags: ['slicing', 'split', 'string-formatting'],
    statementMarkdown: `**Mô tả bài toán:**
Để bảo mật thông tin người dùng khi hiển thị, hãy ẩn số thẻ ngân hàng và tên tài khoản email theo quy tắc sau:
* **Số thẻ ($16$ chữ số):** Chỉ hiển thị $4$ số cuối theo định dạng \`****-****-****-[4_SO_CUOI]\`.
* **Email (\`user@domain\`):** Giữ nguyên phần \`@domain\`. Với phần \`user\`:
  * Nếu \`len(user) >= 3\`: Giữ ký tự đầu và ký tự cuối, thay toàn bộ các ký tự ở giữa bằng dấu \`*\`.
  * Nếu \`len(user) <= 2\`: Giữ ký tự đầu tiên, thay phần còn lại bằng dấu \`*\`.

**Đầu vào (Input):**
* Dòng 1: Chuỗi $C$ gồm đúng $16$ chữ số.
* Dòng 2: Chuỗi $E$ là địa chỉ email hợp lệ dạng \`user@domain\`.

**Đầu ra (Output):**
* Dòng 1: Số thẻ đã ẩn.
* Dòng 2: Địa chỉ email đã ẩn.

**Ràng buộc (Constraints):**
* $\\vert C \\vert = 16$
* Phần \`user\` có ít nhất $1$ ký tự và không chứa ký tự \`@\`.

**Sample Test Case:**
* **Input:**
\`\`\`text
4111222233331234
python@vn.edu
\`\`\`
* **Output:**
\`\`\`text
****-****-****-1234
p****n@vn.edu
\`\`\`
* **Giải thích:** Giữ $4$ số cuối \`1234\`; phần \`python\` có $6$ ký tự nên giữ \`p\`, \`n\` và thay $4$ ký tự giữa bằng \`****\`.`,
    starterCode: `# Ẩn 12 số đầu của thẻ ngân hàng và che phần tên email
`,
    solutionCode: `so_the = input().strip()
email = input().strip()

the_an = f"****-****-****-{so_the[-4:]}"
user, domain = email.split("@", 1)

if len(user) <= 2:
    user_an = user[0] + "*" * (len(user) - 1)
else:
    user_an = user[0] + "*" * (len(user) - 2) + user[-1]

print(the_an)
print(f"{user_an}@{domain}")
`,
    hints: [
      'Dùng cắt lát so_the[-4:] để lấy 4 chữ số cuối cùng của thẻ.',
      'Dùng email.split("@", 1) để tách chính xác hai phần user và domain.',
      'Xét riêng hai nhánh độ dài len(user) <= 2 và len(user) >= 3 để nhân đúng số lượng dấu *.',
    ],
    testCases: [
      { id: 't1', input: '4111222233331234\npython@vn.edu', expectedOutput: '****-****-****-1234\np****n@vn.edu', isHidden: false },
      { id: 't2', input: '9999888877770001\nan@gmail.com', expectedOutput: '****-****-****-0001\na*@gmail.com', isHidden: false, explanation: 'Bẫy biên user chỉ có 2 ký tự' },
      { id: 't3', input: '1234567890123456\nabc@test.io', expectedOutput: '****-****-****-3456\na*c@test.io', isHidden: true },
      { id: 't4', input: '0000000000009876\nx@py.vn', expectedOutput: '****-****-****-9876\nx@py.vn', isHidden: true, explanation: 'Bẫy biên user chỉ có 1 ký tự' },
      { id: 't5', input: '5555444433332222\nhoang.nam@company.com', expectedOutput: '****-****-****-2222\nh*******m@company.com', isHidden: true },
    ],
    astRules: { forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c2-06',
    stageId: 2,
    moduleIds: ['m03-strings'],
    order: 6,
    title: 'Chuẩn hóa họ tên tiếng Việt',
    category: 'leetcode',
    difficulty: 3,
    estimatedMinutes: 6,
    tags: ['string', 'split', 'join', 'normalize'],
    statementMarkdown: `**Mô tả bài toán:**
Cho một chuỗi họ tên $S$ nhập từ biểu mẫu có thể bị thừa khoảng trắng ở hai đầu, có nhiều khoảng trắng liên tiếp ở giữa các từ và viết hoa/thường lộn xộn. Hãy chuẩn hóa lại chuỗi họ tên sao cho gọn đẹp.

**Đầu vào (Input):**
* Một dòng chứa chuỗi $S$.

**Đầu ra (Output):**
* Chuỗi họ tên đã xóa toàn bộ khoảng trắng thừa, giữa hai từ liền kề chỉ có đúng $1$ dấu cách, chữ cái đầu mỗi từ viết hoa và các chữ cái còn lại viết thường.

**Ràng buộc (Constraints):**
* $0 \\le \\vert S \\vert \\le 500$

**Sample Test Case:**
* **Input:** \`   ngUyEn   vAn    aN  \`
* **Output:** \`Nguyen Van An\`
* **Giải thích:** Loại bỏ khoảng trắng dư ở đầu, cuối và giữa, đồng thời viết hoa chữ cái đầu từng từ.`,
    starterCode: `# Chuẩn hóa chuỗi họ tên: bỏ khoảng trắng thừa và viết hoa đầu mỗi từ
`,
    solutionCode: `ho_ten = input()
cac_tu = [tu.capitalize() for tu in ho_ten.split()]
print(" ".join(cac_tu))
`,
    hints: [
      'Gọi s.split() (không truyền đối số) sẽ tự động cắt sạch mọi khoảng trắng thừa ở hai đầu và gom nhiều khoảng trắng liên tiếp ở giữa.',
      'Duyệt qua từng từ và gọi tu.capitalize() để viết hoa chữ cái đầu, viết thường toàn bộ phần còn lại.',
      'Nối lại thành chuỗi hoàn chỉnh bằng " ".join(cac_tu).',
    ],
    testCases: [
      { id: 't1', input: '   ngUyEn   vAn    aN  ', expectedOutput: 'Nguyen Van An', isHidden: false },
      { id: 't2', input: '  TRẦN   thị   BÍCH  ', expectedOutput: 'Trần Thị Bích', isHidden: false },
      { id: 't3', input: 'le', expectedOutput: 'Le', isHidden: true },
      { id: 't4', input: '      ', expectedOutput: '', isHidden: true, explanation: 'Chuỗi chỉ chứa khoảng trắng' },
      { id: 't5', input: 'pHaM\tmInH   tUaN', expectedOutput: 'Pham Minh Tuan', isHidden: true },
    ],
    astRules: { forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c2-07',
    stageId: 2,
    moduleIds: ['m03-strings', 'm04-loops'],
    order: 7,
    title: 'Đếm số từ & Nguyên âm trong câu',
    category: 'leetcode',
    difficulty: 3,
    estimatedMinutes: 6,
    tags: ['string', 'for', 'counting'],
    statementMarkdown: `**Mô tả bài toán:**
Cho một dòng văn bản tiếng Anh/không dấu $S$. Hãy đếm tổng số từ (tách theo khoảng trắng) và tổng số ký tự nguyên âm tiếng Anh (\`a, e, i, o, u\`, không phân biệt chữ hoa hay chữ thường) xuất hiện trong $S$.

**Đầu vào (Input):**
* Một dòng chứa chuỗi $S$ (có thể rỗng hoặc chỉ chứa khoảng trắng).

**Đầu ra (Output):**
* Dòng 1: Số nguyên là tổng số từ trong câu.
* Dòng 2: Số nguyên là tổng số ký tự nguyên âm (\`a, e, i, o, u\`).

**Ràng buộc (Constraints):**
* $0 \\le \\vert S \\vert \\le 10^4$

**Sample Test Case:**
* **Input:** \`Hello Python 3.14\`
* **Output:**
\`\`\`text
3
3
\`\`\`
* **Giải thích:** Câu có $3$ từ (\`Hello\`, \`Python\`, \`3.14\`) và $3$ nguyên âm (\`e\`, \`o\`, \`o\`).`,
    starterCode: `# Đếm số từ và số ký tự nguyên âm (a, e, i, o, u) trong chuỗi đầu vào
`,
    solutionCode: `cau = input()
so_tu = len(cau.split())

nguyen_am = "aeiou"
dem_nguyen_am = 0
for ky_tu in cau.lower():
    if ky_tu in nguyen_am:
        dem_nguyen_am += 1

print(so_tu)
print(dem_nguyen_am)
`,
    hints: [
      'Đừng dùng len(cau.split(" ")) vì nó sẽ đếm nhầm khoảng trắng thừa thành từ rỗng — hãy dùng len(cau.split()).',
      'Chuyển chuỗi về chữ thường bằng cau.lower() trước khi duyệt từng ký tự.',
      'Kiểm tra nhanh bằng toán tử in: if ky_tu in "aeiou":.',
    ],
    testCases: [
      { id: 't1', input: 'Hello Python 3.14', expectedOutput: '3\n3', isHidden: false },
      { id: 't2', input: '     ', expectedOutput: '0\n0', isHidden: true, explanation: 'Bẫy biên chuỗi chỉ có khoảng trắng' },
      { id: 't3', input: 'AEIOU aeiou', expectedOutput: '2\n10', isHidden: true },
      { id: 't4', input: 'Rhythm fly', expectedOutput: '2\n0', isHidden: true },
      { id: 't5', input: '  Lap   trinh   co   ban  ', expectedOutput: '4\n4', isHidden: true },
    ],
    astRules: { forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c2-08',
    stageId: 2,
    moduleIds: ['m03-strings', 'm04-loops'],
    order: 8,
    title: 'Kiểm tra chuỗi đối xứng (Palindrome)',
    category: 'leetcode',
    difficulty: 3,
    estimatedMinutes: 7,
    tags: ['palindrome', 'isalnum', 'two-pointers'],
    statementMarkdown: `**Mô tả bài toán:**
Cho một chuỗi $S$ có thể chứa chữ cái, chữ số, khoảng trắng và dấu câu. Hãy kiểm tra xem sau khi **chỉ giữ lại chữ cái và chữ số** và chuyển hết sang chữ thường, chuỗi đó có phải là chuỗi đối xứng (đọc xuôi giống hệt đọc ngược) hay không.

**Đầu vào (Input):**
* Một dòng chứa chuỗi $S$.

**Đầu ra (Output):**
* In \`True\` nếu là chuỗi đối xứng, ngược lại in \`False\`. (Nếu sau khi lọc chuỗi rỗng thì coi là \`True\`).

**Ràng buộc (Constraints):**
* $0 \\le \\vert S \\vert \\le 10^5$

**Sample Test Case:**
* **Input:** \`A man, a plan, a canal: Panama\`
* **Output:** \`True\`
* **Giải thích:** Sau khi lọc chỉ giữ chữ cái/số và đổi về chữ thường được \`amanaplanacanalpanama\`, đọc xuôi và ngược giống nhau.`,
    starterCode: `# Kiểm tra chuỗi đối xứng bỏ qua dấu câu, khoảng trắng và hoa/thường
`,
    solutionCode: `s = input()
sach = "".join(ch.lower() for ch in s if ch.isalnum())
print(sach == sach[::-1])
`,
    hints: [
      'Dùng phương thức ch.isalnum() để giữ lại đúng chữ cái và chữ số (tự động bỏ dấu câu và khoảng trắng).',
      'Đừng quên chuyển từng ký tự về chữ thường bằng .lower().',
      'Sau khi gom thành chuỗi sạch, so sánh trực tiếp sach == sach[::-1] (hoặc dùng 2 chỉ số từ hai đầu chạy vào giữa).',
    ],
    testCases: [
      { id: 't1', input: 'A man, a plan, a canal: Panama', expectedOutput: 'True', isHidden: false },
      { id: 't2', input: 'race a car', expectedOutput: 'False', isHidden: false },
      { id: 't3', input: '   !!!,,,   ', expectedOutput: 'True', isHidden: true, explanation: 'Chuỗi rỗng sau khi lọc là đối xứng' },
      { id: 't4', input: '0P', expectedOutput: 'False', isHidden: true, explanation: 'Bẫy biên chữ số 0 và chữ cái P' },
      { id: 't5', input: '12321', expectedOutput: 'True', isHidden: true },
    ],
    astRules: { forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c2-09',
    stageId: 2,
    moduleIds: ['m04-loops'],
    order: 9,
    title: 'Dãy Fibonacci & Tổng số chẵn',
    category: 'leetcode',
    difficulty: 3,
    estimatedMinutes: 7,
    tags: ['fibonacci', 'for', 'sequence'],
    statementMarkdown: `**Mô tả bài toán:**
Cho số nguyên dương $N$. Hãy sinh $N$ số đầu tiên của dãy Fibonacci (quy ước $F_1 = 0, F_2 = 1$, và $F_i = F_{i-1} + F_{i-2}$ với mọi $i \\ge 3$), đồng thời tính tổng tất cả các số **chẵn** xuất hiện trong $N$ số đó.

**Đầu vào (Input):**
* Một số nguyên dương $N$.

**Đầu ra (Output):**
* Dòng 1: $N$ số Fibonacci đầu tiên cách nhau bởi đúng $1$ dấu cách.
* Dòng 2: Tổng các số chẵn trong $N$ số vừa in.

**Ràng buộc (Constraints):**
* $1 \\le N \\le 80$

**Sample Test Case:**
* **Input:** \`7\`
* **Output:**
\`\`\`text
0 1 1 2 3 5 8
10
\`\`\`
* **Giải thích:** $7$ số đầu tiên là $0, 1, 1, 2, 3, 5, 8$; các số chẵn là $0, 2, 8$ có tổng bằng $10$.`,
    starterCode: `# Sinh N số Fibonacci đầu tiên (bắt đầu từ 0, 1) và tính tổng các số chẵn
`,
    solutionCode: `n = int(input())
a, b = 0, 1
day_so = []
tong_chan = 0

for _ in range(n):
    day_so.append(str(a))
    if a % 2 == 0:
        tong_chan += a
    a, b = b, a + b

print(" ".join(day_so))
print(tong_chan)
`,
    hints: [
      'Khởi tạo a, b = 0, 1. Ở mỗi bước lặp trong N bước, ghi nhận giá trị a hiện tại rồi cập nhật đồng thời a, b = b, a + b.',
      'Cách viết vòng lặp với a, b tự xử lý đẹp cả các trường hợp biên N = 1 và N = 2 mà không cần tách nhánh rườm rà.',
      'Trong lúc sinh từng số a, nếu a % 2 == 0 thì cộng dồn ngay vào biến tong_chan.',
    ],
    testCases: [
      { id: 't1', input: '7', expectedOutput: '0 1 1 2 3 5 8\n10', isHidden: false },
      { id: 't2', input: '1', expectedOutput: '0\n0', isHidden: true, explanation: 'Bẫy biên N = 1' },
      { id: 't3', input: '2', expectedOutput: '0 1\n0', isHidden: true, explanation: 'Bẫy biên N = 2' },
      { id: 't4', input: '4', expectedOutput: '0 1 1 2\n2', isHidden: true },
      { id: 't5', input: '10', expectedOutput: '0 1 1 2 3 5 8 13 21 34\n44', isHidden: true },
    ],
    astRules: { forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c2-10',
    stageId: 2,
    moduleIds: ['m03-strings', 'm04-loops'],
    order: 10,
    title: 'In tam giác cân bằng sao',
    category: 'leetcode',
    difficulty: 3,
    estimatedMinutes: 6,
    tags: ['nested-loops', 'pattern', 'string-multiplication'],
    statementMarkdown: `**Mô tả bài toán:**
Cho số nguyên dương $H$ là chiều cao của một tam giác cân. Hãy vẽ tam giác cân gồm $H$ dòng bằng ký tự \`*\`, trong đó dòng thứ $i$ ($1 \\le i \\le H$) có đúng $H - i$ khoảng trắng ở đầu dòng và $2i - 1$ dấu \`*\`. Không được in khoảng trắng thừa ở cuối dòng.

**Đầu vào (Input):**
* Một số nguyên dương $H$.

**Đầu ra (Output):**
* $H$ dòng tạo thành tam giác cân bằng ký tự \`*\`.

**Ràng buộc (Constraints):**
* $1 \\le H \\le 30$

**Sample Test Case:**
* **Input:** \`3\`
* **Output:**
\`\`\`text
  *
 ***
*****
\`\`\`
* **Giải thích:** Dòng 1 có $2$ dấu cách + $1$ sao; dòng 2 có $1$ dấu cách + $3$ sao; dòng 3 có $0$ dấu cách + $5$ sao.`,
    starterCode: `# Vẽ tam giác cân chiều cao H bằng ký tự * (không thừa dấu cách cuối dòng)
`,
    solutionCode: `h = int(input())
for i in range(1, h + 1):
    khoang_trang = " " * (h - i)
    dau_sao = "*" * (2 * i - 1)
    print(khoang_trang + dau_sao)
`,
    hints: [
      'Với mỗi dòng i từ 1 đến H, đếm thử số khoảng trắng bên trái (H - i) và số dấu sao (2 * i - 1).',
      'Trong Python có thể nhân chuỗi trực tiếp: " " * (h - i) + "*" * (2 * i - 1), hoặc dùng 2 vòng lặp lồng nhau.',
      'Chú ý KHÔNG in thêm dấu cách bên phải các dấu sao để khớp chính xác từng dòng.',
    ],
    testCases: [
      { id: 't1', input: '3', expectedOutput: '  *\n ***\n*****', isHidden: false },
      { id: 't2', input: '1', expectedOutput: '*', isHidden: true },
      { id: 't3', input: '2', expectedOutput: ' *\n***', isHidden: true },
      { id: 't4', input: '4', expectedOutput: '   *\n  ***\n *****\n*******', isHidden: true },
    ],
    astRules: { mustUseNodes: ['For'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c2-11',
    stageId: 2,
    moduleIds: ['m04-loops'],
    order: 11,
    title: 'Đếm số nguyên tố trong đoạn [L, R]',
    category: 'leetcode',
    difficulty: 4,
    estimatedMinutes: 10,
    tags: ['prime', 'math', 'loop-optimization'],
    statementMarkdown: `**Mô tả bài toán:**
Cho hai số nguyên $L$ và $R$. Hãy đếm xem có bao nhiêu **số nguyên tố** nằm trong đoạn $[L, R]$ (tính cả $L$ và $R$). Hãy tối ưu vòng lặp kiểm tra ước số đến $\\lfloor \\sqrt{n} \\rfloor$ để chạy nhanh khi đoạn dữ liệu lớn.

**Đầu vào (Input):**
* Dòng 1: Số nguyên $L$.
* Dòng 2: Số nguyên $R$.

**Đầu ra (Output):**
* Một số nguyên duy nhất là số lượng số nguyên tố trong đoạn $[L, R]$. Nếu $L > R$, in \`0\`.

**Ràng buộc (Constraints):**
* $-10^4 \\le L, R \\le 2 \\times 10^5$
* $R - L \\le 5 \\times 10^4$

**Sample Test Case:**
* **Input:**
\`\`\`text
1
10
\`\`\`
* **Output:** \`4\`
* **Giải thích:** Trong đoạn $[1, 10]$ có $4$ số nguyên tố là $2, 3, 5, 7$ (số $1$ không phải số nguyên tố).`,
    starterCode: `# Đếm số lượng số nguyên tố trong đoạn [L, R] tối ưu đến căn bậc 2
`,
    solutionCode: `left = int(input())
right = int(input())

if left > right or right < 2:
    print(0)
else:
    start = max(2, left)
    dem = 0
    for n in range(start, right + 1):
        if n == 2:
            dem += 1
            continue
        if n % 2 == 0:
            continue
        la_nguyen_to = True
        d = 3
        while d * d <= n:
            if n % d == 0:
                la_nguyen_to = False
                break
            d += 2
        if la_nguyen_to:
            dem += 1
    print(dem)
`,
    hints: [
      'Các số nhỏ hơn 2 (bao gồm số âm, 0 và 1) KHÔNG phải số nguyên tố — có thể bắt đầu duyệt từ max(2, L).',
      'Nếu một số n có ước lớn hơn sqrt(n) thì chắc chắn có một ước tương ứng nhỏ hơn sqrt(n), nên chỉ cần kiểm tra đến khi d * d <= n.',
      'Loại nhanh các số chẵn > 2, chỉ thử các ước lẻ d = 3, 5, 7,... và dùng break ngay khi tìm thấy ước đầu tiên.',
    ],
    testCases: [
      { id: 't1', input: '1\n10', expectedOutput: '4', isHidden: false },
      { id: 't2', input: '-10\n2', expectedOutput: '1', isHidden: true, explanation: 'Bẫy số âm và số 2' },
      { id: 't3', input: '10\n5', expectedOutput: '0', isHidden: true, explanation: 'Bẫy biên L > R' },
      { id: 't4', input: '14\n16', expectedOutput: '0', isHidden: true },
      { id: 't5', input: '2\n2', expectedOutput: '1', isHidden: true },
      { id: 't6', input: '1\n100', expectedOutput: '25', isHidden: true },
    ],
    astRules: { forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c2-12',
    stageId: 2,
    moduleIds: ['m04-loops'],
    order: 12,
    title: 'Tìm UCLN & BCNN bằng thuật toán Euclid',
    category: 'leetcode',
    difficulty: 4,
    estimatedMinutes: 8,
    tags: ['euclid', 'gcd', 'lcm', 'while'],
    statementMarkdown: `**Mô tả bài toán:**
Cho hai số nguyên dương $a$ và $b$ rất lớn. Hãy tự cài đặt **thuật toán Euclid** bằng vòng lặp \`while\` (không dùng \`math.gcd\` hay \`math.lcm\`) để tìm Ước chung lớn nhất (UCLN) và Bội chung nhỏ nhất (BCNN) của $a$ và $b$.

**Đầu vào (Input):**
* Dòng 1: Số nguyên dương $a$.
* Dòng 2: Số nguyên dương $b$.

**Đầu ra (Output):**
* Dòng 1: $\\text{UCLN}(a, b)$.
* Dòng 2: $\\text{BCNN}(a, b)$.

**Ràng buộc (Constraints):**
* $1 \\le a, b \\le 10^{12}$

**Sample Test Case:**
* **Input:**
\`\`\`text
12
18
\`\`\`
* **Output:**
\`\`\`text
6
36
\`\`\`
* **Giải thích:** $\\text{UCLN}(12, 18) = 6$ và $\\text{BCNN}(12, 18) = \\frac{12 \\times 18}{6} = 36$.`,
    starterCode: `# Tự cài đặt thuật toán Euclid bằng vòng while (không dùng math.gcd / math.lcm)
`,
    solutionCode: `a = int(input())
b = int(input())

x, y = a, b
while y != 0:
    x, y = y, x % y

ucln = x
bcnn = (a // ucln) * b
print(ucln)
print(bcnn)
`,
    hints: [
      'Với a, b lên tới 10^12, duyệt thử từng ước số sẽ bị quá thời gian ngay lập tức.',
      'Thuật toán Euclid: chừng nào y != 0, thay cặp (x, y) bằng (y, x % y). Khi y == 0 thì x chính là UCLN.',
      'Giữ lại giá trị gốc a, b trước khi lặp để tính BCNN = (a // ucln) * b.',
    ],
    testCases: [
      { id: 't1', input: '12\n18', expectedOutput: '6\n36', isHidden: false },
      { id: 't2', input: '17\n13', expectedOutput: '1\n221', isHidden: true },
      { id: 't3', input: '1000000000\n250000000', expectedOutput: '250000000\n1000000000', isHidden: true },
      { id: 't4', input: '48\n48', expectedOutput: '48\n48', isHidden: true },
      { id: 't5', input: '1071\n462', expectedOutput: '21\n23562', isHidden: true },
    ],
    astRules: {
      mustUseNodes: ['While'],
      forbidCalls: ['gcd', 'lcm'],
      forbidHardcodedOutput: true,
    },
  },

  // =========================================================================
  // NHÓM 3: TỔNG HỢP & BẪY BIÊN (4 BÀI)
  // =========================================================================
  {
    id: 'ar-c2-13',
    stageId: 2,
    moduleIds: ['m03-strings', 'm04-loops'],
    order: 13,
    title: 'Mã hóa Caesar cho cả đoạn văn',
    category: 'synthesis',
    difficulty: 4,
    estimatedMinutes: 10,
    tags: ['cipher', 'ascii', 'ord', 'chr', 'modulo'],
    statementMarkdown: `**Mô tả bài toán:**
Cho một đoạn văn bản $S$ và số nguyên $K$ là độ dịch chuyển. Hãy mã hóa $S$ theo mật mã Caesar: mỗi chữ cái tiếng Anh (\`a-z\` hoặc \`A-Z\`) được dịch đi $K$ vị trí theo vòng tròn $26$ chữ cái, giữ nguyên chữ hoa/chữ thường, và giữ nguyên mọi ký tự khác (khoảng trắng, chữ số, dấu câu).

**Đầu vào (Input):**
* Dòng 1: Chuỗi văn bản $S$.
* Dòng 2: Số nguyên $K$ (có thể âm hoặc lớn hơn $26$).

**Đầu ra (Output):**
* Chuỗi văn bản sau khi mã hóa Caesar.

**Ràng buộc (Constraints):**
* $0 \\le \\vert S \\vert \\le 10^4$
* $-10^6 \\le K \\le 10^6$

**Sample Test Case:**
* **Input:**
\`\`\`text
Hello, World!
3
\`\`\`
* **Output:** \`Khoor, Zruog!\`
* **Giải thích:** Mỗi chữ cái tiến thêm $3$ bậc (\`H\` $\\rightarrow$ \`K\`, \`e\` $\\rightarrow$ \`h\`, ..., \`W\` $\\rightarrow$ \`Z\`), dấu phẩy, khoảng trắng và dấu chấm than giữ nguyên.`,
    starterCode: `# Mã hóa Caesar với độ dịch K bất kỳ (kể cả âm hoặc > 26)
`,
    solutionCode: `van_ban = input()
k = int(input()) % 26

ket_qua = []
for ch in van_ban:
    if 'a' <= ch <= 'z':
        ma_moi = (ord(ch) - ord('a') + k) % 26 + ord('a')
        ket_qua.append(chr(ma_moi))
    elif 'A' <= ch <= 'Z':
        ma_moi = (ord(ch) - ord('A') + k) % 26 + ord('A')
        ket_qua.append(chr(ma_moi))
    else:
        ket_qua.append(ch)

print("".join(ket_qua))
`,
    hints: [
      'Rút gọn độ dịch ngay từ đầu bằng shift = k % 26 — trong Python, phép % 26 tự động đưa cả số âm (như -3 -> 23) về đoạn [0, 25].',
      'Dùng ord(ch) để đổi ký tự sang mã ASCII và chr(ma) để đổi ngược lại.',
      'Xét riêng dải "a" <= ch <= "z" (mốc ord("a")) và "A" <= ch <= "Z" (mốc ord("A")), mọi ký tự khác giữ nguyên.',
    ],
    testCases: [
      { id: 't1', input: 'Hello, World!\n3', expectedOutput: 'Khoor, Zruog!', isHidden: false },
      { id: 't2', input: 'xyz XYZ\n3', expectedOutput: 'abc ABC', isHidden: false },
      { id: 't3', input: 'abc ABC\n-3', expectedOutput: 'xyz XYZ', isHidden: true, explanation: 'Bẫy độ dịch âm' },
      { id: 't4', input: 'Python 3.14!\n26', expectedOutput: 'Python 3.14!', isHidden: true },
      { id: 't5', input: 'Abc\n53', expectedOutput: 'Bcd', isHidden: true, explanation: 'Bẫy độ dịch lớn hơn 26' },
    ],
    astRules: { mustUseNodes: ['For'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c2-14',
    stageId: 2,
    moduleIds: ['m03-strings', 'm04-loops'],
    order: 14,
    title: 'Nén chuỗi ký tự liên tiếp (Run-Length Encoding)',
    category: 'synthesis',
    difficulty: 5,
    estimatedMinutes: 10,
    tags: ['string-compression', 'rle', 'for', 'edge-case'],
    statementMarkdown: `**Mô tả bài toán:**
Cho một chuỗi khác rỗng $S$ (phân biệt chữ hoa/thường). Hãy nén chuỗi bằng thuật toán **Run-Length Encoding**: mỗi nhóm các ký tự giống nhau đứng liên tiếp được thay bằng \`<ky_tu><so_lan_lien_tiep>\`.

**Đầu vào (Input):**
* Một chuỗi $S$ khác rỗng (không chứa khoảng trắng).

**Đầu ra (Output):**
* Chuỗi sau khi đã nén.

**Ràng buộc (Constraints):**
* $1 \\le \\vert S \\vert \\le 10^5$

**Sample Test Case:**
* **Input:** \`aaabbc\`
* **Output:** \`a3b2c1\`
* **Giải thích:** Gồm $3$ chữ \`a\` liên tiếp, $2$ chữ \`b\` liên tiếp và $1$ chữ \`c\`.`,
    starterCode: `# Nén chuỗi theo thuật toán Run-Length Encoding (VD: aaabbc -> a3b2c1)
`,
    solutionCode: `s = input().strip()
ket_qua = []
dem = 1

for i in range(1, len(s)):
    if s[i] == s[i - 1]:
        dem += 1
    else:
        ket_qua.append(f"{s[i - 1]}{dem}")
        dem = 1

ket_qua.append(f"{s[-1]}{dem}")
print("".join(ket_qua))
`,
    hints: [
      'Duyệt từ chỉ số i = 1 đến cuối chuỗi, so sánh s[i] với ký tự ngay trước nó s[i - 1].',
      'Nếu giống nhau thì tăng biến đếm; nếu khác thì đẩy nhóm trước vào danh sách kết quả và đặt lại dem = 1.',
      'Bẫy hay quên nhất: sau khi thoát vòng lặp, nhớ đẩy nốt nhóm ký tự cuối cùng (s[-1] và dem) vào kết quả!',
    ],
    testCases: [
      { id: 't1', input: 'aaabbc', expectedOutput: 'a3b2c1', isHidden: false },
      { id: 't2', input: 'a', expectedOutput: 'a1', isHidden: true, explanation: 'Bẫy chuỗi chỉ có 1 ký tự' },
      { id: 't3', input: 'aaAAaa', expectedOutput: 'a2A2a2', isHidden: true, explanation: 'Phân biệt chữ hoa/thường và nhóm lặp lại sau' },
      { id: 't4', input: 'abcd', expectedOutput: 'a1b1c1d1', isHidden: true },
      { id: 't5', input: 'zzzzzz', expectedOutput: 'z6', isHidden: true },
    ],
    astRules: { mustUseNodes: ['For'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c2-15',
    stageId: 2,
    moduleIds: ['m03-strings', 'm04-loops'],
    order: 15,
    title: 'Kiểm định mã đơn & In hóa đơn căn cột',
    category: 'synthesis',
    difficulty: 4,
    estimatedMinutes: 12,
    tags: ['validation', 'format-specifier', 'table', 'split'],
    statementMarkdown: `**Mô tả bài toán:**
Cho một mã đơn hàng và danh sách $N$ món hàng. Mã đơn hàng được coi là **hợp lệ** khi có đúng $4$ phần ngăn cách bởi dấu \`-\` theo khuôn \`VN-YYYY-XXXX-LOAI\`:
* Phần 1 là đúng \`VN\`.
* Phần 2 và Phần 3 đều gồm đúng $4$ chữ số (\`0-9\`).
* Phần 4 là \`STD\` hoặc \`PRO\`.

Nếu mã đơn hợp lệ, hãy in bảng hóa đơn căn cột đẹp mắt kèm dòng tổng cộng ở cuối.

**Đầu vào (Input):**
* Dòng 1: Chuỗi mã đơn hàng.
* Dòng 2: Số nguyên dương $N$ là số lượng món.
* $N$ dòng tiếp theo: Mỗi dòng có dạng \`<ten_mon>,<don_gia>\` (tên món tối đa $15$ ký tự, đơn giá là số nguyên).

**Đầu ra (Output):**
* Nếu mã đơn không hợp lệ: In duy nhất \`Ma don khong hop le!\`.
* Nếu hợp lệ:
  * In $N$ dòng cho từng món theo mẫu: \`f"{ten:<15} | {gia:>10,d} VND"\`.
  * In dòng cuối cùng theo mẫu: \`f"{'TONG CONG':<15} | {tong:>10,d} VND"\`.

**Ràng buộc (Constraints):**
* $1 \\le N \\le 20$
* $0 \\le \\text{don\\_gia} \\le 10^8$

**Sample Test Case:**
* **Input:**
\`\`\`text
VN-2026-0045-PRO
2
Ca phe sua,25000
Banh mi,18000
\`\`\`
* **Output:**
\`\`\`text
Ca phe sua      |     25,000 VND
Banh mi         |     18,000 VND
TONG CONG       |     43,000 VND
\`\`\`
* **Giải thích:** Mã đơn khớp đúng 4 quy tắc, cột tên căn trái rộng $15$, cột giá căn phải rộng $10$ có dấu phẩy hàng nghìn.`,
    starterCode: `# Kiểm tra mã đơn hàng VN-YYYY-XXXX-LOAI và in bảng hóa đơn căn cột
`,
    solutionCode: `ma_don = input().strip()
n = int(input())
danh_sach = []
for _ in range(n):
    ten, gia_str = input().strip().split(",")
    danh_sach.append((ten.strip(), int(gia_str.strip())))

cac_phan = ma_don.split("-")
hop_le = (
    len(cac_phan) == 4
    and cac_phan[0] == "VN"
    and len(cac_phan[1]) == 4 and cac_phan[1].isdigit()
    and len(cac_phan[2]) == 4 and cac_phan[2].isdigit()
    and cac_phan[3] in ("STD", "PRO")
)

if not hop_le:
    print("Ma don khong hop le!")
else:
    tong = 0
    for ten, gia in danh_sach:
        tong += gia
        print(f"{ten:<15} | {gia:>10,d} VND")
    print(f"{'TONG CONG':<15} | {tong:>10,d} VND")
`,
    hints: [
      'Dùng ma_don.split("-") để tách thành danh sách 4 phần, rồi kiểm tra lần lượt độ dài == 4, .isdigit() và thuộc ("STD", "PRO").',
      'Nhớ đọc đủ các dòng dữ liệu đầu vào trước hoặc thoát sạch sau khi kiểm tra mã đơn.',
      'Dùng bộ định dạng f-string: :<15 (căn trái rộng 15) và :>10,d (căn phải rộng 10, ngăn cách hàng nghìn bằng dấu phẩy).',
    ],
    testCases: [
      {
        id: 't1',
        input: 'VN-2026-0045-PRO\n2\nCa phe sua,25000\nBanh mi,18000',
        expectedOutput: 'Ca phe sua      |     25,000 VND\nBanh mi         |     18,000 VND\nTONG CONG       |     43,000 VND',
        isHidden: false,
      },
      {
        id: 't2',
        input: 'US-2026-0045-PRO\n1\nTra dao,30000',
        expectedOutput: 'Ma don khong hop le!',
        isHidden: false,
      },
      {
        id: 't3',
        input: 'VN-26-0045-STD\n1\nTra dao,30000',
        expectedOutput: 'Ma don khong hop le!',
        isHidden: true,
      },
      {
        id: 't4',
        input: 'VN-2026-0045-VIP\n1\nTra dao,30000',
        expectedOutput: 'Ma don khong hop le!',
        isHidden: true,
      },
      {
        id: 't5',
        input: 'VN-2025-9999-STD\n1\nMay pha ca phe,1250000',
        expectedOutput: 'May pha ca phe  |  1,250,000 VND\nTONG CONG       |  1,250,000 VND',
        isHidden: true,
      },
    ],
    astRules: { mustUseNodes: ['JoinedStr', 'For'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c2-16',
    stageId: 2,
    moduleIds: ['m04-loops'],
    order: 16,
    title: 'Truy vấn tổng đoạn với Mảng cộng dồn (Prefix Sum)',
    category: 'synthesis',
    difficulty: 5,
    estimatedMinutes: 12,
    tags: ['prefix-sum', 'optimization', 'range-query'],
    statementMarkdown: `**Mô tả bài toán:**
Cho một mảng gồm $N$ số nguyên $A_1, A_2, \\dots, A_N$ và $Q$ câu hỏi. Mỗi câu hỏi cho hai chỉ số $L, R$ ($1$-based), yêu cầu tính tổng các phần tử từ vị trí $L$ đến vị trí $R$.

Hãy sử dụng kỹ thuật **Mảng cộng dồn (Prefix Sum)** để trả lời mỗi câu hỏi trong thời gian $O(1)$ thay vì lặp cộng lại từ đầu.

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên dương $N$ và $Q$ cách nhau bởi dấu cách.
* Dòng 2: $N$ số nguyên $A_1, A_2, \\dots, A_N$ cách nhau bởi dấu cách.
* $Q$ dòng tiếp theo: Mỗi dòng gồm hai số nguyên $L, R$ ($1 \\le L \\le R \\le N$).

**Đầu ra (Output):**
* Gồm $Q$ dòng, dòng thứ $k$ là tổng $A_L + A_{L+1} + \\dots + A_R$ của câu hỏi thứ $k$.

**Ràng buộc (Constraints):**
* $1 \\le N, Q \\le 10^5$
* $-10^9 \\le A_i \\le 10^9$

**Sample Test Case:**
* **Input:**
\`\`\`text
5 3
2 4 -1 5 3
1 3
2 5
4 4
\`\`\`
* **Output:**
\`\`\`text
5
11
5
\`\`\`
* **Giải thích:** Tổng đoạn $[1, 3]$ là $2 + 4 + (-1) = 5$; đoạn $[2, 5]$ là $4 - 1 + 5 + 3 = 11$; đoạn $[4, 4]$ là $5$.`,
    starterCode: `# Xây dựng mảng cộng dồn P để trả lời Q truy vấn tổng đoạn [L, R] trong O(1)
`,
    solutionCode: `n, q = map(int, input().split())
mang = list(map(int, input().split()))

prefix = [0] * (n + 1)
for i in range(1, n + 1):
    prefix[i] = prefix[i - 1] + mang[i - 1]

ket_qua = []
for _ in range(q):
    left, right = map(int, input().split())
    ket_qua.append(str(prefix[right] - prefix[left - 1]))

print("\\n".join(ket_qua))
`,
    hints: [
      'Khởi tạo mảng prefix dài N + 1 phần tử với prefix[0] = 0; prefix[i] lưu tổng từ A_1 đến A_i.',
      'Tổng đoạn từ L đến R (đánh số từ 1) tính tức thì bằng đúng 1 phép trừ: prefix[R] - prefix[L - 1].',
      'Với N, Q lớn, gom kết quả vào danh sách rồi in một lần bằng "\\n".join(ket_qua) sẽ chạy cực nhanh.',
    ],
    testCases: [
      { id: 't1', input: '5 3\n2 4 -1 5 3\n1 3\n2 5\n4 4', expectedOutput: '5\n11\n5', isHidden: false },
      { id: 't2', input: '1 1\n-100\n1 1', expectedOutput: '-100', isHidden: true },
      { id: 't3', input: '4 2\n0 0 0 0\n1 4\n2 3', expectedOutput: '0\n0', isHidden: true },
      { id: 't4', input: '6 3\n10 -20 30 -40 50 -60\n1 6\n2 4\n5 6', expectedOutput: '-30\n-30\n-10', isHidden: true },
      {
        id: 't5',
        input: '5 2\n1000000000 1000000000 1000000000 1000000000 1000000000\n1 5\n3 4',
        expectedOutput: '5000000000\n2000000000',
        isHidden: true,
        explanation: 'Kiểm tra số nguyên lớn vượt 32-bit',
      },
    ],
    astRules: { mustUseNodes: ['For'], forbidHardcodedOutput: true },
  },
];
