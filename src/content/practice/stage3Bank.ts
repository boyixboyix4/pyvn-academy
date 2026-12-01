import type { PracticeExercise, PracticeStageMeta } from './practiceTypes';

export const STAGE_3_META: PracticeStageMeta = {
  stageId: 3,
  title: 'Chặng 3: Cấu trúc dữ liệu & Ngẫu nhiên',
  subtitle: 'List, Tuple, Set, Dictionary, Ma trận 2D, random.seed, Hash Map & Hai con trỏ',
  moduleIds: ['m05-data-structures'],
  difficultyRange: [2, 6],
};

export const STAGE_3_BANK: PracticeExercise[] = [
  // =========================================================================
  // NHÓM 1: BUGFIX PHẢN XẠ (4 BÀI)
  // =========================================================================
  {
    id: 'ar-c3-01',
    stageId: 3,
    moduleIds: ['m05-data-structures'],
    order: 1,
    title: 'Bẫy xóa phần tử khi đang duyệt list',
    category: 'bugfix',
    difficulty: 3,
    estimatedMinutes: 5,
    tags: ['list', 'remove', 'mutation', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Đoạn mã cho sẵn cần lọc bỏ **tất cả các số chẵn** ra khỏi danh sách số nguyên đầu vào. Tuy nhiên, việc gọi \`nums.remove(x)\` ngay trong lúc đang duyệt \`for x in nums\` làm dịch chỉ số và bỏ sót các số chẵn đứng liền nhau. Hãy sửa lại cho chính xác.

**Đầu vào (Input):**
* Một dòng chứa các số nguyên cách nhau bởi dấu cách.

**Đầu ra (Output):**
* Các số lẻ còn lại theo đúng thứ tự ban đầu, cách nhau bởi $1$ dấu cách. Nếu không còn phần tử nào, in \`EMPTY\`.

**Ràng buộc (Constraints):**
* $1 \\le N \\le 10^4$
* $-10^9 \\le A_i \\le 10^9$

**Sample Test Case:**
* **Input:** \`2 4 5 6 8\`
* **Output:** \`5\`
* **Giải thích:** Xóa toàn bộ các số chẵn $2, 4, 6, 8$, chỉ còn lại số lẻ $5$.`,
    starterCode: `# Sửa lỗi xóa phần tử trực tiếp khi đang duyệt list
nums = [int(x) for x in input().split()]
for x in nums:
    if x % 2 == 0:
        nums.remove(x)

if nums:
    print(" ".join(str(x) for x in nums))
else:
    print("EMPTY")
`,
    solutionCode: `nums = [int(x) for x in input().split()]
le = [x for x in nums if x % 2 != 0]

if le:
    print(" ".join(str(x) for x in le))
else:
    print("EMPTY")
`,
    hints: [
      'Khi gọi nums.remove(2), phần tử tiếp theo (số 4) bị kéo lùi về vị trí cũ, nhưng vòng lặp for đã nhảy sang chỉ số kế tiếp nên bỏ sót số 4.',
      'Nguyên tắc an toàn trong Python: KHÔNG xóa phần tử của list ngay khi đang duyệt trực tiếp trên nó.',
      'Hãy tạo một danh sách mới chỉ giữ lại các số lẻ bằng List Comprehension: [x for x in nums if x % 2 != 0].',
    ],
    testCases: [
      { id: 't1', input: '2 4 5 6 8', expectedOutput: '5', isHidden: false, explanation: 'Xóa sạch các số chẵn liền kề' },
      { id: 't2', input: '2 4 6 8', expectedOutput: 'EMPTY', isHidden: false },
      { id: 't3', input: '1 3 5', expectedOutput: '1 3 5', isHidden: true },
      { id: 't4', input: '0 -2 -3 4 -5', expectedOutput: '-3 -5', isHidden: true },
      { id: 't5', input: '10 20 1 30 40 3', expectedOutput: '1 3', isHidden: true },
    ],
    astRules: { forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c3-02',
    stageId: 3,
    moduleIds: ['m05-data-structures'],
    order: 2,
    title: 'Bẫy sao chép tham chiếu ma trận [[0] * n] * m',
    category: 'bugfix',
    difficulty: 3,
    estimatedMinutes: 5,
    tags: ['2d-list', 'aliasing', 'reference', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Đoạn mã cho sẵn khởi tạo một bảng lưới $M \\times N$ gồm toàn số $0$, sau đó gán giá trị $V$ vào đúng một ô ở hàng $r$, cột $c$ (đánh số từ $0$). Tuy nhiên, khi gán một ô thì toàn bộ cột $c$ của tất cả các hàng đều bị đổi theo. Hãy sửa lỗi khởi tạo tham chiếu này.

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên dương $M$ (số hàng) và $N$ (số cột).
* Dòng 2: Ba số nguyên $r, c, V$.

**Đầu ra (Output):**
* $M$ dòng, mỗi dòng gồm $N$ số nguyên của bảng sau khi cập nhật ô $(r, c)$, cách nhau bởi dấu cách.

**Ràng buộc (Constraints):**
* $1 \\le M, N \\le 50$
* $0 \\le r < M$, $0 \\le c < N$

**Sample Test Case:**
* **Input:**
\`\`\`text
2 3
0 1 9
\`\`\`
* **Output:**
\`\`\`text
0 9 0
0 0 0
\`\`\`
* **Giải thích:** Chỉ duy nhất ô tại hàng $0$, cột $1$ đổi thành $9$; hàng $1$ vẫn giữ nguyên toàn số $0$.`,
    starterCode: `# Sửa lỗi các hàng trong ma trận dùng chung cùng một vùng nhớ
m, n = [int(x) for x in input().split()]
r, c, val = [int(x) for x in input().split()]

grid = [[0] * n] * m
grid[r][c] = val

for hang in grid:
    print(" ".join(str(x) for x in hang))
`,
    solutionCode: `m, n = [int(x) for x in input().split()]
r, c, val = [int(x) for x in input().split()]

grid = [[0] * n for _ in range(m)]
grid[r][c] = val

for hang in grid:
    print(" ".join(str(x) for x in hang))
`,
    hints: [
      'Phép nhân [[0] * n] * m không tạo ra m hàng độc lập mà sao chép cùng một tham chiếu danh sách m lần.',
      'Vì mọi hàng cùng trỏ vào một đối tượng list duy nhất, sửa grid[0][1] sẽ làm đổi luôn grid[1][1], grid[2][1]...',
      'Khởi tạo từng hàng độc lập bằng List Comprehension: grid = [[0] * n for _ in range(m)].',
    ],
    testCases: [
      { id: 't1', input: '2 3\n0 1 9', expectedOutput: '0 9 0\n0 0 0', isHidden: false },
      { id: 't2', input: '3 3\n2 2 5', expectedOutput: '0 0 0\n0 0 0\n0 0 5', isHidden: true },
      { id: 't3', input: '1 4\n0 0 -7', expectedOutput: '-7 0 0 0', isHidden: true },
      { id: 't4', input: '3 1\n1 0 8', expectedOutput: '0\n8\n0', isHidden: true },
    ],
    astRules: { forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c3-03',
    stageId: 3,
    moduleIds: ['m05-data-structures'],
    order: 3,
    title: 'Bẫy KeyError & sửa tuple bất biến',
    category: 'bugfix',
    difficulty: 2,
    estimatedMinutes: 5,
    tags: ['dict', 'tuple', 'KeyError', 'TypeError', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Đoạn mã cho sẵn lưu bảng điểm ban đầu trong một \`dict\`, sau đó tìm điểm của một học sinh \`target\` (nếu chưa có trong bảng thì mặc định là $0$), lưu vào \`tuple\` \`ho_so = (target, diem_goc)\` rồi cộng thêm điểm thưởng \`bonus\`. Hiện mã đang gặp lỗi \`KeyError\` với học sinh mới và \`TypeError\` khi gán trực tiếp vào \`tuple\`. Hãy sửa lại.

**Đầu vào (Input):**
* Dòng 1: Số nguyên dương $N$ là số học sinh trong bảng điểm.
* $N$ dòng tiếp theo: Mỗi dòng gồm \`<ten> <diem>\` (tên không có dấu cách, điểm là số nguyên).
* Dòng kế tiếp: Tên học sinh \`target\` cần cộng thưởng.
* Dòng cuối: Số nguyên \`bonus\` là điểm cộng thêm.

**Đầu ra (Output):**
* Một dòng duy nhất theo định dạng: \`<target>: <diem_moi>\`.

**Ràng buộc (Constraints):**
* $1 \\le N \\le 100$
* $-100 \\le \\text{diem}, \\text{bonus} \\le 100$

**Sample Test Case:**
* **Input:**
\`\`\`text
2
An 8
Binh 9
Cuong
2
\`\`\`
* **Output:** \`Cuong: 2\`
* **Giải thích:** \`Cuong\` chưa có trong bảng điểm nên điểm gốc là $0$; cộng thưởng $2$ thành $2$.`,
    starterCode: `# Sửa lỗi KeyError và lỗi chỉnh sửa trực tiếp tuple bất biến
n = int(input())
bang_diem = {}
for _ in range(n):
    ten, diem = input().split()
    bang_diem[ten] = int(diem)

target = input().strip()
bonus = int(input())

ho_so = (target, bang_diem[target])
ho_so[1] += bonus
print(f"{ho_so[0]}: {ho_so[1]}")
`,
    solutionCode: `n = int(input())
bang_diem = {}
for _ in range(n):
    ten, diem = input().split()
    bang_diem[ten] = int(diem)

target = input().strip()
bonus = int(input())

diem_goc = bang_diem.get(target, 0)
ho_so = (target, diem_goc + bonus)
print(f"{ho_so[0]}: {ho_so[1]}")
`,
    hints: [
      'Truy xuất bang_diem[target] sẽ văng KeyError nếu khóa không tồn tại — hãy thay bằng bang_diem.get(target, 0).',
      'Tuple là kiểu dữ liệu bất biến (immutable), không cho phép gán lại phần tử bằng ho_so[1] += bonus.',
      'Hãy tạo một tuple mới chứa điểm đã cộng: ho_so = (target, diem_goc + bonus).',
    ],
    testCases: [
      { id: 't1', input: '2\nAn 8\nBinh 9\nCuong\n2', expectedOutput: 'Cuong: 2', isHidden: false },
      { id: 't2', input: '2\nAn 8\nBinh 9\nAn\n5', expectedOutput: 'An: 13', isHidden: false },
      { id: 't3', input: '1\nLan 10\nLan\n0', expectedOutput: 'Lan: 10', isHidden: true },
      { id: 't4', input: '1\nLan 10\nMinh\n-1', expectedOutput: 'Minh: -1', isHidden: true },
    ],
    astRules: { forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c3-04',
    stageId: 3,
    moduleIds: ['m05-data-structures'],
    order: 4,
    title: 'Bẫy mất thứ tự khi ép list sang set',
    category: 'bugfix',
    difficulty: 3,
    estimatedMinutes: 4,
    tags: ['set', 'dict', 'order', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Đoạn mã cho sẵn muốn xóa các thẻ (tag) trùng lặp trong danh sách nhưng phải **giữ nguyên thứ tự xuất hiện đầu tiên**. Do dùng \`list(set(items))\` nên kết quả bị xáo trộn ngẫu nhiên. Hãy sửa lại cho đúng thứ tự.

**Đầu vào (Input):**
* Một dòng chứa các thẻ cách nhau bởi dấu cách.

**Đầu ra (Output):**
* Các thẻ duy nhất giữ đúng thứ tự xuất hiện đầu tiên, cách nhau bởi $1$ dấu cách.

**Ràng buộc (Constraints):**
* $1 \\le N \\le 10^4$

**Sample Test Case:**
* **Input:** \`python java c python go java\`
* **Output:** \`python java c go\`
* **Giải thích:** Giữ lại lần xuất hiện đầu tiên của từng thẻ theo đúng trình tự từ trái sang phải.`,
    starterCode: `# Sửa lỗi mất thứ tự khi lọc trùng bằng set
items = input().split()
unique_items = list(set(items))
print(" ".join(unique_items))
`,
    solutionCode: `items = input().split()
unique_items = list(dict.fromkeys(items))
print(" ".join(unique_items))
`,
    hints: [
      'Kiểu set trong Python không lưu thứ tự chèn nên list(set(items)) sẽ làm đảo lộn danh sách.',
      'Từ Python 3.7+, kiểu dict bảo toàn 100% thứ tự chèn các khóa.',
      'Bạn có thể dùng gọn list(dict.fromkeys(items)) hoặc kết hợp một set phụ seen với vòng lặp for.',
    ],
    testCases: [
      { id: 't1', input: 'python java c python go java', expectedOutput: 'python java c go', isHidden: false },
      { id: 't2', input: '3 1 2 1 3 4', expectedOutput: '3 1 2 4', isHidden: true },
      { id: 't3', input: 'a a a a', expectedOutput: 'a', isHidden: true },
      { id: 't4', input: 'z y x', expectedOutput: 'z y x', isHidden: true },
    ],
    astRules: { forbidHardcodedOutput: true },
  },

  // =========================================================================
  // NHÓM 2: LUYỆN ĐỀ CHUẨN LEETCODE (9 BÀI)
  // =========================================================================
  {
    id: 'ar-c3-05',
    stageId: 3,
    moduleIds: ['m05-data-structures'],
    order: 5,
    title: 'Thống kê tần suất từ & Top 3 từ phổ biến',
    category: 'leetcode',
    difficulty: 3,
    estimatedMinutes: 8,
    tags: ['dict', 'frequency', 'sorting'],
    statementMarkdown: `**Mô tả bài toán:**
Cho một dòng văn bản gồm các từ phân cách bằng khoảng trắng (không phân biệt chữ hoa/chữ thường). Hãy đếm số lần xuất hiện của từng từ (đưa về chữ thường) và in ra tối đa **$3$ từ phổ biến nhất**. Nếu hai từ có cùng số lần xuất hiện, từ nào đứng trước theo thứ tự bảng chữ cái A–Z sẽ được ưu tiên xếp trước.

**Đầu vào (Input):**
* Một dòng chứa ít nhất $1$ từ.

**Đầu ra (Output):**
* Tối đa $3$ dòng (hoặc ít hơn nếu văn bản có ít hơn $3$ từ khác nhau), mỗi dòng theo định dạng \`<tu>: <so_lan>\`.

**Ràng buộc (Constraints):**
* $1 \\le \\text{số từ} \\le 10^4$

**Sample Test Case:**
* **Input:** \`Python code python AI code python java AI\`
* **Output:**
\`\`\`text
python: 3
ai: 2
code: 2
\`\`\`
* **Giải thích:** \`python\` xuất hiện $3$ lần; \`ai\` và \`code\` cùng xuất hiện $2$ lần nhưng \`ai\` đứng trước \`code\` theo thứ tự A–Z.`,
    starterCode: `# Đếm tần suất từ (không phân biệt hoa/thường) và in Top 3
`,
    solutionCode: `cac_tu = input().lower().split()
tan_suat = {}
for tu in cac_tu:
    tan_suat[tu] = tan_suat.get(tu, 0) + 1

xep_hang = sorted(tan_suat.items(), key=lambda x: (-x[1], x[0]))
for tu, dem in xep_hang[:3]:
    print(f"{tu}: {dem}")
`,
    hints: [
      'Đổi toàn bộ sang chữ thường bằng input().lower().split() rồi đếm bằng tan_suat[tu] = tan_suat.get(tu, 0) + 1.',
      'Để sắp xếp đồng thời theo tần suất giảm dần và tên tăng dần, dùng khóa tuple: key=lambda x: (-x[1], x[0]).',
      'Cắt lát xep_hang[:3] để lấy tối đa 3 phần tử đầu tiên (an toàn ngay cả khi danh sách có ít hơn 3 từ).',
    ],
    testCases: [
      { id: 't1', input: 'Python code python AI code python java AI', expectedOutput: 'python: 3\nai: 2\ncode: 2', isHidden: false },
      { id: 't2', input: 'cat dog bird', expectedOutput: 'bird: 1\ncat: 1\ndog: 1', isHidden: false },
      { id: 't3', input: 'hello HELLO', expectedOutput: 'hello: 2', isHidden: true },
      { id: 't4', input: 'b a b c a c d', expectedOutput: 'a: 2\nb: 2\nc: 2', isHidden: true },
      { id: 't5', input: 'x y x z y x w w w w', expectedOutput: 'w: 4\nx: 3\ny: 2', isHidden: true },
    ],
    astRules: { forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c3-06',
    stageId: 3,
    moduleIds: ['m05-data-structures'],
    order: 6,
    title: 'Lọc trùng số nguyên giữ nguyên thứ tự trong O(N)',
    category: 'leetcode',
    difficulty: 3,
    estimatedMinutes: 6,
    tags: ['set', 'list', 'time-complexity'],
    statementMarkdown: `**Mô tả bài toán:**
Cho một mảng gồm $N$ số nguyên. Hãy lọc bỏ các phần tử trùng lặp sao cho mỗi số chỉ giữ lại **lần xuất hiện đầu tiên** với độ phức tạp $O(N)$ (dùng \`set\` hoặc \`dict\` kiểm tra tồn tại trong $O(1)$ thay vì kiểm tra \`x in ket_qua\` tốn $O(N^2)$).

**Đầu vào (Input):**
* Dòng 1: Số nguyên dương $N$.
* Dòng 2: $N$ số nguyên cách nhau bởi dấu cách.

**Đầu ra (Output):**
* Dòng 1: Số lượng phần tử duy nhất.
* Dòng 2: Các phần tử duy nhất giữ đúng thứ tự gốc, cách nhau bởi dấu cách.

**Ràng buộc (Constraints):**
* $1 \\le N \\le 10^5$
* $-10^9 \\le A_i \\le 10^9$

**Sample Test Case:**
* **Input:**
\`\`\`text
6
4 2 4 1 2 5
\`\`\`
* **Output:**
\`\`\`text
4
4 2 1 5
\`\`\`
* **Giải thích:** Có $4$ giá trị duy nhất là $4, 2, 1, 5$ theo đúng trình tự xuất hiện lần đầu.`,
    starterCode: `# Lọc bỏ phần tử trùng lặp trong O(N) và giữ nguyên thứ tự ban đầu
`,
    solutionCode: `n = int(input())
nums = [int(x) for x in input().split()]

da_thay = set()
ket_qua = []
for x in nums:
    if x not in da_thay:
        da_thay.add(x)
        ket_qua.append(str(x))

print(len(ket_qua))
print(" ".join(ket_qua))
`,
    hints: [
      'Tránh kiểm tra "if x not in ket_qua" vì tìm kiếm trên list tốn O(N), làm tổng thời gian thành O(N^2).',
      'Dùng thêm một tập hợp da_thay = set() để kiểm tra tồn tại trong O(1).',
      'Khi gặp phần tử chưa có trong da_thay, thêm nó vào cả da_thay lẫn danh sách ket_qua.',
    ],
    testCases: [
      { id: 't1', input: '6\n4 2 4 1 2 5', expectedOutput: '4\n4 2 1 5', isHidden: false },
      { id: 't2', input: '1\n99', expectedOutput: '1\n99', isHidden: true },
      { id: 't3', input: '5\n-1 -1 -1 -1 -1', expectedOutput: '1\n-1', isHidden: true },
      { id: 't4', input: '5\n5 4 3 2 1', expectedOutput: '5\n5 4 3 2 1', isHidden: true },
      { id: 't5', input: '7\n0 10 -10 0 20 -10 30', expectedOutput: '5\n0 10 -10 20 30', isHidden: true },
    ],
    astRules: { forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c3-07',
    stageId: 3,
    moduleIds: ['m05-data-structures'],
    order: 7,
    title: 'Kiểm tra hai chuỗi đảo chữ (Valid Anagram)',
    category: 'leetcode',
    difficulty: 3,
    estimatedMinutes: 7,
    tags: ['hash-map', 'dict', 'anagram'],
    statementMarkdown: `**Mô tả bài toán:**
Cho hai chuỗi chữ cái thường $S$ và $T$. Hai chuỗi được gọi là **đảo chữ (Anagram)** của nhau nếu chúng có cùng độ dài và tần suất xuất hiện của mọi ký tự đều giống hệt nhau. Hãy kiểm tra trong thời gian $O(N)$ bằng \`dict\` (**không dùng** \`sorted()\`).

**Đầu vào (Input):**
* Dòng 1: Chuỗi $S$.
* Dòng 2: Chuỗi $T$.

**Đầu ra (Output):**
* In \`True\` nếu $S$ và $T$ là đảo chữ của nhau, ngược lại in \`False\`.

**Ràng buộc (Constraints):**
* $1 \\le \\vert S \\vert, \\vert T \\vert \\le 10^5$

**Sample Test Case:**
* **Input:**
\`\`\`text
anagram
nagaram
\`\`\`
* **Output:** \`True\`
* **Giải thích:** Cả hai chuỗi đều có $3$ chữ \`a\`, $1$ chữ \`g\`, $1$ chữ \`m\`, $1$ chữ \`n\`, $1$ chữ \`r\`.`,
    starterCode: `# Kiểm tra 2 chuỗi đảo chữ bằng bảng đếm dict trong O(N) (không dùng sorted)
`,
    solutionCode: `s = input().strip()
t = input().strip()

if len(s) != len(t):
    print(False)
else:
    dem = {}
    for ch in s:
        dem[ch] = dem.get(ch, 0) + 1
    for ch in t:
        dem[ch] = dem.get(ch, 0) - 1
    print(all(v == 0 for v in dem.values()))
`,
    hints: [
      'Nếu len(s) != len(t) thì có thể kết luận ngay là False mà không cần đếm.',
      'Dùng một dict đếm ký tự: cộng +1 cho mỗi ký tự trong s, rồi trừ -1 cho mỗi ký tự trong t.',
      'Hai chuỗi là đảo chữ khi và chỉ khi mọi giá trị trong dict cuối cùng đều bằng 0.',
    ],
    testCases: [
      { id: 't1', input: 'anagram\nnagaram', expectedOutput: 'True', isHidden: false },
      { id: 't2', input: 'rat\ncar', expectedOutput: 'False', isHidden: false },
      { id: 't3', input: 'aabb\nabbb', expectedOutput: 'False', isHidden: true },
      { id: 't4', input: 'listen\nsilent', expectedOutput: 'True', isHidden: true },
      { id: 't5', input: 'ab\na', expectedOutput: 'False', isHidden: true },
    ],
    astRules: { forbidCalls: ['sorted'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c3-08',
    stageId: 3,
    moduleIds: ['m05-data-structures'],
    order: 8,
    title: 'Phân tích tập khách hàng bằng set',
    category: 'leetcode',
    difficulty: 3,
    estimatedMinutes: 7,
    tags: ['set', 'intersection', 'difference', 'union'],
    statementMarkdown: `**Mô tả bài toán:**
Cho danh sách mã khách hàng mua sắm trong Tháng 1 và Tháng 2 (một khách có thể xuất hiện nhiều lần trong cùng một tháng). Hãy dùng các phép toán tập hợp (\`set\`) để thống kê:
1. Khách hàng thân thiết (mua ở **cả hai** tháng).
2. Khách hàng mới (chỉ xuất hiện ở **Tháng 2**, chưa mua ở Tháng 1).
3. Tổng số khách hàng duy nhất trên cả hai tháng.

**Đầu vào (Input):**
* Dòng 1: Các mã khách hàng của Tháng 1, cách nhau bởi dấu cách.
* Dòng 2: Các mã khách hàng của Tháng 2, cách nhau bởi dấu cách.

**Đầu ra (Output):**
* Dòng 1: \`Chung: <danh_sach_tang_dan>\` (nếu rỗng in \`Chung: Khong co\`).
* Dòng 2: \`Moi thang 2: <danh_sach_tang_dan>\` (nếu rỗng in \`Moi thang 2: Khong co\`).
* Dòng 3: \`Tong duy nhat: <so_luong>\`.

**Ràng buộc (Constraints):**
* Mỗi tháng có từ $1$ đến $10^4$ lượt giao dịch.

**Sample Test Case:**
* **Input:**
\`\`\`text
KH01 KH02 KH03 KH01
KH02 KH04 KH05
\`\`\`
* **Output:**
\`\`\`text
Chung: KH02
Moi thang 2: KH04 KH05
Tong duy nhat: 5
\`\`\`
* **Giải thích:** Giao là \`KH02\`, hiệu (Tháng 2 trừ Tháng 1) là \`KH04 KH05\`, hợp có $5$ khách duy nhất.`,
    starterCode: `# Dùng các phép toán set (&, -, |) để phân tích tập khách hàng 2 tháng
`,
    solutionCode: `thang_1 = set(input().split())
thang_2 = set(input().split())

chung = sorted(thang_1 & thang_2)
moi_t2 = sorted(thang_2 - thang_1)
tong_hop = thang_1 | thang_2

print("Chung: " + (" ".join(chung) if chung else "Khong co"))
print("Moi thang 2: " + (" ".join(moi_t2) if moi_t2 else "Khong co"))
print(f"Tong duy nhat: {len(tong_hop)}")
`,
    hints: [
      'Chuyển ngay hai dòng nhập thành hai tập hợp: thang_1 = set(input().split()) và thang_2 = set(input().split()).',
      'Phép giao (&) tìm khách chung, phép hiệu (thang_2 - thang_1) tìm khách mới tháng 2, phép hợp (|) gộp tất cả.',
      'Nhớ gọi sorted(...) để danh sách in ra luôn theo thứ tự tăng dần và xử lý nhánh rỗng bằng "Khong co".',
    ],
    testCases: [
      {
        id: 't1',
        input: 'KH01 KH02 KH03 KH01\nKH02 KH04 KH05',
        expectedOutput: 'Chung: KH02\nMoi thang 2: KH04 KH05\nTong duy nhat: 5',
        isHidden: false,
      },
      {
        id: 't2',
        input: 'A B\nC D',
        expectedOutput: 'Chung: Khong co\nMoi thang 2: C D\nTong duy nhat: 4',
        isHidden: true,
      },
      {
        id: 't3',
        input: 'A B\nB A',
        expectedOutput: 'Chung: A B\nMoi thang 2: Khong co\nTong duy nhat: 2',
        isHidden: true,
      },
      {
        id: 't4',
        input: 'X\nX Y Z',
        expectedOutput: 'Chung: X\nMoi thang 2: Y Z\nTong duy nhat: 3',
        isHidden: true,
      },
    ],
    astRules: { forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c3-09',
    stageId: 3,
    moduleIds: ['m05-data-structures'],
    order: 9,
    title: 'Ghép đôi danh sách bằng zip() & enumerate()',
    category: 'leetcode',
    difficulty: 3,
    estimatedMinutes: 6,
    tags: ['zip', 'enumerate', 'dict'],
    statementMarkdown: `**Mô tả bài toán:**
Cho hai danh sách cùng độ dài: một danh sách chứa tên thí sinh và một danh sách chứa điểm thi tương ứng. Nếu một thí sinh thi nhiều lần (tên xuất hiện nhiều hơn $1$ lần), hãy giữ **điểm cao nhất** của người đó nhưng vẫn giữ đúng thứ tự xuất hiện đầu tiên. Cuối cùng, in danh sách đánh số từ $1$.

**Đầu vào (Input):**
* Dòng 1: Các tên thí sinh cách nhau bởi dấu cách.
* Dòng 2: Các số nguyên là điểm tương ứng, cách nhau bởi dấu cách.

**Đầu ra (Output):**
* Mỗi thí sinh duy nhất trên $1$ dòng theo định dạng: \`<stt>. <ten> - <diem_cao_nhat>\` (số thứ tự bắt đầu từ $1$).

**Ràng buộc (Constraints):**
* $1 \\le N \\le 1000$
* $0 \\le \\text{diem} \\le 100$

**Sample Test Case:**
* **Input:**
\`\`\`text
An Binh An Cuong
7 9 10 8
\`\`\`
* **Output:**
\`\`\`text
1. An - 10
2. Binh - 9
3. Cuong - 8
\`\`\`
* **Giải thích:** \`An\` có hai lượt điểm $7$ và $10$ nên giữ điểm cao nhất là $10$, đánh số thứ tự từ $1$.`,
    starterCode: `# Ghép tên và điểm bằng zip(), giữ điểm cao nhất nếu trùng tên và in bằng enumerate()
`,
    solutionCode: `danh_sach_ten = input().split()
danh_sach_diem = [int(x) for x in input().split()]

diem_cao_nhat = {}
for ten, diem in zip(danh_sach_ten, danh_sach_diem):
    if ten not in diem_cao_nhat or diem > diem_cao_nhat[ten]:
        diem_cao_nhat[ten] = diem

for stt, (ten, diem) in enumerate(diem_cao_nhat.items(), start=1):
    print(f"{stt}. {ten} - {diem}")
`,
    hints: [
      'Dùng zip(danh_sach_ten, danh_sach_diem) để duyệt song song từng cặp (ten, diem).',
      'Cập nhật vào dict nếu tên chưa có hoặc điểm mới lớn hơn điểm cũ đang lưu.',
      'Duyệt dict kết quả bằng enumerate(diem_cao_nhat.items(), start=1) để lấy số thứ tự bắt đầu từ 1.',
    ],
    testCases: [
      { id: 't1', input: 'An Binh An Cuong\n7 9 10 8', expectedOutput: '1. An - 10\n2. Binh - 9\n3. Cuong - 8', isHidden: false },
      { id: 't2', input: 'Lan Mai\n8 8', expectedOutput: '1. Lan - 8\n2. Mai - 8', isHidden: true },
      { id: 't3', input: 'Nam Nam Nam\n5 3 4', expectedOutput: '1. Nam - 5', isHidden: true },
      { id: 't4', input: 'Hoa\n10', expectedOutput: '1. Hoa - 10', isHidden: true },
    ],
    astRules: { forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c3-10',
    stageId: 3,
    moduleIds: ['m05-data-structures'],
    order: 10,
    title: 'Tổng hai đường chéo Ma trận vuông N x N',
    category: 'leetcode',
    difficulty: 4,
    estimatedMinutes: 7,
    tags: ['matrix', '2d-list', 'edge-case'],
    statementMarkdown: `**Mô tả bài toán:**
Cho một ma trận vuông $A$ kích thước $N \\times N$. Hãy tính tổng tất cả các phần tử nằm trên **đường chéo chính** ($i = j$) và **đường chéo phụ** ($i + j = N - 1$). Lưu ý: nếu $N$ lẻ, phần tử nằm đúng tâm ma trận chỉ được cộng **đúng $1$ lần**.

**Đầu vào (Input):**
* Dòng 1: Số nguyên dương $N$.
* $N$ dòng tiếp theo: Mỗi dòng gồm $N$ số nguyên cách nhau bởi dấu cách.

**Đầu ra (Output):**
* Một số nguyên duy nhất là tổng hai đường chéo.

**Ràng buộc (Constraints):**
* $1 \\le N \\le 500$
* $-10^6 \\le A_{i,j} \\le 10^6$

**Sample Test Case:**
* **Input:**
\`\`\`text
3
1 2 3
4 5 6
7 8 9
\`\`\`
* **Output:** \`25\`
* **Giải thích:** Chéo chính $1 + 5 + 9 = 15$, chéo phụ $3 + 5 + 7 = 15$, trừ phần tử tâm $5$ bị trùng còn $15 + 15 - 5 = 25$.`,
    starterCode: `# Tính tổng đường chéo chính và đường chéo phụ của ma trận vuông N x N
`,
    solutionCode: `n = int(input())
mat = [[int(x) for x in input().split()] for _ in range(n)]

tong = 0
for i in range(n):
    tong += mat[i][i]
    j = n - 1 - i
    if j != i:
        tong += mat[i][j]

print(tong)
`,
    hints: [
      'Không cần dùng 2 vòng lặp lồng O(N^2) — ở mỗi hàng i chỉ có đúng 2 ô cần lấy: mat[i][i] và mat[i][n - 1 - i].',
      'Khi n là số lẻ, ở hàng giữa i == n - 1 - i nên hai ô trùng nhau.',
      'Chỉ cộng thêm mat[i][n - 1 - i] khi điều kiện n - 1 - i != i thỏa mãn.',
    ],
    testCases: [
      { id: 't1', input: '3\n1 2 3\n4 5 6\n7 8 9', expectedOutput: '25', isHidden: false },
      { id: 't2', input: '2\n1 2\n3 4', expectedOutput: '10', isHidden: false },
      { id: 't3', input: '1\n-7', expectedOutput: '-7', isHidden: true, explanation: 'Bẫy biên ma trận 1x1' },
      { id: 't4', input: '3\n1 1 1\n1 1 1\n1 1 1', expectedOutput: '5', isHidden: true },
      { id: 't5', input: '4\n1 0 0 2\n0 3 4 0\n0 5 6 0\n7 0 0 8', expectedOutput: '36', isHidden: true },
    ],
    astRules: { mustUseNodes: ['For'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c3-11',
    stageId: 3,
    moduleIds: ['m05-data-structures'],
    order: 11,
    title: 'Sắp xếp bảng xếp hạng list các tuple',
    category: 'leetcode',
    difficulty: 4,
    estimatedMinutes: 7,
    tags: ['tuple', 'sorting', 'multi-key'],
    statementMarkdown: `**Mô tả bài toán:**
Cho danh sách $N$ thí sinh gồm bộ ba thông tin \`(ten, diem, thoi_gian)\`. Hãy sắp xếp bảng xếp hạng theo thứ tự ưu tiên sau:
1. \`diem\` **giảm dần** (cao hơn xếp trước).
2. Nếu cùng điểm: \`thoi_gian\` **tăng dần** (làm nhanh hơn xếp trước).
3. Nếu cùng điểm và cùng thời gian: \`ten\` **tăng dần** theo thứ tự từ điển A–Z.

**Đầu vào (Input):**
* Dòng 1: Số nguyên dương $N$.
* $N$ dòng tiếp theo: Mỗi dòng gồm \`<ten> <diem> <thoi_gian>\` (điểm và thời gian là số nguyên).

**Đầu ra (Output):**
* $N$ dòng là danh sách sau khi đã sắp xếp theo đúng định dạng \`<ten> <diem> <thoi_gian>\`.

**Ràng buộc (Constraints):**
* $1 \\le N \\le 10^4$
* $0 \\le \\text{diem}, \\text{thoi\\_gian} \\le 10^6$

**Sample Test Case:**
* **Input:**
\`\`\`text
4
Binh 90 40
An 90 40
Cuong 95 50
Dung 90 35
\`\`\`
* **Output:**
\`\`\`text
Cuong 95 50
Dung 90 35
An 90 40
Binh 90 40
\`\`\`
* **Giải thích:** \`Cuong\` cao điểm nhất ($95$); trong nhóm $90$ điểm, \`Dung\` nhanh nhất ($35$), sau đó \`An\` đứng trước \`Binh\` theo A–Z.`,
    starterCode: `# Sắp xếp danh sách tuple (ten, diem, thoi_gian) theo 3 tiêu chí ưu tiên
`,
    solutionCode: `n = int(input())
thi_sinh = []
for _ in range(n):
    ten, diem, thoi_gian = input().split()
    thi_sinh.append((ten, int(diem), int(thoi_gian)))

thi_sinh.sort(key=lambda x: (-x[1], x[2], x[0]))

for ten, diem, thoi_gian in thi_sinh:
    print(f"{ten} {diem} {thoi_gian}")
`,
    hints: [
      'Đọc và lưu mỗi thí sinh thành một tuple (ten, int(diem), int(thoi_gian)).',
      'Python so sánh hai tuple từ phần tử đầu đến phần tử cuối — muốn giảm dần với số, chỉ cần thêm dấu trừ (-x[1]).',
      'Truyền key=lambda x: (-x[1], x[2], x[0]) vào phương thức .sort() hoặc hàm sorted().',
    ],
    testCases: [
      {
        id: 't1',
        input: '4\nBinh 90 40\nAn 90 40\nCuong 95 50\nDung 90 35',
        expectedOutput: 'Cuong 95 50\nDung 90 35\nAn 90 40\nBinh 90 40',
        isHidden: false,
      },
      { id: 't2', input: '2\nZ 100 10\nA 100 10', expectedOutput: 'A 100 10\nZ 100 10', isHidden: true },
      { id: 't3', input: '1\nSolo 0 0', expectedOutput: 'Solo 0 0', isHidden: true },
      {
        id: 't4',
        input: '3\nC 50 100\nB 50 20\nA 80 999',
        expectedOutput: 'A 80 999\nB 50 20\nC 50 100',
        isHidden: true,
      },
    ],
    astRules: { forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c3-12',
    stageId: 3,
    moduleIds: ['m05-data-structures'],
    order: 12,
    title: 'Kiểm chứng chia bài công bằng với random.seed',
    category: 'leetcode',
    difficulty: 3,
    estimatedMinutes: 7,
    tags: ['random', 'seed', 'shuffle', 'set'],
    statementMarkdown: `**Mô tả bài toán:**
Xây dựng bộ mô phỏng chia bài tây chuẩn $52$ lá ($4$ chất \`S, H, D, C\` $\\times$ $13$ giá trị \`A, 2..10, J, Q, K\`). Cho hạt giống ngẫu nhiên \`seed_val\` và số lá cần rút $K$.
Hãy kiểm tra $K$ hợp lệ ($1 \\le K \\le 52$), dùng \`random.seed(seed_val)\` và \`random.shuffle()\` để tráo bài, rút $K$ lá đầu tiên và xác minh $3$ tính chất công bằng: không trùng lá, tái lập y hệt khi đặt lại cùng hạt giống, và số lá còn lại trong bộ.

**Đầu vào (Input):**
* Dòng 1: Số nguyên \`seed_val\`.
* Dòng 2: Số nguyên $K$.

**Đầu ra (Output):**
* Nếu $K < 1$ hoặc $K > 52$: In \`So la bai khong hop le!\`.
* Ngược lại, in đúng $4$ dòng:
\`\`\`text
So la rut: <K>
Khong trung lap: <True/False>
Tai lap dung: <True/False>
Con lai trong bo: <52 - K>
\`\`\`

**Ràng buộc (Constraints):**
* $0 \\le \\text{seed\\_val} \\le 10^6$
* $-10 \\le K \\le 100$

**Sample Test Case:**
* **Input:**
\`\`\`text
42
5
\`\`\`
* **Output:**
\`\`\`text
So la rut: 5
Khong trung lap: True
Tai lap dung: True
Con lai trong bo: 47
\`\`\`
* **Giải thích:** Rút $5$ lá từ bộ bài đã tráo với \`seed = 42\` không trùng nhau, tráo lại lần 2 với cùng seed cho ra đúng $5$ lá đó và còn $47$ lá.`,
    starterCode: `# Tạo bộ bài 52 lá, dùng random.seed và random.shuffle để rút K lá và kiểm chứng
import random
`,
    solutionCode: `import random

seed_val = int(input())
k = int(input())

if k < 1 or k > 52:
    print("So la bai khong hop le!")
else:
    suits = ["S", "H", "D", "C"]
    ranks = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"]
    bo_goc = [f"{r}{s}" for s in suits for r in ranks]

    bo_1 = bo_goc.copy()
    random.seed(seed_val)
    random.shuffle(bo_1)
    rut_1 = bo_1[:k]

    bo_2 = bo_goc.copy()
    random.seed(seed_val)
    random.shuffle(bo_2)
    rut_2 = bo_2[:k]

    khong_trung = len(set(rut_1)) == k
    tai_lap_dung = rut_1 == rut_2
    con_lai = len(bo_1) - k

    print(f"So la rut: {len(rut_1)}")
    print(f"Khong trung lap: {khong_trung}")
    print(f"Tai lap dung: {tai_lap_dung}")
    print(f"Con lai trong bo: {con_lai}")
`,
    hints: [
      'Nhớ dùng bo_goc.copy() trước mỗi lần gọi random.shuffle() vì shuffle() xáo trộn trực tiếp tại chỗ (in-place).',
      'Để kiểm tra tái lập, đặt lại random.seed(seed_val) và shuffle một bản sao mới của bộ bài gốc rồi so sánh 2 lát cắt [:k].',
      'Kiểm tra không trùng lặp nhanh bằng len(set(rut_1)) == k.',
    ],
    testCases: [
      {
        id: 't1',
        input: '42\n5',
        expectedOutput: 'So la rut: 5\nKhong trung lap: True\nTai lap dung: True\nCon lai trong bo: 47',
        isHidden: false,
      },
      { id: 't2', input: '10\n53', expectedOutput: 'So la bai khong hop le!', isHidden: false },
      { id: 't3', input: '10\n0', expectedOutput: 'So la bai khong hop le!', isHidden: true },
      {
        id: 't4',
        input: '2026\n52',
        expectedOutput: 'So la rut: 52\nKhong trung lap: True\nTai lap dung: True\nCon lai trong bo: 0',
        isHidden: true,
      },
      {
        id: 't5',
        input: '7\n1',
        expectedOutput: 'So la rut: 1\nKhong trung lap: True\nTai lap dung: True\nCon lai trong bo: 51',
        isHidden: true,
      },
    ],
    astRules: { mustUseNodes: ['Import'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c3-13',
    stageId: 3,
    moduleIds: ['m05-data-structures'],
    order: 13,
    title: 'Bài toán Two Sum chuẩn O(N)',
    category: 'leetcode',
    difficulty: 5,
    estimatedMinutes: 10,
    tags: ['two-sum', 'hash-map', 'dict', 'optimization'],
    statementMarkdown: `**Mô tả bài toán:**
Cho mảng gồm $N$ số nguyên và một số mục tiêu $K$. Hãy tìm hai chỉ số khác nhau $i < j$ ($0$-based) sao cho $A[i] + A[j] = K$ trong thời gian $O(N)$ bằng \`dict\`. Nếu có nhiều cặp, in cặp có chỉ số $j$ nhỏ nhất. Nếu không tồn tại, in \`-1\`.

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên $N$ và $K$.
* Dòng 2: $N$ số nguyên $A_0, A_1, \\dots, A_{N-1}$ cách nhau bởi dấu cách.

**Đầu ra (Output):**
* Hai chỉ số \`i j\` cách nhau bởi dấu cách, hoặc \`-1\` nếu không tìm thấy.

**Ràng buộc (Constraints):**
* $2 \\le N \\le 10^5$
* $-10^9 \\le A_i, K \\le 10^9$

**Sample Test Case:**
* **Input:**
\`\`\`text
3 6
3 2 4
\`\`\`
* **Output:** \`1 2\`
* **Giải thích:** $A[1] + A[2] = 2 + 4 = 6$. Không được dùng lại chính phần tử $A[0] = 3$ hai lần.`,
    starterCode: `# Tìm cặp chỉ số i < j có tổng bằng K trong O(N) bằng dict
`,
    solutionCode: `n, k = [int(x) for x in input().split()]
nums = [int(x) for x in input().split()]

vi_tri = {}
tim_thay = None

for j, x in enumerate(nums):
    can_tim = k - x
    if can_tim in vi_tri:
        tim_thay = (vi_tri[can_tim], j)
        break
    if x not in vi_tri:
        vi_tri[x] = j

if tim_thay is not None:
    print(f"{tim_thay[0]} {tim_thay[1]}")
else:
    print(-1)
`,
    hints: [
      'Duyệt mảng 1 lần từ trái sang phải, dùng dict vi_tri lưu ánh xạ {gia_tri: chi_so_da_gap}.',
      'Tại phần tử x ở chỉ số j, kiểm tra xem (k - x) đã nằm trong vi_tri chưa TRƯỚC khi thêm x vào vi_tri.',
      'Kiểm tra trước rồi mới lưu giúp tránh hoàn toàn bẫy dùng trùng 1 phần tử (như số 3 ở mảng [3, 2, 4] với K = 6).',
    ],
    testCases: [
      { id: 't1', input: '3 6\n3 2 4', expectedOutput: '1 2', isHidden: false, explanation: 'Bẫy không được dùng lại cùng 1 chỉ số' },
      { id: 't2', input: '4 9\n2 7 11 15', expectedOutput: '0 1', isHidden: false },
      { id: 't3', input: '2 6\n3 3', expectedOutput: '0 1', isHidden: true },
      { id: 't4', input: '4 10\n1 2 3 4', expectedOutput: '-1', isHidden: true },
      { id: 't5', input: '5 0\n-3 4 3 90 1', expectedOutput: '0 2', isHidden: true },
    ],
    astRules: { mustUseNodes: ['For'], forbidHardcodedOutput: true },
  },

  // =========================================================================
  // NHÓM 3: TỔNG HỢP & TỐI ƯU O(N) (4 BÀI)
  // =========================================================================
  {
    id: 'ar-c3-14',
    stageId: 3,
    moduleIds: ['m05-data-structures'],
    order: 14,
    title: 'Quản lý kho hàng bằng dict lồng dict',
    category: 'synthesis',
    difficulty: 5,
    estimatedMinutes: 12,
    tags: ['nested-dict', 'simulation', 'inventory'],
    statementMarkdown: `**Mô tả bài toán:**
Xây dựng hệ thống quản lý kho lưu mỗi mặt hàng trong một \`dict\` lồng \`dict\`: \`kho[ma] = {"gia": ..., "sl": ...}\`. Thực thi $Q$ lệnh liên tiếp:
* \`ADD <ma> <gia> <sl>\`: Nếu mã chưa có thì tạo mới; nếu đã có thì cập nhật đơn giá mới và cộng thêm \`sl\` vào tồn kho.
* \`SELL <ma> <sl>\`: Nếu mã tồn tại và tồn kho hiện tại $\\ge$ \`sl\` thì trừ \`sl\`; ngược lại bỏ qua lệnh.
* \`LOW <nguong>\`: In ra các mã hàng có tồn kho $\\le$ \`nguong\` theo thứ tự bảng chữ cái A–Z (cách nhau bởi dấu cách; nếu không có thì in \`NONE\`).

Sau khi xử lý hết $Q$ lệnh, in thêm dòng cuối cùng: \`TONG GIA TRI: <tong>\` với $\\text{tong} = \\sum (\\text{gia} \\times \\text{sl})$.

**Đầu vào (Input):**
* Dòng 1: Số nguyên dương $Q$.
* $Q$ dòng tiếp theo: Mỗi dòng là một trong $3$ lệnh trên.

**Đầu ra (Output):**
* Kết quả của mỗi lệnh \`LOW\` trên từng dòng, và dòng cuối cùng in tổng giá trị toàn kho.

**Ràng buộc (Constraints):**
* $1 \\le Q \\le 1000$
* $0 \\le \\text{gia}, \\text{sl}, \\text{nguong} \\le 10^6$

**Sample Test Case:**
* **Input:**
\`\`\`text
5
ADD A01 10000 5
ADD B02 20000 3
SELL A01 4
SELL B02 10
LOW 2
\`\`\`
* **Output:**
\`\`\`text
A01
TONG GIA TRI: 70000
\`\`\`
* **Giải thích:** \`A01\` còn $1$ ($\le 2$), lệnh bán $10$ cái \`B02\` bị bỏ qua nên \`B02\` vẫn còn $3$. Tổng giá trị $= 10000 \\times 1 + 20000 \\times 3 = 70000$.`,
    starterCode: `# Quản lý kho hàng bằng dict lồng dict theo chuỗi lệnh ADD, SELL, LOW
`,
    solutionCode: `q = int(input())
kho = {}

for _ in range(q):
    parts = input().split()
    lenh = parts[0]

    if lenh == "ADD":
        ma, gia, sl = parts[1], int(parts[2]), int(parts[3])
        if ma not in kho:
            kho[ma] = {"gia": gia, "sl": sl}
        else:
            kho[ma]["gia"] = gia
            kho[ma]["sl"] += sl
    elif lenh == "SELL":
        ma, sl = parts[1], int(parts[2])
        if ma in kho and kho[ma]["sl"] >= sl:
            kho[ma]["sl"] -= sl
    elif lenh == "LOW":
        nguong = int(parts[1])
        sap_het = sorted(ma for ma, info in kho.items() if info["sl"] <= nguong)
        print(" ".join(sap_het) if sap_het else "NONE")

tong_gia_tri = sum(info["gia"] * info["sl"] for info in kho.values())
print(f"TONG GIA TRI: {tong_gia_tri}")
`,
    hints: [
      'Với lệnh ADD, nếu mã đã tồn tại trong kho, nhớ CỘNG DỒN sl (+=) và GÁN MỚI gia.',
      'Với lệnh SELL, phải kiểm tra đồng thời hai điều kiện: ma in kho và kho[ma]["sl"] >= sl.',
      'Với lệnh LOW, dùng sorted(...) trên danh sách các mã thỏa info["sl"] <= nguong.',
    ],
    testCases: [
      {
        id: 't1',
        input: '5\nADD A01 10000 5\nADD B02 20000 3\nSELL A01 4\nSELL B02 10\nLOW 2',
        expectedOutput: 'A01\nTONG GIA TRI: 70000',
        isHidden: false,
      },
      {
        id: 't2',
        input: '3\nADD P1 500 10\nSELL P1 10\nLOW 0',
        expectedOutput: 'P1\nTONG GIA TRI: 0',
        isHidden: true,
      },
      {
        id: 't3',
        input: '4\nADD X 100 5\nADD X 150 3\nSELL Y 1\nLOW 5',
        expectedOutput: 'NONE\nTONG GIA TRI: 1200',
        isHidden: true,
      },
      {
        id: 't4',
        input: '4\nADD M2 1000 2\nADD M1 2000 1\nLOW 2\nSELL M1 1',
        expectedOutput: 'M1 M2\nTONG GIA TRI: 2000',
        isHidden: true,
      },
    ],
    astRules: { mustUseNodes: ['For'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c3-15',
    stageId: 3,
    moduleIds: ['m05-data-structures'],
    order: 15,
    title: 'Gom nhóm các từ đảo chữ (Group Anagrams)',
    category: 'synthesis',
    difficulty: 6,
    estimatedMinutes: 12,
    tags: ['hash-map', 'tuple-key', 'anagram', 'grouping'],
    statementMarkdown: `**Mô tả bài toán:**
Cho một danh sách các từ viết thường. Hãy gom các từ là **đảo chữ (Anagram)** của nhau vào cùng một nhóm. Trong mỗi nhóm, sắp xếp các từ theo thứ tự A–Z; giữa các nhóm, sắp xếp theo từ đầu tiên của mỗi nhóm tăng dần theo thứ tự A–Z.

**Đầu vào (Input):**
* Một dòng gồm các từ chữ thường cách nhau bởi dấu cách.

**Đầu ra (Output):**
* Mỗi nhóm trên một dòng, các từ trong nhóm cách nhau bởi đúng $1$ dấu cách.

**Ràng buộc (Constraints):**
* $1 \\le \\text{số từ} \\le 10^4$
* Độ dài mỗi từ tối đa $50$ ký tự.

**Sample Test Case:**
* **Input:** \`eat tea tan ate nat bat\`
* **Output:**
\`\`\`text
ate eat tea
bat
nat tan
\`\`\`
* **Giải thích:** Các từ cùng bộ chữ cái được gom chung vào $3$ nhóm và sắp xếp sạch từ trong ra ngoài.`,
    starterCode: `# Gom nhóm các từ đảo chữ dùng khóa chữ ký (signature) trong dict
`,
    solutionCode: `cac_tu = input().split()
nhom = {}

for tu in cac_tu:
    khoa = tuple(sorted(tu))
    nhom.setdefault(khoa, []).append(tu)

ket_qua = [sorted(ds) for ds in nhom.values()]
ket_qua.sort(key=lambda ds: ds[0])

for ds in ket_qua:
    print(" ".join(ds))
`,
    hints: [
      'Hai từ là đảo chữ khi và chỉ khi chuỗi/tuple các ký tự sau khi sắp xếp của chúng giống hệt nhau (ví dụ tuple(sorted("eat")) == ("a", "e", "t")).',
      'Vì list không thể làm key của dict, hãy dùng tuple hoặc "".join(sorted(tu)) làm khóa gom nhóm.',
      'Sau khi gom xong, sắp xếp từ bên trong mỗi nhóm rồi sắp xếp danh sách các nhóm theo phần tử đầu tiên ds[0].',
    ],
    testCases: [
      { id: 't1', input: 'eat tea tan ate nat bat', expectedOutput: 'ate eat tea\nbat\nnat tan', isHidden: false },
      { id: 't2', input: 'abc bca cab xyz', expectedOutput: 'abc bca cab\nxyz', isHidden: true },
      { id: 't3', input: 'a', expectedOutput: 'a', isHidden: true },
      { id: 't4', input: 'listen silent enlist google gogole', expectedOutput: 'enlist listen silent\ngogole google', isHidden: true },
    ],
    astRules: { mustUseNodes: ['For'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c3-16',
    stageId: 3,
    moduleIds: ['m05-data-structures'],
    order: 16,
    title: 'Hai con trỏ: Gộp hai mảng đã sắp xếp',
    category: 'synthesis',
    difficulty: 5,
    estimatedMinutes: 10,
    tags: ['two-pointers', 'merge', 'no-sort'],
    statementMarkdown: `**Mô tả bài toán:**
Cho hai mảng số nguyên $A$ (gồm $N$ phần tử) và $B$ (gồm $M$ phần tử) **đều đã được sắp xếp tăng dần**. Hãy dùng kỹ thuật **Hai con trỏ** để gộp $A$ và $B$ thành một mảng tăng dần duy nhất trong thời gian $O(N + M)$ (**không dùng** \`sort()\` hay \`sorted()\`).

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên dương $N$ và $M$.
* Dòng 2: $N$ số nguyên tăng dần của mảng $A$.
* Dòng 3: $M$ số nguyên tăng dần của mảng $B$.

**Đầu ra (Output):**
* Một dòng chứa $N + M$ số nguyên tăng dần sau khi gộp, cách nhau bởi dấu cách.

**Ràng buộc (Constraints):**
* $1 \\le N, M \\le 10^5$
* $-10^9 \\le A_i, B_j \\le 10^9$

**Sample Test Case:**
* **Input:**
\`\`\`text
3 3
1 3 5
2 4 6
\`\`\`
* **Output:** \`1 2 3 4 5 6\`
* **Giải thích:** So sánh lần lượt phần tử đầu chưa xét của $A$ và $B$, chọn số nhỏ hơn đưa vào kết quả.`,
    starterCode: `# Gộp hai mảng đã sắp xếp tăng dần trong O(N + M) không dùng sort/sorted
`,
    solutionCode: `n, m = [int(x) for x in input().split()]
a = [int(x) for x in input().split()]
b = [int(x) for x in input().split()]

i = 0
j = 0
ket_qua = []

while i < n and j < m:
    if a[i] <= b[j]:
        ket_qua.append(a[i])
        i += 1
    else:
        ket_qua.append(b[j])
        j += 1

ket_qua.extend(a[i:])
ket_qua.extend(b[j:])

print(" ".join(str(x) for x in ket_qua))
`,
    hints: [
      'Đặt hai con trỏ i = 0 (trên mảng A) và j = 0 (trên mảng B).',
      'Khi cả i < n và j < m, so sánh a[i] với b[j], đưa phần tử nhỏ hơn vào kết quả rồi tăng con trỏ tương ứng lên 1.',
      'Sau khi thoát vòng while, một trong hai mảng vẫn còn phần tử dư — nối nốt bằng ket_qua.extend(a[i:]) và ket_qua.extend(b[j:]).',
    ],
    testCases: [
      { id: 't1', input: '3 3\n1 3 5\n2 4 6', expectedOutput: '1 2 3 4 5 6', isHidden: false },
      { id: 't2', input: '2 4\n-5 10\n-10 -5 0 20', expectedOutput: '-10 -5 -5 0 10 20', isHidden: false },
      { id: 't3', input: '1 1\n5\n2', expectedOutput: '2 5', isHidden: true },
      { id: 't4', input: '3 2\n1 2 3\n4 5', expectedOutput: '1 2 3 4 5', isHidden: true },
    ],
    astRules: {
      mustUseNodes: ['While'],
      forbidCalls: ['sort', 'sorted'],
      forbidHardcodedOutput: true,
    },
  },

  {
    id: 'ar-c3-17',
    stageId: 3,
    moduleIds: ['m05-data-structures'],
    order: 17,
    title: 'Cửa sổ trượt: Tổng lớn nhất của K phần tử liên tiếp',
    category: 'synthesis',
    difficulty: 6,
    estimatedMinutes: 10,
    tags: ['sliding-window', 'optimization', 'negative-numbers'],
    statementMarkdown: `**Mô tả bài toán:**
Cho mảng gồm $N$ số nguyên (có thể chứa số âm) và số nguyên dương $K$ ($K \\le N$). Hãy tìm **tổng lớn nhất** của một đoạn gồm đúng $K$ phần tử đứng liên tiếp nhau trong thời gian $O(N)$ bằng kỹ thuật **Cửa sổ trượt (Sliding Window)**.

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên dương $N$ và $K$.
* Dòng 2: $N$ số nguyên cách nhau bởi dấu cách.

**Đầu ra (Output):**
* Một số nguyên duy nhất là tổng lớn nhất tìm được.

**Ràng buộc (Constraints):**
* $1 \\le K \\le N \\le 10^5$
* $-10^9 \\le A_i \\le 10^9$

**Sample Test Case:**
* **Input:**
\`\`\`text
6 3
2 1 5 1 3 2
\`\`\`
* **Output:** \`9\`
* **Giải thích:** Các đoạn dài $3$ có tổng lần lượt là $8, 7, 9, 6$, lớn nhất là $9$ (đoạn \`[5, 1, 3]\`).`,
    starterCode: `# Tìm tổng lớn nhất của K phần tử liên tiếp trong O(N) bằng Cửa sổ trượt
`,
    solutionCode: `n, k = [int(x) for x in input().split()]
nums = [int(x) for x in input().split()]

tong_cua_so = sum(nums[:k])
lon_nhat = tong_cua_so

for i in range(k, n):
    tong_cua_so += nums[i] - nums[i - k]
    if tong_cua_so > lon_nhat:
        lon_nhat = tong_cua_so

print(lon_nhat)
`,
    hints: [
      'Đừng khởi tạo lon_nhat = 0! Nếu toàn bộ mảng là số âm thì đáp án đúng phải là một số âm.',
      'Tính trước tổng của cửa sổ đầu tiên sum(nums[:k]) và gán lon_nhat = tong_cua_so.',
      'Khi trượt cửa sổ sang phải 1 ô tại vị trí i, chỉ cần cộng phần tử mới vào và trừ phần tử cũ ra: tong_cua_so += nums[i] - nums[i - k].',
    ],
    testCases: [
      { id: 't1', input: '6 3\n2 1 5 1 3 2', expectedOutput: '9', isHidden: false },
      { id: 't2', input: '5 2\n-5 -2 -8 -1 -4', expectedOutput: '-5', isHidden: false, explanation: 'Bẫy mảng toàn số âm' },
      { id: 't3', input: '4 4\n1 -2 3 4', expectedOutput: '6', isHidden: true },
      { id: 't4', input: '5 1\n-10 -3 -7 -2 -9', expectedOutput: '-2', isHidden: true },
      { id: 't5', input: '5 3\n10 20 -50 40 30', expectedOutput: '20', isHidden: true },
    ],
    astRules: { mustUseNodes: ['For'], forbidHardcodedOutput: true },
  },
];