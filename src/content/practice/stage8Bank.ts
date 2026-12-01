import type { PracticeExercise, PracticeStageMeta } from './practiceTypes';

export const STAGE_8_META: PracticeStageMeta = {
  stageId: 8,
  title: 'Chặng 8: Thuật toán Thi đấu & Cấu trúc dữ liệu Đỉnh cao',
  subtitle: 'DSU, Kruskal MST, Fenwick Tree (BIT), Segment Tree, Lazy Propagation, Bellman-Ford, Tarjan, Bitmask DP, Tree DP, LCA & Max Flow',
  moduleIds: ['m13-cp'],
  difficultyRange: [8, 10],
};

export const STAGE_8_BANK: PracticeExercise[] = [
  // =========================================================================
  // NHÓM 1: BUGFIX PHẢN XẠ (4 BÀI)
  // =========================================================================
  {
    id: 'ar-c8-01',
    stageId: 8,
    moduleIds: ['m13-cp'],
    order: 1,
    title: 'Bẫy DSU nối nhầm nút thay vì gốc & thiếu nén đường đi',
    category: 'bugfix',
    difficulty: 8,
    estimatedMinutes: 6,
    tags: ['dsu', 'union-find', 'path-compression', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Cấu trúc Disjoint Set Union (DSU) quản lý $N$ nút ($1$ đến $N$) với $Q$ truy vấn:
* \`U a b\`: Hợp nhất hai tập hợp chứa $a$ và $b$.
* \`C a b\`: Kiểm tra $a$ và $b$ có thuộc cùng một thành phần liên thông hay không (\`YES\` / \`NO\`).

Đoạn mã cho sẵn mắc hai lỗi nghiêm trọng: trong \`union\` lại gán trực tiếp \`parent[a] = b\` thay vì nối hai gốc (làm đứt liên kết cũ) và thiếu nén đường đi (Path Compression) + gộp theo hạng (Union by Rank). Hãy sửa lại chuẩn $O(\\alpha(N))$.

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên dương $N, Q$.
* $Q$ dòng tiếp theo: Các truy vấn \`U a b\` hoặc \`C a b\`.

**Đầu ra (Output):**
* Kết quả \`YES\` hoặc \`NO\` cho mỗi truy vấn \`C\`.

**Ràng buộc (Constraints):**
* $1 \\le N, Q \\le 10^5$

**Sample Test Case:**
* **Input:**
\`\`\`text
4 5
U 1 2
U 1 3
C 2 3
U 3 4
C 2 4
\`\`\`
* **Output:**
\`\`\`text
YES
YES
\`\`\`
* **Giải thích:** Sau \`U 1 2\` và \`U 1 3\`, cả $1, 2, 3$ đều thuộc chung một tập nên \`C 2 3\` phải là \`YES\`.`,
    starterCode: `# Sửa lỗi nối trực tiếp parent[a] = b và bổ sung Path Compression + Union by Rank
n, q = [int(x) for x in input().split()]
parent = list(range(n + 1))

def find(x):
    while parent[x] != x:
        x = parent[x]
    return x

def union(a, b):
    parent[a] = b

for _ in range(q):
    parts = input().split()
    a, b = int(parts[1]), int(parts[2])
    if parts[0] == "U":
        union(a, b)
    else:
        print("YES" if find(a) == find(b) else "NO")
`,
    solutionCode: `n, q = [int(x) for x in input().split()]
parent = list(range(n + 1))
rank = [0] * (n + 1)

def find(x):
    root = x
    while parent[root] != root:
        root = parent[root]
    while parent[x] != root:
        nxt = parent[x]
        parent[x] = root
        x = nxt
    return root

def union(a, b):
    ra, rb = find(a), find(b)
    if ra == rb:
        return
    if rank[ra] < rank[rb]:
        ra, rb = rb, ra
    parent[rb] = ra
    if rank[ra] == rank[rb]:
        rank[ra] += 1

for _ in range(q):
    parts = input().split()
    a, b = int(parts[1]), int(parts[2])
    if parts[0] == "U":
        union(a, b)
    else:
        print("YES" if find(a) == find(b) else "NO")
`,
    hints: [
      'Trong union(a, b), BẮT BUỘC phải tìm gốc ra = find(a), rb = find(b) trước rồi mới gán parent[rb] = ra; nếu gán parent[a] = b sẽ ghi đè cha cũ của a và làm gãy cây!',
      'Dùng Path Compression không đệ quy trong find(x) để kéo mọi nút trên đường đi gắn trực tiếp vào gốc.',
      'Kết hợp mảng rank (hoặc size) để luôn gắn cây thấp hơn vào gốc cây cao hơn.',
    ],
    testCases: [
      { id: 't1', input: '4 5\nU 1 2\nU 1 3\nC 2 3\nU 3 4\nC 2 4', expectedOutput: 'YES\nYES', isHidden: false },
      { id: 't2', input: '5 4\nU 1 2\nU 3 4\nC 2 4\nC 1 5', expectedOutput: 'NO\nNO', isHidden: false },
      { id: 't3', input: '3 2\nC 1 1\nU 1 2', expectedOutput: 'YES', isHidden: true },
      { id: 't4', input: '6 7\nU 1 2\nU 3 4\nU 5 6\nU 2 4\nU 1 6\nC 3 5\nC 2 6', expectedOutput: 'YES\nYES', isHidden: true },
    ],
    astRules: { mustUseNodes: ['FunctionDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c8-02',
    stageId: 8,
    moduleIds: ['m13-cp'],
    order: 2,
    title: 'Bẫy chỉ số 0-based gây lặp vô hạn trong Fenwick Tree (BIT)',
    category: 'bugfix',
    difficulty: 8,
    estimatedMinutes: 6,
    tags: ['fenwick-tree', 'bit', 'off-by-one', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Cho mảng $A$ gồm $N$ phần tử đánh số từ $1$ đến $N$ (ban đầu toàn $0$) và $Q$ truy vấn:
* \`ADD i delta\`: Cộng thêm \`delta\` vào $A[i]$.
* \`SUM l r\`: Tính tổng các phần tử trong đoạn $[l, r]$.

Đoạn mã cho sẵn cài đặt Cây chỉ số nhị phân (Fenwick Tree / BIT) nhưng lại đổi chỉ số sang $0$-based trước khi gọi \`add\`/\`prefix_sum\`. Vì với \`idx = 0\`, biểu thức \`idx & -idx\` bằng $0$ nên vòng lặp \`idx += idx & -idx\` bị treo vô hạn! Hãy sửa về chuẩn $1$-based.

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên dương $N, Q$.
* $Q$ dòng tiếp theo: Các lệnh \`ADD i delta\` hoặc \`SUM l r\`.

**Đầu ra (Output):**
* Kết quả của mỗi lệnh \`SUM\` trên từng dòng.

**Ràng buộc (Constraints):**
* $1 \\le N, Q \\le 10^5$, $1 \\le i, l \\le r \\le N$

**Sample Test Case:**
* **Input:**
\`\`\`text
5 5
ADD 1 5
ADD 3 7
SUM 1 3
ADD 1 3
SUM 1 5
\`\`\`
* **Output:**
\`\`\`text
12
15
\`\`\`
* **Giải thích:** Fenwick Tree luôn hoạt động trên miền chỉ số $1 \\dots N$ để phép toán bit \`i & -i\` luôn dương.`,
    starterCode: `# Sửa lỗi dùng chỉ số 0-based làm Fenwick Tree bị treo vô hạn tại idx = 0
n, q = [int(x) for x in input().split()]
bit = [0] * (n + 1)

def add(idx, delta):
    while idx <= n:
        bit[idx] += delta
        idx += idx & -idx

def prefix_sum(idx):
    s = 0
    while idx > 0:
        s += bit[idx]
        idx -= idx & -idx
    return s

for _ in range(q):
    parts = input().split()
    if parts[0] == "ADD":
        add(int(parts[1]) - 1, int(parts[2]))
    else:
        l, r = int(parts[1]) - 1, int(parts[2]) - 1
        print(prefix_sum(r) - prefix_sum(l - 1))
`,
    solutionCode: `n, q = [int(x) for x in input().split()]
bit = [0] * (n + 1)

def add(idx, delta):
    while idx <= n:
        bit[idx] += delta
        idx += idx & -idx

def prefix_sum(idx):
    s = 0
    while idx > 0:
        s += bit[idx]
        idx -= idx & -idx
    return s

for _ in range(q):
    parts = input().split()
    if parts[0] == "ADD":
        add(int(parts[1]), int(parts[2]))
    else:
        l, r = int(parts[1]), int(parts[2])
        print(prefix_sum(r) - prefix_sum(l - 1))
`,
    hints: [
      'Với idx = 0, phép toán lấy bit 1 thấp nhất (0 & -0) trả về 0, làm vòng while idx <= n lặp mãi mãi.',
      'Cả hàm add() và prefix_sum() đều đã được thiết kế cho chỉ số 1-based (mảng bit dài n + 1).',
      'Chỉ cần truyền thẳng chỉ số 1-based i, l, r mà KHÔNG trừ đi 1.',
    ],
    testCases: [
      { id: 't1', input: '5 5\nADD 1 5\nADD 3 7\nSUM 1 3\nADD 1 3\nSUM 1 5', expectedOutput: '12\n15', isHidden: false },
      { id: 't2', input: '4 4\nADD 4 10\nSUM 4 4\nADD 2 -3\nSUM 1 4', expectedOutput: '10\n7', isHidden: false },
      { id: 't3', input: '3 2\nSUM 1 3\nADD 2 100', expectedOutput: '0', isHidden: true },
    ],
    astRules: { mustUseNodes: ['FunctionDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c8-03',
    stageId: 8,
    moduleIds: ['m13-cp'],
    order: 3,
    title: 'Bẫy truyền lười (Lazy Propagation) trong Segment Tree',
    category: 'bugfix',
    difficulty: 9,
    estimatedMinutes: 8,
    tags: ['segment-tree', 'lazy-propagation', 'range-update', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Cho mảng $A$ gồm $N$ số nguyên ($1$-based) và $Q$ truy vấn:
* \`1 l r val\`: Cộng thêm \`val\` vào **mọi phần tử** trong đoạn $[l, r]$.
* \`2 l r\`: Tính tổng các phần tử trong đoạn $[l, r]$.

Đoạn mã Segment Tree cho sẵn mắc hai lỗi kinh điển của Lazy Propagation: gán đè \`lazy[child] = val\` (làm mất nhãn cũ chưa đẩy) và quên đẩy nhãn \`push\` xuống hai nút con trước khi rẽ nhánh trong hàm \`query\`. Hãy sửa lại.

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên dương $N, Q$.
* Dòng 2: $N$ số nguyên ban đầu của mảng $A$.
* $Q$ dòng tiếp theo: Các truy vấn loại \`1\` hoặc \`2\`.

**Đầu ra (Output):**
* Kết quả của mỗi truy vấn loại \`2\` trên từng dòng.

**Ràng buộc (Constraints):**
* $1 \\le N, Q \\le 5 \\times 10^4$, $-10^6 \\le A_i, \\text{val} \\le 10^6$

**Sample Test Case:**
* **Input:**
\`\`\`text
5 4
1 2 3 4 5
1 1 3 10
2 2 4
1 2 5 5
2 1 5
\`\`\`
* **Output:**
\`\`\`text
29
65
\`\`\`
* **Giải thích:** Sau lần cộng 1 mảng thành \`[11, 12, 13, 4, 5]\` (tổng $[2,4] = 29$); sau lần cộng 2 thành \`[11, 17, 18, 9, 10]\` (tổng $= 65$).`,
    starterCode: `# Sửa 2 lỗi Lazy Propagation: gán đè nhãn lazy và thiếu push trong query
n, q = [int(x) for x in input().split()]
arr = [0] + [int(x) for x in input().split()]

tree = [0] * (4 * n + 4)
lazy = [0] * (4 * n + 4)

def build(node, start, end):
    if start == end:
        tree[node] = arr[start]
        return
    mid = (start + end) // 2
    build(node * 2, start, mid)
    build(node * 2 + 1, mid + 1, end)
    tree[node] = tree[node * 2] + tree[node * 2 + 1]

def push(node, start, end):
    if lazy[node] != 0:
        mid = (start + end) // 2
        val = lazy[node]
        tree[node * 2] += val * (mid - start + 1)
        lazy[node * 2] = val
        tree[node * 2 + 1] += val * (end - mid)
        lazy[node * 2 + 1] = val
        lazy[node] = 0

def update(node, start, end, l, r, val):
    if r < start or end < l:
        return
    if l <= start and end <= r:
        tree[node] += val * (end - start + 1)
        lazy[node] = val
        return
    push(node, start, end)
    mid = (start + end) // 2
    update(node * 2, start, mid, l, r, val)
    update(node * 2 + 1, mid + 1, end, l, r, val)
    tree[node] = tree[node * 2] + tree[node * 2 + 1]

def query(node, start, end, l, r):
    if r < start or end < l:
        return 0
    if l <= start and end <= r:
        return tree[node]
    mid = (start + end) // 2
    return query(node * 2, start, mid, l, r) + query(node * 2 + 1, mid + 1, end, l, r)

build(1, 1, n)
for _ in range(q):
    parts = [int(x) for x in input().split()]
    if parts[0] == 1:
        update(1, 1, n, parts[1], parts[2], parts[3])
    else:
        print(query(1, 1, n, parts[1], parts[2]))
`,
    solutionCode: `n, q = [int(x) for x in input().split()]
arr = [0] + [int(x) for x in input().split()]

tree = [0] * (4 * n + 4)
lazy = [0] * (4 * n + 4)

def build(node, start, end):
    if start == end:
        tree[node] = arr[start]
        return
    mid = (start + end) // 2
    build(node * 2, start, mid)
    build(node * 2 + 1, mid + 1, end)
    tree[node] = tree[node * 2] + tree[node * 2 + 1]

def push(node, start, end):
    if lazy[node] != 0:
        mid = (start + end) // 2
        val = lazy[node]
        tree[node * 2] += val * (mid - start + 1)
        lazy[node * 2] += val
        tree[node * 2 + 1] += val * (end - mid)
        lazy[node * 2 + 1] += val
        lazy[node] = 0

def update(node, start, end, l, r, val):
    if r < start or end < l:
        return
    if l <= start and end <= r:
        tree[node] += val * (end - start + 1)
        lazy[node] += val
        return
    push(node, start, end)
    mid = (start + end) // 2
    update(node * 2, start, mid, l, r, val)
    update(node * 2 + 1, mid + 1, end, l, r, val)
    tree[node] = tree[node * 2] + tree[node * 2 + 1]

def query(node, start, end, l, r):
    if r < start or end < l:
        return 0
    if l <= start and end <= r:
        return tree[node]
    push(node, start, end)
    mid = (start + end) // 2
    return query(node * 2, start, mid, l, r) + query(node * 2 + 1, mid + 1, end, l, r)

build(1, 1, n)
for _ in range(q):
    parts = [int(x) for x in input().split()]
    if parts[0] == 1:
        update(1, 1, n, parts[1], parts[2], parts[3])
    else:
        print(query(1, 1, n, parts[1], parts[2]))
`,
    hints: [
      'Với phép cộng dồn đoạn, nhãn lười (lazy) phải được CỘNG DỒN (+=) ở cả hàm push() lẫn hàm update(), không được dùng phép gán (=).',
      'Khi truy vấn đi sâu xuống hai nút con của một đoạn đang giữ nhãn lazy, nút con chưa nhận được giá trị cộng dồn nếu thiếu push(node, start, end).',
      'Thêm push(node, start, end) ngay trước khi tính mid trong hàm query().',
    ],
    testCases: [
      { id: 't1', input: '5 4\n1 2 3 4 5\n1 1 3 10\n2 2 4\n1 2 5 5\n2 1 5', expectedOutput: '29\n65', isHidden: false },
      { id: 't2', input: '4 4\n0 0 0 0\n1 1 4 3\n1 1 4 2\n2 2 3\n2 1 4', expectedOutput: '10\n20', isHidden: false, explanation: 'Bắt lỗi gán đè lazy hai lần liên tiếp trên cùng đoạn' },
      { id: 't3', input: '3 3\n5 -5 10\n1 1 2 -5\n2 1 2\n2 1 3', expectedOutput: '-10\n0', isHidden: true },
    ],
    astRules: { mustUseNodes: ['FunctionDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c8-04',
    stageId: 8,
    moduleIds: ['m13-cp'],
    order: 4,
    title: 'Bẫy độ ưu tiên toán tử bit trong Bitmask',
    category: 'bugfix',
    difficulty: 8,
    estimatedMinutes: 5,
    tags: ['bitmask', 'bitwise-precedence', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Cho mảng gồm $N$ số nguyên ($N \\le 15$) và số mục tiêu $S$. Đoạn mã duyệt toàn bộ $2^N - 1$ tập con khác rỗng bằng mặt nạ bit (\`mask\`) để đếm số tập con có tổng bằng $S$. Tuy nhiên, điều kiện kiểm tra bit \`if mask & 1 << i == 1:\` bị sai cả về **độ ưu tiên toán tử** (\`==\` cao hơn \`&\`) lẫn **giá trị so sánh** (bit thứ $i$ khi bật có giá trị $2^i$ chứ không phải $1$). Hãy sửa lại.

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên $N, S$.
* Dòng 2: $N$ số nguyên cách nhau bởi dấu cách.

**Đầu ra (Output):**
* Số lượng tập con **khác rỗng** có tổng đúng bằng $S$.

**Ràng buộc (Constraints):**
* $1 \\le N \\le 15$, $-10^6 \\le A_i, S \\le 10^6$

**Sample Test Case:**
* **Input:**
\`\`\`text
4 5
1 2 3 4
\`\`\`
* **Output:** \`2\`
* **Giải thích:** Có $2$ tập con khác rỗng tổng bằng $5$ là \`{1, 4}\` và \`{2, 3}\`.`,
    starterCode: `# Sửa lỗi độ ưu tiên toán tử bit và kiểm tra bit thứ i trong Bitmask
n, target = [int(x) for x in input().split()]
nums = [int(x) for x in input().split()]

dem = 0
for mask in range(1, 1 << n):
    tong = 0
    for i in range(n):
        if mask & 1 << i == 1:
            tong += nums[i]
    if tong == target:
        dem += 1

print(dem)
`,
    solutionCode: `n, target = [int(x) for x in input().split()]
nums = [int(x) for x in input().split()]

dem = 0
for mask in range(1, 1 << n):
    tong = 0
    for i in range(n):
        if (mask >> i) & 1:
            tong += nums[i]
    if tong == target:
        dem += 1

print(dem)
`,
    hints: [
      'Trong Python, toán tử so sánh == có độ ưu tiên CAO HƠN phép AND bit (&), nên 1 << i == 1 được tính trước.',
      'Ngay cả khi thêm ngoặc (mask & (1 << i)) == 1 vẫn sai vì với i >= 1 kết quả của phép AND là 2^i chứ không phải 1!',
      'Cách viết an toàn và chuẩn nhất: if (mask >> i) & 1: (hoặc if mask & (1 << i):).',
    ],
    testCases: [
      { id: 't1', input: '4 5\n1 2 3 4', expectedOutput: '2', isHidden: false },
      { id: 't2', input: '3 0\n-1 1 0', expectedOutput: '3', isHidden: false, explanation: '{0}, {-1, 1}, {-1, 1, 0}' },
      { id: 't3', input: '3 10\n1 2 3', expectedOutput: '0', isHidden: true },
      { id: 't4', input: '4 4\n2 2 2 2', expectedOutput: '6', isHidden: true },
    ],
    astRules: { mustUseNodes: ['For'], forbidHardcodedOutput: true },
  },

  // =========================================================================
  // NHÓM 2: LUYỆN ĐỀ CHUẨN LEETCODE / CP (8 BÀI)
  // =========================================================================
  {
    id: 'ar-c8-05',
    stageId: 8,
    moduleIds: ['m13-cp'],
    order: 5,
    title: 'Disjoint Set Union: Đếm thành phần liên thông trực tuyến',
    category: 'leetcode',
    difficulty: 8,
    estimatedMinutes: 10,
    tags: ['dsu', 'union-find', 'online-query'],
    statementMarkdown: `**Mô tả bài toán:**
Có $N$ thành phố rời rạc đánh số từ $1$ đến $N$. Lần lượt xây dựng $M$ tuyến đường vô hướng nối hai thành phố $u$ và $v$. Sau **mỗi lần xây xong một tuyến đường**, hãy báo cáo ngay:
1. Số lượng vùng liên thông hiện tại.
2. Số thành phố nằm trong vùng liên thông lớn nhất hiện tại.

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên dương $N, M$.
* $M$ dòng tiếp theo: Mỗi dòng gồm hai số nguyên $u, v$.

**Đầu ra (Output):**
* $M$ dòng, mỗi dòng gồm \`<so_vung> <kich_thuoc_lon_nhat>\`.

**Ràng buộc (Constraints):**
* $1 \\le N, M \\le 10^5$, $1 \\le u, v \\le N$

**Sample Test Case:**
* **Input:**
\`\`\`text
5 4
1 2
3 4
1 2
2 3
\`\`\`
* **Output:**
\`\`\`text
4 2
3 2
3 2
2 4
\`\`\`
* **Giải thích:** Tuyến thứ 3 (\`1 2\`) nối hai thành phố đã chung vùng nên trạng thái không đổi; tuyến thứ 4 gộp hai cụm kích thước $2$ thành cụm kích thước $4$.`,
    starterCode: `# Dùng DSU lưu mảng size[] để theo dõi số thành phần và kích thước lớn nhất sau mỗi cạnh
`,
    solutionCode: `n, m = [int(x) for x in input().split()]
parent = list(range(n + 1))
size = [1] * (n + 1)
components = n
max_size = 1

def find(x):
    root = x
    while parent[root] != root:
        root = parent[root]
    while parent[x] != root:
        nxt = parent[x]
        parent[x] = root
        x = nxt
    return root

out = []
for _ in range(m):
    u, v = [int(x) for x in input().split()]
    ru, rv = find(u), find(v)
    if ru != rv:
        if size[ru] < size[rv]:
            ru, rv = rv, ru
        parent[rv] = ru
        size[ru] += size[rv]
        components -= 1
        if size[ru] > max_size:
            max_size = size[ru]
    out.append(f"{components} {max_size}")

print("\\n".join(out))
`,
    hints: [
      'Khởi tạo components = n, max_size = 1 và mảng size = [1] * (n + 1).',
      'Chỉ giảm components đi 1 và cộng size[ru] += size[rv] khi hai gốc ru != rv (tránh xử lý nhầm cạnh nối cùng vùng hoặc khuyên u == v).',
      'Cập nhật max_size = max(max_size, size[ru]) ngay lúc gộp hai thành phần.',
    ],
    testCases: [
      { id: 't1', input: '5 4\n1 2\n3 4\n1 2\n2 3', expectedOutput: '4 2\n3 2\n3 2\n2 4', isHidden: false },
      { id: 't2', input: '3 2\n1 2\n2 3', expectedOutput: '2 2\n1 3', isHidden: true },
      { id: 't3', input: '4 1\n1 1', expectedOutput: '4 1', isHidden: true },
      { id: 't4', input: '6 5\n1 2\n2 3\n4 5\n5 6\n1 6', expectedOutput: '5 2\n4 3\n3 3\n2 3\n1 6', isHidden: true },
    ],
    astRules: { mustUseNodes: ['FunctionDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c8-06',
    stageId: 8,
    moduleIds: ['m13-cp'],
    order: 6,
    title: 'Cây khung nhỏ nhất (MST) bằng thuật toán Kruskal',
    category: 'leetcode',
    difficulty: 8,
    estimatedMinutes: 10,
    tags: ['kruskal', 'mst', 'dsu', 'greedy'],
    statementMarkdown: `**Mô tả bài toán:**
Cho đồ thị vô hướng có trọng số gồm $N$ thành phố ($1$ đến $N$) và $M$ tuyến cáp có thể xây. Hãy dùng **thuật toán Kruskal** kết hợp DSU tìm tổng chi phí nhỏ nhất để nối thông toàn bộ $N$ thành phố (Cây khung nhỏ nhất — MST). Nếu đồ thị không liên thông, in \`IMPOSSIBLE\`.

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên $N, M$.
* $M$ dòng tiếp theo: Mỗi dòng gồm $u, v, w$ ($w$ là chi phí nối giữa $u$ và $v$).

**Đầu ra (Output):**
* Tổng chi phí nhỏ nhất của MST, hoặc \`IMPOSSIBLE\`.

**Ràng buộc (Constraints):**
* $1 \\le N \\le 5 \\times 10^4$, $0 \\le M \\le 10^5$, $0 \\le w \\le 10^9$

**Sample Test Case:**
* **Input:**
\`\`\`text
4 5
1 2 1
2 3 2
3 4 3
1 4 10
1 3 4
\`\`\`
* **Output:** \`6\`
* **Giải thích:** Chọn $3$ cạnh nhẹ nhất không tạo chu trình: $(1,2)=1$, $(2,3)=2$, $(3,4)=3$, tổng bằng $6$.`,
    starterCode: `# Cài đặt thuật toán Kruskal (sắp xếp cạnh + DSU) tìm Cây khung nhỏ nhất
`,
    solutionCode: `n, m = [int(x) for x in input().split()]
edges = []
for _ in range(m):
    u, v, w = [int(x) for x in input().split()]
    edges.append((w, u, v))

edges.sort()
parent = list(range(n + 1))
rank = [0] * (n + 1)

def find(x):
    root = x
    while parent[root] != root:
        root = parent[root]
    while parent[x] != root:
        nxt = parent[x]
        parent[x] = root
        x = nxt
    return root

total_cost = 0
picked = 0

for w, u, v in edges:
    ru, rv = find(u), find(v)
    if ru != rv:
        if rank[ru] < rank[rv]:
            ru, rv = rv, ru
        parent[rv] = ru
        if rank[ru] == rank[rv]:
            rank[ru] += 1
        total_cost += w
        picked += 1
        if picked == n - 1:
            break

print(total_cost if picked == n - 1 else "IMPOSSIBLE")
`,
    hints: [
      'Lưu mỗi cạnh dưới dạng tuple (w, u, v) rồi sắp xếp tăng dần theo trọng số w.',
      'Duyệt từng cạnh: nếu find(u) != find(v) thì hợp nhất hai tập, cộng w vào kết quả và tăng biến đếm số cạnh picked.',
      'Cây khung của N đỉnh phải có đúng N - 1 cạnh (kể cả biên N = 1, M = 0 cho tổng chi phí 0).',
    ],
    testCases: [
      { id: 't1', input: '4 5\n1 2 1\n2 3 2\n3 4 3\n1 4 10\n1 3 4', expectedOutput: '6', isHidden: false },
      { id: 't2', input: '4 2\n1 2 5\n3 4 2', expectedOutput: 'IMPOSSIBLE', isHidden: false },
      { id: 't3', input: '1 0', expectedOutput: '0', isHidden: true },
      { id: 't4', input: '3 3\n1 2 5\n2 3 5\n1 3 5', expectedOutput: '10', isHidden: true },
    ],
    astRules: { mustUseNodes: ['For'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c8-07',
    stageId: 8,
    moduleIds: ['m13-cp'],
    order: 7,
    title: 'Fenwick Tree (BIT): Đếm số cặp nghịch thế',
    category: 'leetcode',
    difficulty: 8,
    estimatedMinutes: 12,
    tags: ['fenwick-tree', 'coordinate-compression', 'inversions'],
    statementMarkdown: `**Mô tả bài toán:**
Cho mảng gồm $N$ số nguyên $A_0, A_1, \\dots, A_{N-1}$ (giá trị có thể âm hoặc rất lớn tới $\\pm 10^9$). Một **cặp nghịch thế (inversion)** là cặp chỉ số $(i, j)$ thỏa mãn $i < j$ và $A_i > A_j$. Hãy kết hợp **Nén tọa độ (Coordinate Compression)** và **Fenwick Tree (BIT)** để đếm tổng số cặp nghịch thế trong thời gian $O(N \\log N)$.

**Đầu vào (Input):**
* Dòng 1: Số nguyên dương $N$.
* Dòng 2: $N$ số nguyên cách nhau bởi dấu cách.

**Đầu ra (Output):**
* Một số nguyên duy nhất là tổng số cặp nghịch thế.

**Ràng buộc (Constraints):**
* $1 \\le N \\le 10^5$, $-10^9 \\le A_i \\le 10^9$

**Sample Test Case:**
* **Input:**
\`\`\`text
5
2 4 1 3 5
\`\`\`
* **Output:** \`3\`
* **Giải thích:** Các cặp nghịch thế là $(2, 1)$, $(4, 1)$ và $(4, 3)$.`,
    starterCode: `# Kết hợp Nén tọa độ + Fenwick Tree (BIT) đếm cặp nghịch thế trong O(N log N)
`,
    solutionCode: `n = int(input())
nums = [int(x) for x in input().split()]

unique_sorted = sorted(set(nums))
rank_map = {val: idx + 1 for idx, val in enumerate(unique_sorted)}
m = len(unique_sorted)

bit = [0] * (m + 1)

def add(idx, delta):
    while idx <= m:
        bit[idx] += delta
        idx += idx & -idx

def prefix_sum(idx):
    s = 0
    while idx > 0:
        s += bit[idx]
        idx -= idx & -idx
    return s

inversions = 0
for seen_count, val in enumerate(nums):
    r = rank_map[val]
    inversions += seen_count - prefix_sum(r)
    add(r, 1)

print(inversions)
`,
    hints: [
      'Vì giá trị có thể âm hoặc tới 10^9, không thể dùng thẳng làm chỉ số BIT — hãy nén chúng thành hạng 1..M bằng sorted(set(nums)).',
      'Khi duyệt từ trái sang phải tới phần tử thứ seen_count có hạng r: số phần tử đã xuất hiện trước đó mà <= r chính là prefix_sum(r).',
      'Do đó, số phần tử đứng trước mà LỚN HẲN r bằng seen_count - prefix_sum(r). Cộng dồn rồi cập nhật add(r, 1).',
    ],
    testCases: [
      { id: 't1', input: '5\n2 4 1 3 5', expectedOutput: '3', isHidden: false },
      { id: 't2', input: '4\n4 3 2 1', expectedOutput: '6', isHidden: false },
      { id: 't3', input: '4\n1 2 2 3', expectedOutput: '0', isHidden: true, explanation: 'Hai số bằng nhau không tính là nghịch thế' },
      { id: 't4', input: '5\n1000000000 -1000000000 0 500 -500', expectedOutput: '6', isHidden: true, explanation: 'Kiểm tra nén tọa độ số âm và 10^9' },
    ],
    astRules: { mustUseNodes: ['FunctionDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c8-08',
    stageId: 8,
    moduleIds: ['m13-cp'],
    order: 8,
    title: 'Segment Tree: Cập nhật điểm & Truy vấn Sum/Min đoạn [L, R]',
    category: 'leetcode',
    difficulty: 9,
    estimatedMinutes: 12,
    tags: ['segment-tree', 'range-query', 'point-update'],
    statementMarkdown: `**Mô tả bài toán:**
Cho mảng động $A$ gồm $N$ số nguyên ($1$-based) và $Q$ truy vấn xen kẽ nhau:
* \`UPD i x\`: Cập nhật $A[i] = x$.
* \`SUM l r\`: In tổng các phần tử trong đoạn $[l, r]$.
* \`MIN l r\`: In giá trị nhỏ nhất trong đoạn $[l, r]$.

Hãy xây dựng **Cây phân đoạn (Segment Tree)** quản lý đồng thời cả tổng và giá trị nhỏ nhất trên mỗi nút để xử lý mọi truy vấn trong $O(\\log N)$.

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên dương $N, Q$.
* Dòng 2: $N$ số nguyên ban đầu của mảng $A$.
* $Q$ dòng tiếp theo: Các truy vấn \`UPD\`, \`SUM\` hoặc \`MIN\`.

**Đầu ra (Output):**
* Kết quả của từng lệnh \`SUM\` và \`MIN\` trên mỗi dòng.

**Ràng buộc (Constraints):**
* $1 \\le N, Q \\le 5 \\times 10^4$, $-10^9 \\le A_i, x \\le 10^9$

**Sample Test Case:**
* **Input:**
\`\`\`text
5 5
3 1 4 1 5
SUM 1 5
MIN 2 4
UPD 2 10
SUM 1 3
MIN 1 3
\`\`\`
* **Output:**
\`\`\`text
14
1
17
3
\`\`\`
* **Giải thích:** Sau khi đổi $A[2]$ từ $1$ thành $10$, mảng thành \`[3, 10, 4, 1, 5]\` nên đoạn $[1, 3]$ có tổng $17$ và min $3$.`,
    starterCode: `# Xây dựng Segment Tree lưu đồng thời sum và min trên từng nút trong O(log N)
`,
    solutionCode: `INF = 10**18
n, q = [int(x) for x in input().split()]
arr = [int(x) for x in input().split()]

size = 1
while size < n:
    size *= 2

seg_sum = [0] * (2 * size)
seg_min = [INF] * (2 * size)

for i in range(n):
    seg_sum[size + i] = arr[i]
    seg_min[size + i] = arr[i]

for i in range(size - 1, 0, -1):
    seg_sum[i] = seg_sum[2 * i] + seg_sum[2 * i + 1]
    seg_min[i] = seg_min[2 * i] if seg_min[2 * i] < seg_min[2 * i + 1] else seg_min[2 * i + 1]

def update(pos, val):
    idx = size + pos - 1
    seg_sum[idx] = val
    seg_min[idx] = val
    idx //= 2
    while idx >= 1:
        seg_sum[idx] = seg_sum[2 * idx] + seg_sum[2 * idx + 1]
        seg_min[idx] = seg_min[2 * idx] if seg_min[2 * idx] < seg_min[2 * idx + 1] else seg_min[2 * idx + 1]
        idx //= 2

def query_sum(l, r):
    res = 0
    l += size - 1
    r += size - 1
    while l <= r:
        if l & 1:
            res += seg_sum[l]
            l += 1
        if not (r & 1):
            res += seg_sum[r]
            r -= 1
        l //= 2
        r //= 2
    return res

def query_min(l, r):
    res = INF
    l += size - 1
    r += size - 1
    while l <= r:
        if l & 1:
            if seg_min[l] < res:
                res = seg_min[l]
            l += 1
        if not (r & 1):
            if seg_min[r] < res:
                res = seg_min[r]
            r -= 1
        l //= 2
        r //= 2
    return res

out = []
for _ in range(q):
    parts = input().split()
    cmd = parts[0]
    a, b = int(parts[1]), int(parts[2])
    if cmd == "UPD":
        update(a, b)
    elif cmd == "SUM":
        out.append(str(query_sum(a, b)))
    else:
        out.append(str(query_min(a, b)))

print("\\n".join(out))
`,
    hints: [
      'Trong Python, Segment Tree lặp (Iterative Segment Tree) với kích thước lũy thừa của 2 chạy nhanh gấp nhiều lần bản đệ quy và không lo tràn stack.',
      'Phần tử thứ i (1-based) nằm tại lá size + i - 1; khi cập nhật chỉ cần đi ngược lên cha idx //= 2.',
      'Khởi tạo giá trị trung hòa của phép min là INF = 10**18 và của phép cộng là 0.',
    ],
    testCases: [
      { id: 't1', input: '5 5\n3 1 4 1 5\nSUM 1 5\nMIN 2 4\nUPD 2 10\nSUM 1 3\nMIN 1 3', expectedOutput: '14\n1\n17\n3', isHidden: false },
      { id: 't2', input: '3 3\n-5 -2 -9\nMIN 1 3\nUPD 3 0\nMIN 1 3', expectedOutput: '-9\n-5', isHidden: false },
      { id: 't3', input: '1 3\n42\nSUM 1 1\nUPD 1 -7\nMIN 1 1', expectedOutput: '42\n-7', isHidden: true },
    ],
    astRules: { mustUseNodes: ['FunctionDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c8-09',
    stageId: 8,
    moduleIds: ['m13-cp'],
    order: 9,
    title: 'Đường đi ngắn nhất có cạnh âm (Bellman-Ford)',
    category: 'leetcode',
    difficulty: 8,
    estimatedMinutes: 12,
    tags: ['bellman-ford', 'negative-cycle', 'graph'],
    statementMarkdown: `**Mô tả bài toán:**
Cho đồ thị có hướng có thể chứa **cạnh trọng số âm** gồm $N$ đỉnh ($0$ đến $N - 1$) và $M$ cạnh. Từ đỉnh xuất phát $S$, hãy cài đặt thuật toán **Bellman-Ford** để:
* Phát hiện nếu tồn tại **chu trình âm có thể đi tới được từ $S$** $\\rightarrow$ in \`NEGATIVE CYCLE\`.
* Ngược lại, in khoảng cách ngắn nhất từ $S$ tới tất cả các đỉnh $0, 1, \\dots, N - 1$ (đỉnh không tới được in \`INF\`).

**Đầu vào (Input):**
* Dòng 1: Ba số nguyên $N, M, S$.
* $M$ dòng tiếp theo: Mỗi dòng gồm $u, v, w$ ($w$ có thể âm).

**Đầu ra (Output):**
* \`NEGATIVE CYCLE\`, hoặc $N$ giá trị khoảng cách trên một dòng cách nhau bởi dấu cách.

**Ràng buộc (Constraints):**
* $1 \\le N \\le 1000$, $0 \\le M \\le 5000$, $-10^6 \\le w \\le 10^6$

**Sample Test Case:**
* **Input:**
\`\`\`text
4 4 0
0 1 4
0 2 5
2 1 -3
1 3 2
\`\`\`
* **Output:** \`0 2 5 4\`
* **Giải thích:** Nhờ cạnh âm $2 \\rightarrow 1$ ($-3$), đường đi ngắn nhất tới $1$ là $0 \\rightarrow 2 \\rightarrow 1$ với tổng chi phí $5 - 3 = 2$.`,
    starterCode: `# Cài đặt thuật toán Bellman-Ford (N - 1 vòng nới lỏng + vòng thứ N kiểm tra chu trình âm)
`,
    solutionCode: `n, m, s = [int(x) for x in input().split()]
edges = []
for _ in range(m):
    u, v, w = [int(x) for x in input().split()]
    edges.append((u, v, w))

INF = 10**18
dist = [INF] * n
dist[s] = 0

for _ in range(n - 1):
    updated = False
    for u, v, w in edges:
        if dist[u] < INF and dist[u] + w < dist[v]:
            dist[v] = dist[u] + w
            updated = True
    if not updated:
        break

has_neg_cycle = False
for u, v, w in edges:
    if dist[u] < INF and dist[u] + w < dist[v]:
        has_neg_cycle = True
        break

if has_neg_cycle:
    print("NEGATIVE CYCLE")
else:
    print(" ".join(str(d) if d < INF else "INF" for d in dist))
`,
    hints: [
      'Luôn kiểm tra điều kiện dist[u] < INF trước khi nới lỏng cạnh (u, v, w) để đảm bảo chỉ xét các đỉnh và chu trình âm ĐẾN ĐƯỢC từ S.',
      'Chạy tối đa N - 1 vòng lặp nới lỏng toàn bộ danh sách cạnh (có thể dừng sớm nếu một vòng không cập nhật được đỉnh nào).',
      'Chạy thêm vòng thứ N: nếu vẫn còn cạnh nào giảm được dist[v] thì chắc chắn tồn tại chu trình âm đi tới được từ S.',
    ],
    testCases: [
      { id: 't1', input: '4 4 0\n0 1 4\n0 2 5\n2 1 -3\n1 3 2', expectedOutput: '0 2 5 4', isHidden: false },
      { id: 't2', input: '3 3 0\n0 1 1\n1 2 -2\n2 1 -1', expectedOutput: 'NEGATIVE CYCLE', isHidden: false },
      { id: 't3', input: '4 3 0\n0 1 2\n2 3 -1\n3 2 -1', expectedOutput: '0 2 INF INF', isHidden: true, explanation: 'Bẫy chu trình âm không tới được từ đỉnh S' },
    ],
    astRules: { mustUseNodes: ['For'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c8-10',
    stageId: 8,
    moduleIds: ['m13-cp'],
    order: 10,
    title: 'Thành phần liên thông mạnh (Thuật toán Tarjan)',
    category: 'leetcode',
    difficulty: 9,
    estimatedMinutes: 14,
    tags: ['tarjan', 'scc', 'dfs', 'graph'],
    statementMarkdown: `**Mô tả bài toán:**
Cho đồ thị có hướng gồm $N$ đỉnh ($0$ đến $N - 1$) và $M$ cạnh. Một **thành phần liên thông mạnh (SCC)** là tập hợp tối đại các đỉnh mà từ bất kỳ đỉnh nào trong tập đều có đường đi tới mọi đỉnh còn lại trong tập. Hãy dùng **thuật toán Tarjan** trong $O(N + M)$ để liệt kê tất cả các SCC.

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên $N, M$.
* $M$ dòng tiếp theo: Mỗi dòng gồm $u, v$ biểu thị cạnh có hướng từ $u$ tới $v$.

**Đầu ra (Output):**
* Dòng 1: Số lượng thành phần liên thông mạnh $K$.
* $K$ dòng tiếp theo: Mỗi dòng liệt kê các đỉnh của một SCC theo thứ tự tăng dần; các SCC được sắp xếp tăng dần theo đỉnh nhỏ nhất của mỗi SCC.

**Ràng buộc (Constraints):**
* $1 \\le N \\le 2 \\times 10^4$, $0 \\le M \\le 10^5$

**Sample Test Case:**
* **Input:**
\`\`\`text
5 5
0 1
1 2
2 0
1 3
3 4
\`\`\`
* **Output:**
\`\`\`text
3
0 1 2
3
4
\`\`\`
* **Giải thích:** Các đỉnh \`0, 1, 2\` tạo thành một chu trình liên thông mạnh; hai đỉnh \`3\` và \`4\` mỗi đỉnh tự lập một SCC riêng.`,
    starterCode: `# Cài đặt thuật toán Tarjan tìm tất cả Thành phần liên thông mạnh (SCC) trong O(N + M)
import sys
`,
    solutionCode: `import sys
sys.setrecursionlimit(200000)

n, m = [int(x) for x in input().split()]
adj = [[] for _ in range(n)]
for _ in range(m):
    u, v = [int(x) for x in input().split()]
    adj[u].append(v)

disc = [-1] * n
low = [0] * n
in_stack = [False] * n
stack = []
timer = 0
sccs = []

def dfs(u):
    global timer
    disc[u] = low[u] = timer
    timer += 1
    stack.append(u)
    in_stack[u] = True

    for v in adj[u]:
        if disc[v] == -1:
            dfs(v)
            if low[v] < low[u]:
                low[u] = low[v]
        elif in_stack[v]:
            if disc[v] < low[u]:
                low[u] = disc[v]

    if low[u] == disc[u]:
        comp = []
        while True:
            w = stack.pop()
            in_stack[w] = False
            comp.append(w)
            if w == u:
                break
        comp.sort()
        sccs.append(comp)

for i in range(n):
    if disc[i] == -1:
        dfs(i)

sccs.sort(key=lambda c: c[0])
print(len(sccs))
for comp in sccs:
    print(" ".join(str(x) for x in comp))
`,
    hints: [
      'Duy trì 3 mảng disc[u] (thời điểm thăm), low[u] (thời điểm nhỏ nhất có thể vươn tới), và in_stack[u] (đang nằm trên ngăn xếp Tarjan).',
      'Chỉ cập nhật low[u] = min(low[u], disc[v]) khi cạnh ngược đi tới đỉnh v ĐANG NẰM TRONG NGĂN XẾP (in_stack[v] == True) — tránh nhầm với cạnh chéo sang SCC cũ!',
      'Khi low[u] == disc[u], u chính là gốc của một SCC: pop ngăn xếp cho đến khi gặp lại u.',
    ],
    testCases: [
      { id: 't1', input: '5 5\n0 1\n1 2\n2 0\n1 3\n3 4', expectedOutput: '3\n0 1 2\n3\n4', isHidden: false },
      { id: 't2', input: '4 4\n0 1\n1 2\n2 3\n3 0', expectedOutput: '1\n0 1 2 3', isHidden: false },
      { id: 't3', input: '3 0', expectedOutput: '3\n0\n1\n2', isHidden: true },
      { id: 't4', input: '4 4\n0 1\n1 0\n2 3\n3 2', expectedOutput: '2\n0 1\n2 3', isHidden: true },
    ],
    astRules: { mustUseNodes: ['FunctionDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c8-11',
    stageId: 8,
    moduleIds: ['m13-cp'],
    order: 11,
    title: 'Tìm Khớp và Cầu trọng yếu trong mạng giao thông',
    category: 'leetcode',
    difficulty: 9,
    estimatedMinutes: 14,
    tags: ['bridges', 'articulation-points', 'tarjan', 'dfs'],
    statementMarkdown: `**Mô tả bài toán:**
Cho mạng lưới giao thông vô hướng đơn (không khuyên, không đa cạnh) gồm $N$ nút ($0$ đến $N - 1$) và $M$ tuyến đường. Hãy dùng thuật toán Tarjan trong $O(N + M)$ để tìm:
* Tất cả **đỉnh khớp (Articulation Points)**: nút mà nếu xóa đi sẽ làm tăng số thành phần liên thông của đồ thị.
* Tất cả **cạnh cầu (Bridges)**: cạnh mà nếu xóa đi sẽ làm tăng số thành phần liên thông.

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên $N, M$.
* $M$ dòng tiếp theo: Mỗi dòng gồm $u, v$.

**Đầu ra (Output):**
* Dòng 1: \`KHOP: <cac_dinh_tang_dan>\` (nếu không có khớp nào thì in \`KHOP: NONE\`).
* Dòng 2: \`CAU: <so_luong_cau>\`.
* \`<so_luong_cau>\` dòng tiếp theo: Mỗi cạnh cầu dạng \`u v\` (với $u < v$), sắp xếp tăng dần theo thứ tự từ điển $(u, v)$.

**Ràng buộc (Constraints):**
* $1 \\le N \\le 2 \\times 10^4$, $0 \\le M \\le 10^5$

**Sample Test Case:**
* **Input:**
\`\`\`text
5 5
0 1
1 2
2 0
1 3
3 4
\`\`\`
* **Output:**
\`\`\`text
KHOP: 1 3
CAU: 2
1 3
3 4
\`\`\`
* **Giải thích:** Chu trình $0-1-2$ không có cầu; hai nút $1, 3$ là khớp và hai cạnh $(1, 3), (3, 4)$ là cầu.`,
    starterCode: `# Cài đặt thuật toán Tarjan tìm tất cả đỉnh khớp (articulation points) và cạnh cầu (bridges)
import sys
`,
    solutionCode: `import sys
sys.setrecursionlimit(200000)

n, m = [int(x) for x in input().split()]
adj = [[] for _ in range(n)]
for _ in range(m):
    u, v = [int(x) for x in input().split()]
    adj[u].append(v)
    adj[v].append(u)

disc = [-1] * n
low = [0] * n
is_ap = [False] * n
bridges = []
timer = 0

def dfs(u, parent):
    global timer
    disc[u] = low[u] = timer
    timer += 1
    children = 0

    for v in adj[u]:
        if v == parent:
            continue
        if disc[v] == -1:
            children += 1
            dfs(v, u)
            if low[v] < low[u]:
                low[u] = low[v]
            if low[v] > disc[u]:
                bridges.append((min(u, v), max(u, v)))
            if parent != -1 and low[v] >= disc[u]:
                is_ap[u] = True
        else:
            if disc[v] < low[u]:
                low[u] = disc[v]

    if parent == -1 and children > 1:
        is_ap[u] = True

for i in range(n):
    if disc[i] == -1:
        dfs(i, -1)

aps = [str(i) for i in range(n) if is_ap[i]]
bridges.sort()

print("KHOP: " + (" ".join(aps) if aps else "NONE"))
print(f"CAU: {len(bridges)}")
for u, v in bridges:
    print(f"{u} {v}")
`,
    hints: [
      'Cạnh cây (u, v) là CẦU khi và chỉ khi low[v] > disc[u] (nhánh con v không có cạnh ngược nào nối lên u hoặc tổ tiên của u).',
      'Đỉnh u là KHỚP nếu: (1) u là gốc cây DFS và có ít nhất 2 nhánh con trực tiếp (children > 1); HOẶC (2) u không phải gốc và tồn tại con v mà low[v] >= disc[u].',
      'Dùng mảng boolean is_ap[u] để tránh in trùng một đỉnh khớp thỏa mãn điều kiện với nhiều con.',
    ],
    testCases: [
      { id: 't1', input: '5 5\n0 1\n1 2\n2 0\n1 3\n3 4', expectedOutput: 'KHOP: 1 3\nCAU: 2\n1 3\n3 4', isHidden: false },
      { id: 't2', input: '4 4\n0 1\n1 2\n2 3\n3 0', expectedOutput: 'KHOP: NONE\nCAU: 0', isHidden: false },
      { id: 't3', input: '3 2\n0 1\n1 2', expectedOutput: 'KHOP: 1\nCAU: 2\n0 1\n1 2', isHidden: true },
    ],
    astRules: { mustUseNodes: ['FunctionDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c8-12',
    stageId: 8,
    moduleIds: ['m13-cp'],
    order: 12,
    title: 'Bitmask DP: Bài toán Người du lịch (TSP)',
    category: 'leetcode',
    difficulty: 9,
    estimatedMinutes: 14,
    tags: ['bitmask-dp', 'tsp', 'dynamic-programming'],
    statementMarkdown: `**Mô tả bài toán:**
Có $N$ thành phố đánh số từ $0$ đến $N - 1$ và ma trận chi phí di chuyển $C[i][j]$ từ thành phố $i$ tới thành phố $j$. Một người giao hàng xuất phát từ thành phố $0$, cần đi qua **tất cả các thành phố còn lại mỗi nơi đúng $1$ lần** rồi quay trở về thành phố $0$. Hãy dùng **Quy hoạch động trạng thái (Bitmask DP)** tìm tổng chi phí nhỏ nhất trong $O(N^2 \\cdot 2^N)$.

**Đầu vào (Input):**
* Dòng 1: Số nguyên $N$.
* $N$ dòng tiếp theo: Mỗi dòng gồm $N$ số nguyên không âm biểu diễn ma trận chi phí $C$.

**Đầu ra (Output):**
* Một số nguyên duy nhất là chi phí hành trình khép kín nhỏ nhất.

**Ràng buộc (Constraints):**
* $2 \\le N \\le 15$, $0 \\le C[i][j] \\le 10^6$

**Sample Test Case:**
* **Input:**
\`\`\`text
4
0 10 15 20
10 0 35 25
15 35 0 30
20 25 30 0
\`\`\`
* **Output:** \`80\`
* **Giải thích:** Hành trình tối ưu là $0 \\rightarrow 1 \\rightarrow 3 \\rightarrow 2 \\rightarrow 0$ với chi phí $10 + 25 + 30 + 15 = 80$.`,
    starterCode: `# Giải bài toán Người du lịch (TSP) bằng Bitmask DP: dp[mask][u]
`,
    solutionCode: `n = int(input())
cost = [[int(x) for x in input().split()] for _ in range(n)]

INF = 10**18
full_mask = (1 << n) - 1
dp = [[INF] * n for _ in range(1 << n)]
dp[1][0] = 0

for mask in range(1, 1 << n):
    if not (mask & 1):
        continue
    row = dp[mask]
    for u in range(n):
        cur = row[u]
        if cur == INF:
            continue
        for v in range(1, n):
            if not (mask & (1 << v)):
                nmask = mask | (1 << v)
                ncost = cur + cost[u][v]
                if ncost < dp[nmask][v]:
                    dp[nmask][v] = ncost

ans = INF
for u in range(1, n):
    total = dp[full_mask][u] + cost[u][0]
    if total < ans:
        ans = total

print(ans)
`,
    hints: [
      'Đặt dp[mask][u] là chi phí nhỏ nhất để đi qua tập thành phố có bit 1 trong mask và dừng lại tại thành phố u.',
      'Trạng thái ban đầu là dp[1][0] = 0 (mới đi qua duy nhất thành phố 0).',
      'Khi đã đi qua tất cả thành phố (full_mask = (1 << n) - 1), cộng thêm chi phí quay về 0: min(dp[full_mask][u] + cost[u][0]).',
    ],
    testCases: [
      { id: 't1', input: '4\n0 10 15 20\n10 0 35 25\n15 35 0 30\n20 25 30 0', expectedOutput: '80', isHidden: false },
      { id: 't2', input: '3\n0 1 10\n10 0 2\n3 10 0', expectedOutput: '6', isHidden: false },
      { id: 't3', input: '2\n0 5\n7 0', expectedOutput: '12', isHidden: true },
    ],
    astRules: { mustUseNodes: ['For'], forbidHardcodedOutput: true },
  },

  // =========================================================================
  // NHÓM 3: TỔNG HỢP ĐỈNH CAO (4 BÀI)
  // =========================================================================
  {
    id: 'ar-c8-13',
    stageId: 8,
    moduleIds: ['m13-cp'],
    order: 13,
    title: 'Segment Tree nâng cao: Tổng đoạn con lớn nhất kèm cập nhật',
    category: 'synthesis',
    difficulty: 9,
    estimatedMinutes: 16,
    tags: ['segment-tree', 'maximum-subarray', 'divide-and-conquer'],
    statementMarkdown: `**Mô tả bài toán:**
Cho mảng động $A$ gồm $N$ số nguyên ($1$-based, có thể âm) và $Q$ truy vấn:
* \`UPD i x\`: Đổi $A[i] = x$.
* \`MAX l r\`: Tìm **tổng lớn nhất của một đoạn con liên tiếp khác rỗng** nằm trọn trong $[l, r]$.

Hãy cài đặt Segment Tree mà mỗi nút lưu $4$ thông số \`(sum, pref, suff, best)\` để gộp hai nút con trong $O(1)$ và xử lý mọi truy vấn trong $O(\\log N)$.

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên dương $N, Q$.
* Dòng 2: $N$ số nguyên ban đầu của mảng $A$.
* $Q$ dòng tiếp theo: Các lệnh \`UPD i x\` hoặc \`MAX l r\`.

**Đầu ra (Output):**
* Kết quả của mỗi lệnh \`MAX\` trên từng dòng.

**Ràng buộc (Constraints):**
* $1 \\le N, Q \\le 5 \\times 10^4$, $-10^9 \\le A_i, x \\le 10^9$

**Sample Test Case:**
* **Input:**
\`\`\`text
5 4
-2 1 -3 4 -1
MAX 1 5
UPD 3 5
MAX 1 5
MAX 1 1
\`\`\`
* **Output:**
\`\`\`text
4
10
-2
\`\`\`
* **Giải thích:** Ban đầu đoạn lớn nhất là \`[4]\` ($4$); sau khi đổi $A[3] = 5$ thành \`[-2, 1, 5, 4, -1]\`, đoạn lớn nhất là \`[1, 5, 4]\` ($10$).`,
    starterCode: `# Cài đặt Segment Tree lưu 4 trạng thái (total, pref, suff, best) cho mỗi nút
`,
    solutionCode: `NEG_INF = -10**18
n, q = [int(x) for x in input().split()]
arr = [int(x) for x in input().split()]

def merge(left, right):
    if left is None:
        return right
    if right is None:
        return left
    s1, p1, f1, b1 = left
    s2, p2, f2, b2 = right
    total = s1 + s2
    pref = p1 if p1 >= s1 + p2 else s1 + p2
    suff = f2 if f2 >= s2 + f1 else s2 + f1
    best = max(b1, b2, f1 + p2)
    return (total, pref, suff, best)

size = 1
while size < n:
    size *= 2

tree = [None] * (2 * size)
for i in range(n):
    v = arr[i]
    tree[size + i] = (v, v, v, v)

for i in range(size - 1, 0, -1):
    tree[i] = merge(tree[2 * i], tree[2 * i + 1])

def update(pos, val):
    idx = size + pos - 1
    tree[idx] = (val, val, val, val)
    idx //= 2
    while idx >= 1:
        tree[idx] = merge(tree[2 * idx], tree[2 * idx + 1])
        idx //= 2

def query(l, r):
    res_left = None
    res_right = None
    l += size - 1
    r += size - 1
    while l <= r:
        if l & 1:
            res_left = merge(res_left, tree[l])
            l += 1
        if not (r & 1):
            res_right = merge(tree[r], res_right)
            r -= 1
        l //= 2
        r //= 2
    return merge(res_left, res_right)[3]

out = []
for _ in range(q):
    parts = input().split()
    a, b = int(parts[1]), int(parts[2])
    if parts[0] == "UPD":
        update(a, b)
    else:
        out.append(str(query(a, b)))

print("\\n".join(out))
`,
    hints: [
      'Khi gộp hai đoạn liên tiếp L = (s1, p1, f1, b1) và R = (s2, p2, f2, b2): pref = max(p1, s1 + p2), suff = max(f2, s2 + f1), best = max(b1, b2, f1 + p2).',
      'Vì phép gộp KHÔNG giao hoán (thứ tự trái-phải quan trọng!), trong Segment Tree lặp phải tách riêng hai biến tích lũy res_left và res_right rồi cuối cùng gọi merge(res_left, res_right).',
      'Ở nút lá có giá trị v, cả 4 thông số đều bằng (v, v, v, v) để đảm bảo đoạn con khác rỗng (xử lý đúng mảng toàn số âm).',
    ],
    testCases: [
      { id: 't1', input: '5 4\n-2 1 -3 4 -1\nMAX 1 5\nUPD 3 5\nMAX 1 5\nMAX 1 1', expectedOutput: '4\n10\n-2', isHidden: false },
      { id: 't2', input: '4 3\n-5 -2 -8 -3\nMAX 1 4\nUPD 2 -1\nMAX 1 4', expectedOutput: '-2\n-1', isHidden: false, explanation: 'Mảng toàn số âm vẫn chọn đoạn khác rỗng' },
      { id: 't3', input: '4 3\n1 2 -1 3\nMAX 1 4\nUPD 3 -10\nMAX 1 4', expectedOutput: '5\n3', isHidden: true },
    ],
    astRules: { mustUseNodes: ['FunctionDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c8-14',
    stageId: 8,
    moduleIds: ['m13-cp'],
    order: 14,
    title: 'Quy hoạch động trên Cây: Chọn tập độc lập lớn nhất',
    category: 'synthesis',
    difficulty: 9,
    estimatedMinutes: 14,
    tags: ['tree-dp', 'independent-set', 'dfs'],
    statementMarkdown: `**Mô tả bài toán:**
Cho một cây gồm $N$ nút ($1$ đến $N$), mỗi nút $i$ có trọng số $W_i$ (có thể âm hoặc dương). Hãy chọn một tập hợp các nút (có thể chọn tập rỗng tổng bằng $0$) sao cho **không có hai nút nào nối trực tiếp với nhau cùng được chọn** và tổng trọng số đạt lớn nhất.

**Đầu vào (Input):**
* Dòng 1: Số nguyên dương $N$.
* Dòng 2: $N$ số nguyên $W_1, W_2, \\dots, W_N$.
* $N - 1$ dòng tiếp theo: Mỗi dòng gồm hai số nguyên $u, v$ mô tả cạnh của cây.

**Đầu ra (Output):**
* Một số nguyên duy nhất là tổng trọng số lớn nhất đạt được.

**Ràng buộc (Constraints):**
* $1 \\le N \\le 10^5$, $-10^6 \\le W_i \\le 10^6$

**Sample Test Case:**
* **Input:**
\`\`\`text
5
10 20 15 30 5
1 2
1 3
2 4
2 5
\`\`\`
* **Output:** \`50\`
* **Giải thích:** Chọn các nút \`3, 4, 5\` (đôi một không kề nhau) đạt tổng $15 + 30 + 5 = 50$.`,
    starterCode: `# Giải bài toán Tập độc lập trọng số lớn nhất trên Cây bằng Tree DP (không đệ quy để an toàn cho N = 10^5)
`,
    solutionCode: `n = int(input())
weights = [0] + [int(x) for x in input().split()]
adj = [[] for _ in range(n + 1)]
for _ in range(n - 1):
    u, v = [int(x) for x in input().split()]
    adj[u].append(v)
    adj[v].append(u)

parent = [0] * (n + 1)
order = []
stack = [1]
parent[1] = -1

while stack:
    u = stack.pop()
    order.append(u)
    for v in adj[u]:
        if v != parent[u]:
            parent[v] = u
            stack.append(v)

dp_take = [0] * (n + 1)
dp_skip = [0] * (n + 1)

for u in reversed(order):
    take = weights[u]
    skip = 0
    for v in adj[u]:
        if v == parent[u]:
            continue
        take += dp_skip[v]
        skip += dp_take[v] if dp_take[v] >= dp_skip[v] else dp_skip[v]
    dp_take[u] = take
    dp_skip[u] = skip

print(max(0, dp_take[1], dp_skip[1]))
`,
    hints: [
      'Tại mỗi nút u, định nghĩa 2 trạng thái: dp_take[u] (có chọn nút u) và dp_skip[u] (không chọn nút u).',
      'Nếu chọn u thì mọi con v đều không được chọn (take += dp_skip[v]); nếu bỏ qua u thì với mỗi con v được tự do chọn max(dp_take[v], dp_skip[v]).',
      'Duyệt ngược danh sách thứ tự DFS (reversed(order)) giúp tính DP từ lá lên gốc mà không lo RecursionError khi cây bị suy biến thành dây thẳng.',
    ],
    testCases: [
      { id: 't1', input: '5\n10 20 15 30 5\n1 2\n1 3\n2 4\n2 5', expectedOutput: '50', isHidden: false },
      { id: 't2', input: '3\n-5 -2 -8\n1 2\n2 3', expectedOutput: '0', isHidden: false, explanation: 'Tất cả trọng số âm -> chọn tập rỗng tổng 0' },
      { id: 't3', input: '1\n42', expectedOutput: '42', isHidden: true },
      { id: 't4', input: '4\n3 10 3 10\n1 2\n2 3\n3 4', expectedOutput: '20', isHidden: true },
    ],
    astRules: { mustUseNodes: ['While', 'For'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c8-15',
    stageId: 8,
    moduleIds: ['m13-cp'],
    order: 15,
    title: 'Tổ tiên chung gần nhất (LCA) & Khoảng cách trên Cây (Binary Lifting)',
    category: 'synthesis',
    difficulty: 9,
    estimatedMinutes: 16,
    tags: ['lca', 'binary-lifting', 'tree'],
    statementMarkdown: `**Mô tả bài toán:**
Cho một cây gồm $N$ nút ($1$ đến $N$) lấy nút $1$ làm gốc, và $Q$ truy vấn. Mỗi truy vấn cho hai nút $u, v$, yêu cầu tìm:
1. **Tổ tiên chung gần nhất** $\\text{LCA}(u, v)$.
2. **Khoảng cách** (số cạnh) trên đường đi duy nhất nối $u$ và $v$.

Hãy tiền xử lý bảng nhảy nhị phân (**Binary Lifting**) trong $O(N \\log N)$ để trả lời mỗi truy vấn trong $O(\\log N)$.

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên dương $N, Q$.
* $N - 1$ dòng tiếp theo: Mỗi dòng gồm hai số nguyên $u, v$ biểu thị cạnh của cây.
* $Q$ dòng tiếp theo: Mỗi dòng gồm hai số nguyên $u, v$ cần truy vấn.

**Đầu ra (Output):**
* $Q$ dòng, mỗi dòng gồm \`<lca> <distance>\`.

**Ràng buộc (Constraints):**
* $1 \\le N, Q \\le 5 \\times 10^4$

**Sample Test Case:**
* **Input:**
\`\`\`text
7 3
1 2
1 3
2 4
2 5
3 6
5 7
4 7
6 7
2 5
\`\`\`
* **Output:**
\`\`\`text
2 3
1 5
2 1
\`\`\`
* **Giải thích:** Đường từ $4$ đến $7$ đi qua $4 - 2 - 5 - 7$ có LCA là $2$ và dài $3$ cạnh.`,
    starterCode: `# Cài đặt Binary Lifting (bảng up[k][u]) tìm LCA(u, v) và khoảng cách trên cây trong O(log N)
`,
    solutionCode: `n, q = [int(x) for x in input().split()]
adj = [[] for _ in range(n + 1)]
for _ in range(n - 1):
    u, v = [int(x) for x in input().split()]
    adj[u].append(v)
    adj[v].append(u)

LOG = n.bit_length()
up = [[0] * (n + 1) for _ in range(LOG)]
depth = [0] * (n + 1)

stack = [(1, 0)]
up[0][1] = 1
while stack:
    u, p = stack.pop()
    for v in adj[u]:
        if v != p:
            depth[v] = depth[u] + 1
            up[0][v] = u
            stack.append((v, u))

for k in range(1, LOG):
    prev = up[k - 1]
    cur = up[k]
    for u in range(1, n + 1):
        cur[u] = prev[prev[u]]

def get_lca(u, v):
    if depth[u] < depth[v]:
        u, v = v, u
    diff = depth[u] - depth[v]
    for k in range(LOG):
        if (diff >> k) & 1:
            u = up[k][u]
    if u == v:
        return u
    for k in range(LOG - 1, -1, -1):
        if up[k][u] != up[k][v]:
            u = up[k][u]
            v = up[k][v]
    return up[0][u]

out = []
for _ in range(q):
    u, v = [int(x) for x in input().split()]
    lca = get_lca(u, v)
    dist = depth[u] + depth[v] - 2 * depth[lca]
    out.append(f"{lca} {dist}")

print("\\n".join(out))
`,
    hints: [
      'Đặt up[k][u] là tổ tiên thứ 2^k của nút u; công thức quy hoạch động là up[k][u] = up[k - 1][up[k - 1][u]].',
      'Khi tìm LCA(u, v): trước tiên kéo nút sâu hơn lên cùng độ sâu với nút kia; nếu trùng nhau thì đó chính là LCA; ngược lại nhảy đồng thời cả hai từ k lớn về 0 chừng nào up[k][u] != up[k][v].',
      'Khoảng cách giữa u và v tính tức thì bằng công thức: depth[u] + depth[v] - 2 * depth[lca].',
    ],
    testCases: [
      { id: 't1', input: '7 3\n1 2\n1 3\n2 4\n2 5\n3 6\n5 7\n4 7\n6 7\n2 5', expectedOutput: '2 3\n1 5\n2 1', isHidden: false },
      { id: 't2', input: '1 1\n1 1', expectedOutput: '1 0', isHidden: true },
      { id: 't3', input: '4 2\n1 2\n2 3\n3 4\n1 4\n3 4', expectedOutput: '1 3\n3 1', isHidden: true },
    ],
    astRules: { mustUseNodes: ['FunctionDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c8-16',
    stageId: 8,
    moduleIds: ['m13-cp'],
    order: 16,
    title: 'Luồng cực đại trên mạng (Max Flow — Dinic / Edmonds-Karp)',
    category: 'synthesis',
    difficulty: 10,
    estimatedMinutes: 18,
    tags: ['max-flow', 'dinic', 'edmonds-karp', 'network-flow'],
    statementMarkdown: `**Mô tả bài toán:**
Cho một mạng vận tải có hướng gồm $N$ đỉnh ($0$ đến $N - 1$) và $M$ đường ống một chiều có sức chứa $c \\ge 0$ (có thể có nhiều đường ống song song giữa cùng một cặp đỉnh). Hãy tính **luồng cực đại (Maximum Flow)** có thể vận chuyển từ đỉnh nguồn $S$ tới đỉnh đích $T$ bằng thuật toán **Dinic** hoặc **Edmonds-Karp**.

**Đầu vào (Input):**
* Dòng 1: Bốn số nguyên $N, M, S, T$.
* $M$ dòng tiếp theo: Mỗi dòng gồm $u, v, c$ biểu thị đường ống từ $u$ đến $v$ có sức chứa $c$.

**Đầu ra (Output):**
* Một số nguyên duy nhất là giá trị luồng cực đại từ $S$ đến $T$.

**Ràng buộc (Constraints):**
* $2 \\le N \\le 500$, $0 \\le M \\le 5000$, $0 \\le c \\le 10^9$

**Sample Test Case:**
* **Input:**
\`\`\`text
6 10 0 5
0 1 16
0 2 13
1 2 10
2 1 4
1 3 12
3 2 9
2 4 14
4 3 7
3 5 20
4 5 4
\`\`\`
* **Output:** \`23\`
* **Giải thích:** Mạng luồng kinh điển CLRS đạt luồng cực đại bằng $23$ (bằng đúng lát cắt cực tiểu $12 + 7 + 4 = 23$).`,
    starterCode: `# Cài đặt thuật toán Dinic (BFS lập đồ thị tầng + DFS đẩy luồng chặn) tính Max Flow
from collections import deque
`,
    solutionCode: `from collections import deque

n, m, source, sink = [int(x) for x in input().split()]
graph = [[] for _ in range(n)]

def add_edge(u, v, cap):
    graph[u].append([v, cap, len(graph[v])])
    graph[v].append([u, 0, len(graph[u]) - 1])

for _ in range(m):
    u, v, cap = [int(x) for x in input().split()]
    add_edge(u, v, cap)

level = [-1] * n

def bfs():
    for i in range(n):
        level[i] = -1
    level[source] = 0
    q = deque([source])
    while q:
        u = q.popleft()
        for v, cap, _ in graph[u]:
            if cap > 0 and level[v] == -1:
                level[v] = level[u] + 1
                q.append(v)
    return level[sink] != -1

def dfs(u, pushed, ptr):
    if pushed == 0 or u == sink:
        return pushed
    while ptr[u] < len(graph[u]):
        edge = graph[u][ptr[u]]
        v, cap, rev = edge
        if cap > 0 and level[v] == level[u] + 1:
            tr = dfs(v, pushed if pushed < cap else cap, ptr)
            if tr > 0:
                edge[1] -= tr
                graph[v][rev][1] += tr
                return tr
        ptr[u] += 1
    return 0

max_flow = 0
INF = 10**18
while bfs():
    ptr = [0] * n
    while True:
        pushed = dfs(source, INF, ptr)
        if pushed == 0:
            break
        max_flow += pushed

print(max_flow)
`,
    hints: [
      'Với mỗi cạnh xuôi (u -> v, sức chứa cap), luôn thêm kèm một cạnh ngược dư (v -> u, sức chứa ban đầu 0) cùng chỉ số trỏ chéo nhau để cho phép hoàn luồng.',
      'Trong Dinic: mỗi pha dùng BFS đánh dấu tầng level[v] từ nguồn; sau đó dùng DFS với con trỏ hiện tại ptr[u] để đẩy tối đa luồng trên đồ thị tầng.',
      'Chú ý xử lý cạnh song song tự nhiên bằng danh sách kề (mỗi cạnh là một đối tượng [v, cap, rev_idx]).',
    ],
    testCases: [
      {
        id: 't1',
        input: '6 10 0 5\n0 1 16\n0 2 13\n1 2 10\n2 1 4\n1 3 12\n3 2 9\n2 4 14\n4 3 7\n3 5 20\n4 5 4',
        expectedOutput: '23',
        isHidden: false,
      },
      { id: 't2', input: '2 2 0 1\n0 1 5\n0 1 7', expectedOutput: '12', isHidden: false, explanation: 'Hai cạnh song song cộng dồn sức chứa' },
      { id: 't3', input: '4 2 0 3\n0 1 10\n2 3 10', expectedOutput: '0', isHidden: true },
      { id: 't4', input: '4 5 0 3\n0 1 10\n0 2 10\n1 2 1\n1 3 10\n2 3 10', expectedOutput: '20', isHidden: true },
    ],
    astRules: { mustUseNodes: ['FunctionDef', 'While'], forbidHardcodedOutput: true },
  },
];