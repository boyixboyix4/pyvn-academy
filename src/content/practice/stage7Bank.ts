import type { PracticeExercise, PracticeStageMeta } from './practiceTypes';

export const STAGE_7_META: PracticeStageMeta = {
  stageId: 7,
  title: 'Chặng 7: Cấu trúc dữ liệu & Thuật toán Vận dụng',
  subtitle: 'Monotonic Stack, Heap, Cây nhị phân, BFS/DFS, Quy hoạch động, Dijkstra, Sắp xếp Tô-pô & Trie',
  moduleIds: ['m12-dsa'],
  difficultyRange: [6, 8],
};

export const STAGE_7_BANK: PracticeExercise[] = [
  // =========================================================================
  // NHÓM 1: BUGFIX PHẢN XẠ (4 BÀI)
  // =========================================================================
  {
    id: 'ar-c7-01',
    stageId: 7,
    moduleIds: ['m12-dsa'],
    order: 1,
    title: 'Bẫy quên đánh dấu visited khi duyệt Đồ thị BFS',
    category: 'bugfix',
    difficulty: 6,
    estimatedMinutes: 6,
    tags: ['bfs', 'graph', 'visited', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Đoạn mã cho sẵn dùng thuật toán tìm kiếm theo chiều rộng (BFS) để tìm số cạnh ít nhất đi từ đỉnh $S$ đến đỉnh $T$ trên đồ thị vô hướng gồm $N$ đỉnh ($0$ đến $N - 1$). Tuy nhiên, chương trình quên đánh dấu các đỉnh đã thăm (\`visited\`) khiến hàng đợi rơi vào vòng lặp vô hạn khi đồ thị có chu trình. Hãy sửa lại cho đúng.

**Đầu vào (Input):**
* Dòng 1: Bốn số nguyên $N, M, S, T$.
* $M$ dòng tiếp theo: Mỗi dòng gồm hai số nguyên $u, v$ biểu thị cạnh vô hướng nối $u$ và $v$.

**Đầu ra (Output):**
* Số cạnh ít nhất từ $S$ đến $T$, hoặc \`-1\` nếu không có đường đi.

**Ràng buộc (Constraints):**
* $1 \\le N \\le 10^4$, $0 \\le M \\le 2 \\times 10^4$
* $0 \\le S, T, u, v < N$

**Sample Test Case:**
* **Input:**
\`\`\`text
4 4 0 3
0 1
1 2
2 0
2 3
\`\`\`
* **Output:** \`2\`
* **Giải thích:** Đường đi ngắn nhất là $0 \\rightarrow 2 \\rightarrow 3$ gồm $2$ cạnh.`,
    starterCode: `# Sửa lỗi thiếu tập visited khiến BFS lặp vô hạn trên đồ thị có chu trình
from collections import deque

n, m, s, t = [int(x) for x in input().split()]
adj = [[] for _ in range(n)]
for _ in range(m):
    u, v = [int(x) for x in input().split()]
    adj[u].append(v)
    adj[v].append(u)

q = deque([(s, 0)])
ans = -1

while q:
    u, dist = q.popleft()
    if u == t:
        ans = dist
        break
    for nxt in adj[u]:
        q.append((nxt, dist + 1))

print(ans)
`,
    solutionCode: `from collections import deque

n, m, s, t = [int(x) for x in input().split()]
adj = [[] for _ in range(n)]
for _ in range(m):
    u, v = [int(x) for x in input().split()]
    adj[u].append(v)
    adj[v].append(u)

q = deque([(s, 0)])
visited = {s}
ans = -1

while q:
    u, dist = q.popleft()
    if u == t:
        ans = dist
        break
    for nxt in adj[u]:
        if nxt not in visited:
            visited.add(nxt)
            q.append((nxt, dist + 1))

print(ans)
`,
    hints: [
      'Khi có chu trình như 0 - 1 - 2 - 0, BFS không đánh dấu visited sẽ đẩy lặp lại các đỉnh mãi mãi nếu không tới được đích.',
      'Khởi tạo visited = {s} ngay từ đầu trước khi vào vòng while.',
      'Đánh dấu visited.add(nxt) NGAY LÚC đẩy nxt vào hàng đợi (tránh đẩy trùng cùng một đỉnh nhiều lần gây chậm).',
    ],
    testCases: [
      { id: 't1', input: '4 4 0 3\n0 1\n1 2\n2 0\n2 3', expectedOutput: '2', isHidden: false },
      { id: 't2', input: '4 3 0 3\n0 1\n1 2\n2 0', expectedOutput: '-1', isHidden: false, explanation: 'Chu trình khép kín, đích không tới được' },
      { id: 't3', input: '3 1 1 1\n0 1', expectedOutput: '0', isHidden: true },
      { id: 't4', input: '5 4 0 4\n0 1\n1 2\n2 3\n3 4', expectedOutput: '4', isHidden: true },
    ],
    astRules: { mustUseNodes: ['While'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c7-02',
    stageId: 7,
    moduleIds: ['m12-dsa'],
    order: 2,
    title: 'Bẫy Max-Heap trong module heapq của Python',
    category: 'bugfix',
    difficulty: 6,
    estimatedMinutes: 5,
    tags: ['heapq', 'priority-queue', 'max-heap', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Đoạn mã mô phỏng hàng đợi ưu tiên thực hiện $Q$ thao tác:
* \`PUSH x\`: Thêm số nguyên $x$ vào hàng đợi.
* \`POP_MAX\`: Lấy ra và in **giá trị lớn nhất** hiện có (nếu hàng đợi rỗng thì in \`EMPTY\`).

Do \`heapq\` trong Python mặc định là **Min-Heap**, đoạn mã hiện tại đang lấy ra số nhỏ nhất. Hãy sửa lại bằng kỹ thuật đổi dấu để mô phỏng Max-Heap chuẩn $O(\\log N)$.

**Đầu vào (Input):**
* Dòng 1: Số nguyên dương $Q$.
* $Q$ dòng tiếp theo: Mỗi dòng là \`PUSH x\` hoặc \`POP_MAX\`.

**Đầu ra (Output):**
* Kết quả của từng lệnh \`POP_MAX\` trên mỗi dòng.

**Ràng buộc (Constraints):**
* $1 \\le Q \\le 10^5$, $-10^9 \\le x \\le 10^9$

**Sample Test Case:**
* **Input:**
\`\`\`text
6
PUSH 10
PUSH 30
PUSH 20
POP_MAX
PUSH 50
POP_MAX
\`\`\`
* **Output:**
\`\`\`text
30
50
\`\`\`
* **Giải thích:** Lần rút đầu lớn nhất là $30$, sau khi thêm $50$ thì lần rút tiếp theo là $50$.`,
    starterCode: `# Sửa lỗi heapq mặc định trả về phần tử nhỏ nhất thay vì lớn nhất
import heapq

q = int(input())
heap = []
for _ in range(q):
    parts = input().split()
    if parts[0] == "PUSH":
        heapq.heappush(heap, int(parts[1]))
    elif parts[0] == "POP_MAX":
        if heap:
            print(heapq.heappop(heap))
        else:
            print("EMPTY")
`,
    solutionCode: `import heapq

q = int(input())
heap = []
for _ in range(q):
    parts = input().split()
    if parts[0] == "PUSH":
        heapq.heappush(heap, -int(parts[1]))
    elif parts[0] == "POP_MAX":
        if heap:
            print(-heapq.heappop(heap))
        else:
            print("EMPTY")
`,
    hints: [
      'Thư viện heapq chuẩn của Python chỉ hỗ trợ Min-Heap (phần tử nhỏ nhất luôn nằm ở đỉnh heap[0]).',
      'Với số học, số lớn nhất sau khi đổi dấu (-x) sẽ trở thành số nhỏ nhất.',
      'Đẩy -int(parts[1]) vào heap và đổi dấu ngược lại -heapq.heappop(heap) khi lấy ra.',
    ],
    testCases: [
      { id: 't1', input: '6\nPUSH 10\nPUSH 30\nPUSH 20\nPOP_MAX\nPUSH 50\nPOP_MAX', expectedOutput: '30\n50', isHidden: false },
      { id: 't2', input: '4\nPUSH -5\nPUSH -2\nPOP_MAX\nPOP_MAX', expectedOutput: '-2\n-5', isHidden: false, explanation: 'Kiểm tra với số âm' },
      { id: 't3', input: '3\nPOP_MAX\nPUSH 7\nPOP_MAX', expectedOutput: 'EMPTY\n7', isHidden: true },
      { id: 't4', input: '5\nPUSH 4\nPUSH 4\nPOP_MAX\nPOP_MAX\nPOP_MAX', expectedOutput: '4\n4\nEMPTY', isHidden: true },
    ],
    astRules: { mustUseNodes: ['Import'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c7-03',
    stageId: 7,
    moduleIds: ['m12-dsa'],
    order: 3,
    title: 'Bẫy khởi tạo bảng Quy hoạch động 2D & ô xuất phát bị chặn',
    category: 'bugfix',
    difficulty: 6,
    estimatedMinutes: 6,
    tags: ['dp', '2d-list', 'grid-paths', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Đoạn mã dùng Quy hoạch động đếm số đường đi từ ô $(0, 0)$ đến ô $(M - 1, N - 1)$ trên lưới $M \\times N$ (chỉ được đi **sang phải** hoặc **xuống dưới**), tránh các ô vật cản đánh dấu \`1\` (\`0\` là ô trống). Tuy nhiên, đoạn mã mắc hai lỗi: khởi tạo bảng DP bằng \`[[0] * n] * m\` (dùng chung tham chiếu hàng) và quên kiểm tra trường hợp ô bắt đầu $(0, 0)$ bị chặn. Hãy sửa lại.

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên dương $M, N$.
* $M$ dòng tiếp theo: Mỗi dòng gồm $N$ số \`0\` hoặc \`1\` cách nhau bởi dấu cách.

**Đầu ra (Output):**
* Một số nguyên duy nhất là tổng số đường đi hợp lệ.

**Ràng buộc (Constraints):**
* $1 \\le M, N \\le 30$

**Sample Test Case:**
* **Input:**
\`\`\`text
3 3
0 0 0
0 1 0
0 0 0
\`\`\`
* **Output:** \`2\`
* **Giải thích:** Ô tâm $(1, 1)$ bị chặn nên chỉ có $2$ đường đi dọc theo hai mép ngoài.`,
    starterCode: `# Sửa lỗi khởi tạo bảng DP bị aliasing và bẫy ô xuất phát (0, 0) là vật cản
m, n = [int(x) for x in input().split()]
grid = [[int(x) for x in input().split()] for _ in range(m)]

dp = [[0] * n] * m
dp[0][0] = 1

for r in range(m):
    for c in range(n):
        if grid[r][c] == 1:
            dp[r][c] = 0
            continue
        if r > 0:
            dp[r][c] += dp[r - 1][c]
        if c > 0:
            dp[r][c] += dp[r][c - 1]

print(dp[m - 1][n - 1])
`,
    solutionCode: `m, n = [int(x) for x in input().split()]
grid = [[int(x) for x in input().split()] for _ in range(m)]

dp = [[0] * n for _ in range(m)]
if grid[0][0] == 0:
    dp[0][0] = 1

for r in range(m):
    for c in range(n):
        if grid[r][c] == 1:
            dp[r][c] = 0
            continue
        if r > 0:
            dp[r][c] += dp[r - 1][c]
        if c > 0:
            dp[r][c] += dp[r][c - 1]

print(dp[m - 1][n - 1])
`,
    hints: [
      'Cách viết [[0] * n] * m tạo ra m hàng trỏ tới cùng 1 danh sách trong RAM nên dp[r][c] += dp[r-1][c] sẽ tự cộng chính nó!',
      'Đổi thành dp = [[0] * n for _ in range(m)] để mỗi hàng độc lập hoàn toàn.',
      'Kiểm tra if grid[0][0] == 0: trước khi đặt trạng thái cơ sở dp[0][0] = 1.',
    ],
    testCases: [
      { id: 't1', input: '3 3\n0 0 0\n0 1 0\n0 0 0', expectedOutput: '2', isHidden: false },
      { id: 't2', input: '2 2\n1 0\n0 0', expectedOutput: '0', isHidden: false, explanation: 'Ô xuất phát bị chặn' },
      { id: 't3', input: '2 3\n0 0 0\n0 0 0', expectedOutput: '3', isHidden: true },
      { id: 't4', input: '2 2\n0 1\n1 0', expectedOutput: '0', isHidden: true },
    ],
    astRules: { mustUseNodes: ['ListComp'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c7-04',
    stageId: 7,
    moduleIds: ['m12-dsa'],
    order: 4,
    title: 'Bẫy dùng BFS thường thay cho Dijkstra trên đồ thị có trọng số',
    category: 'bugfix',
    difficulty: 7,
    estimatedMinutes: 7,
    tags: ['dijkstra', 'bfs', 'shortest-path', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Cho đồ thị có hướng có trọng số không âm gồm $N$ đỉnh ($0$ đến $N - 1$). Đoạn mã cần tìm chi phí đường đi ngắn nhất từ đỉnh $0$ đến đỉnh $N - 1$. Tuy nhiên, tác giả lại dùng BFS với \`deque\` và dừng ngay lần đầu chạm tới đích (chỉ tối ưu theo **số cạnh**, sai khi cạnh có trọng số khác nhau). Hãy sửa lại sang thuật toán **Dijkstra** dùng \`heapq\`.

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên $N, M$.
* $M$ dòng tiếp theo: Mỗi dòng gồm $u, v, w$ (cạnh có hướng từ $u$ tới $v$ với chi phí $w \\ge 0$).

**Đầu ra (Output):**
* Chi phí nhỏ nhất từ $0$ đến $N - 1$, hoặc \`-1\` nếu không tới được.

**Ràng buộc (Constraints):**
* $2 \\le N \\le 10^4$, $0 \\le M \\le 5 \\times 10^4$, $0 \\le w \\le 10^6$

**Sample Test Case:**
* **Input:**
\`\`\`text
4 4
0 3 10
0 1 2
1 2 2
2 3 2
\`\`\`
* **Output:** \`6\`
* **Giải thích:** Đi thẳng $0 \\rightarrow 3$ tốn $10$, nhưng đi vòng $0 \\rightarrow 1 \\rightarrow 2 \\rightarrow 3$ chỉ tốn $2 + 2 + 2 = 6$.`,
    starterCode: `# Thay BFS bằng Dijkstra dùng heapq để tìm đường đi ngắn nhất trên đồ thị có trọng số
from collections import deque

n, m = [int(x) for x in input().split()]
adj = [[] for _ in range(n)]
for _ in range(m):
    u, v, w = [int(x) for x in input().split()]
    adj[u].append((v, w))

q = deque([(0, 0)])
visited = {0}
ans = -1

while q:
    u, d = q.popleft()
    if u == n - 1:
        ans = d
        break
    for v, w in adj[u]:
        if v not in visited:
            visited.add(v)
            q.append((v, d + w))

print(ans)
`,
    solutionCode: `import heapq

n, m = [int(x) for x in input().split()]
adj = [[] for _ in range(n)]
for _ in range(m):
    u, v, w = [int(x) for x in input().split()]
    adj[u].append((v, w))

INF = 10**18
dist = [INF] * n
dist[0] = 0
pq = [(0, 0)]

while pq:
    d, u = heapq.heappop(pq)
    if d > dist[u]:
        continue
    if u == n - 1:
        break
    for v, w in adj[u]:
        nd = d + w
        if nd < dist[v]:
            dist[v] = nd
            heapq.heappush(pq, (nd, v))

print(dist[n - 1] if dist[n - 1] < INF else -1)
`,
    hints: [
      'Trong đồ thị có trọng số, đường nhiều cạnh hơn vẫn có thể có tổng chi phí nhỏ hơn đường 1 cạnh.',
      'Dùng hàng đợi ưu tiên heapq lưu cặp (chi_phi_hien_tai, dinh) để luôn mở rộng đỉnh có tổng chi phí nhỏ nhất trước.',
      'Nhớ thêm dòng kiểm tra if d > dist[u]: continue để bỏ qua các trạng thái cũ đã lỗi thời trong heap.',
    ],
    testCases: [
      { id: 't1', input: '4 4\n0 3 10\n0 1 2\n1 2 2\n2 3 2', expectedOutput: '6', isHidden: false },
      { id: 't2', input: '3 3\n0 2 20\n0 1 5\n1 2 3', expectedOutput: '8', isHidden: false },
      { id: 't3', input: '3 1\n0 1 4', expectedOutput: '-1', isHidden: true },
      { id: 't4', input: '3 3\n0 1 0\n1 2 0\n0 2 5', expectedOutput: '0', isHidden: true },
    ],
    astRules: { mustUseNodes: ['Import', 'While'], forbidHardcodedOutput: true },
  },

  // =========================================================================
  // NHÓM 2: LUYỆN ĐỀ CHUẨN LEETCODE (8 BÀI)
  // =========================================================================
  {
    id: 'ar-c7-05',
    stageId: 7,
    moduleIds: ['m12-dsa'],
    order: 5,
    title: 'Ngăn xếp đơn điệu: Phần tử lớn hơn kế tiếp',
    category: 'leetcode',
    difficulty: 6,
    estimatedMinutes: 10,
    tags: ['monotonic-stack', 'stack', 'optimization'],
    statementMarkdown: `**Mô tả bài toán:**
Cho mảng gồm $N$ số nguyên $A_0, A_1, \\dots, A_{N-1}$. Với mỗi vị trí $i$, hãy tìm **giá trị của phần tử đầu tiên đứng bên phải $i$ mà lớn hơn hẳn $A_i$** (nếu không tồn tại thì ghi \`-1\`). Yêu cầu đạt độ phức tạp $O(N)$ bằng **Ngăn xếp đơn điệu (Monotonic Stack)**.

**Đầu vào (Input):**
* Dòng 1: Số nguyên dương $N$.
* Dòng 2: $N$ số nguyên cách nhau bởi dấu cách.

**Đầu ra (Output):**
* Một dòng gồm $N$ số nguyên là kết quả tương ứng cho từng vị trí, cách nhau bởi dấu cách.

**Ràng buộc (Constraints):**
* $1 \\le N \\le 10^5$
* $-10^9 \\le A_i \\le 10^9$

**Sample Test Case:**
* **Input:**
\`\`\`text
5
2 1 2 4 3
\`\`\`
* **Output:** \`4 2 4 -1 -1\`
* **Giải thích:** Bên phải $2$ là $4$; bên phải $1$ là $2$; bên phải $2$ là $4$; hai số cuối $4$ và $3$ không có số nào lớn hơn ở bên phải.`,
    starterCode: `# Dùng Ngăn xếp đơn điệu (Monotonic Stack) tìm phần tử lớn hơn kế tiếp trong O(N)
`,
    solutionCode: `n = int(input())
nums = [int(x) for x in input().split()]
ans = [-1] * n
stack = []

for i, val in enumerate(nums):
    while stack and nums[stack[-1]] < val:
        idx = stack.pop()
        ans[idx] = val
    stack.append(i)

print(" ".join(str(x) for x in ans))
`,
    hints: [
      'Duyệt từ trái sang phải, dùng ngăn xếp stack lưu CHỈ SỐ của các phần tử chưa tìm được số lớn hơn ở bên phải.',
      'Khi gặp phần tử mới val lớn hơn phần tử ở đỉnh ngăn xếp (nums[stack[-1]] < val), pop chỉ số đó ra và gán ans[idx] = val.',
      'Mỗi phần tử chỉ được đẩy vào và rút ra khỏi ngăn xếp tối đa 1 lần, đảm bảo tổng độ phức tạp O(N).',
    ],
    testCases: [
      { id: 't1', input: '5\n2 1 2 4 3', expectedOutput: '4 2 4 -1 -1', isHidden: false },
      { id: 't2', input: '4\n5 4 3 2', expectedOutput: '-1 -1 -1 -1', isHidden: false },
      { id: 't3', input: '4\n1 2 3 4', expectedOutput: '2 3 4 -1', isHidden: true },
      { id: 't4', input: '1\n10', expectedOutput: '-1', isHidden: true },
      { id: 't5', input: '5\n3 3 3 5 3', expectedOutput: '5 5 5 -1 -1', isHidden: true },
    ],
    astRules: { mustUseNodes: ['While'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c7-06',
    stageId: 7,
    moduleIds: ['m12-dsa'],
    order: 6,
    title: 'Hàng đợi ưu tiên: Top K phần tử xuất hiện nhiều nhất',
    category: 'leetcode',
    difficulty: 6,
    estimatedMinutes: 8,
    tags: ['heapq', 'counter', 'top-k'],
    statementMarkdown: `**Mô tả bài toán:**
Cho mảng gồm $N$ số nguyên và số nguyên dương $K$. Hãy dùng \`collections.Counter\` kết hợp \`heapq\` để tìm **$K$ giá trị xuất hiện nhiều lần nhất** trong mảng.

Quy tắc sắp xếp đầu ra: tần suất **giảm dần**; nếu hai số có cùng tần suất thì số có **giá trị nhỏ hơn** xếp trước.

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên dương $N$ và $K$.
* Dòng 2: $N$ số nguyên cách nhau bởi dấu cách.

**Đầu ra (Output):**
* Một dòng gồm $K$ số nguyên kết quả cách nhau bởi dấu cách.

**Ràng buộc (Constraints):**
* $1 \\le N \\le 10^5$, $1 \\le K \\le \\text{số giá trị phân biệt}$

**Sample Test Case:**
* **Input:**
\`\`\`text
7 2
1 1 1 2 2 3 3
\`\`\`
* **Output:** \`1 2\`
* **Giải thích:** Số $1$ xuất hiện $3$ lần; số $2$ và $3$ cùng xuất hiện $2$ lần nhưng $2 < 3$ nên chọn $1$ và $2$.`,
    starterCode: `# Dùng Counter kết hợp heapq.nsmallest tìm Top K phần tử xuất hiện nhiều nhất
from collections import Counter
import heapq
`,
    solutionCode: `from collections import Counter
import heapq

n, k = [int(x) for x in input().split()]
nums = [int(x) for x in input().split()]

freq = Counter(nums)
top_k = heapq.nsmallest(k, freq.items(), key=lambda item: (-item[1], item[0]))
print(" ".join(str(val) for val, _ in top_k))
`,
    hints: [
      'Dùng Counter(nums) để đếm tần suất mọi số nguyên trong O(N).',
      'heapq.nsmallest(k, freq.items(), key=lambda item: (-item[1], item[0])) duy trì heap kích thước K đạt O(N log K).',
      'Khóa (-tan_suat, gia_tri) tự động ưu tiên tần suất cao hơn và phá hòa bằng giá trị nhỏ hơn.',
    ],
    testCases: [
      { id: 't1', input: '7 2\n1 1 1 2 2 3 3', expectedOutput: '1 2', isHidden: false },
      { id: 't2', input: '6 3\n5 5 4 4 3 3', expectedOutput: '3 4 5', isHidden: false },
      { id: 't3', input: '5 1\n-1 -1 2 2 2', expectedOutput: '2', isHidden: true },
      { id: 't4', input: '6 2\n10 20 10 30 20 10', expectedOutput: '10 20', isHidden: true },
    ],
    astRules: { mustUseNodes: ['Import'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c7-07',
    stageId: 7,
    moduleIds: ['m12-dsa'],
    order: 7,
    title: 'Cây nhị phân: Chiều cao & Duyệt theo từng tầng (Level-Order)',
    category: 'leetcode',
    difficulty: 6,
    estimatedMinutes: 10,
    tags: ['binary-tree', 'bfs', 'deque'],
    statementMarkdown: `**Mô tả bài toán:**
Cho một cây nhị phân được mô tả theo thứ tự từng tầng chuẩn LeetCode (các nút ngăn cách bởi dấu cách, nút rỗng ghi là \`null\`). Hãy dựng lại cây nhị phân trong bộ nhớ, sau đó dùng \`collections.deque\` để:
1. Tính chiều cao của cây (số tầng; cây rỗng có chiều cao $0$).
2. In các giá trị trên từng tầng từ trên xuống dưới, từ trái sang phải.

**Đầu vào (Input):**
* Một dòng chứa các mã nút (số nguyên hoặc \`null\`) cách nhau bởi dấu cách.

**Đầu ra (Output):**
* Dòng 1: Chiều cao của cây.
* Các dòng tiếp theo: Giá trị các nút trên mỗi tầng cách nhau bởi dấu cách (nếu cây rỗng thì in \`EMPTY\`).

**Ràng buộc (Constraints):**
* Số nút của cây từ $0$ đến $10^4$.

**Sample Test Case:**
* **Input:** \`3 9 20 null null 15 7\`
* **Output:**
\`\`\`text
3
3
9 20
15 7
\`\`\`
* **Giải thích:** Cây có $3$ tầng: gốc \`3\`, tầng 2 gồm \`9, 20\`, tầng 3 gồm \`15, 7\`.`,
    starterCode: `# Dựng cây nhị phân từ chuỗi level-order rồi duyệt từng tầng bằng deque
from collections import deque
`,
    solutionCode: `from collections import deque

class TreeNode:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None

tokens = input().split()
if not tokens or tokens[0] == "null":
    print(0)
    print("EMPTY")
else:
    root = TreeNode(tokens[0])
    build_q = deque([root])
    idx = 1
    while build_q and idx < len(tokens):
        node = build_q.popleft()
        if tokens[idx] != "null":
            node.left = TreeNode(tokens[idx])
            build_q.append(node.left)
        idx += 1
        if idx < len(tokens) and tokens[idx] != "null":
            node.right = TreeNode(tokens[idx])
            build_q.append(node.right)
        idx += 1

    levels = []
    q = deque([root])
    while q:
        size = len(q)
        cur_level = []
        for _ in range(size):
            node = q.popleft()
            cur_level.append(node.val)
            if node.left:
                q.append(node.left)
            if node.right:
                q.append(node.right)
        levels.append(cur_level)

    print(len(levels))
    for lvl in levels:
        print(" ".join(lvl))
`,
    hints: [
      'Khi dựng cây bằng deque: lấy từng nút cha ra, gán lần lượt token tiếp theo cho node.left và node.right (nếu khác "null") rồi đẩy con vào hàng đợi.',
      'Khi duyệt từng tầng: ghi nhận size = len(q) ở đầu mỗi vòng while để biết chính xác số nút thuộc tầng hiện tại.',
      'Tổng số tầng thu được chính là chiều cao của cây nhị phân.',
    ],
    testCases: [
      { id: 't1', input: '3 9 20 null null 15 7', expectedOutput: '3\n3\n9 20\n15 7', isHidden: false },
      { id: 't2', input: 'null', expectedOutput: '0\nEMPTY', isHidden: false },
      { id: 't3', input: '1', expectedOutput: '1\n1', isHidden: true },
      { id: 't4', input: '1 2 null 3 null 4', expectedOutput: '4\n1\n2\n3\n4', isHidden: true, explanation: 'Cây lệch trái hoàn toàn' },
    ],
    astRules: { mustUseNodes: ['ClassDef', 'While'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c7-08',
    stageId: 7,
    moduleIds: ['m12-dsa'],
    order: 8,
    title: 'Đường đi ngắn nhất của Robot trong Mê cung',
    category: 'leetcode',
    difficulty: 7,
    estimatedMinutes: 10,
    tags: ['bfs', 'grid', 'shortest-path'],
    statementMarkdown: `**Mô tả bài toán:**
Cho một bản đồ mê cung kích thước $R \\times C$ gồm các ký tự:
* \`S\`: Vị trí xuất phát của Robot (đúng $1$ ô).
* \`E\`: Vị trí đích (đúng $1$ ô).
* \`.\`: Ô trống đi qua được.
* \`#\`: Tường chắn không thể đi qua.

Mỗi bước Robot chỉ đi được sang $4$ ô kề cạnh (lên, xuống, trái, phải). Hãy tìm số bước ít nhất để đi từ \`S\` tới \`E\`, hoặc in \`-1\` nếu không có đường đi.

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên dương $R, C$.
* $R$ dòng tiếp theo: Mỗi dòng là một chuỗi gồm $C$ ký tự mô tả mê cung.

**Đầu ra (Output):**
* Một số nguyên duy nhất là số bước ít nhất (hoặc \`-1\`).

**Ràng buộc (Constraints):**
* $1 \\le R, C \\le 300$

**Sample Test Case:**
* **Input:**
\`\`\`text
4 4
S..#
.#..
.#.#
...E
\`\`\`
* **Output:** \`6\`
* **Giải thích:** Robot cần tối thiểu $6$ bước di chuyển từ góc trên trái đến góc dưới phải.`,
    starterCode: `# Dùng BFS trên lưới 2D tìm số bước ngắn nhất từ S đến E
from collections import deque
`,
    solutionCode: `from collections import deque

r, c = [int(x) for x in input().split()]
grid = [input().strip() for _ in range(r)]

sr = sc = er = ec = 0
for i in range(r):
    for j in range(c):
        if grid[i][j] == "S":
            sr, sc = i, j
        elif grid[i][j] == "E":
            er, ec = i, j

dist = [[-1] * c for _ in range(r)]
dist[sr][sc] = 0
q = deque([(sr, sc)])
dirs = [(-1, 0), (1, 0), (0, -1), (0, 1)]

while q:
    cr, cc = q.popleft()
    if cr == er and cc == ec:
        break
    for dr, dc in dirs:
        nr, nc = cr + dr, cc + dc
        if 0 <= nr < r and 0 <= nc < c and grid[nr][nc] != "#" and dist[nr][nc] == -1:
            dist[nr][nc] = dist[cr][cc] + 1
            q.append((nr, nc))

print(dist[er][ec])
`,
    hints: [
      'Dùng mảng khoảng cách dist = [[-1] * c for _ in range(r)] vừa để lưu số bước vừa thay thế luôn mảng visited.',
      'Duyệt 4 hướng di chuyển bằng danh sách cặp độ lệch [(-1, 0), (1, 0), (0, -1), (0, 1)].',
      'Kiểm tra đủ 3 điều kiện trước khi đi sang (nr, nc): nằm trong biên lưới, không phải tường "#", và chưa thăm (dist[nr][nc] == -1).',
    ],
    testCases: [
      { id: 't1', input: '4 4\nS..#\n.#..\n.#.#\n...E', expectedOutput: '6', isHidden: false },
      { id: 't2', input: '2 2\nS#\n#E', expectedOutput: '-1', isHidden: false },
      { id: 't3', input: '1 2\nSE', expectedOutput: '1', isHidden: true },
      { id: 't4', input: '3 3\nS.#\n.#.\n..E', expectedOutput: '4', isHidden: true },
    ],
    astRules: { mustUseNodes: ['While'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c7-09',
    stageId: 7,
    moduleIds: ['m12-dsa'],
    order: 9,
    title: 'Đếm số hòn đảo trên bản đồ lưới',
    category: 'leetcode',
    difficulty: 7,
    estimatedMinutes: 10,
    tags: ['bfs', 'dfs', 'connected-components', 'grid'],
    statementMarkdown: `**Mô tả bài toán:**
Cho bản đồ lưới $R \\times C$ gồm ký tự \`1\` (đất liền) và \`0\` (mặt nước). Một **hòn đảo** là tập hợp các ô đất liền kết nối với nhau theo $4$ hướng ngang/dọc. Hãy đếm tổng số hòn đảo trên bản đồ (dùng BFS/DFS không đệ quy để không bao giờ bị tràn ngăn xếp đệ quy khi lưới lớn).

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên dương $R, C$.
* $R$ dòng tiếp theo: Mỗi dòng là chuỗi $C$ ký tự \`0\` hoặc \`1\`.

**Đầu ra (Output):**
* Một số nguyên duy nhất là số lượng hòn đảo.

**Ràng buộc (Constraints):**
* $1 \\le R, C \\le 300$

**Sample Test Case:**
* **Input:**
\`\`\`text
4 5
11000
11000
00100
00011
\`\`\`
* **Output:** \`3\`
* **Giải thích:** Các ô chéo nhau không nối thành cùng một đảo, nên bản đồ có đúng $3$ hòn đảo tách biệt.`,
    starterCode: `# Đếm số hòn đảo trên lưới 0/1 bằng BFS hoặc DFS không đệ quy
from collections import deque
`,
    solutionCode: `from collections import deque

r, c = [int(x) for x in input().split()]
grid = [list(input().strip()) for _ in range(r)]

dirs = [(-1, 0), (1, 0), (0, -1), (0, 1)]
islands = 0

for i in range(r):
    for j in range(c):
        if grid[i][j] == "1":
            islands += 1
            grid[i][j] = "0"
            q = deque([(i, j)])
            while q:
                cr, cc = q.popleft()
                for dr, dc in dirs:
                    nr, nc = cr + dr, cc + dc
                    if 0 <= nr < r and 0 <= nc < c and grid[nr][nc] == "1":
                        grid[nr][nc] = "0"
                        q.append((nr, nc))

print(islands)
`,
    hints: [
      'Mỗi khi gặp một ô đất liền "1" chưa thăm, tăng biến đếm islands lên 1 và loang toàn bộ hòn đảo chứa ô đó.',
      'Chuyển trực tiếp các ô đất liền đã thăm thành "0" để tiết kiệm bộ nhớ thay vì tạo thêm mảng visited riêng.',
      'Dùng deque hoặc list làm stack thay cho đệ quy để tránh RecursionError trên lưới 300x300 toàn đất liền.',
    ],
    testCases: [
      { id: 't1', input: '4 5\n11000\n11000\n00100\n00011', expectedOutput: '3', isHidden: false },
      { id: 't2', input: '2 2\n00\n00', expectedOutput: '0', isHidden: false },
      { id: 't3', input: '2 2\n11\n11', expectedOutput: '1', isHidden: true },
      { id: 't4', input: '3 3\n101\n010\n101', expectedOutput: '5', isHidden: true, explanation: 'Các ô nối chéo không tính là chung đảo' },
    ],
    astRules: { mustUseNodes: ['While'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c7-10',
    stageId: 7,
    moduleIds: ['m12-dsa'],
    order: 10,
    title: 'Quy hoạch động 1D: Đổi tiền xu ít đồng nhất (Coin Change)',
    category: 'leetcode',
    difficulty: 7,
    estimatedMinutes: 10,
    tags: ['dp', 'coin-change', 'optimization'],
    statementMarkdown: `**Mô tả bài toán:**
Cho $N$ loại mệnh giá xu tùy ý (mỗi loại có số lượng không giới hạn) và tổng số tiền cần đổi $S$. Khác với bài ATM tham lam ở Chặng 1, với bộ mệnh giá bất kỳ (ví dụ \`[1, 3, 4]\` và $S = 6$), cách tham lam chọn xu lớn nhất sẽ cho kết quả sai ($4+1+1 = 3$ xu thay vì $3+3 = 2$ xu). Hãy dùng **Quy hoạch động 1D** tìm số đồng xu ít nhất tạo thành đúng $S$, hoặc in \`-1\` nếu không thể đổi.

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên $N$ và $S$.
* Dòng 2: $N$ số nguyên dương là các mệnh giá xu.

**Đầu ra (Output):**
* Số lượng xu ít nhất, hoặc \`-1\`.

**Ràng buộc (Constraints):**
* $1 \\le N \\le 100$, $0 \\le S \\le 10^4$

**Sample Test Case:**
* **Input:**
\`\`\`text
3 6
1 3 4
\`\`\`
* **Output:** \`2\`
* **Giải thích:** Dùng $2$ đồng mệnh giá $3$ ($3 + 3 = 6$), ít hơn cách tham lam $4 + 1 + 1$.`,
    starterCode: `# Giải bài toán Đổi tiền xu (Coin Change) bằng Quy hoạch động 1D
`,
    solutionCode: `n, amount = [int(x) for x in input().split()]
coins = [int(x) for x in input().split()]

INF = amount + 1
dp = [INF] * (amount + 1)
dp[0] = 0

for s in range(1, amount + 1):
    for c in coins:
        if c <= s and dp[s - c] + 1 < dp[s]:
            dp[s] = dp[s - c] + 1

print(dp[amount] if dp[amount] <= amount else -1)
`,
    hints: [
      'Đặt dp[s] là số đồng xu ít nhất để tạo ra tổng đúng bằng s; trạng thái cơ sở là dp[0] = 0.',
      'Công thức chuyển trạng thái: với mỗi mệnh giá c <= s, dp[s] = min(dp[s], dp[s - c] + 1).',
      'Khởi tạo các giá trị chưa tới được bằng INF = amount + 1; cuối cùng nếu dp[amount] > amount thì in -1.',
    ],
    testCases: [
      { id: 't1', input: '3 6\n1 3 4', expectedOutput: '2', isHidden: false, explanation: 'Bẫy thuật toán tham lam' },
      { id: 't2', input: '1 3\n2', expectedOutput: '-1', isHidden: false },
      { id: 't3', input: '3 0\n1 2 5', expectedOutput: '0', isHidden: true },
      { id: 't4', input: '3 11\n1 2 5', expectedOutput: '3', isHidden: true },
      { id: 't5', input: '4 15\n2 4 6 8', expectedOutput: '-1', isHidden: true },
    ],
    astRules: { mustUseNodes: ['For'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c7-11',
    stageId: 7,
    moduleIds: ['m12-dsa'],
    order: 11,
    title: 'Quy hoạch động 1D: Dãy con tăng dài nhất (LIS O(N log N))',
    category: 'leetcode',
    difficulty: 7,
    estimatedMinutes: 12,
    tags: ['lis', 'dp', 'binary-search', 'bisect'],
    statementMarkdown: `**Mô tả bài toán:**
Cho mảng gồm $N$ số nguyên. Một **dãy con (subsequence)** thu được bằng cách xóa đi một số (hoặc không xóa) phần tử mà vẫn giữ nguyên thứ tự tương đối của các phần tử còn lại. Hãy tìm độ dài của **dãy con tăng ngặt** ($a_{i_1} < a_{i_2} < \\dots < a_{i_k}$) dài nhất trong thời gian $O(N \\log N)$.

**Đầu vào (Input):**
* Dòng 1: Số nguyên dương $N$.
* Dòng 2: $N$ số nguyên cách nhau bởi dấu cách.

**Đầu ra (Output):**
* Một số nguyên duy nhất là độ dài dãy con tăng ngặt dài nhất.

**Ràng buộc (Constraints):**
* $1 \\le N \\le 10^5$, $-10^9 \\le A_i \\le 10^9$

**Sample Test Case:**
* **Input:**
\`\`\`text
8
10 9 2 5 3 7 101 18
\`\`\`
* **Output:** \`4\`
* **Giải thích:** Dãy con tăng ngặt dài nhất là \`[2, 3, 7, 101]\` (hoặc \`[2, 3, 7, 18]\`), có độ dài $4$.`,
    starterCode: `# Tìm độ dài dãy con tăng ngặt dài nhất (LIS) trong O(N log N) bằng bisect_left
from bisect import bisect_left
`,
    solutionCode: `from bisect import bisect_left

n = int(input())
nums = [int(x) for x in input().split()]

tails = []
for x in nums:
    pos = bisect_left(tails, x)
    if pos == len(tails):
        tails.append(x)
    else:
        tails[pos] = x

print(len(tails))
`,
    hints: [
      'Duy trì mảng tăng dần tails, trong đó tails[k] là phần tử kết thúc NHỎ NHẤT có thể của một dãy con tăng dài k + 1.',
      'Với mỗi số x mới, dùng bisect_left(tails, x) (không phải bisect_right vì cần tăng ngặt) để tìm vị trí đầu tiên >= x.',
      'Nếu pos == len(tails) thì mở rộng dãy tăng thêm 1; ngược lại thay tails[pos] = x để giữ đuôi nhỏ nhất.',
    ],
    testCases: [
      { id: 't1', input: '8\n10 9 2 5 3 7 101 18', expectedOutput: '4', isHidden: false },
      { id: 't2', input: '5\n7 7 7 7 7', expectedOutput: '1', isHidden: false, explanation: 'Tăng ngặt nên các số bằng nhau chỉ lấy 1' },
      { id: 't3', input: '6\n0 1 0 3 2 3', expectedOutput: '4', isHidden: true },
      { id: 't4', input: '4\n5 4 3 2', expectedOutput: '1', isHidden: true },
      { id: 't5', input: '1\n-100', expectedOutput: '1', isHidden: true },
    ],
    astRules: { mustUseNodes: ['For'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c7-12',
    stageId: 7,
    moduleIds: ['m12-dsa'],
    order: 12,
    title: 'Quy hoạch động: Bài toán Cái túi 0/1 (Knapsack tối ưu bộ nhớ)',
    category: 'leetcode',
    difficulty: 7,
    estimatedMinutes: 12,
    tags: ['dp', 'knapsack', 'space-optimization'],
    statementMarkdown: `**Mô tả bài toán:**
Có $N$ món đồ, món thứ $i$ có trọng lượng $w_i$ và giá trị $v_i$. Bạn có một chiếc ba lô chịu được tải trọng tối đa $W$. Mỗi món chỉ được chọn tối đa **$1$ lần** (chọn hoặc không chọn). Hãy tìm tổng giá trị lớn nhất có thể mang theo bằng Quy hoạch động (khuyến khích tối ưu mảng DP từ 2 chiều xuống 1 chiều $O(W)$).

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên $N$ và $W$.
* $N$ dòng tiếp theo: Mỗi dòng gồm hai số nguyên dương $w_i$ và $v_i$.

**Đầu ra (Output):**
* Một số nguyên duy nhất là tổng giá trị lớn nhất đạt được.

**Ràng buộc (Constraints):**
* $1 \\le N \\le 200$, $0 \\le W \\le 10^4$, $1 \\le w_i, v_i \\le 10^6$

**Sample Test Case:**
* **Input:**
\`\`\`text
3 50
10 60
20 100
30 120
\`\`\`
* **Output:** \`220\`
* **Giải thích:** Chọn món 2 ($20, 100$) và món 3 ($30, 120$) đạt tổng khối lượng $50$ và giá trị lớn nhất $220$.`,
    starterCode: `# Giải bài toán Cái túi 0/1 (0/1 Knapsack) với mảng DP 1 chiều O(W)
`,
    solutionCode: `n, capacity = [int(x) for x in input().split()]
dp = [0] * (capacity + 1)

for _ in range(n):
    w, v = [int(x) for x in input().split()]
    for cap in range(capacity, w - 1, -1):
        cand = dp[cap - w] + v
        if cand > dp[cap]:
            dp[cap] = cand

print(dp[capacity])
`,
    hints: [
      'Đặt dp[cap] là tổng giá trị lớn nhất đạt được với sức chứa tối đa cap.',
      'Điểm sống còn khi nén mảng DP 2D xuống 1D: vòng lặp sức chứa cap BẮT BUỘC phải duyệt NGƯỢC từ capacity về w.',
      'Nếu duyệt xuôi từ w lên capacity, cùng một món đồ sẽ bị chọn lặp lại nhiều lần (biến thành Knapsack vô hạn!).',
    ],
    testCases: [
      { id: 't1', input: '3 50\n10 60\n20 100\n30 120', expectedOutput: '220', isHidden: false },
      { id: 't2', input: '4 7\n1 1\n3 4\n4 5\n5 7', expectedOutput: '9', isHidden: false },
      { id: 't3', input: '2 5\n6 10\n7 20', expectedOutput: '0', isHidden: true },
      { id: 't4', input: '3 0\n1 10\n2 20\n3 30', expectedOutput: '0', isHidden: true },
    ],
    astRules: { mustUseNodes: ['For'], forbidHardcodedOutput: true },
  },

  // =========================================================================
  // NHÓM 3: TỔNG HỢP THUẬT TOÁN VẬN DỤNG (4 BÀI)
  // =========================================================================
  {
    id: 'ar-c7-13',
    stageId: 7,
    moduleIds: ['m12-dsa'],
    order: 13,
    title: 'Quy hoạch động trên chuỗi: Chuỗi con chung dài nhất (LCS) & Truy vết',
    category: 'synthesis',
    difficulty: 8,
    estimatedMinutes: 14,
    tags: ['dp', 'lcs', 'string', 'backtracking'],
    statementMarkdown: `**Mô tả bài toán:**
Cho hai chuỗi $S$ và $T$. Hãy tìm độ dài của **chuỗi con chung dài nhất (Longest Common Subsequence)** giữa $S$ và $T$, đồng thời **truy vết ngược** bảng Quy hoạch động để in ra chính chuỗi con chung đó (trong các bộ kiểm thử, chuỗi con chung dài nhất là duy nhất).

**Đầu vào (Input):**
* Dòng 1: Chuỗi $S$.
* Dòng 2: Chuỗi $T$.

**Đầu ra (Output):**
* Dòng 1: Độ dài LCS.
* Dòng 2: Chuỗi LCS tìm được (nếu độ dài bằng $0$ thì in \`NONE\`).

**Ràng buộc (Constraints):**
* $1 \\le \\vert S \\vert, \\vert T \\vert \\le 500$

**Sample Test Case:**
* **Input:**
\`\`\`text
AGGTAB
GXTXAYB
\`\`\`
* **Output:**
\`\`\`text
4
GTAB
\`\`\`
* **Giải thích:** Chuỗi con chung dài nhất giữa \`AGGTAB\` và \`GXTXAYB\` là \`GTAB\` gồm $4$ ký tự.`,
    starterCode: `# Lập bảng DP 2D tìm độ dài LCS và truy vết ngược để khôi phục chuỗi con chung
`,
    solutionCode: `s = input().strip()
t = input().strip()
n, m = len(s), len(t)

dp = [[0] * (m + 1) for _ in range(n + 1)]
for i in range(1, n + 1):
    si = s[i - 1]
    row = dp[i]
    prev_row = dp[i - 1]
    for j in range(1, m + 1):
        if si == t[j - 1]:
            row[j] = prev_row[j - 1] + 1
        else:
            row[j] = prev_row[j] if prev_row[j] >= row[j - 1] else row[j - 1]

length = dp[n][m]
print(length)
if length == 0:
    print("NONE")
else:
    res = []
    i, j = n, m
    while i > 0 and j > 0:
        if s[i - 1] == t[j - 1]:
            res.append(s[i - 1])
            i -= 1
            j -= 1
        elif dp[i - 1][j] >= dp[i][j - 1]:
            i -= 1
        else:
            j -= 1
    res.reverse()
    print("".join(res))
`,
    hints: [
      'Đặt dp[i][j] là độ dài LCS của tiền tố s[:i] và t[:j]. Nếu s[i-1] == t[j-1] thì dp[i][j] = dp[i-1][j-1] + 1; ngược lại bằng max(dp[i-1][j], dp[i][j-1]).',
      'Để truy vết: bắt đầu từ (i, j) = (n, m); nếu hai ký tự khớp thì lưu ký tự và lùi chéo (i-1, j-1); ngược lại đi về phía ô có giá trị dp lớn hơn.',
      'Vì truy vết đi từ cuối về đầu chuỗi, đừng quên đảo ngược danh sách ký tự trước khi ghép kết quả.',
    ],
    testCases: [
      { id: 't1', input: 'AGGTAB\nGXTXAYB', expectedOutput: '4\nGTAB', isHidden: false },
      { id: 't2', input: 'ace\nabcde', expectedOutput: '3\nace', isHidden: false },
      { id: 't3', input: 'abc\ndef', expectedOutput: '0\nNONE', isHidden: true },
      { id: 't4', input: 'PYTHON\nPYVN_PYTHON', expectedOutput: '6\nPYTHON', isHidden: true },
      { id: 't5', input: 'AXBYCZ\nMABCDZ', expectedOutput: '4\nABCZ', isHidden: true },
    ],
    astRules: { mustUseNodes: ['For', 'While'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c7-14',
    stageId: 7,
    moduleIds: ['m12-dsa'],
    order: 14,
    title: 'Thuật toán Dijkstra tìm đường giao hàng ngắn nhất tới mọi trạm',
    category: 'synthesis',
    difficulty: 8,
    estimatedMinutes: 12,
    tags: ['dijkstra', 'heapq', 'graph'],
    statementMarkdown: `**Mô tả bài toán:**
Cho mạng lưới giao thông có hướng gồm $N$ trạm ($0$ đến $N - 1$) và $M$ tuyến đường có chi phí không âm. Từ kho trung tâm $S$, hãy cài đặt thuật toán **Dijkstra** với độ phức tạp $O((N + M) \\log N)$ để tính chi phí nhỏ nhất đến **tất cả** $N$ trạm.

**Đầu vào (Input):**
* Dòng 1: Ba số nguyên $N, M, S$.
* $M$ dòng tiếp theo: Mỗi dòng gồm $u, v, w$ biểu thị tuyến từ $u$ đến $v$ có chi phí $w \\ge 0$.

**Đầu ra (Output):**
* Một dòng gồm $N$ số nguyên là chi phí nhỏ nhất từ $S$ đến từng trạm $0, 1, \\dots, N - 1$ (trạm không tới được ghi \`-1\`).

**Ràng buộc (Constraints):**
* $1 \\le N \\le 2 \\times 10^4$, $0 \\le M \\le 10^5$, $0 \\le w \\le 10^9$

**Sample Test Case:**
* **Input:**
\`\`\`text
4 5 0
0 1 4
0 2 1
2 1 2
1 3 1
2 3 5
\`\`\`
* **Output:** \`0 3 1 4\`
* **Giải thích:** Từ trạm $0$: đến $2$ tốn $1$, đến $1$ qua $2$ tốn $3$, đến $3$ qua $2 \\rightarrow 1$ tốn $4$.`,
    starterCode: `# Cài đặt Dijkstra bằng heapq tính khoảng cách ngắn nhất từ S đến mọi đỉnh 0..N-1
import heapq
`,
    solutionCode: `import heapq

n, m, s = [int(x) for x in input().split()]
adj = [[] for _ in range(n)]
for _ in range(m):
    u, v, w = [int(x) for x in input().split()]
    adj[u].append((v, w))

INF = 10**18
dist = [INF] * n
dist[s] = 0
pq = [(0, s)]

while pq:
    d, u = heapq.heappop(pq)
    if d > dist[u]:
        continue
    for v, w in adj[u]:
        nd = d + w
        if nd < dist[v]:
            dist[v] = nd
            heapq.heappush(pq, (nd, v))

print(" ".join(str(d if d < INF else -1) for d in dist))
`,
    hints: [
      'Khởi tạo mảng dist = [INF] * n với dist[s] = 0 và hàng đợi ưu tiên pq = [(0, s)].',
      'Khi lấy (d, u) từ pq, nếu d > dist[u] thì bỏ qua ngay để tránh mở rộng lại đỉnh đã tối ưu.',
      'Với mỗi cạnh (v, w) kề u, nếu d + w < dist[v] thì cập nhật dist[v] và đẩy (d + w, v) vào pq.',
    ],
    testCases: [
      { id: 't1', input: '4 5 0\n0 1 4\n0 2 1\n2 1 2\n1 3 1\n2 3 5', expectedOutput: '0 3 1 4', isHidden: false },
      { id: 't2', input: '4 2 0\n0 1 5\n2 3 1', expectedOutput: '0 5 -1 -1', isHidden: false },
      { id: 't3', input: '3 3 1\n1 0 2\n0 2 3\n1 2 10', expectedOutput: '2 0 5', isHidden: true },
      { id: 't4', input: '1 0 0', expectedOutput: '0', isHidden: true },
    ],
    astRules: { mustUseNodes: ['Import', 'While'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c7-15',
    stageId: 7,
    moduleIds: ['m12-dsa'],
    order: 15,
    title: 'Sắp xếp Tô-pô: Xếp lịch học các môn có điều kiện tiên quyết',
    category: 'synthesis',
    difficulty: 8,
    estimatedMinutes: 12,
    tags: ['topological-sort', 'kahn', 'heapq', 'cycle-detection'],
    statementMarkdown: `**Mô tả bài toán:**
Có $N$ môn học đánh số từ $0$ đến $N - 1$ và $M$ ràng buộc tiên quyết dạng $(u, v)$: phải học xong môn $u$ **trước** môn $v$. Hãy dùng **thuật toán Kahn** kết hợp Min-Heap (\`heapq\`) để lập ra thứ tự học hợp lệ có **thứ tự từ điển nhỏ nhất** (luôn ưu tiên học môn có mã số nhỏ nhất trong số các môn đã đủ điều kiện). Nếu tồn tại vòng lặp tiên quyết mâu thuẫn (chu trình), hãy in \`CYCLE\`.

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên $N, M$.
* $M$ dòng tiếp theo: Mỗi dòng gồm hai số nguyên $u, v$.

**Đầu ra (Output):**
* Thứ tự học gồm $N$ mã môn cách nhau bởi dấu cách, hoặc \`CYCLE\`.

**Ràng buộc (Constraints):**
* $1 \\le N \\le 2 \\times 10^4$, $0 \\le M \\le 10^5$

**Sample Test Case:**
* **Input:**
\`\`\`text
4 4
0 1
0 2
1 3
2 3
\`\`\`
* **Output:** \`0 1 2 3\`
* **Giải thích:** Học $0$ trước; sau đó $1$ và $2$ cùng mở khóa nên ưu tiên mã nhỏ hơn là $1$, rồi đến $2$ và cuối cùng là $3$.`,
    starterCode: `# Dùng thuật toán Kahn + heapq tìm thứ tự Topo nhỏ nhất theo từ điển và phát hiện chu trình
import heapq
`,
    solutionCode: `import heapq

n, m = [int(x) for x in input().split()]
adj = [[] for _ in range(n)]
indeg = [0] * n

for _ in range(m):
    u, v = [int(x) for x in input().split()]
    adj[u].append(v)
    indeg[v] += 1

pq = [u for u in range(n) if indeg[u] == 0]
heapq.heapify(pq)
order = []

while pq:
    u = heapq.heappop(pq)
    order.append(u)
    for v in adj[u]:
        indeg[v] -= 1
        if indeg[v] == 0:
            heapq.heappush(pq, v)

if len(order) < n:
    print("CYCLE")
else:
    print(" ".join(str(x) for x in order))
`,
    hints: [
      'Đếm bậc vào indeg[v] của từng môn học (số môn tiên quyết cần học trước v).',
      'Đẩy tất cả các môn có indeg == 0 vào Min-Heap (heapq) để mỗi bước luôn lấy ra môn có mã số nhỏ nhất.',
      'Nếu sau khi heap cạn mà len(order) < n, chứng tỏ đồ thị tồn tại chu trình phụ thuộc -> in "CYCLE".',
    ],
    testCases: [
      { id: 't1', input: '4 4\n0 1\n0 2\n1 3\n2 3', expectedOutput: '0 1 2 3', isHidden: false },
      { id: 't2', input: '3 3\n0 1\n1 2\n2 0', expectedOutput: 'CYCLE', isHidden: false },
      { id: 't3', input: '4 2\n2 0\n3 1', expectedOutput: '2 0 3 1', isHidden: true, explanation: 'Kiểm tra ưu tiên mã nhỏ nhất sau khi mở khóa 0' },
      { id: 't4', input: '3 0', expectedOutput: '0 1 2', isHidden: true },
    ],
    astRules: { mustUseNodes: ['Import', 'While'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c7-16',
    stageId: 7,
    moduleIds: ['m12-dsa'],
    order: 16,
    title: 'Cây tiền tố (Trie): Hệ thống gợi ý tự động gõ từ',
    category: 'synthesis',
    difficulty: 8,
    estimatedMinutes: 14,
    tags: ['trie', 'oop', 'dfs', 'autocomplete'],
    statementMarkdown: `**Mô tả bài toán:**
Xây dựng cấu trúc dữ liệu **Cây tiền tố (Trie)** hỗ trợ $Q$ lệnh cho thanh tìm kiếm:
* \`INS <word>\`: Thêm từ viết thường \`word\` vào từ điển (nếu đã tồn tại thì giữ nguyên, không nhân bản).
* \`HAS <word>\`: Kiểm tra chính xác từ \`word\` có trong từ điển hay không (in \`True\` hoặc \`False\`).
* \`PRE <prefix>\`: Trả về tối đa **$3$ từ gợi ý** bắt đầu bằng \`prefix\` theo thứ tự bảng chữ cái A–Z, cách nhau bởi dấu cách (nếu không có từ nào thì in \`NONE\`).

**Đầu vào (Input):**
* Dòng 1: Số nguyên dương $Q$.
* $Q$ dòng tiếp theo: Các lệnh \`INS\`, \`HAS\` hoặc \`PRE\`.

**Đầu ra (Output):**
* Kết quả của các lệnh \`HAS\` và \`PRE\` trên từng dòng.

**Ràng buộc (Constraints):**
* $1 \\le Q \\le 2000$, các từ chỉ gồm chữ cái thường \`a-z\`, độ dài tối đa $30$.

**Sample Test Case:**
* **Input:**
\`\`\`text
8
INS python
INS pyvn
INS pyramid
INS py
INS java
HAS py
PRE py
PRE z
\`\`\`
* **Output:**
\`\`\`text
True
py pyramid python
NONE
\`\`\`
* **Giải thích:** Các từ bắt đầu bằng \`py\` theo thứ tự từ điển là \`py, pyramid, python, pyvn\` — lấy tối đa $3$ từ đầu tiên.`,
    starterCode: `# Xây dựng lớp TrieNode và Trie hỗ trợ insert, search và gợi ý tối đa 3 từ theo prefix
`,
    solutionCode: `class TrieNode:
    def __init__(self):
        self.children = {}
        self.is_end = False

class Trie:
    def __init__(self):
        self.root = TrieNode()

    def insert(self, word):
        node = self.root
        for ch in word:
            if ch not in node.children:
                node.children[ch] = TrieNode()
            node = node.children[ch]
        node.is_end = True

    def search(self, word):
        node = self.root
        for ch in word:
            if ch not in node.children:
                return False
            node = node.children[ch]
        return node.is_end

    def suggest(self, prefix, limit=3):
        node = self.root
        for ch in prefix:
            if ch not in node.children:
                return []
            node = node.children[ch]

        results = []
        path = list(prefix)

        def dfs(cur):
            if len(results) >= limit:
                return
            if cur.is_end:
                results.append("".join(path))
                if len(results) >= limit:
                    return
            for ch in sorted(cur.children):
                path.append(ch)
                dfs(cur.children[ch])
                path.pop()
                if len(results) >= limit:
                    return

        dfs(node)
        return results

q = int(input())
trie = Trie()

for _ in range(q):
    parts = input().split()
    cmd = parts[0]
    word = parts[1]
    if cmd == "INS":
        trie.insert(word)
    elif cmd == "HAS":
        print(trie.search(word))
    elif cmd == "PRE":
        res = trie.suggest(word, 3)
        print(" ".join(res) if res else "NONE")
`,
    hints: [
      'Mỗi TrieNode chứa một dict children ánh xạ ký tự -> TrieNode con và cờ boolean is_end đánh dấu kết thúc một từ.',
      'Để tìm gợi ý, đi theo các ký tự của prefix đến nút đích; từ đó duyệt DFS các nhánh con theo thứ tự sorted(cur.children).',
      'Dừng DFS sớm ngay khi len(results) == 3 để tối ưu tốc độ trên từ điển lớn.',
    ],
    testCases: [
      {
        id: 't1',
        input: '8\nINS python\nINS pyvn\nINS pyramid\nINS py\nINS java\nHAS py\nPRE py\nPRE z',
        expectedOutput: 'True\npy pyramid python\nNONE',
        isHidden: false,
      },
      {
        id: 't2',
        input: '5\nINS apple\nINS app\nHAS ap\nPRE app\nHAS app',
        expectedOutput: 'False\napp apple\nTrue',
        isHidden: false,
      },
      {
        id: 't3',
        input: '4\nINS cat\nINS cat\nINS car\nPRE ca',
        expectedOutput: 'car cat',
        isHidden: true,
      },
    ],
    astRules: { mustUseNodes: ['ClassDef'], forbidHardcodedOutput: true },
  },
];