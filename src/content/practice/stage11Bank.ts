import type { PracticeExercise, PracticeStageMeta } from './practiceTypes';

export const STAGE_11_META: PracticeStageMeta = {
  stageId: 11,
  title: 'Chặng 11 (Trùm cuối): Thượng cấp & Kỹ nghệ Hệ thống',
  subtitle: 'Rolling Hash, KMP, Manacher, Bao lồi, Trie nhị phân, Sprague-Grundy, Mo, Convex Hull Trick, FFT, LRU Cache, Rate Limiter, Mini Compiler, Mini SQL & Mini Git',
  moduleIds: ['m16-grandmaster'],
  difficultyRange: [9, 10],
};

export const STAGE_11_BANK: PracticeExercise[] = [
  // =========================================================================
  // NHÓM 1: BUGFIX PHẢN XẠ THƯỢNG CẤP (4 BÀI)
  // =========================================================================
  {
    id: 'ar-c11-01',
    stageId: 11,
    moduleIds: ['m16-grandmaster'],
    order: 1,
    title: 'Bẫy trừ sai lũy thừa cơ số trong Rolling Hash (Rabin-Karp)',
    category: 'bugfix',
    difficulty: 9,
    estimatedMinutes: 6,
    tags: ['rolling-hash', 'rabin-karp', 'string-matching', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Kỹ thuật **Rolling Hash** cho phép tính mã băm của mọi chuỗi con độ dài $M$ trong $O(1)$ từ mảng băm tiền tố $H$:
$$\\text{hash}(T[i \\dots i+M-1]) = (H[i+M] - H[i] \\cdot B^M) \\bmod \\text{MOD}$$
Đoạn mã cho sẵn tìm tất cả vị trí ($0$-based) xuất hiện của mẫu $P$ trong văn bản $T$, nhưng lại trừ thẳng \`H[i + m] - H[i]\` mà quên nhân \`H[i]\` với $B^M$. Hãy sửa lại cho chính xác.

**Đầu vào (Input):**
* Dòng 1: Văn bản $T$.
* Dòng 2: Chuỗi mẫu $P$.

**Đầu ra (Output):**
* Các chỉ số bắt đầu ($0$-based) nơi $P$ xuất hiện trong $T$ (tính cả trường hợp chồng lấn), cách nhau bởi dấu cách. Nếu không xuất hiện, in \`-1\`.

**Ràng buộc (Constraints):**
* $1 \\le \\vert T \\vert, \\vert P \\vert \\le 10^5$

**Sample Test Case:**
* **Input:**
\`\`\`text
ababcababa
aba
\`\`\`
* **Output:** \`0 5 7\`
* **Giải thích:** Mẫu \`aba\` xuất hiện tại các vị trí $0$, $5$ và $7$ (chồng lấn tại ký tự \`a\` vị trí $7$).`,
    starterCode: `# Sửa công thức tính mã băm đoạn con (thiếu nhân lũy thừa B^M) trong Rolling Hash
text = input().strip()
pat = input().strip()

n, m = len(text), len(pat)
if m > n:
    print(-1)
else:
    BASE = 131
    MOD = 10**9 + 7

    pow_b = [1] * (n + 1)
    h = [0] * (n + 1)
    for i in range(n):
        pow_b[i + 1] = (pow_b[i] * BASE) % MOD
        h[i + 1] = (h[i] * BASE + ord(text[i])) % MOD

    pat_hash = 0
    for ch in pat:
        pat_hash = (pat_hash * BASE + ord(ch)) % MOD

    matches = []
    for i in range(n - m + 1):
        sub_hash = (h[i + m] - h[i]) % MOD
        if sub_hash == pat_hash:
            matches.append(str(i))

    print(" ".join(matches) if matches else -1)
`,
    solutionCode: `text = input().strip()
pat = input().strip()

n, m = len(text), len(pat)
if m > n:
    print(-1)
else:
    BASE = 131
    MOD = 10**9 + 7

    pow_b = [1] * (n + 1)
    h = [0] * (n + 1)
    for i in range(n):
        pow_b[i + 1] = (pow_b[i] * BASE) % MOD
        h[i + 1] = (h[i] * BASE + ord(text[i])) % MOD

    pat_hash = 0
    for ch in pat:
        pat_hash = (pat_hash * BASE + ord(ch)) % MOD

    matches = []
    for i in range(n - m + 1):
        sub_hash = (h[i + m] - h[i] * pow_b[m]) % MOD
        if sub_hash == pat_hash:
            matches.append(str(i))

    print(" ".join(matches) if matches else -1)
`,
    hints: [
      'Vì H[i + m] đã dịch trái H[i] đi đúng m bậc của cơ số BASE, muốn khử phần tiền tố trước vị trí i phải nhân H[i] với BASE^m.',
      'Mảng lũy thừa pow_b đã được tính sẵn: BASE^m chính là pow_b[m].',
      'Sửa dòng tính mã băm con thành: sub_hash = (h[i + m] - h[i] * pow_b[m]) % MOD.',
    ],
    testCases: [
      { id: 't1', input: 'ababcababa\naba', expectedOutput: '0 5 7', isHidden: false },
      { id: 't2', input: 'aaaaa\naa', expectedOutput: '0 1 2 3', isHidden: false, explanation: 'Khớp chồng lấn liên tiếp' },
      { id: 't3', input: 'python\njava', expectedOutput: '-1', isHidden: true },
      { id: 't4', input: 'abc\nabcd', expectedOutput: '-1', isHidden: true },
    ],
    astRules: { mustUseNodes: ['For'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c11-02',
    stageId: 11,
    moduleIds: ['m16-grandmaster'],
    order: 2,
    title: 'Bẫy điểm thẳng hàng & trùng tọa độ trong Bao lồi (Convex Hull)',
    category: 'bugfix',
    difficulty: 9,
    estimatedMinutes: 7,
    tags: ['convex-hull', 'computational-geometry', 'cross-product', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Thuật toán **Andrew's Monotone Chain** tìm các đỉnh tối giản của **Bao lồi (Convex Hull)** theo chiều ngược kim đồng hồ (bắt đầu từ điểm có hoành độ $x$ nhỏ nhất, nếu bằng thì tung độ $y$ nhỏ nhất). Tuy nhiên, đoạn mã cho sẵn mắc $2$ lỗi hình học kinh điển: không lọc bỏ các điểm trùng tọa độ và dùng dấu \`< 0\` thay vì \`<= 0\` khiến các điểm thẳng hàng nằm giữa cạnh bị giữ thừa lại. Hãy sửa lại.

**Đầu vào (Input):**
* Dòng 1: Số nguyên dương $N$.
* $N$ dòng tiếp theo: Tọa độ nguyên \`x y\` của từng điểm.

**Đầu ra (Output):**
* Dòng 1: Số lượng đỉnh tối giản $K$ của bao lồi.
* $K$ dòng tiếp theo: Tọa độ \`x y\` các đỉnh theo chiều ngược kim đồng hồ.

**Ràng buộc (Constraints):**
* $1 \\le N \\le 5 \\times 10^4$, $-10^6 \\le x, y \\le 10^6$

**Sample Test Case:**
* **Input:**
\`\`\`text
5
0 0
2 0
1 0
2 2
0 2
\`\`\`
* **Output:**
\`\`\`text
4
0 0
2 0
2 2
0 2
\`\`\`
* **Giải thích:** Điểm \`(1, 0)\` nằm giữa cạnh nối \`(0, 0)\` và \`(2, 0)\` nên phải bị loại khỏi bao lồi tối giản.`,
    starterCode: `# Sửa 2 lỗi Convex Hull: lọc trùng tọa độ và loại bỏ điểm thẳng hàng (<= 0)
n = int(input())
pts = [tuple(int(v) for v in input().split()) for _ in range(n)]
pts.sort()

def cross(o, a, b):
    return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])

if len(pts) <= 1:
    hull = pts
else:
    lower = []
    for p in pts:
        while len(lower) >= 2 and cross(lower[-2], lower[-1], p) < 0:
            lower.pop()
        lower.append(p)

    upper = []
    for p in reversed(pts):
        while len(upper) >= 2 and cross(upper[-2], upper[-1], p) < 0:
            upper.pop()
        upper.append(p)

    hull = lower[:-1] + upper[:-1]

print(len(hull))
for x, y in hull:
    print(f"{x} {y}")
`,
    solutionCode: `n = int(input())
pts = sorted({tuple(int(v) for v in input().split()) for _ in range(n)})

def cross(o, a, b):
    return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])

if len(pts) <= 1:
    hull = pts
else:
    lower = []
    for p in pts:
        while len(lower) >= 2 and cross(lower[-2], lower[-1], p) <= 0:
            lower.pop()
        lower.append(p)

    upper = []
    for p in reversed(pts):
        while len(upper) >= 2 and cross(upper[-2], upper[-1], p) <= 0:
            upper.pop()
        upper.append(p)

    hull = lower[:-1] + upper[:-1]

print(len(hull))
for x, y in hull:
    print(f"{x} {y}")
`,
    hints: [
      'Tích có hướng cross(o, a, b) == 0 nghĩa là 3 điểm o, a, b thẳng hàng; để bao lồi chỉ giữ đúng các đỉnh góc, điều kiện loại bỏ phải là <= 0.',
      'Nếu tập đầu vào chứa nhiều điểm trùng tọa độ (ví dụ tất cả đều là (5, 5)), cần loại trùng trước bằng sorted(set(...)).',
      'Khi tất cả điểm phân biệt đều thẳng hàng, lower[:-1] + upper[:-1] tự động giữ lại đúng 2 điểm đầu mút.',
    ],
    testCases: [
      { id: 't1', input: '5\n0 0\n2 0\n1 0\n2 2\n0 2', expectedOutput: '4\n0 0\n2 0\n2 2\n0 2', isHidden: false },
      { id: 't2', input: '4\n0 0\n1 1\n2 2\n0 0', expectedOutput: '2\n0 0\n2 2', isHidden: false, explanation: 'Điểm trùng và thẳng hàng hoàn toàn' },
      { id: 't3', input: '2\n5 5\n5 5', expectedOutput: '1\n5 5', isHidden: true },
    ],
    astRules: { mustUseNodes: ['FunctionDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c11-03',
    stageId: 11,
    moduleIds: ['m16-grandmaster'],
    order: 3,
    title: 'Bẫy cập nhật khóa cũ & quên làm mới thứ tự trong LRU Cache O(1)',
    category: 'bugfix',
    difficulty: 9,
    estimatedMinutes: 6,
    tags: ['lru-cache', 'ordered-dict', 'system-design', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Bộ nhớ đệm **LRU Cache (Least Recently Used)** có sức chứa tối đa \`capacity\`, hỗ trợ 2 thao tác trong $O(1)$:
* \`GET k\`: Nếu \`k\` tồn tại, **đánh dấu \`k\` là vừa dùng gần nhất** và in giá trị; ngược lại in \`-1\`.
* \`PUT k v\`: Nếu \`k\` đã tồn tại thì cập nhật giá trị mới và **đánh dấu vừa dùng gần nhất** (không đuổi khóa nào khác). Nếu \`k\` chưa có và cache đã đầy thì đuổi khóa lâu dùng nhất rồi chèn \`k\`.

Đoạn mã cho sẵn dùng \`OrderedDict\` nhưng quên gọi \`move_to_end\` khi \`GET\` và kiểm tra đầy sai chỗ khiến \`PUT\` khóa đã tồn tại vẫn đuổi oan khóa khác. Hãy sửa lại.

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên dương \`capacity\` và $Q$.
* $Q$ dòng tiếp theo: \`PUT k v\` hoặc \`GET k\`.

**Đầu ra (Output):**
* Kết quả của từng lệnh \`GET\` trên mỗi dòng.

**Ràng buộc (Constraints):**
* $1 \\le \\text{capacity} \\le 10^4$, $1 \\le Q \\le 10^5$

**Sample Test Case:**
* **Input:**
\`\`\`text
2 6
PUT 1 10
PUT 2 20
GET 1
PUT 3 30
GET 2
GET 3
\`\`\`
* **Output:**
\`\`\`text
10
-1
30
\`\`\`
* **Giải thích:** Lệnh \`GET 1\` làm mới khóa \`1\`, nên khi \`PUT 3 30\` khóa bị đuổi là \`2\` chứ không phải \`1\`.`,
    starterCode: `# Sửa 2 lỗi LRU Cache: thiếu move_to_end khi GET và đuổi oan khóa khi PUT cập nhật khóa cũ
from collections import OrderedDict

cap, q = [int(x) for x in input().split()]
cache = OrderedDict()

for _ in range(q):
    parts = input().split()
    if parts[0] == "GET":
        k = int(parts[1])
        print(cache.get(k, -1))
    else:
        k, v = int(parts[1]), int(parts[2])
        if len(cache) >= cap:
            cache.popitem(last=False)
        cache[k] = v
`,
    solutionCode: `from collections import OrderedDict

cap, q = [int(x) for x in input().split()]
cache = OrderedDict()

for _ in range(q):
    parts = input().split()
    if parts[0] == "GET":
        k = int(parts[1])
        if k in cache:
            cache.move_to_end(k)
            print(cache[k])
        else:
            print(-1)
    else:
        k, v = int(parts[1]), int(parts[2])
        if k in cache:
            cache.move_to_end(k)
        cache[k] = v
        if len(cache) > cap:
            cache.popitem(last=False)
`,
    hints: [
      'Trong OrderedDict, phần tử đầu (last=False) là phần tử lâu dùng nhất (LRU), phần tử cuối là vừa dùng gần nhất (MRU).',
      'Khi GET k thành công, PHẢI gọi cache.move_to_end(k) để đẩy k về cuối.',
      'Khi PUT k v: cập nhật/move_to_end trước, sau đó chỉ gọi cache.popitem(last=False) nếu len(cache) > cap.',
    ],
    testCases: [
      { id: 't1', input: '2 6\nPUT 1 10\nPUT 2 20\nGET 1\nPUT 3 30\nGET 2\nGET 3', expectedOutput: '10\n-1\n30', isHidden: false },
      { id: 't2', input: '2 5\nPUT 1 10\nPUT 2 20\nPUT 1 99\nGET 2\nGET 1', expectedOutput: '20\n99', isHidden: false, explanation: 'Bẫy PUT cập nhật khóa cũ khi cache đang đầy' },
      { id: 't3', input: '1 4\nPUT 5 50\nPUT 6 60\nGET 5\nGET 6', expectedOutput: '-1\n60', isHidden: true },
    ],
    astRules: { forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c11-04',
    stageId: 11,
    moduleIds: ['m16-grandmaster'],
    order: 4,
    title: 'Bẫy dùng if thay cho while trong hàm Tiền tố KMP (Prefix Function)',
    category: 'bugfix',
    difficulty: 9,
    estimatedMinutes: 5,
    tags: ['kmp', 'prefix-function', 'string', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Hàm tiền tố $\\pi[i]$ của chuỗi $S$ là độ dài lớn nhất của tiền tố thực sự của $S[0 \\dots i]$ mà cũng là hậu tố của $S[0 \\dots i]$. Đoạn mã KMP dưới đây dùng \`if\` thay vì \`while\` khi lùi con trỏ \`j = pi[j - 1]\`, nên khi cần lùi **từ $2$ bước trở lên** thuật toán trả về kết quả sai. Hãy sửa lại cho chuẩn $O(N)$.

**Đầu vào (Input):**
* Một dòng chứa chuỗi $S$ khác rỗng.

**Đầu ra (Output):**
* $N$ số nguyên $\\pi[0], \\pi[1], \\dots, \\pi[N - 1]$ cách nhau bởi dấu cách.

**Ràng buộc (Constraints):**
* $1 \\le \\vert S \\vert \\le 10^5$

**Sample Test Case:**
* **Input:** \`abacabadb\`
* **Output:** \`0 0 1 0 1 2 3 0 0\`
* **Giải thích:** Tại ký tự \`d\` ($i = 7$), con trỏ phải lùi liên tiếp $3 \\rightarrow 1 \\rightarrow 0$ mới khớp đúng $\\pi[7] = 0$.`,
    starterCode: `# Sửa lỗi dùng if thay cho while khi lùi con trỏ j trong hàm tiền tố KMP
s = input().strip()
n = len(s)
pi = [0] * n
j = 0

for i in range(1, n):
    if j > 0 and s[i] != s[j]:
        j = pi[j - 1]
    if s[i] == s[j]:
        j += 1
    pi[i] = j

print(" ".join(str(x) for x in pi))
`,
    solutionCode: `s = input().strip()
n = len(s)
pi = [0] * n
j = 0

for i in range(1, n):
    while j > 0 and s[i] != s[j]:
        j = pi[j - 1]
    if s[i] == s[j]:
        j += 1
    pi[i] = j

print(" ".join(str(x) for x in pi))
`,
    hints: [
      'Khi s[i] != s[j], ta cần liên tục thử các tiền tố ngắn hơn j = pi[j - 1] cho đến khi tìm được ký tự khớp hoặc j tụt về 0.',
      'Dùng lệnh if chỉ lùi đúng 1 bước rồi dừng, bỏ sót các trường hợp cần lùi 2 bước trở lên (như ở abacabadb).',
      'Đổi từ khóa if thành while ở vòng lùi con trỏ j (tổng số lần lùi cả chuỗi vẫn không quá N nên vẫn giữ O(N)).',
    ],
    testCases: [
      { id: 't1', input: 'abacabadb', expectedOutput: '0 0 1 0 1 2 3 0 0', isHidden: false },
      { id: 't2', input: 'ababa', expectedOutput: '0 0 1 2 3', isHidden: false },
      { id: 't3', input: 'aaaaa', expectedOutput: '0 1 2 3 4', isHidden: true },
      { id: 't4', input: 'a', expectedOutput: '0', isHidden: true },
    ],
    astRules: { mustUseNodes: ['While'], forbidHardcodedOutput: true },
  },

  // =========================================================================
  // NHÓM 2: THUẬT TOÁN THƯỢNG CẤP (8 BÀI)
  // =========================================================================
  {
    id: 'ar-c11-05',
    stageId: 11,
    moduleIds: ['m16-grandmaster'],
    order: 5,
    title: 'Khớp chuỗi tuyến tính chính xác 100% bằng thuật toán KMP',
    category: 'leetcode',
    difficulty: 9,
    estimatedMinutes: 10,
    tags: ['kmp', 'string-matching', 'linear-time'],
    statementMarkdown: `**Mô tả bài toán:**
Khác với Rolling Hash (có xác suất đụng độ nhỏ), thuật toán **Knuth-Morris-Pratt (KMP)** đảm bảo khớp chuỗi chính xác tuyệt đối trong thời gian $O(N + M)$ ngay cả với trường hợp xấu nhất (như chuỗi toàn chữ \`a\`). Hãy cài đặt KMP để đếm và liệt kê mọi vị trí bắt đầu ($0$-based) của mẫu $P$ trong văn bản $T$ (**không dùng** \`.find()\` hay \`re\`).

**Đầu vào (Input):**
* Dòng 1: Văn bản $T$.
* Dòng 2: Mẫu cần tìm $P$.

**Đầu ra (Output):**
* Dòng 1: Số lần xuất hiện $K$.
* Dòng 2: $K$ chỉ số bắt đầu tăng dần cách nhau bởi dấu cách (nếu $K = 0$ thì in \`NONE\`).

**Ràng buộc (Constraints):**
* $1 \\le \\vert T \\vert, \\vert P \\vert \\le 2 \\times 10^5$

**Sample Test Case:**
* **Input:**
\`\`\`text
ababa
aba
\`\`\`
* **Output:**
\`\`\`text
2
0 2
\`\`\`
* **Giải thích:** Mẫu \`aba\` xuất hiện $2$ lần chồng lấn tại chỉ số $0$ và $2$.`,
    starterCode: `# Cài đặt thuật toán KMP hoàn chỉnh (không dùng .find() hay re) trong O(N + M)
`,
    solutionCode: `text = input().strip()
pat = input().strip()

m = len(pat)
pi = [0] * m
j = 0
for i in range(1, m):
    while j > 0 and pat[i] != pat[j]:
        j = pi[j - 1]
    if pat[i] == pat[j]:
        j += 1
    pi[i] = j

matches = []
j = 0
for i, ch in enumerate(text):
    while j > 0 and ch != pat[j]:
        j = pi[j - 1]
    if ch == pat[j]:
        j += 1
    if j == m:
        matches.append(str(i - m + 1))
        j = pi[j - 1]

print(len(matches))
print(" ".join(matches) if matches else "NONE")
`,
    hints: [
      'Bước 1: Xây dựng mảng tiền tố pi[] độ dài M cho riêng chuỗi mẫu pat.',
      'Bước 2: Duyệt từng ký tự của text với con trỏ j trên pat; khi j == m nghĩa là vừa khớp trọn mẫu tại vị trí i - m + 1.',
      'Ngay khi j == m, lùi j = pi[j - 1] để tiếp tục tìm các lần xuất hiện chồng lấn ngay sau đó.',
    ],
    testCases: [
      { id: 't1', input: 'ababa\naba', expectedOutput: '2\n0 2', isHidden: false },
      { id: 't2', input: 'aaaaaa\naaa', expectedOutput: '4\n0 1 2 3', isHidden: false },
      { id: 't3', input: 'hello\nworld', expectedOutput: '0\nNONE', isHidden: true },
      { id: 't4', input: 'a#a#a\na#a', expectedOutput: '2\n0 2', isHidden: true, explanation: 'Bẫy chứa ký tự # nếu nối chuỗi bằng #' },
    ],
    astRules: {
      mustUseNodes: ['While'],
      forbidCalls: ['find', 'index', 'finditer'],
      forbidHardcodedOutput: true,
    },
  },

  {
    id: 'ar-c11-06',
    stageId: 11,
    moduleIds: ['m16-grandmaster'],
    order: 6,
    title: 'Trie Nhị phân (Binary Trie): Cặp số có phép XOR lớn nhất',
    category: 'leetcode',
    difficulty: 9,
    estimatedMinutes: 12,
    tags: ['binary-trie', 'bitwise', 'xor', 'greedy'],
    statementMarkdown: `**Mô tả bài toán:**
Cho mảng gồm $N$ số nguyên không âm $A_0, A_1, \\dots, A_{N-1}$. Hãy tìm giá trị lớn nhất của phép toán **XOR bit** $A_i \\oplus A_j$ ($0 \\le i, j < N$) trong thời gian $O(N \\log(\\max A))$ bằng **Cây Trie Nhị phân (Bitwise Trie)** (thay vì duyệt $O(N^2)$).

**Đầu vào (Input):**
* Dòng 1: Số nguyên dương $N$.
* Dòng 2: $N$ số nguyên không âm cách nhau bởi dấu cách.

**Đầu ra (Output):**
* Một số nguyên duy nhất là giá trị $A_i \\oplus A_j$ lớn nhất.

**Ràng buộc (Constraints):**
* $1 \\le N \\le 5 \\times 10^4$, $0 \\le A_i < 2^{30}$

**Sample Test Case:**
* **Input:**
\`\`\`text
5
3 10 5 25 2
\`\`\`
* **Output:** \`28\`
* **Giải thích:** $5 \\oplus 25 = (00101)_2 \\oplus (11001)_2 = (11100)_2 = 28$ là giá trị lớn nhất.`,
    starterCode: `# Cài đặt Binary Trie 30 bit để tìm cặp số có giá trị XOR lớn nhất trong O(N * 30)
`,
    solutionCode: `n = int(input())
nums = [int(x) for x in input().split()]

child0 = [-1]
child1 = [-1]

def insert(val):
    node = 0
    for b in range(29, -1, -1):
        bit = (val >> b) & 1
        if bit == 0:
            if child0[node] == -1:
                child0[node] = len(child0)
                child0.append(-1)
                child1.append(-1)
            node = child0[node]
        else:
            if child1[node] == -1:
                child1[node] = len(child0)
                child0.append(-1)
                child1.append(-1)
            node = child1[node]

def query_max_xor(val):
    node = 0
    res = 0
    for b in range(29, -1, -1):
        bit = (val >> b) & 1
        if bit == 0:
            if child1[node] != -1:
                res |= (1 << b)
                node = child1[node]
            else:
                node = child0[node]
        else:
            if child0[node] != -1:
                res |= (1 << b)
                node = child0[node]
            else:
                node = child1[node]
    return res

best = 0
insert(nums[0])
for val in nums[1:]:
    cand = query_max_xor(val)
    if cand > best:
        best = cand
    insert(val)

print(best)
`,
    hints: [
      'Để giá trị XOR lớn nhất, tham lam từ bit cao nhất (bit 29) xuống bit 0: tại mỗi bit, luôn ưu tiên rẽ sang nhánh mang bit ĐỐI LẬP (1 - bit).',
      'Dùng hai mảng phẳng child0 và child1 thay cho hàng trăm nghìn đối tượng dict/class để tối ưu tốc độ trên Python.',
      'Chèn số đầu tiên trước, sau đó với mỗi số tiếp theo thì truy vấn max XOR trên Trie rồi mới chèn nó vào.',
    ],
    testCases: [
      { id: 't1', input: '5\n3 10 5 25 2', expectedOutput: '28', isHidden: false },
      { id: 't2', input: '4\n8 1 2 12', expectedOutput: '14', isHidden: false },
      { id: 't3', input: '3\n7 7 7', expectedOutput: '0', isHidden: true },
      { id: 't4', input: '1\n12345', expectedOutput: '0', isHidden: true },
    ],
    astRules: { mustUseNodes: ['FunctionDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c11-07',
    stageId: 11,
    moduleIds: ['m16-grandmaster'],
    order: 7,
    title: 'Lý thuyết Trò chơi: Định lý Sprague-Grundy (Nim biến thể)',
    category: 'leetcode',
    difficulty: 9,
    estimatedMinutes: 12,
    tags: ['game-theory', 'sprague-grundy', 'mex', 'dp'],
    statementMarkdown: `**Mô tả bài toán:**
Hai người chơi lần lượt bốc sỏi từ $N$ đống sỏi có kích thước $A_1, A_2, \\dots, A_N$. Ở mỗi lượt, người chơi chọn **đúng $1$ đống** và bốc ra một số viên thuộc tập bước đi cho phép $S = \\{s_1, s_2, \\dots, s_K\\}$ (không được bốc vượt quá số sỏi trong đống). Ai đến lượt mà không bốc được nữa sẽ thua.

Áp dụng **Định lý Sprague-Grundy**: tính số Grundy $g(x) = \\text{mex}\\{g(x - s) \\mid s \\in S,\\; s \\le x\\}$ cho từng đống và tính tổng XOR $G = g(A_1) \\oplus g(A_2) \\oplus \\dots \\oplus g(A_N)$. Người đi trước thắng khi và chỉ khi $G \\neq 0$.

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên dương $N, K$.
* Dòng 2: $K$ số nguyên dương của tập bước đi $S$.
* Dòng 3: $N$ số nguyên không âm $A_1, \\dots, A_N$.

**Đầu ra (Output):**
* Dòng 1: \`FIRST\` nếu người đi trước có chiến thuật thắng, ngược lại \`SECOND\`.
* Dòng 2: \`XOR: <G>\`.

**Ràng buộc (Constraints):**
* $1 \\le N \\le 10^4$, $1 \\le K \\le 50$, $0 \\le A_i \\le 5000$

**Sample Test Case:**
* **Input:**
\`\`\`text
2 3
1 2 3
5 2
\`\`\`
* **Output:**
\`\`\`text
FIRST
XOR: 3
\`\`\`
* **Giải thích:** Với $S = \\{1, 2, 3\\}$, $g(5) = 1$ và $g(2) = 2 \\Rightarrow G = 1 \\oplus 2 = 3 \\neq 0$ nên người đi trước thắng.`,
    starterCode: `# Tính bảng số Grundy bằng mex và xác định người thắng theo Định lý Sprague-Grundy
`,
    solutionCode: `n, k = [int(x) for x in input().split()]
moves = [int(x) for x in input().split()]
piles = [int(x) for x in input().split()]

max_pile = max(piles) if piles else 0
g = [0] * (max_pile + 1)

for x in range(1, max_pile + 1):
    reachable = {g[x - s] for s in moves if s <= x}
    mex = 0
    while mex in reachable:
        mex += 1
    g[x] = mex

xor_sum = 0
for p in piles:
    xor_sum ^= g[p]

print("FIRST" if xor_sum != 0 else "SECOND")
print(f"XOR: {xor_sum}")
`,
    hints: [
      'Trạng thái cơ sở là g[0] = 0 (đống 0 viên là thế thua ngay lập tức).',
      'Hàm mex (Minimum Excluded Value) là số nguyên không âm nhỏ nhất KHÔNG xuất hiện trong tập hợp reachable.',
      'Sau khi lập bảng g[0..max(piles)], tính tổng XOR của tất cả g[p] để kết luận FIRST hoặc SECOND.',
    ],
    testCases: [
      { id: 't1', input: '2 3\n1 2 3\n5 2', expectedOutput: 'FIRST\nXOR: 3', isHidden: false },
      { id: 't2', input: '2 3\n1 2 3\n4 4', expectedOutput: 'SECOND\nXOR: 0', isHidden: false },
      { id: 't3', input: '3 2\n1 3\n2 3 4', expectedOutput: 'FIRST\nXOR: 1', isHidden: true },
      { id: 't4', input: '2 1\n3\n2 2', expectedOutput: 'SECOND\nXOR: 0', isHidden: true },
    ],
    astRules: { mustUseNodes: ['While'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c11-08',
    stageId: 11,
    moduleIds: ['m16-grandmaster'],
    order: 8,
    title: 'Hình học tính toán: Diện tích Đa giác & Kiểm tra điểm nằm trong',
    category: 'leetcode',
    difficulty: 9,
    estimatedMinutes: 14,
    tags: ['computational-geometry', 'shoelace', 'ray-casting', 'polygon'],
    statementMarkdown: `**Mô tả bài toán:**
Cho một đa giác đơn (có thể **lõm**) gồm $N$ đỉnh nguyên liệt kê theo thứ tự vòng quanh chu vi, và $Q$ điểm truy vấn $(p_x, p_y)$. Hãy:
1. Tính chính xác diện tích đa giác bằng **Công thức dây giày (Shoelace Formula)**:
   $$\\text{Area} = \\frac{1}{2} \\left\\vert \\sum_{i=0}^{N-1} (x_i y_{i+1} - x_{i+1} y_i) \\right\\vert$$
2. Với mỗi điểm truy vấn, phân loại bằng thuật toán **Bắn tia (Ray Casting)** kết hợp kiểm tra biên: \`BOUNDARY\` (nằm trên cạnh hoặc đỉnh), \`INSIDE\` (nằm trong), hoặc \`OUTSIDE\` (nằm ngoài).

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên dương $N, Q$.
* $N$ dòng tiếp theo: Tọa độ nguyên \`x y\` các đỉnh đa giác.
* $Q$ dòng tiếp theo: Tọa độ nguyên \`px py\` các điểm cần kiểm tra.

**Đầu ra (Output):**
* Dòng 1: \`AREA: <area:.1f>\`.
* $Q$ dòng tiếp theo: \`INSIDE\`, \`BOUNDARY\` hoặc \`OUTSIDE\`.

**Ràng buộc (Constraints):**
* $3 \\le N \\le 1000$, $1 \\le Q \\le 1000$, $-10^6 \\le x, y \\le 10^6$

**Sample Test Case:**
* **Input:**
\`\`\`text
4 3
0 0
4 0
4 4
0 4
2 2
4 2
5 2
\`\`\`
* **Output:**
\`\`\`text
AREA: 16.0
INSIDE
BOUNDARY
OUTSIDE
\`\`\`
* **Giải thích:** Hình vuông cạnh $4$ có diện tích $16.0$; điểm \`(4, 2)\` nằm trên cạnh phải nên là \`BOUNDARY\`.`,
    starterCode: `# Cài đặt công thức Shoelace tính diện tích đa giác và Ray Casting phân loại điểm
`,
    solutionCode: `n, q = [int(x) for x in input().split()]
poly = [tuple(int(v) for v in input().split()) for _ in range(n)]

twice_area = 0
for i in range(n):
    x1, y1 = poly[i]
    x2, y2 = poly[(i + 1) % n]
    twice_area += x1 * y2 - x2 * y1
print(f"AREA: {abs(twice_area) / 2.0:.1f}")

def on_segment(px, py, x1, y1, x2, y2):
    cross = (x2 - x1) * (py - y1) - (y2 - y1) * (px - x1)
    if cross != 0:
        return False
    return min(x1, x2) <= px <= max(x1, x2) and min(y1, y2) <= py <= max(y1, y2)

def classify(px, py):
    inside = False
    for i in range(n):
        x1, y1 = poly[i]
        x2, y2 = poly[(i + 1) % n]
        if on_segment(px, py, x1, y1, x2, y2):
            return "BOUNDARY"
        if (y1 > py) != (y2 > py):
            x_int = x1 + (py - y1) * (x2 - x1) / (y2 - y1)
            if px < x_int:
                inside = not inside
    return "INSIDE" if inside else "OUTSIDE"

for _ in range(q):
    px, py = [int(v) for v in input().split()]
    print(classify(px, py))
`,
    hints: [
      'Luôn kiểm tra điểm nằm trên cạnh (on_segment: tích có hướng bằng 0 và tọa độ nằm trong hộp bao cạnh) TRƯỚC khi thực hiện Ray Casting.',
      'Điều kiện nửa mở (y1 > py) != (y2 > py) trong Ray Casting tự động xử lý gọn gàng trường hợp tia đi trúng đỉnh đa giác mà không đếm đúp.',
      'Điểm nằm trong đa giác khi và chỉ khi số lần tia ngang cắt biên đa giác là số lẻ.',
    ],
    testCases: [
      { id: 't1', input: '4 3\n0 0\n4 0\n4 4\n0 4\n2 2\n4 2\n5 2', expectedOutput: 'AREA: 16.0\nINSIDE\nBOUNDARY\nOUTSIDE', isHidden: false },
      {
        id: 't2',
        input: '6 3\n0 0\n4 0\n4 2\n2 2\n2 4\n0 4\n3 3\n1 3\n2 2',
        expectedOutput: 'AREA: 12.0\nOUTSIDE\nINSIDE\nBOUNDARY',
        isHidden: false,
        explanation: 'Đa giác lõm hình chữ L và truy vấn ngay đỉnh góc lõm',
      },
      { id: 't3', input: '3 2\n0 0\n3 0\n0 3\n1 1\n2 2', expectedOutput: 'AREA: 4.5\nINSIDE\nOUTSIDE', isHidden: true },
    ],
    astRules: { mustUseNodes: ['FunctionDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c11-09',
    stageId: 11,
    moduleIds: ['m16-grandmaster'],
    order: 9,
    title: "Chia căn (Mo's Algorithm): Đếm số giá trị phân biệt trên đoạn [L, R]",
    category: 'leetcode',
    difficulty: 9,
    estimatedMinutes: 14,
    tags: ['mos-algorithm', 'sqrt-decomposition', 'offline-queries'],
    statementMarkdown: `**Mô tả bài toán:**
Cho mảng $A$ gồm $N$ số nguyên ($1$-based) và $Q$ truy vấn. Mỗi truy vấn cho cặp $(L, R)$, yêu cầu đếm xem trong đoạn $A[L \\dots R]$ có bao nhiêu **giá trị phân biệt**.

Hãy cài đặt **Thuật toán Mo (Mo's Algorithm)** chia mảng thành các khối kích thước $\\approx \\sqrt{N}$ để trả lời toàn bộ truy vấn ngoại tuyến trong $O((N + Q)\\sqrt{N})$.

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên dương $N, Q$.
* Dòng 2: $N$ số nguyên $A_1, \\dots, A_N$.
* $Q$ dòng tiếp theo: Mỗi dòng gồm hai số nguyên $L, R$ ($1 \\le L \\le R \\le N$).

**Đầu ra (Output):**
* $Q$ dòng là số giá trị phân biệt tương ứng với từng truy vấn theo đúng thứ tự ban đầu.

**Ràng buộc (Constraints):**
* $1 \\le N, Q \\le 5 \\times 10^4$, $-10^9 \\le A_i \\le 10^9$

**Sample Test Case:**
* **Input:**
\`\`\`text
6 3
1 2 1 3 2 1
1 3
2 5
1 6
\`\`\`
* **Output:**
\`\`\`text
2
3
3
\`\`\`
* **Giải thích:** Đoạn $[1, 3] = [1, 2, 1]$ có $2$ giá trị phân biệt; $[2, 5]$ và $[1, 6]$ đều có $3$ giá trị phân biệt.`,
    starterCode: `# Cài đặt Mo's Algorithm (sắp xếp theo khối căn bậc 2 + thứ tự hình rắn) đếm giá trị phân biệt
import math
`,
    solutionCode: `import math

n, q = [int(x) for x in input().split()]
raw = [int(x) for x in input().split()]

# Nén tọa độ để dùng mảng đếm phẳng tốc độ cao
uniq = {v: i for i, v in enumerate(set(raw))}
arr = [uniq[v] for v in raw]

queries = []
for idx in range(q):
    l, r = [int(x) - 1 for x in input().split()]
    queries.append((l, r, idx))

block = max(1, int(math.isqrt(n)))
queries.sort(key=lambda item: (item[0] // block, item[1] if (item[0] // block) % 2 == 0 else -item[1]))

freq = [0] * len(uniq)
distinct = 0
cur_l = 0
cur_r = -1
ans = [0] * q

for l, r, idx in queries:
    while cur_r < r:
        cur_r += 1
        val = arr[cur_r]
        if freq[val] == 0:
            distinct += 1
        freq[val] += 1
    while cur_r > r:
        val = arr[cur_r]
        freq[val] -= 1
        if freq[val] == 0:
            distinct -= 1
        cur_r -= 1
    while cur_l < l:
        val = arr[cur_l]
        freq[val] -= 1
        if freq[val] == 0:
            distinct -= 1
        cur_l += 1
    while cur_l > l:
        cur_l -= 1
        val = arr[cur_l]
        if freq[val] == 0:
            distinct += 1
        freq[val] += 1
    ans[idx] = distinct

print("\\n".join(str(x) for x in ans))
`,
    hints: [
      'Đặt kích thước khối block = isqrt(n) và sắp xếp các truy vấn theo (l // block, r) — đảo chiều r ở các khối lẻ (snake order) giúp giảm gần một nửa bước dịch chuyển con trỏ.',
      'Khi mở rộng đoạn (thêm phần tử), tăng distinct nếu freq[val] từ 0 lên 1; khi thu hẹp đoạn (bỏ phần tử), giảm distinct nếu freq[val] về 0.',
      'Nhớ lưu chỉ số gốc idx của từng truy vấn để ghi kết quả vào đúng vị trí ans[idx].',
    ],
    testCases: [
      { id: 't1', input: '6 3\n1 2 1 3 2 1\n1 3\n2 5\n1 6', expectedOutput: '2\n3\n3', isHidden: false },
      { id: 't2', input: '5 2\n7 7 7 7 7\n1 5\n2 2', expectedOutput: '1\n1', isHidden: false },
      { id: 't3', input: '4 3\n-5 10 -5 20\n1 2\n2 4\n3 3', expectedOutput: '2\n3\n1', isHidden: true },
    ],
    astRules: { mustUseNodes: ['While'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c11-10',
    stageId: 11,
    moduleIds: ['m16-grandmaster'],
    order: 10,
    title: 'Quy hoạch động Bao lồi (Convex Hull Trick) trong O(N + Q)',
    category: 'leetcode',
    difficulty: 10,
    estimatedMinutes: 14,
    tags: ['convex-hull-trick', 'dp-optimization', 'deque'],
    statementMarkdown: `**Mô tả bài toán:**
Kỹ thuật **Convex Hull Trick (CHT)** tối ưu nhiều bài toán Quy hoạch động từ $O(N^2)$ xuống $O(N)$. Cho $N$ đường thẳng $y = m_i x + c_i$ có hệ số góc $m_i$ **giảm ngặt** ($m_1 > m_2 > \\dots > m_N$), và $Q$ điểm truy vấn $x_j$ **tăng ngặt**. Hãy dùng \`collections.deque\` tìm giá trị nhỏ nhất $\\min_i (m_i x_j + c_i)$ cho mọi truy vấn trong tổng thời gian $O(N + Q)$.

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên dương $N, Q$.
* $N$ dòng tiếp theo: Cặp số nguyên \`m_i c_i\` ($m_i$ giảm ngặt).
* Dòng cuối: $Q$ số nguyên tăng ngặt $x_1, \\dots, x_Q$.

**Đầu ra (Output):**
* Một dòng gồm $Q$ số nguyên là giá trị nhỏ nhất tương ứng, cách nhau bởi dấu cách.

**Ràng buộc (Constraints):**
* $1 \\le N, Q \\le 10^5$, $-10^6 \\le m_i, x_j \\le 10^6$, $-10^{12} \\le c_i \\le 10^{12}$

**Sample Test Case:**
* **Input:**
\`\`\`text
3 4
-1 10
-2 12
-4 20
0 2 4 6
\`\`\`
* **Output:** \`10 8 4 -4\`
* **Giải thích:** Lần lượt tại $x = 0, 2, 4, 6$, đường thẳng thấp nhất đạt giá trị $10, 8, 4$ và $-4$.`,
    starterCode: `# Cài đặt Convex Hull Trick đơn điệu bằng deque đạt tổng thời gian O(N + Q)
from collections import deque
`,
    solutionCode: `from collections import deque

n, q = [int(x) for x in input().split()]
lines = [tuple(int(v) for v in input().split()) for _ in range(n)]
queries = [int(x) for x in input().split()]

def is_bad(l1, l2, l3):
    # l2 bị loại nếu giao điểm x(l2, l3) <= x(l1, l2)
    m1, c1 = l1
    m2, c2 = l2
    m3, c3 = l3
    return (c3 - c2) * (m1 - m2) <= (c2 - c1) * (m2 - m3)

def eval_line(line, x):
    return line[0] * x + line[1]

hull = deque()
for line in lines:
    while len(hull) >= 2 and is_bad(hull[-2], hull[-1], line):
        hull.pop()
    hull.append(line)

ans = []
for x in queries:
    while len(hull) >= 2 and eval_line(hull[0], x) >= eval_line(hull[1], x):
        hull.popleft()
    ans.append(str(eval_line(hull[0], x)))

print(" ".join(ans))
`,
    hints: [
      'Với 3 đường thẳng có hệ số góc giảm ngặt m1 > m2 > m3, đường l2 hoàn toàn vô dụng nếu hoành độ giao điểm x(l2, l3) <= x(l1, l2).',
      'Nhân chéo tránh sai số dấu phẩy động: vì (m1 - m2) > 0 và (m2 - m3) > 0, bất đẳng thức tương đương (c3 - c2)*(m1 - m2) <= (c2 - c1)*(m2 - m3).',
      'Vì các truy vấn x tăng dần, nếu đường đầu hull[0] đã cho giá trị >= hull[1] thì hull[0] không bao giờ tốt hơn nữa -> popleft() luôn.',
    ],
    testCases: [
      { id: 't1', input: '3 4\n-1 10\n-2 12\n-4 20\n0 2 4 6', expectedOutput: '10 8 4 -4', isHidden: false },
      { id: 't2', input: '3 3\n-1 5\n-2 20\n-3 9\n0 2 5', expectedOutput: '5 3 -6', isHidden: false, explanation: 'Đường giữa (-2, 20) bị loại khỏi bao lồi' },
      { id: 't3', input: '2 3\n5 -10\n2 2\n-5 0 10', expectedOutput: '-35 -10 22', isHidden: true },
    ],
    astRules: { mustUseNodes: ['While'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c11-11',
    stageId: 11,
    moduleIds: ['m16-grandmaster'],
    order: 11,
    title: 'Biến đổi Fourier Nhanh (FFT): Nhân hai đa thức trong O(N log N)',
    category: 'leetcode',
    difficulty: 10,
    estimatedMinutes: 16,
    tags: ['fft', 'polynomial-multiplication', 'divide-and-conquer', 'cmath'],
    statementMarkdown: `**Mô tả bài toán:**
Cho hai đa thức hệ số nguyên bậc $D_A$ và $D_B$:
$$A(x) = \\sum_{i=0}^{D_A} a_i x^i, \\qquad B(x) = \\sum_{j=0}^{D_B} b_j x^j$$
Phép nhân truyền thống tốn $O(D_A \\cdot D_B)$. Hãy cài đặt **Biến đổi Fourier Nhanh lặp (Iterative Cooley-Tukey FFT)** bằng số phức của Python để tính các hệ số của đa thức tích $C(x) = A(x) \\cdot B(x)$ trong thời gian $O((D_A + D_B) \\log(D_A + D_B))$.

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên không âm $D_A, D_B$.
* Dòng 2: $D_A + 1$ hệ số nguyên của $A(x)$ (từ bậc $0$ đến bậc $D_A$).
* Dòng 3: $D_B + 1$ hệ số nguyên của $B(x)$ (từ bậc $0$ đến bậc $D_B$).

**Đầu ra (Output):**
* Một dòng gồm $D_A + D_B + 1$ hệ số nguyên của đa thức tích $C(x)$ cách nhau bởi dấu cách.

**Ràng buộc (Constraints):**
* $0 \\le D_A, D_B \\le 2 \\times 10^4$, $-1000 \\le a_i, b_j \\le 1000$

**Sample Test Case:**
* **Input:**
\`\`\`text
2 1
1 2 3
4 5
\`\`\`
* **Output:** \`4 13 22 15\`
* **Giải thích:** $(1 + 2x + 3x^2)(4 + 5x) = 4 + 13x + 22x^2 + 15x^3$.`,
    starterCode: `# Cài đặt Iterative Cooley-Tukey FFT để nhân hai đa thức trong O(N log N)
import math
`,
    solutionCode: `import math

def fft(a, invert):
    n = len(a)
    j = 0
    for i in range(1, n):
        bit = n >> 1
        while j & bit:
            j ^= bit
            bit >>= 1
        j ^= bit
        if i < j:
            a[i], a[j] = a[j], a[i]

    length = 2
    while length <= n:
        ang = 2.0 * math.pi / length * (-1 if invert else 1)
        wlen = complex(math.cos(ang), math.sin(ang))
        half = length >> 1
        for i in range(0, n, length):
            w = 1 + 0j
            for k in range(half):
                u = a[i + k]
                v = a[i + k + half] * w
                a[i + k] = u + v
                a[i + k + half] = u - v
                w *= wlen
        length <<= 1

    if invert:
        for i in range(n):
            a[i] /= n

da, db = [int(x) for x in input().split()]
A = [complex(int(x), 0) for x in input().split()]
B = [complex(int(x), 0) for x in input().split()]

res_len = da + db + 1
n = 1
while n < res_len:
    n <<= 1

A.extend([0j] * (n - len(A)))
B.extend([0j] * (n - len(B)))

fft(A, False)
fft(B, False)
for i in range(n):
    A[i] *= B[i]
fft(A, True)

coeffs = [str(int(round(A[i].real))) for i in range(res_len)]
print(" ".join(coeffs))
`,
    hints: [
      'Mở rộng độ dài hai mảng lên lũy thừa của 2 nhỏ nhất >= (da + db + 1) bằng cách đệm thêm 0j.',
      'Hoán vị đảo ngược bit (bit-reversal permutation) ở đầu hàm fft cho phép thực hiện các phép cánh bướm (butterfly) hoàn toàn tại chỗ không cần đệ quy.',
      'Sau khi nhân từng điểm A[i] *= B[i] và gọi biến đổi ngược fft(A, True), làm tròn phần thực về số nguyên bằng int(round(A[i].real)).',
    ],
    testCases: [
      { id: 't1', input: '2 1\n1 2 3\n4 5', expectedOutput: '4 13 22 15', isHidden: false },
      { id: 't2', input: '2 2\n1 -1 2\n3 0 -1', expectedOutput: '3 -3 5 1 -2', isHidden: false },
      { id: 't3', input: '0 0\n7\n-3', expectedOutput: '-21', isHidden: true },
    ],
    astRules: { mustUseNodes: ['FunctionDef', 'While'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c11-12',
    stageId: 11,
    moduleIds: ['m16-grandmaster'],
    order: 12,
    title: 'Chuỗi đối xứng dài nhất trong O(N) (Thuật toán Manacher)',
    category: 'leetcode',
    difficulty: 9,
    estimatedMinutes: 12,
    tags: ['manacher', 'palindrome', 'linear-time', 'string'],
    statementMarkdown: `**Mô tả bài toán:**
Cho một chuỗi khác rỗng $S$. Hãy cài đặt **thuật toán Manacher** để tìm **chuỗi con liên tiếp đối xứng dài nhất** của $S$ trong thời gian tuyến tính $O(N)$ (xử lý đồng nhất cả độ dài chẵn và lẻ). Nếu có nhiều chuỗi con cùng đạt độ dài lớn nhất, hãy chọn chuỗi xuất hiện **đầu tiên từ trái sang phải**.

**Đầu vào (Input):**
* Một dòng chứa chuỗi $S$ khác rỗng (không chứa ký tự \`#\`, \`^\`, \`$\`).

**Đầu ra (Output):**
* Dòng 1: Độ dài chuỗi đối xứng dài nhất.
* Dòng 2: Chính chuỗi con đối xứng đó.

**Ràng buộc (Constraints):**
* $1 \\le \\vert S \\vert \\le 10^5$

**Sample Test Case:**
* **Input:** \`babad\`
* **Output:**
\`\`\`text
3
bab
\`\`\`
* **Giải thích:** Cả \`bab\` và \`aba\` đều dài $3$, chọn \`bab\` vì xuất hiện trước.`,
    starterCode: `# Cài đặt thuật toán Manacher tìm chuỗi con đối xứng dài nhất trong O(N)
`,
    solutionCode: `s = input().strip()
t = "^#" + "#".join(s) + "#$"
m = len(t)
p = [0] * m
center = 0
right = 0

for i in range(1, m - 1):
    mirror = 2 * center - i
    if i < right:
        p[i] = min(right - i, p[mirror])
    while t[i + 1 + p[i]] == t[i - 1 - p[i]]:
        p[i] += 1
    if i + p[i] > right:
        center = i
        right = i + p[i]

best_len = 0
best_center = 0
for i in range(1, m - 1):
    if p[i] > best_len:
        best_len = p[i]
        best_center = i

start = (best_center - best_len) // 2
print(best_len)
print(s[start:start + best_len])
`,
    hints: [
      'Chèn ký tự phân tách "#" xen giữa mọi ký tự của S (và hai lính canh "^", "$" ở hai đầu) giúp mọi palindrome chẵn/lẻ đều trở thành độ dài lẻ.',
      'Khai thác tính đối xứng gương: nếu i nằm trong biên phải right của tâm center, bán kính p[i] được khởi tạo ngay bằng min(right - i, p[2*center - i]).',
      'Khi tìm best_len, dùng so sánh > ngặt để giữ chuỗi đối xứng đầu tiên; vị trí gốc trên S là (best_center - best_len) // 2.',
    ],
    testCases: [
      { id: 't1', input: 'babad', expectedOutput: '3\nbab', isHidden: false },
      { id: 't2', input: 'cbbd', expectedOutput: '2\nbb', isHidden: false },
      { id: 't3', input: 'racecar', expectedOutput: '7\nracecar', isHidden: true },
      { id: 't4', input: 'abcdef', expectedOutput: '1\na', isHidden: true },
    ],
    astRules: { mustUseNodes: ['While'], forbidHardcodedOutput: true },
  },

  // =========================================================================
  // NHÓM 3: KIẾN TRÚC HỆ THỐNG & KỸ NGHỆ PHẦN MỀM CAPSTONE (4 BÀI)
  // =========================================================================
  {
    id: 'ar-c11-13',
    stageId: 11,
    moduleIds: ['m16-grandmaster'],
    order: 13,
    title: 'Kiến trúc Hệ thống: Bộ giới hạn tần suất (Token Bucket Rate Limiter)',
    category: 'synthesis',
    difficulty: 9,
    estimatedMinutes: 12,
    tags: ['system-design', 'rate-limiter', 'token-bucket', 'oop'],
    statementMarkdown: `**Mô tả bài toán:**
Trong hạ tầng API thực tế, thuật toán **Token Bucket** bảo vệ máy chủ khỏi quá tải. Xây dựng lớp \`RateLimiter(capacity, refill_rate)\` quản lý độc lập từng người dùng \`user_id\`:
* Lần đầu tiên thấy \`user_id\`, thùng của họ khởi tạo **đầy** (\`tokens = capacity\`, \`last_t = t\`).
* Mỗi yêu cầu \`REQ <user_id> <t> <cost>\`:
  1. Nạp thêm token theo thời gian trôi qua: \`tokens = min(capacity, tokens + (t - last_t) * refill_rate)\`, cập nhật \`last_t = t\`.
  2. Nếu \`tokens >= cost - 1e-9\`: trừ \`tokens = max(0.0, tokens - cost)\` và in \`ALLOW <tokens:.2f>\`.
  3. Ngược lại: không trừ token và in \`DENY <tokens:.2f>\`.

**Đầu vào (Input):**
* Dòng 1: Ba giá trị \`capacity refill_rate Q\` (\`capacity\`, \`refill_rate\` là số thực dương; $Q$ là số nguyên dương).
* $Q$ dòng tiếp theo: \`REQ <user_id> <t> <cost>\` (mốc thời gian $t$ không giảm).

**Đầu ra (Output):**
* $Q$ dòng kết quả \`ALLOW <tokens:.2f>\` hoặc \`DENY <tokens:.2f>\`.

**Ràng buộc (Constraints):**
* $1 \\le Q \\le 10^4$, $t \\ge 0$, $\\text{cost} \\ge 0$

**Sample Test Case:**
* **Input:**
\`\`\`text
10 2 5
REQ u1 0 6
REQ u1 1 5
REQ u1 2 5
REQ u1 4 5
REQ u2 4 10
\`\`\`
* **Output:**
\`\`\`text
ALLOW 4.00
ALLOW 1.00
DENY 3.00
ALLOW 2.00
ALLOW 0.00
\`\`\`
* **Giải thích:** Tại $t = 2$, \`u1\` chỉ hồi lên $3.00 < 5$ nên bị từ chối; đến $t = 4$ hồi lên $7.00 \\ge 5$ nên được cho qua; \`u2\` xuất hiện lần đầu được cấp đầy $10$ token.`,
    starterCode: `# Thiết kế lớp TokenBucket RateLimiter độc lập cho từng user_id
`,
    solutionCode: `class RateLimiter:
    def __init__(self, capacity, refill_rate):
        self.capacity = capacity
        self.refill_rate = refill_rate
        self.buckets = {}

    def allow(self, user_id, now, cost):
        if user_id not in self.buckets:
            tokens = self.capacity
        else:
            prev_tokens, last_t = self.buckets[user_id]
            tokens = min(self.capacity, prev_tokens + (now - last_t) * self.refill_rate)

        if tokens >= cost - 1e-9:
            tokens = max(0.0, tokens - cost)
            self.buckets[user_id] = (tokens, now)
            return True, tokens
        self.buckets[user_id] = (tokens, now)
        return False, tokens

parts = input().split()
cap, rate, q = float(parts[0]), float(parts[1]), int(parts[2])
limiter = RateLimiter(cap, rate)

for _ in range(q):
    _, uid, t_str, c_str = input().split()
    ok, rem = limiter.allow(uid, float(t_str), float(c_str))
    status = "ALLOW" if ok else "DENY"
    print(f"{status} {rem:.2f}")
`,
    hints: [
      'Lưu mỗi user trong dict self.buckets[user_id] = (tokens, last_t) để tránh chạy vòng lặp nền nạp token mỗi giây (lazy refill).',
      'Khi yêu cầu bị từ chối (DENY), vẫn nhớ cập nhật lại (tokens_da_nap, now) vào bucket để lần sau không tính lặp khoảng thời gian cũ.',
      'So sánh tokens >= cost - 1e-9 và dùng max(0.0, tokens - cost) để tránh sai số dấu phẩy động làm hiện -0.00.',
    ],
    testCases: [
      {
        id: 't1',
        input: '10 2 5\nREQ u1 0 6\nREQ u1 1 5\nREQ u1 2 5\nREQ u1 4 5\nREQ u2 4 10',
        expectedOutput: 'ALLOW 4.00\nALLOW 1.00\nDENY 3.00\nALLOW 2.00\nALLOW 0.00',
        isHidden: false,
      },
      {
        id: 't2',
        input: '5 1 3\nREQ a 0 5\nREQ a 100 3\nREQ a 100 3',
        expectedOutput: 'ALLOW 0.00\nALLOW 2.00\nDENY 2.00',
        isHidden: true,
        explanation: 'Không được nạp vượt trần capacity = 5 dù qua 100 giây',
      },
    ],
    astRules: { mustUseNodes: ['ClassDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c11-14',
    stageId: 11,
    moduleIds: ['m16-grandmaster'],
    order: 14,
    title: 'Tự viết Trình biên dịch Biểu thức Toán học (Recursive Descent Parser)',
    category: 'synthesis',
    difficulty: 9,
    estimatedMinutes: 16,
    tags: ['compiler', 'parser', 'recursive-descent', 'no-eval'],
    statementMarkdown: `**Mô tả bài toán:**
Xây dựng bộ phân tích cú pháp (Parser) tính giá trị biểu thức số nguyên **không sử dụng** \`eval()\` hay \`exec()\`, hỗ trợ đầy đủ:
* Số nguyên, dấu ngoặc đơn \`(...)\`, và dấu trừ một ngôi (unary minus như \`-3\`, \`-(-5)\`).
* Độ ưu tiên chuẩn từ cao xuống thấp:
  1. Lũy thừa \`^\` (**kết hợp từ phải sang trái**: $2 \\wedge 3 \\wedge 2 = 2^{(3^2)} = 512$).
  2. Nhân \`*\` và chia nguyên hướng về $0$ \`/\` (\`int(a / b)\`, nếu chia cho $0$ thì in \`DIV_ZERO\`).
  3. Cộng \`+\` và trừ \`-\` (kết hợp từ trái sang phải).

**Đầu vào (Input):**
* Dòng 1: Số nguyên dương $Q$.
* $Q$ dòng tiếp theo: Mỗi dòng là một biểu thức toán học hợp lệ (có thể có khoảng trắng).

**Đầu ra (Output):**
* $Q$ dòng kết quả nguyên tương ứng, hoặc \`DIV_ZERO\`.

**Ràng buộc (Constraints):**
* $1 \\le Q \\le 100$, số mũ của \`^\` luôn không âm và kết quả nằm gọn trong giới hạn nguyên.

**Sample Test Case:**
* **Input:**
\`\`\`text
4
3 + 4 * 2 / (1 - 5) ^ 2
2 ^ 3 ^ 2
-3 + 5 * (2 - 4)
10 / (2 - 2)
\`\`\`
* **Output:**
\`\`\`text
3
512
-13
DIV_ZERO
\`\`\`
* **Giải thích:** Phép \`^\` kết hợp phải ($2^9 = 512$); phép \`/\` lấy phần nguyên hướng về $0$ ($\\text{int}(8 / 16) = 0$).`,
    starterCode: `# Tự viết Tokenizer + Recursive Descent Parser tính biểu thức (CẤM dùng eval / exec)
`,
    solutionCode: `class ExprParser:
    def __init__(self, expr):
        self.tokens = self._tokenize(expr)
        self.pos = 0

    @staticmethod
    def _tokenize(expr):
        tokens = []
        i = 0
        n = len(expr)
        while i < n:
            ch = expr[i]
            if ch.isspace():
                i += 1
            elif ch.isdigit():
                j = i
                while j < n and expr[j].isdigit():
                    j += 1
                tokens.append(expr[i:j])
                i = j
            else:
                tokens.append(ch)
                i += 1
        return tokens

    def peek(self):
        return self.tokens[self.pos] if self.pos < len(self.tokens) else None

    def consume(self):
        tok = self.tokens[self.pos]
        self.pos += 1
        return tok

    def parse_expr(self):
        val = self.parse_term()
        while self.peek() in ("+", "-"):
            op = self.consume()
            right = self.parse_term()
            val = val + right if op == "+" else val - right
        return val

    def parse_term(self):
        val = self.parse_unary()
        while self.peek() in ("*", "/"):
            op = self.consume()
            right = self.parse_unary()
            if op == "*":
                val *= right
            else:
                if right == 0:
                    raise ZeroDivisionError
                val = int(val / right)
        return val

    def parse_unary(self):
        if self.peek() == "-":
            self.consume()
            return -self.parse_unary()
        if self.peek() == "+":
            self.consume()
            return self.parse_unary()
        return self.parse_power()

    def parse_power(self):
        base = self.parse_primary()
        if self.peek() == "^":
            self.consume()
            exp = self.parse_unary()
            return base ** exp
        return base

    def parse_primary(self):
        tok = self.consume()
        if tok == "(":
            val = self.parse_expr()
            self.consume()  # ')'
            return val
        return int(tok)

q = int(input())
for _ in range(q):
    expr = input().strip()
    try:
        print(ExprParser(expr).parse_expr())
    except ZeroDivisionError:
        print("DIV_ZERO")
`,
    hints: [
      'Tách biểu thức thành danh sách token trước (số nhiều chữ số thành 1 token, từng dấu toán tử/ngoặc thành 1 token).',
      'Thứ tự gọi đệ quy đi từ độ ưu tiên thấp lên cao: parse_expr (+,-) -> parse_term (*,/) -> parse_unary (-x) -> parse_power (^) -> parse_primary (số hoặc ngoặc).',
      'Để lũy thừa ^ kết hợp từ phải sang trái, bên trong parse_power gọi đệ quy sang parse_unary (và nhánh đó lại gọi tiếp parse_power).',
    ],
    testCases: [
      {
        id: 't1',
        input: '4\n3 + 4 * 2 / (1 - 5) ^ 2\n2 ^ 3 ^ 2\n-3 + 5 * (2 - 4)\n10 / (2 - 2)',
        expectedOutput: '3\n512\n-13\nDIV_ZERO',
        isHidden: false,
      },
      { id: 't2', input: '3\n-(-5) * 3\n-7 / 2\n(-2) ^ 3', expectedOutput: '15\n-3\n-8', isHidden: false },
    ],
    astRules: {
      mustUseNodes: ['ClassDef'],
      forbidCalls: ['eval', 'exec', 'compile'],
      forbidHardcodedOutput: true,
    },
  },

  {
    id: 'ar-c11-15',
    stageId: 11,
    moduleIds: ['m16-grandmaster'],
    order: 15,
    title: 'Tự xây dựng Động cơ Truy vấn Mini SQL (In-Memory Query Engine)',
    category: 'synthesis',
    difficulty: 10,
    estimatedMinutes: 16,
    tags: ['sql-engine', 'parser', 'system-design', 'sorting'],
    statementMarkdown: `**Mô tả bài toán:**
Xây dựng một động cơ **Mini SQL** chạy trên bảng dữ liệu trong bộ nhớ, hỗ trợ câu lệnh theo cú pháp:
\`SELECT <cols|*> [WHERE <cond1> AND <cond2> ...] [ORDER BY <col> <ASC|DESC>] [LIMIT <k>]\`
* Các mệnh đề \`WHERE\`, \`ORDER BY\`, \`LIMIT\` đều có thể có hoặc không (nếu có sẽ luôn xuất hiện đúng thứ tự trên).
* Mỗi điều kiện trong \`WHERE\` có dạng \`<col> <op> <val>\` với \`op\` thuộc \`{"==", "!=", ">", ">=", "<", "<="}\`.
* Nếu \`ORDER BY\` có các dòng bằng nhau, giữ nguyên thứ tự gốc của bảng (sắp xếp ổn định).

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên dương $R, Q$ (số dòng dữ liệu, số câu truy vấn).
* Dòng 2: Khai báo các cột dạng \`<ten>:<int|float|str>\` cách nhau bởi dấu cách.
* $R$ dòng tiếp theo: Các giá trị của từng bản ghi ngăn cách bởi dấu phẩy \`,\`.
* $Q$ dòng tiếp theo: Các câu truy vấn Mini SQL.

**Đầu ra (Output):**
* Với mỗi câu truy vấn $i$ ($1 \\dots Q$):
  * Dòng tiêu đề \`--- QUERY <i> ---\`.
  * Các dòng kết quả ngăn cách cột bởi \`" | "\` (nếu không có dòng nào khớp thì in \`EMPTY\`).

**Ràng buộc (Constraints):**
* $1 \\le R \\le 500$, $1 \\le Q \\le 50$

**Sample Test Case:**
* **Input:**
\`\`\`text
4 2
id:int name:str score:float city:str
1,An,8.5,HN
2,Binh,9.0,HCM
3,Cuong,7.0,HN
4,Dung,9.5,HN
SELECT name,score WHERE city == HN AND score >= 8.0 ORDER BY score DESC LIMIT 2
SELECT * WHERE score > 10
\`\`\`
* **Output:**
\`\`\`text
--- QUERY 1 ---
Dung | 9.5
An | 8.5
--- QUERY 2 ---
EMPTY
\`\`\`
* **Giải thích:** Truy vấn 1 lọc \`city == HN\` và \`score >= 8.0\`, xếp điểm giảm dần và lấy tối đa $2$ dòng.`,
    starterCode: `# Xây dựng động cơ Mini SQL hỗ trợ SELECT, WHERE (AND), ORDER BY (ASC/DESC), LIMIT
`,
    solutionCode: `def cast_val(raw, typ):
    if typ == "int":
        return int(raw)
    if typ == "float":
        return float(raw)
    return raw

def match_op(lhs, op, rhs):
    if op == "==":
        return lhs == rhs
    if op == "!=":
        return lhs != rhs
    if op == ">":
        return lhs > rhs
    if op == ">=":
        return lhs >= rhs
    if op == "<":
        return lhs < rhs
    if op == "<=":
        return lhs <= rhs
    return False

r, q = [int(x) for x in input().split()]
schema = []
col_types = {}
for item in input().split():
    name, typ = item.split(":")
    schema.append(name)
    col_types[name] = typ

rows = []
for _ in range(r):
    vals = input().split(",")
    rec = {col: cast_val(val.strip(), col_types[col]) for col, val in zip(schema, vals)}
    rows.append(rec)

def run_query(sql):
    tokens = sql.split()
    select_raw = tokens[1]
    select_cols = schema if select_raw == "*" else select_raw.split(",")

    idx = 2
    conditions = []
    if idx < len(tokens) and tokens[idx] == "WHERE":
        idx += 1
        while idx < len(tokens) and tokens[idx] not in ("ORDER", "LIMIT"):
            if tokens[idx] == "AND":
                idx += 1
                continue
            col, op, raw_val = tokens[idx], tokens[idx + 1], tokens[idx + 2]
            conditions.append((col, op, cast_val(raw_val, col_types[col])))
            idx += 3

    order_col = None
    order_desc = False
    if idx < len(tokens) and tokens[idx] == "ORDER":
        order_col = tokens[idx + 2]
        order_desc = tokens[idx + 3] == "DESC"
        idx += 4

    limit = None
    if idx < len(tokens) and tokens[idx] == "LIMIT":
        limit = int(tokens[idx + 1])

    res = [
        rec for rec in rows
        if all(match_op(rec[c], op, v) for c, op, v in conditions)
    ]

    if order_col is not None:
        res.sort(key=lambda rec: rec[order_col], reverse=order_desc)

    if limit is not None:
        res = res[:limit]

    return select_cols, res

for qi in range(1, q + 1):
    print(f"--- QUERY {qi} ---")
    cols, matched = run_query(input().strip())
    if not matched:
        print("EMPTY")
    else:
        for rec in matched:
            print(" | ".join(str(rec[c]) for c in cols))
`,
    hints: [
      'Lưu kiểu dữ liệu của từng cột trong dict col_types để ép đúng kiểu cho cả giá trị trong bảng lẫn hằng số phía sau toán tử trong WHERE.',
      'Duyệt danh sách token theo thứ tự chuẩn của mệnh đề SQL: SELECT -> WHERE -> ORDER BY -> LIMIT.',
      'Hàm sort() của Python dùng Timsort (ổn định), nên tự động giữ nguyên thứ tự bản ghi ban đầu khi giá trị cột sắp xếp bằng nhau.',
    ],
    testCases: [
      {
        id: 't1',
        input: '4 2\nid:int name:str score:float city:str\n1,An,8.5,HN\n2,Binh,9.0,HCM\n3,Cuong,7.0,HN\n4,Dung,9.5,HN\nSELECT name,score WHERE city == HN AND score >= 8.0 ORDER BY score DESC LIMIT 2\nSELECT * WHERE score > 10',
        expectedOutput: '--- QUERY 1 ---\nDung | 9.5\nAn | 8.5\n--- QUERY 2 ---\nEMPTY',
        isHidden: false,
      },
      {
        id: 't2',
        input: '3 2\nid:int val:int\n1,20\n2,10\n3,20\nSELECT id,val ORDER BY val ASC\nSELECT id WHERE val != 10 LIMIT 1',
        expectedOutput: '--- QUERY 1 ---\n2 | 10\n1 | 20\n3 | 20\n--- QUERY 2 ---\n1',
        isHidden: true,
      },
    ],
    astRules: { mustUseNodes: ['FunctionDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c11-16',
    stageId: 11,
    moduleIds: ['m16-grandmaster'],
    order: 16,
    title: 'Đồ án Trùm cuối: Hệ thống Quản lý Phiên bản Mini Git (DAG & Merge Base)',
    category: 'synthesis',
    difficulty: 10,
    estimatedMinutes: 18,
    tags: ['mini-git', 'dag', 'lca', 'oop', 'capstone'],
    statementMarkdown: `**Mô tả bài toán:**
Đồ án tổng kết toàn khóa — tự xây dựng lõi hệ thống quản lý phiên bản **Mini Git** kết hợp OOP, quản lý trạng thái bản chụp (Snapshot) và tìm Tổ tiên chung gần nhất (LCA) trên đồ thị lịch sử Commit:
* Trạng thái khởi tạo: nhánh mặc định \`main\` trỏ tới commit gốc \`0\` (không có cha, danh sách tệp rỗng \`{}\`), nhánh hiện tại là \`main\`, vùng làm việc \`working = {}\`.
* Thực thi $Q$ lệnh:
  * \`SET <file> <content>\`: Ghi/sửa nội dung tệp trong vùng làm việc hiện tại.
  * \`COMMIT\`: Tạo commit mới với mã tự tăng (\`1, 2, 3, ...\`), cha là commit đỉnh của nhánh hiện tại, lưu bản sao độc lập của \`working\`, đẩy đỉnh nhánh hiện tại lên commit mới và in \`COMMIT <id> ON <branch>\`.
  * \`BRANCH <name>\`: Tạo nhánh mới trỏ cùng vào commit đỉnh của nhánh hiện tại.
  * \`CHECKOUT <name>\`: Chuyển sang nhánh \`<name>\` và **đặt lại vùng làm việc \`working\`** bằng bản sao tệp của commit đỉnh nhánh đó.
  * \`LOG\`: In chuỗi mã commit từ đỉnh nhánh hiện tại ngược về \`0\` dạng \`c_k -> ... -> 0\`.
  * \`MERGE_BASE <b1> <b2>\`: Tìm mã commit tổ tiên chung gần nhất (LCA) của đỉnh nhánh \`<b1>\` và \`<b2>\`, in \`BASE <id>\`.
  * \`CAT <file>\`: In nội dung \`<file>\` trong vùng làm việc hiện tại (hoặc \`MISSING\`).

**Đầu vào (Input):**
* Dòng 1: Số nguyên dương $Q$.
* $Q$ dòng tiếp theo: Các lệnh trên.

**Đầu ra (Output):**
* Đầu ra của các lệnh \`COMMIT\`, \`LOG\`, \`MERGE_BASE\` và \`CAT\`.

**Ràng buộc (Constraints):**
* $1 \\le Q \\le 500$, các lệnh \`CHECKOUT\` và \`MERGE_BASE\` luôn trỏ tới nhánh đã tồn tại.

**Sample Test Case:**
* **Input:**
\`\`\`text
10
SET a.py v1
COMMIT
BRANCH feat
SET a.py v2
COMMIT
CHECKOUT feat
SET b.py hello
COMMIT
LOG
MERGE_BASE main feat
\`\`\`
* **Output:**
\`\`\`text
COMMIT 1 ON main
COMMIT 2 ON main
COMMIT 3 ON feat
3 -> 1 -> 0
BASE 1
\`\`\`
* **Giải thích:** Nhánh \`main\` đi \`0 -> 1 -> 2\`, nhánh \`feat\` tách từ commit \`1\` đi \`0 -> 1 -> 3\`, nên tổ tiên chung gần nhất của hai nhánh là commit \`1\`.`,
    starterCode: `# Xây dựng lõi MiniGit quản lý Commit DAG, nhánh, vùng làm việc (snapshot) và Merge Base (LCA)
`,
    solutionCode: `class Commit:
    def __init__(self, cid, parent, files):
        self.cid = cid
        self.parent = parent
        self.files = files

class MiniGit:
    def __init__(self):
        self.commits = {0: Commit(0, None, {})}
        self.branches = {"main": 0}
        self.current_branch = "main"
        self.working = {}
        self.next_id = 1

    def set_file(self, filename, content):
        self.working[filename] = content

    def commit(self):
        parent_id = self.branches[self.current_branch]
        cid = self.next_id
        self.next_id += 1
        self.commits[cid] = Commit(cid, parent_id, self.working.copy())
        self.branches[self.current_branch] = cid
        return f"COMMIT {cid} ON {self.current_branch}"

    def branch(self, name):
        self.branches[name] = self.branches[self.current_branch]

    def checkout(self, name):
        self.current_branch = name
        tip = self.branches[name]
        self.working = self.commits[tip].files.copy()

    def log(self):
        chain = []
        cur = self.branches[self.current_branch]
        while cur is not None:
            chain.append(str(cur))
            cur = self.commits[cur].parent
        return " -> ".join(chain)

    def merge_base(self, b1, b2):
        ancestors = set()
        cur = self.branches[b1]
        while cur is not None:
            ancestors.add(cur)
            cur = self.commits[cur].parent

        cur = self.branches[b2]
        while cur is not None:
            if cur in ancestors:
                return f"BASE {cur}"
            cur = self.commits[cur].parent
        return "BASE 0"

    def cat(self, filename):
        return self.working.get(filename, "MISSING")

q = int(input())
git = MiniGit()

for _ in range(q):
    parts = input().split(maxsplit=2)
    cmd = parts[0]
    if cmd == "SET":
        git.set_file(parts[1], parts[2])
    elif cmd == "COMMIT":
        print(git.commit())
    elif cmd == "BRANCH":
        git.branch(parts[1])
    elif cmd == "CHECKOUT":
        git.checkout(parts[1])
    elif cmd == "LOG":
        print(git.log())
    elif cmd == "MERGE_BASE":
        print(git.merge_base(parts[1], parts[2]))
    elif cmd == "CAT":
        print(git.cat(parts[1]))
`,
    hints: [
      'Cực kỳ quan trọng: cả lúc COMMIT (self.working.copy()) lẫn lúc CHECKOUT (self.commits[tip].files.copy()) đều phải sao chép dict để vùng làm việc không làm biến dạng các commit lịch sử!',
      'Vì mỗi commit có đúng 1 cha, tìm Merge Base (LCA) cực gọn: gom toàn bộ tổ tiên của nhánh b1 vào một set, rồi leo ngược từ đỉnh b2 lên đến commit đầu tiên nằm trong set đó.',
      'Dùng input().split(maxsplit=2) để nội dung tệp của lệnh SET vẫn hỗ trợ được cả chuỗi chứa khoảng trắng.',
    ],
    testCases: [
      {
        id: 't1',
        input: '10\nSET a.py v1\nCOMMIT\nBRANCH feat\nSET a.py v2\nCOMMIT\nCHECKOUT feat\nSET b.py hello\nCOMMIT\nLOG\nMERGE_BASE main feat',
        expectedOutput: 'COMMIT 1 ON main\nCOMMIT 2 ON main\nCOMMIT 3 ON feat\n3 -> 1 -> 0\nBASE 1',
        isHidden: false,
      },
      {
        id: 't2',
        input: '8\nSET x.txt mot\nCOMMIT\nBRANCH dev\nSET x.txt hai\nCHECKOUT dev\nCAT x.txt\nCAT y.txt\nMERGE_BASE main dev',
        expectedOutput: 'COMMIT 1 ON main\nmot\nMISSING\nBASE 1',
        isHidden: false,
        explanation: 'CHECKOUT đặt lại vùng làm việc sạch theo bản chụp commit 1',
      },
    ],
    astRules: { mustUseNodes: ['ClassDef', 'While'], forbidHardcodedOutput: true },
  },
];