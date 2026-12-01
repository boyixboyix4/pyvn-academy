import type { PracticeExercise, PracticeStageMeta } from './practiceTypes';

export const STAGE_9_META: PracticeStageMeta = {
  stageId: 9,
  title: 'Chặng 9: Kỹ năng Tiền AI — Xử lý & Phân tích Dữ liệu',
  subtitle: 'Ma trận, Chuẩn hóa Z-Score/Min-Max, Cosine Similarity, IQR Outlier, Làm sạch CSV, GroupBy, Join, Rolling Mean & ETL',
  moduleIds: ['m14-data'],
  difficultyRange: [5, 7],
};

export const STAGE_9_BANK: PracticeExercise[] = [
  // =========================================================================
  // NHÓM 1: BUGFIX PHẢN XẠ (4 BÀI)
  // =========================================================================
  {
    id: 'ar-c9-01',
    stageId: 9,
    moduleIds: ['m14-data'],
    order: 1,
    title: 'Bẫy View / Shallow Copy làm hỏng bảng dữ liệu gốc',
    category: 'bugfix',
    difficulty: 5,
    estimatedMinutes: 5,
    tags: ['copy', 'matrix', 'data-integrity', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Trong xử lý dữ liệu bảng (tương tự bẫy View vs Copy của NumPy/Pandas), khi tạo bản sao để thử nghiệm biến đổi ô $(r, c)$ thành giá trị mới $V$, lập trình viên lại dùng \`ban_sao = bang_goc.copy()\` (sao chép nông). Vì từng hàng bên trong vẫn dùng chung tham chiếu, việc sửa trên bản sao đã làm hỏng luôn dữ liệu gốc. Hãy sửa lại để bảng gốc được bảo toàn nguyên vẹn.

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên dương $R, C$.
* $R$ dòng tiếp theo: Mỗi dòng gồm $C$ số nguyên biểu diễn bảng gốc.
* Dòng cuối: Ba số nguyên $r, c, V$ ($0$-based).

**Đầu ra (Output):**
* Dòng 1: Tổng toàn bộ phần tử của **bảng gốc** (phải không đổi).
* Dòng 2: Tổng toàn bộ phần tử của **bảng sao** sau khi đổi ô $(r, c)$ thành $V$.

**Ràng buộc (Constraints):**
* $1 \\le R, C \\le 50$, $0 \\le r < R$, $0 \\le c < C$

**Sample Test Case:**
* **Input:**
\`\`\`text
2 3
1 2 3
4 5 6
0 1 99
\`\`\`
* **Output:**
\`\`\`text
21
118
\`\`\`
* **Giải thích:** Bảng gốc giữ nguyên tổng $21$; bản sao đổi số $2$ thành $99$ nên tổng tăng thêm $97$ thành $118$.`,
    starterCode: `# Sửa lỗi sao chép nông (shallow copy) làm hỏng bảng dữ liệu gốc
r, c = [int(x) for x in input().split()]
bang_goc = [[int(x) for x in input().split()] for _ in range(r)]
row_i, col_j, val = [int(x) for x in input().split()]

ban_sao = bang_goc.copy()
ban_sao[row_i][col_j] = val

print(sum(sum(row) for row in bang_goc))
print(sum(sum(row) for row in ban_sao))
`,
    solutionCode: `r, c = [int(x) for x in input().split()]
bang_goc = [[int(x) for x in input().split()] for _ in range(r)]
row_i, col_j, val = [int(x) for x in input().split()]

ban_sao = [row[:] for row in bang_goc]
ban_sao[row_i][col_j] = val

print(sum(sum(row) for row in bang_goc))
print(sum(sum(row) for row in ban_sao))
`,
    hints: [
      'Phương thức list.copy() chỉ tạo danh sách vỏ ngoài mới, còn các danh sách con (từng hàng) bên trong vẫn trỏ chung vùng nhớ với bảng gốc.',
      'Hãy sao chép sâu từng hàng bằng [row[:] for row in bang_goc] hoặc dùng copy.deepcopy(bang_goc).',
      'Bẫy này xuất hiện y hệt khi cắt lát (slicing) mảng NumPy hoặc DataFrame mà quên gọi .copy().',
    ],
    testCases: [
      { id: 't1', input: '2 3\n1 2 3\n4 5 6\n0 1 99', expectedOutput: '21\n118', isHidden: false },
      { id: 't2', input: '2 2\n10 20\n30 40\n1 0 0', expectedOutput: '100\n70', isHidden: false },
      { id: 't3', input: '1 3\n-5 0 5\n0 2 -5', expectedOutput: '0\n-10', isHidden: true },
    ],
    astRules: { forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c9-02',
    stageId: 9,
    moduleIds: ['m14-data'],
    order: 2,
    title: 'Bẫy so sánh giá trị thiếu NaN (x != float("nan"))',
    category: 'bugfix',
    difficulty: 5,
    estimatedMinutes: 5,
    tags: ['nan', 'math', 'data-cleaning', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Trong chuẩn số thực IEEE 754 (và cả NumPy/Pandas), giá trị khuyết \`NaN\` có đặc tính kỳ lạ: \`NaN == NaN\` luôn trả về \`False\` và \`NaN != NaN\` luôn trả về \`True\`. Đoạn mã dưới đây lọc bỏ \`NaN\` bằng điều kiện \`x != float("nan")\` nên không lọc được phần tử nào, làm trung bình cộng cũng biến thành \`nan\`. Hãy sửa lại bằng \`math.isnan()\`.

**Đầu vào (Input):**
* Một dòng gồm các chuỗi số thực (có thể lẫn \`nan\`, \`NaN\`) cách nhau bởi dấu cách.

**Đầu ra (Output):**
* Dòng 1: Số lượng giá trị hợp lệ (không phải \`NaN\`).
* Dòng 2: Trung bình cộng các giá trị hợp lệ làm tròn $2$ chữ số thập phân (nếu tất cả đều là \`NaN\` thì in \`N/A\`).

**Ràng buộc (Constraints):**
* Số phần tử từ $1$ đến $10^4$.

**Sample Test Case:**
* **Input:** \`10 nan 20 NaN 30\`
* **Output:**
\`\`\`text
3
20.00
\`\`\`
* **Giải thích:** Sau khi bỏ $2$ giá trị \`NaN\`, còn $3$ số \`10, 20, 30\` có trung bình bằng $20.00$.`,
    starterCode: `# Sửa lỗi so sánh trực tiếp x != float("nan") và xử lý trường hợp toàn NaN
nums = [float(x) for x in input().split()]
hop_le = [x for x in nums if x != float("nan")]

print(len(hop_le))
print(f"{sum(hop_le) / len(hop_le):.2f}")
`,
    solutionCode: `import math

nums = [float(x) for x in input().split()]
hop_le = [x for x in nums if not math.isnan(x)]

print(len(hop_le))
if hop_le:
    print(f"{sum(hop_le) / len(hop_le):.2f}")
else:
    print("N/A")
`,
    hints: [
      'Không bao giờ được dùng == hoặc != để kiểm tra NaN vì mọi phép so sánh với NaN đều cho kết quả không như trực giác.',
      'Hãy dùng hàm chuẩn math.isnan(x) (tương đương np.isnan / pd.isna).',
      'Nhớ kiểm tra if hop_le: trước khi chia để tránh ZeroDivisionError khi dữ liệu toàn NaN.',
    ],
    testCases: [
      { id: 't1', input: '10 nan 20 NaN 30', expectedOutput: '3\n20.00', isHidden: false },
      { id: 't2', input: 'nan NaN', expectedOutput: '0\nN/A', isHidden: false, explanation: 'Bẫy biên toàn NaN' },
      { id: 't3', input: '-5.5 5.5 nan', expectedOutput: '2\n0.00', isHidden: true },
      { id: 't4', input: '4 8 12', expectedOutput: '3\n8.00', isHidden: true },
    ],
    astRules: { mustUseNodes: ['Import'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c9-03',
    stageId: 9,
    moduleIds: ['m14-data'],
    order: 3,
    title: 'Bẫy chia cho 0 khi chuẩn hóa Min-Max cột hằng số',
    category: 'bugfix',
    difficulty: 5,
    estimatedMinutes: 5,
    tags: ['normalization', 'min-max', 'edge-case', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Phép chuẩn hóa **Min-Max Scaling** đưa một cột dữ liệu về đoạn $[0, 1]$ theo công thức:
$$x' = \\frac{x - \\min(X)}{\\max(X) - \\min(X)}$$
Đoạn mã cho sẵn bị văng \`ZeroDivisionError\` khi tất cả phần tử trong cột đều bằng nhau ($\\max = \\min$). Hãy sửa lại sao cho cột hằng số được chuẩn hóa an toàn về toàn \`0.00\`.

**Đầu vào (Input):**
* Một dòng chứa $N$ số thực cách nhau bởi dấu cách.

**Đầu ra (Output):**
* $N$ số thực sau khi chuẩn hóa Min-Max, làm tròn $2$ chữ số thập phân, cách nhau bởi dấu cách.

**Ràng buộc (Constraints):**
* $1 \\le N \\le 10^4$

**Sample Test Case:**
* **Input:** \`5 5 5\`
* **Output:** \`0.00 0.00 0.00\`
* **Giải thích:** Khi $\\max(X) = \\min(X)$, mẫu số bằng $0$ nên mọi phần tử đều quy về \`0.00\`.`,
    starterCode: `# Sửa lỗi ZeroDivisionError khi chuẩn hóa cột hằng số (min == max)
vals = [float(x) for x in input().split()]
mn = min(vals)
mx = max(vals)
scaled = [(x - mn) / (mx - mn) for x in vals]
print(" ".join(f"{x:.2f}" for x in scaled))
`,
    solutionCode: `vals = [float(x) for x in input().split()]
mn = min(vals)
mx = max(vals)
span = mx - mn

if span == 0:
    scaled = [0.0 for _ in vals]
else:
    scaled = [(x - mn) / span for x in vals]

print(" ".join(f"{x:.2f}" for x in scaled))
`,
    hints: [
      'Tính khoảng biến thiên span = mx - mn trước khi chia.',
      'Nếu span == 0 (bao gồm cả trường hợp cột chỉ có 1 phần tử), trả về toàn giá trị 0.0.',
      'Ngược lại tính bình thường (x - mn) / span.',
    ],
    testCases: [
      { id: 't1', input: '5 5 5', expectedOutput: '0.00 0.00 0.00', isHidden: false },
      { id: 't2', input: '10 20 30', expectedOutput: '0.00 0.50 1.00', isHidden: false },
      { id: 't3', input: '-10 0 10', expectedOutput: '0.00 0.50 1.00', isHidden: true },
      { id: 't4', input: '42', expectedOutput: '0.00', isHidden: true },
    ],
    astRules: { mustUseNodes: ['If'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c9-04',
    stageId: 9,
    moduleIds: ['m14-data'],
    order: 4,
    title: 'Bẫy cắt đuôi phần thập phân & lệch thứ tự khi gom nhóm',
    category: 'bugfix',
    difficulty: 5,
    estimatedMinutes: 5,
    tags: ['groupby', 'division', 'sorting', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Đoạn mã tính doanh thu trung bình theo từng danh mục sản phẩm. Tuy nhiên, nó mắc hai lỗi: dùng phép chia nguyên \`//\` làm mất sạch phần thập phân (tương tự bẫy gán số thực vào mảng \`dtype=int64\`) và không sắp xếp tên danh mục theo A–Z trước khi xuất báo cáo. Hãy sửa lại.

**Đầu vào (Input):**
* Dòng 1: Số nguyên dương $N$.
* $N$ dòng tiếp theo: \`<danh_muc> <doanh_thu>\` (doanh thu là số thực).

**Đầu ra (Output):**
* Mỗi danh mục trên một dòng theo thứ tự A–Z: \`<danh_muc>: <trung_binh:.2f>\`.

**Ràng buộc (Constraints):**
* $1 \\le N \\le 10^4$

**Sample Test Case:**
* **Input:**
\`\`\`text
3
B 10
A 5
B 15
\`\`\`
* **Output:**
\`\`\`text
A: 5.00
B: 12.50
\`\`\`
* **Giải thích:** Danh mục \`A\` đứng trước \`B\`, trung bình của \`B\` là $(10 + 15) / 2 = 12.50$.`,
    starterCode: `# Sửa lỗi mất phần thập phân khi tính trung bình và sắp xếp danh mục theo A-Z
n = int(input())
nhom = {}
for _ in range(n):
    cat, val = input().split()
    nhom.setdefault(cat, []).append(int(float(val)))

for cat, ds in nhom.items():
    tb = sum(ds) // len(ds)
    print(f"{cat}: {tb:.2f}")
`,
    solutionCode: `n = int(input())
nhom = {}
for _ in range(n):
    cat, val = input().split()
    nhom.setdefault(cat, []).append(float(val))

for cat in sorted(nhom):
    ds = nhom[cat]
    tb = sum(ds) / len(ds)
    print(f"{cat}: {tb:.2f}")
`,
    hints: [
      'Lưu giá trị gốc dạng float(val) thay vì ép int(float(val)) làm mất phần lẻ ngay từ đầu vào.',
      'Thay phép chia lấy nguyên // thành phép chia thực /.',
      'Duyệt qua sorted(nhom) để báo cáo luôn xuất theo thứ tự chữ cái A-Z.',
    ],
    testCases: [
      { id: 't1', input: '3\nB 10\nA 5\nB 15', expectedOutput: 'A: 5.00\nB: 12.50', isHidden: false },
      { id: 't2', input: '2\nX 1.5\nX 2.0', expectedOutput: 'X: 1.75', isHidden: false },
      { id: 't3', input: '3\nC 3\nA 1\nB 2', expectedOutput: 'A: 1.00\nB: 2.00\nC: 3.00', isHidden: true },
    ],
    astRules: { forbidHardcodedOutput: true },
  },

  // =========================================================================
  // NHÓM 2: LUYỆN ĐỀ CHUẨN LEETCODE TIỀN AI (8 BÀI)
  // =========================================================================
  {
    id: 'ar-c9-05',
    stageId: 9,
    moduleIds: ['m14-data'],
    order: 5,
    title: 'Đại số tuyến tính: Phép nhân hai ma trận A @ B',
    category: 'leetcode',
    difficulty: 5,
    estimatedMinutes: 8,
    tags: ['linear-algebra', 'matrix-multiplication', 'ai-math'],
    statementMarkdown: `**Mô tả bài toán:**
Nhân ma trận là phép toán lõi của mọi mạng nơ-ron nhân tạo. Cho ma trận $A$ kích thước $M \\times K$ và ma trận $B$ kích thước $K \\times N$. Hãy cài đặt thuần Python phép nhân ma trận $C = A \\times B$ kích thước $M \\times N$ với:
$$C_{i,j} = \\sum_{t=0}^{K-1} A_{i,t} \\cdot B_{t,j}$$

**Đầu vào (Input):**
* Dòng 1: Ba số nguyên dương $M, K, N$.
* $M$ dòng tiếp theo: Mỗi dòng $K$ số nguyên của ma trận $A$.
* $K$ dòng tiếp theo: Mỗi dòng $N$ số nguyên của ma trận $B$.

**Đầu ra (Output):**
* $M$ dòng, mỗi dòng gồm $N$ số nguyên của ma trận tích $C$ cách nhau bởi dấu cách.

**Ràng buộc (Constraints):**
* $1 \\le M, K, N \\le 100$

**Sample Test Case:**
* **Input:**
\`\`\`text
2 3 2
1 2 3
4 5 6
7 8
9 10
11 12
\`\`\`
* **Output:**
\`\`\`text
58 64
139 154
\`\`\`
* **Giải thích:** $C_{0,0} = 1\\cdot 7 + 2\\cdot 9 + 3\\cdot 11 = 58$, $C_{0,1} = 1\\cdot 8 + 2\\cdot 10 + 3\\cdot 12 = 64$.`,
    starterCode: `# Cài đặt phép nhân ma trận C = A @ B thuần Python (O(M * K * N))
`,
    solutionCode: `m, k, n = [int(x) for x in input().split()]
A = [[int(x) for x in input().split()] for _ in range(m)]
B = [[int(x) for x in input().split()] for _ in range(k)]

B_T = list(zip(*B))
C = [
    [sum(a * b for a, b in zip(row_a, col_b)) for col_b in B_T]
    for row_a in A
]

for row in C:
    print(" ".join(str(x) for x in row))
`,
    hints: [
      'Chuyển vị ma trận B bằng B_T = list(zip(*B)) để dễ dàng lấy từng cột của B dưới dạng tuple.',
      'Mỗi phần tử C[i][j] chính là tích vô hướng của hàng row_a và cột col_b: sum(a * b for a, b in zip(row_a, col_b)).',
      'Kiểm tra kỹ kích thước: A có M hàng (mỗi hàng K số), B có K hàng (mỗi hàng N số), kết quả C có M hàng (mỗi hàng N số).',
    ],
    testCases: [
      { id: 't1', input: '2 3 2\n1 2 3\n4 5 6\n7 8\n9 10\n11 12', expectedOutput: '58 64\n139 154', isHidden: false },
      { id: 't2', input: '2 2 2\n1 0\n0 1\n5 -3\n2 4', expectedOutput: '5 -3\n2 4', isHidden: false },
      { id: 't3', input: '1 3 1\n2 -1 3\n4\n5\n6', expectedOutput: '21', isHidden: true },
    ],
    astRules: { mustUseNodes: ['For'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c9-06',
    stageId: 9,
    moduleIds: ['m14-data'],
    order: 6,
    title: 'Chuẩn hóa dữ liệu Z-Score theo từng cột (axis=0)',
    category: 'leetcode',
    difficulty: 5,
    estimatedMinutes: 8,
    tags: ['z-score', 'standardization', 'statistics'],
    statementMarkdown: `**Mô tả bài toán:**
Cho bảng dữ liệu số thực kích thước $R \\times C$ ($R$ mẫu, $C$ đặc trưng). Hãy thực hiện chuẩn hóa **Z-Score** độc lập trên **từng cột** $j$:
$$\\mu_j = \\frac{1}{R} \\sum_{i=0}^{R-1} X_{i,j}, \\qquad \\sigma_j = \\sqrt{\\frac{1}{R} \\sum_{i=0}^{R-1} (X_{i,j} - \\mu_j)^2}, \\qquad Z_{i,j} = \\frac{X_{i,j} - \\mu_j}{\\sigma_j}$$
Nếu cột nào có $\\sigma_j = 0$, mọi phần tử trong cột đó gán bằng \`0.00\` (tránh in \`-0.00\`).

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên dương $R, C$.
* $R$ dòng tiếp theo: Mỗi dòng gồm $C$ số thực.

**Đầu ra (Output):**
* $R$ dòng, mỗi dòng gồm $C$ giá trị Z-Score làm tròn $2$ chữ số thập phân cách nhau bởi dấu cách.

**Ràng buộc (Constraints):**
* $1 \\le R, C \\le 200$

**Sample Test Case:**
* **Input:**
\`\`\`text
2 2
10 5
20 5
\`\`\`
* **Output:**
\`\`\`text
-1.00 0.00
1.00 0.00
\`\`\`
* **Giải thích:** Cột 0 có $\\mu = 15, \\sigma = 5 \\Rightarrow Z = [-1.00, 1.00]$; cột 1 có $\\sigma = 0 \\Rightarrow Z = [0.00, 0.00]$.`,
    starterCode: `# Chuẩn hóa Z-Score theo từng cột (axis=0), xử lý an toàn cột có độ lệch chuẩn bằng 0
import math
`,
    solutionCode: `import math

r, c = [int(x) for x in input().split()]
X = [[float(x) for x in input().split()] for _ in range(r)]

means = [sum(X[i][j] for i in range(r)) / r for j in range(c)]
stds = [
    math.sqrt(sum((X[i][j] - means[j]) ** 2 for i in range(r)) / r)
    for j in range(c)
]

for i in range(r):
    row_out = []
    for j in range(c):
        if stds[j] == 0:
            z = 0.0
        else:
            z = (X[i][j] - means[j]) / stds[j]
            if abs(z) < 1e-12:
                z = 0.0
        row_out.append(f"{z:.2f}")
    print(" ".join(row_out))
`,
    hints: [
      'Nhớ tính trung bình means[j] và độ lệch chuẩn stds[j] theo TỪNG CỘT j (duyệt i từ 0 đến r - 1), không phải theo hàng.',
      'Dùng độ lệch chuẩn tổng thể (chia cho r, giống mặc định của np.std và StandardScaler trong scikit-learn).',
      'Khi stds[j] == 0 thì trả về 0.0, đồng thời khử số âm không (-0.00) bằng if abs(z) < 1e-12: z = 0.0.',
    ],
    testCases: [
      { id: 't1', input: '2 2\n10 5\n20 5', expectedOutput: '-1.00 0.00\n1.00 0.00', isHidden: false },
      { id: 't2', input: '4 1\n0\n0\n4\n4', expectedOutput: '-1.00\n-1.00\n1.00\n1.00', isHidden: false },
      { id: 't3', input: '3 2\n1 10\n1 20\n1 30', expectedOutput: '0.00 -1.22\n0.00 0.00\n0.00 1.22', isHidden: true },
    ],
    astRules: { mustUseNodes: ['For'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c9-07',
    stageId: 9,
    moduleIds: ['m14-data'],
    order: 7,
    title: 'Độ tương đồng Cosine (Cosine Similarity) & Tìm kiếm Top-K',
    category: 'leetcode',
    difficulty: 6,
    estimatedMinutes: 8,
    tags: ['cosine-similarity', 'vector-search', 'linear-algebra'],
    statementMarkdown: `**Mô tả bài toán:**
Độ tương đồng Cosine là thước đo chuẩn trong tìm kiếm ngữ nghĩa AI (Embedding Search):
$$\\cos(q, v) = \\frac{q \\cdot v}{\\|q\\| \\cdot \\|v\\|}$$
(quy ước bằng \`0.0\` nếu $\\|q\\| = 0$ hoặc $\\|v\\| = 0$). Cho vector truy vấn $q \\in \\mathbb{R}^D$ và $N$ tài liệu kèm vector đặc trưng, hãy tìm Top $K$ tài liệu tương đồng nhất (sắp xếp điểm giảm dần, hòa thì theo mã tài liệu tăng dần A–Z).

**Đầu vào (Input):**
* Dòng 1: Ba số nguyên dương $D, N, K$.
* Dòng 2: $D$ số thực của vector truy vấn $q$.
* $N$ dòng tiếp theo: \`<doc_id> <v_1> <v_2> ... <v_D>\`.

**Đầu ra (Output):**
* $K$ dòng theo định dạng: \`<doc_id>: <score:.4f>\`.

**Ràng buộc (Constraints):**
* $1 \\le D \\le 100$, $1 \\le K \\le N \\le 1000$

**Sample Test Case:**
* **Input:**
\`\`\`text
2 3 2
1 0
D1 2 0
D2 0 5
D3 1 1
\`\`\`
* **Output:**
\`\`\`text
D1: 1.0000
D3: 0.7071
\`\`\`
* **Giải thích:** \`D1\` cùng hướng với $q$ ($1.0000$), \`D3\` lệch $45^\\circ$ ($\\frac{1}{\\sqrt{2}} \\approx 0.7071$), \`D2\` vuông góc ($0.0000$).`,
    starterCode: `# Tính Cosine Similarity giữa vector truy vấn q và N tài liệu, in Top K
import math
`,
    solutionCode: `import math

def cosine_sim(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    if na == 0 or nb == 0:
        return 0.0
    return dot / (na * nb)

d, n, k = [int(x) for x in input().split()]
q = [float(x) for x in input().split()]

scores = []
for _ in range(n):
    parts = input().split()
    doc_id = parts[0]
    vec = [float(x) for x in parts[1:]]
    scores.append((doc_id, cosine_sim(q, vec)))

scores.sort(key=lambda item: (-item[1], item[0]))
for doc_id, sc in scores[:k]:
    if abs(sc) < 1e-12:
        sc = 0.0
    print(f"{doc_id}: {sc:.4f}")
`,
    hints: [
      'Tách riêng hàm cosine_sim(a, b): tính tích vô hướng dot và chuẩn Euclid na, nb.',
      'Luôn kiểm tra if na == 0 or nb == 0: return 0.0 để xử lý vector 0 an toàn.',
      'Sắp xếp với khóa key=lambda item: (-item[1], item[0]) rồi lấy lát cắt [:k].',
    ],
    testCases: [
      { id: 't1', input: '2 3 2\n1 0\nD1 2 0\nD2 0 5\nD3 1 1', expectedOutput: 'D1: 1.0000\nD3: 0.7071', isHidden: false },
      { id: 't2', input: '2 2 2\n3 4\nA 0 0\nB -3 -4', expectedOutput: 'A: 0.0000\nB: -1.0000', isHidden: false, explanation: 'Bẫy vector 0 và vector ngược hướng' },
      { id: 't3', input: '3 2 1\n1 2 3\nZ 2 4 6\nA 1 2 3', expectedOutput: 'A: 1.0000', isHidden: true },
    ],
    astRules: { mustUseNodes: ['FunctionDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c9-08',
    stageId: 9,
    moduleIds: ['m14-data'],
    order: 8,
    title: 'Thống kê: Phát hiện ngoại lai (Outlier) bằng quy tắc IQR',
    category: 'leetcode',
    difficulty: 6,
    estimatedMinutes: 10,
    tags: ['statistics', 'iqr', 'outlier', 'percentile'],
    statementMarkdown: `**Mô tả bài toán:**
Cho dãy gồm $N$ số nguyên là giá trị giao dịch. Hãy tính các tứ phân vị $Q_1$ ($25\\%$) và $Q_3$ ($75\\%$) theo nội suy tuyến tính chuẩn NumPy: trên mảng đã sắp xếp $A_0 \\le \\dots \\le A_{N-1}$, vị trí phân vị $p \\in [0, 1]$ là $idx = p(N - 1)$, giá trị bằng $A_{\\lfloor idx \\rfloor} + (idx - \\lfloor idx \\rfloor)(A_{\\lceil idx \\rceil} - A_{\\lfloor idx \\rfloor})$.

Với $\\text{IQR} = Q_3 - Q_1$, một giá trị $x$ bị coi là **ngoại lai (Outlier)** nếu:
$$x < Q_1 - 1.5 \\cdot \\text{IQR} \\quad \\text{hoặc} \\quad x > Q_3 + 1.5 \\cdot \\text{IQR}$$

**Đầu vào (Input):**
* Một dòng chứa $N$ số nguyên cách nhau bởi dấu cách.

**Đầu ra (Output):**
* Dòng 1: \`Q1=<q1:.2f> Q3=<q3:.2f> IQR=<iqr:.2f>\`.
* Dòng 2: \`OUTLIERS: <cac_gia_tri_tang_dan>\` (nếu không có ngoại lai nào thì in \`OUTLIERS: NONE\`).

**Ràng buộc (Constraints):**
* $4 \\le N \\le 10^4$

**Sample Test Case:**
* **Input:** \`10 12 12 13 12 11 14 13 15 100\`
* **Output:**
\`\`\`text
Q1=12.00 Q3=13.75 IQR=1.75
OUTLIERS: 100
\`\`\`
* **Giải thích:** Ngưỡng trên là $13.75 + 1.5 \\times 1.75 = 16.375$, nên giao dịch \`100\` là ngoại lai.`,
    starterCode: `# Cài đặt hàm tính phân vị nội suy tuyến tính và lọc các điểm ngoại lai theo quy tắc 1.5 * IQR
`,
    solutionCode: `def percentile(sorted_arr, p):
    n = len(sorted_arr)
    idx = p * (n - 1)
    lo = int(idx)
    hi = min(lo + 1, n - 1)
    frac = idx - lo
    return sorted_arr[lo] + frac * (sorted_arr[hi] - sorted_arr[lo])

nums = sorted(int(x) for x in input().split())
q1 = percentile(nums, 0.25)
q3 = percentile(nums, 0.75)
iqr = q3 - q1

low = q1 - 1.5 * iqr
high = q3 + 1.5 * iqr
outliers = [str(x) for x in nums if x < low or x > high]

print(f"Q1={q1:.2f} Q3={q3:.2f} IQR={iqr:.2f}")
print("OUTLIERS: " + (" ".join(outliers) if outliers else "NONE"))
`,
    hints: [
      'Luôn sắp xếp mảng tăng dần trước khi tính phân vị Q1 (p = 0.25) và Q3 (p = 0.75).',
      'Với idx = p * (n - 1), lấy chỉ số dưới lo = int(idx), chỉ số trên hi = min(lo + 1, n - 1) và nội suy tuyến tính.',
      'Giữ nguyên quy tắc chặt (< low hoặc > high) để kể cả khi IQR == 0 vẫn bắt đúng các điểm lệch khỏi cụm chính.',
    ],
    testCases: [
      { id: 't1', input: '10 12 12 13 12 11 14 13 15 100', expectedOutput: 'Q1=12.00 Q3=13.75 IQR=1.75\nOUTLIERS: 100', isHidden: false },
      { id: 't2', input: '1 2 3 4 5', expectedOutput: 'Q1=2.00 Q3=4.00 IQR=2.00\nOUTLIERS: NONE', isHidden: false },
      { id: 't3', input: '-50 10 10 10 10 10 80', expectedOutput: 'Q1=10.00 Q3=10.00 IQR=0.00\nOUTLIERS: -50 80', isHidden: true },
    ],
    astRules: { mustUseNodes: ['FunctionDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c9-09',
    stageId: 9,
    moduleIds: ['m14-data'],
    order: 9,
    title: 'Làm sạch bảng CSV: Xóa trùng lặp & Điền khuyết theo trung vị nhóm',
    category: 'leetcode',
    difficulty: 5,
    estimatedMinutes: 10,
    tags: ['csv', 'imputation', 'median', 'deduplicate', 'memfs'],
    statementMarkdown: `**Mô tả bài toán:**
Ghi $N$ dòng CSV đầu vào (tiêu đề \`id,group,val\`) vào tệp \`dirty_c9_09.csv\` trong \`MEMFS\`, sau đó thực hiện quy trình làm sạch dữ liệu chuẩn Tiền AI:
1. **Xóa trùng lặp:** Nếu nhiều dòng cùng \`id\`, chỉ giữ **dòng đầu tiên**.
2. **Điền giá trị khuyết (Imputation):** Với các dòng có ô \`val\` bị trống, điền bằng **trung vị (median)** của các giá trị \`val\` hợp lệ trong cùng \`group\` (nếu cả nhóm không có số nào thì điền \`0.0\`).
3. Sắp xếp các dòng sạch theo \`int(id)\` tăng dần và in ra dạng \`<id>,<group>,<val:.2f>\`.

**Đầu vào (Input):**
* Dòng 1: Số nguyên dương $N$ (tính cả dòng tiêu đề).
* $N$ dòng tiếp theo: Nội dung tệp CSV.

**Đầu ra (Output):**
* Các dòng dữ liệu sạch sau khi xử lý.

**Ràng buộc (Constraints):**
* $2 \\le N \\le 500$

**Sample Test Case:**
* **Input:**
\`\`\`text
6
id,group,val
1,A,10
2,A,30
2,A,999
3,A,
4,B,20
\`\`\`
* **Output:**
\`\`\`text
1,A,10.00
2,A,30.00
3,A,20.00
4,B,20.00
\`\`\`
* **Giải thích:** Dòng trùng \`id=2\` thứ hai bị loại trước khi tính trung vị nhóm \`A\` ($(10 + 30)/2 = 20.00$).`,
    starterCode: `# Làm sạch CSV trong MEMFS: xóa trùng id (giữ đầu), điền khuyết bằng trung vị từng nhóm
import csv
import statistics
`,
    solutionCode: `import csv
import statistics

n = int(input())
lines = [input() for _ in range(n)]

with open("dirty_c9_09.csv", "w", encoding="utf-8", newline="") as f:
    f.write("\\n".join(lines) + "\\n")

seen_ids = set()
records = []
group_vals = {}

with open("dirty_c9_09.csv", "r", encoding="utf-8", newline="") as f:
    for row in csv.DictReader(f):
        rid = int(row["id"].strip())
        if rid in seen_ids:
            continue
        seen_ids.add(rid)
        grp = row["group"].strip()
        raw_val = (row.get("val") or "").strip()
        val = float(raw_val) if raw_val != "" else None
        records.append([rid, grp, val])
        if val is not None:
            group_vals.setdefault(grp, []).append(val)

group_medians = {
    grp: statistics.median(vals) for grp, vals in group_vals.items()
}

records.sort(key=lambda r: r[0])
for rid, grp, val in records:
    final_val = val if val is not None else group_medians.get(grp, 0.0)
    print(f"{rid},{grp},{final_val:.2f}")
`,
    hints: [
      'Thứ tự bước rất quan trọng: PHẢI xóa dòng trùng id TRƯỚC rồi mới tính trung vị nhóm (nếu không giá trị rác 999 ở dòng trùng sẽ làm lệch trung vị!).',
      'Thư viện chuẩn statistics.median(vals) tính chính xác trung vị cho cả độ dài chẵn và lẻ.',
      'Dùng group_medians.get(grp, 0.0) để xử lý an toàn trường hợp cả nhóm bị trống.',
    ],
    testCases: [
      {
        id: 't1',
        input: '6\nid,group,val\n1,A,10\n2,A,30\n2,A,999\n3,A,\n4,B,20',
        expectedOutput: '1,A,10.00\n2,A,30.00\n3,A,20.00\n4,B,20.00',
        isHidden: false,
      },
      {
        id: 't2',
        input: '5\nid,group,val\n3,X,\n1,X,5\n2,X,100\n4,X,7',
        expectedOutput: '1,X,5.00\n2,X,100.00\n3,X,7.00\n4,X,7.00',
        isHidden: true,
        explanation: 'Trung vị của [5, 7, 100] là 7 (không bị lệch bởi ngoại lai 100 như trung bình)',
      },
      {
        id: 't3',
        input: '3\nid,group,val\n2,Z,\n1,Z,',
        expectedOutput: '1,Z,0.00\n2,Z,0.00',
        isHidden: true,
      },
    ],
    astRules: { mustUseNodes: ['With'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c9-10',
    stageId: 9,
    moduleIds: ['m14-data'],
    order: 10,
    title: 'Gom nhóm (GroupBy) & Tổng hợp đa chỉ số theo 2 chiều',
    category: 'leetcode',
    difficulty: 6,
    estimatedMinutes: 8,
    tags: ['groupby', 'aggregation', 'dict'],
    statementMarkdown: `**Mô tả bài toán:**
Cho $N$ giao dịch bán hàng gồm \`<region> <category> <amount>\`. Hãy thực hiện phép gom nhóm hai chiều tương đương \`df.groupby(["region", "category"])["amount"].agg(["count", "sum", "mean"])\` và in báo cáo theo thứ tự tăng dần của \`(region, category)\`.

**Đầu vào (Input):**
* Dòng 1: Số nguyên dương $N$.
* $N$ dòng tiếp theo: \`<region> <category> <amount>\` (số thực).

**Đầu ra (Output):**
* Mỗi cặp \`(region, category)\` trên $1$ dòng theo định dạng:
  \`<region> | <category> | count=<c> | sum=<s:.2f> | mean=<m:.2f>\`.

**Ràng buộc (Constraints):**
* $1 \\le N \\le 10^4$

**Sample Test Case:**
* **Input:**
\`\`\`text
4
HN Food 100
HCM Tech 500
HN Food 200
HN Tech 300
\`\`\`
* **Output:**
\`\`\`text
HCM | Tech | count=1 | sum=500.00 | mean=500.00
HN | Food | count=2 | sum=300.00 | mean=150.00
HN | Tech | count=1 | sum=300.00 | mean=300.00
\`\`\`
* **Giải thích:** Khóa gom nhóm là cặp \`(region, category)\`, sắp xếp theo thứ tự từ điển tăng dần.`,
    starterCode: `# Thực hiện GroupBy hai chiều (region, category) tính đồng thời count, sum, mean
`,
    solutionCode: `n = int(input())
groups = {}

for _ in range(n):
    region, cat, amt_str = input().split()
    amt = float(amt_str)
    key = (region, cat)
    if key not in groups:
        groups[key] = [0, 0.0]
    groups[key][0] += 1
    groups[key][1] += amt

for region, cat in sorted(groups):
    cnt, total = groups[(region, cat)]
    mean = total / cnt
    print(f"{region} | {cat} | count={cnt} | sum={total:.2f} | mean={mean:.2f}")
`,
    hints: [
      'Dùng tuple (region, category) làm khóa của dict groups.',
      'Thay vì lưu cả mảng giá trị tốn bộ nhớ, chỉ cần lưu cặp tích lũy [count, total] cho mỗi khóa.',
      'Sắp xếp các khóa bằng sorted(groups) tự động xếp tăng dần theo region trước, sau đó theo category.',
    ],
    testCases: [
      {
        id: 't1',
        input: '4\nHN Food 100\nHCM Tech 500\nHN Food 200\nHN Tech 300',
        expectedOutput: 'HCM | Tech | count=1 | sum=500.00 | mean=500.00\nHN | Food | count=2 | sum=300.00 | mean=150.00\nHN | Tech | count=1 | sum=300.00 | mean=300.00',
        isHidden: false,
      },
      {
        id: 't2',
        input: '3\nDN Book 15.5\nDN Book 24.5\nDN Book 20',
        expectedOutput: 'DN | Book | count=3 | sum=60.00 | mean=20.00',
        isHidden: true,
      },
    ],
    astRules: { mustUseNodes: ['For'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c9-11',
    stageId: 9,
    moduleIds: ['m14-data'],
    order: 11,
    title: 'Ghép bảng (Left Join) & Phát hiện bản ghi mồ côi',
    category: 'leetcode',
    difficulty: 6,
    estimatedMinutes: 8,
    tags: ['join', 'merge', 'hash-join', 'relational-data'],
    statementMarkdown: `**Mô tả bài toán:**
Cho hai bảng dữ liệu:
* Bảng **Products** ($P$ dòng): \`<product_id> <name> <price>\`.
* Bảng **Orders** ($M$ dòng): \`<order_id> <product_id> <qty>\`.

Hãy thực hiện phép **Hash Left Join** trong $O(P + M)$ để ghép mỗi đơn hàng với thông tin sản phẩm tương ứng theo \`product_id\`:
* Nếu khớp: tính \`total = qty * price\`, in \`<order_id> | <name> | <total>\`.
* Nếu \`product_id\` không tồn tại trong bảng Products (bản ghi mồ côi): in \`<order_id> | UNKNOWN | 0\`.

Sắp xếp kết quả theo \`order_id\` tăng dần A–Z, và in thêm dòng cuối \`ORPHANS: <so_don_mo_coi>\`.

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên dương $P, M$.
* $P$ dòng tiếp theo: Bảng Products.
* $M$ dòng tiếp theo: Bảng Orders.

**Đầu ra (Output):**
* $M$ dòng kết quả ghép bảng và $1$ dòng đếm số bản ghi mồ côi.

**Ràng buộc (Constraints):**
* $1 \\le P, M \\le 10^4$

**Sample Test Case:**
* **Input:**
\`\`\`text
2 3
P1 Sach 50
P2 But 10
O2 P1 2
O1 P9 5
O3 P2 1
\`\`\`
* **Output:**
\`\`\`text
O1 | UNKNOWN | 0
O2 | Sach | 100
O3 | But | 10
ORPHANS: 1
\`\`\`
* **Giải thích:** Đơn \`O1\` trỏ tới mã \`P9\` không tồn tại nên được đánh dấu \`UNKNOWN\` và tính là $1$ bản ghi mồ côi.`,
    starterCode: `# Cài đặt phép Hash Left Join giữa bảng Orders và Products trong O(P + M)
`,
    solutionCode: `p, m = [int(x) for x in input().split()]
products = {}
for _ in range(p):
    pid, name, price = input().split()
    products[pid] = (name, int(price))

orders = []
for _ in range(m):
    oid, pid, qty = input().split()
    orders.append((oid, pid, int(qty)))

orders.sort(key=lambda o: o[0])
orphans = 0

for oid, pid, qty in orders:
    if pid in products:
        name, price = products[pid]
        print(f"{oid} | {name} | {qty * price}")
    else:
        orphans += 1
        print(f"{oid} | UNKNOWN | 0")

print(f"ORPHANS: {orphans}")
`,
    hints: [
      'Đưa bảng Products vào một dict (Hash Table) theo khóa product_id để tra cứu trong O(1) thay vì quét lồng O(P * M).',
      'Sắp xếp danh sách orders theo order_id trước khi in.',
      'Mỗi khi pid không nằm trong products, tăng biến đếm orphans và in "<oid> | UNKNOWN | 0".',
    ],
    testCases: [
      {
        id: 't1',
        input: '2 3\nP1 Sach 50\nP2 But 10\nO2 P1 2\nO1 P9 5\nO3 P2 1',
        expectedOutput: 'O1 | UNKNOWN | 0\nO2 | Sach | 100\nO3 | But | 10\nORPHANS: 1',
        isHidden: false,
      },
      {
        id: 't2',
        input: '1 2\nP1 Sua 25\nO1 P1 4\nO2 P1 2',
        expectedOutput: 'O1 | Sua | 100\nO2 | Sua | 50\nORPHANS: 0',
        isHidden: true,
      },
    ],
    astRules: { mustUseNodes: ['For'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c9-12',
    stageId: 9,
    moduleIds: ['m14-data'],
    order: 12,
    title: 'Chuỗi thời gian: Trung bình trượt (Rolling Mean) trong O(N)',
    category: 'leetcode',
    difficulty: 6,
    estimatedMinutes: 8,
    tags: ['time-series', 'rolling-mean', 'sliding-window'],
    statementMarkdown: `**Mô tả bài toán:**
Trong phân tích chuỗi thời gian (giá cổ phiếu, lưu lượng truy cập), phép tính **Trung bình trượt (Rolling Mean)** kích thước cửa sổ $W$ giúp làm mượt nhiễu ngắn hạn:
* Tại các chỉ số $i < W - 1$ (chưa đủ $W$ điểm dữ liệu): xuất \`NA\`.
* Tại các chỉ số $i \\ge W - 1$: xuất trung bình của $W$ phần tử gần nhất $A_{i-W+1}, \\dots, A_i$ làm tròn $2$ chữ số thập phân.

Yêu cầu đạt độ phức tạp $O(N)$ bằng kỹ thuật cửa sổ trượt.

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên dương $N$ và $W$.
* Dòng 2: $N$ số thực cách nhau bởi dấu cách.

**Đầu ra (Output):**
* Một dòng gồm $N$ kết quả (\`NA\` hoặc số thực \`:.2f\`) cách nhau bởi dấu cách.

**Ràng buộc (Constraints):**
* $1 \\le N, W \\le 10^5$

**Sample Test Case:**
* **Input:**
\`\`\`text
5 3
10 20 30 40 50
\`\`\`
* **Output:** \`NA NA 20.00 30.00 40.00\`
* **Giải thích:** Hai vị trí đầu chưa đủ $3$ ngày nên là \`NA\`; các vị trí sau lần lượt là trung bình của \`(10,20,30)\`, \`(20,30,40)\`, \`(30,40,50)\`.`,
    starterCode: `# Tính trung bình trượt (Rolling Mean) cửa sổ W trong O(N)
`,
    solutionCode: `n, w = [int(x) for x in input().split()]
vals = [float(x) for x in input().split()]

out = []
window_sum = 0.0

for i, val in enumerate(vals):
    window_sum += val
    if i >= w:
        window_sum -= vals[i - w]
    if i < w - 1:
        out.append("NA")
    else:
        out.append(f"{window_sum / w:.2f}")

print(" ".join(out))
`,
    hints: [
      'Duy trì biến tổng cửa sổ window_sum: mỗi bước cộng phần tử mới vals[i], và khi i >= w thì trừ phần tử vừa rời cửa sổ vals[i - w].',
      'Khi i < w - 1 thì chưa đủ độ dài cửa sổ nên đẩy "NA" vào kết quả.',
      'Cách viết này xử lý tự động cả trường hợp biên W > N (in toàn "NA").',
    ],
    testCases: [
      { id: 't1', input: '5 3\n10 20 30 40 50', expectedOutput: 'NA NA 20.00 30.00 40.00', isHidden: false },
      { id: 't2', input: '4 2\n1 3 5 7', expectedOutput: 'NA 2.00 4.00 6.00', isHidden: false },
      { id: 't3', input: '3 4\n10 20 30', expectedOutput: 'NA NA NA', isHidden: true, explanation: 'Bẫy biên W > N' },
      { id: 't4', input: '3 1\n5 10 15', expectedOutput: '5.00 10.00 15.00', isHidden: true },
    ],
    astRules: { mustUseNodes: ['For'], forbidHardcodedOutput: true },
  },

  // =========================================================================
  // NHÓM 3: TỔNG HỢP TIỀN AI & PIPELINE DỮ LIỆU (4 BÀI)
  // =========================================================================
  {
    id: 'ar-c9-13',
    stageId: 9,
    moduleIds: ['m14-data'],
    order: 13,
    title: 'Feature Engineering: One-Hot Encoding & Đặc trưng Thời gian',
    category: 'synthesis',
    difficulty: 6,
    estimatedMinutes: 10,
    tags: ['feature-engineering', 'one-hot', 'datetime', 'log1p'],
    statementMarkdown: `**Mô tả bài toán:**
Mô hình học máy chỉ đọc được số. Hãy viết bộ trích xuất đặc trưng (Feature Engineering) biến đổi từng bản ghi \`<city> <YYYY-MM-DD> <amount>\` thành vector số gồm $3$ phần nối liền nhau:
1. **One-Hot Encoding** cho \`city\` dựa trên danh sách các thành phố cho sẵn ở dòng 1 (ghi \`1\` ở vị trí khớp, \`0\` ở các vị trí khác).
2. **Đặc trưng cuối tuần (\`is_weekend\`):** \`1\` nếu ngày rơi vào Thứ Bảy hoặc Chủ Nhật, ngược lại \`0\`.
3. **Biến đổi Log (\`log_amount\`):** $\\ln(1 + \\text{amount})$ bằng \`math.log1p(amount)\`, làm tròn $2$ chữ số thập phân (giúp giảm độ lệch phải của dữ liệu tiền tệ).

**Đầu vào (Input):**
* Dòng 1: Danh sách các thành phố hợp lệ cách nhau bởi dấu cách.
* Dòng 2: Số nguyên dương $N$.
* $N$ dòng tiếp theo: \`<city> <YYYY-MM-DD> <amount>\`.

**Đầu ra (Output):**
* $N$ dòng, mỗi dòng là vector đặc trưng cách nhau bởi dấu cách.

**Ràng buộc (Constraints):**
* $1 \\le N \\le 500$, $\\text{amount} \\ge 0$

**Sample Test Case:**
* **Input:**
\`\`\`text
HN HCM DN
2
HN 2026-11-28 0
HCM 2026-11-23 99
\`\`\`
* **Output:**
\`\`\`text
1 0 0 1 0.00
0 1 0 0 4.61
\`\`\`
* **Giải thích:** \`2026-11-28\` là Thứ Bảy (\`1\`) và $\\ln(1 + 0) = 0.00$; \`2026-11-23\` là Thứ Hai (\`0\`) và $\\ln(100) \\approx 4.61$.`,
    starterCode: `# Biến đổi dữ liệu thô thành vector đặc trưng: One-Hot + is_weekend + log1p(amount)
from datetime import date
import math
`,
    solutionCode: `from datetime import date
import math

categories = input().split()
n = int(input())

for _ in range(n):
    city, date_str, amt_str = input().split()
    one_hot = ["1" if c == city else "0" for c in categories]
    is_weekend = "1" if date.fromisoformat(date_str).weekday() >= 5 else "0"
    log_amt = f"{math.log1p(float(amt_str)):.2f}"
    print(" ".join(one_hot + [is_weekend, log_amt]))
`,
    hints: [
      'Với danh sách categories cố định, vector One-Hot có thể tạo gọn bằng ["1" if c == city else "0" for c in categories] (thành phố lạ tự động thành toàn 0).',
      'date.fromisoformat(date_str).weekday() trả về 5 (Thứ Bảy) hoặc 6 (Chủ Nhật).',
      'Hàm math.log1p(x) tính ln(1 + x) chính xác hơn math.log(1 + x) khi x nhỏ và an toàn tại x = 0.',
    ],
    testCases: [
      { id: 't1', input: 'HN HCM DN\n2\nHN 2026-11-28 0\nHCM 2026-11-23 99', expectedOutput: '1 0 0 1 0.00\n0 1 0 0 4.61', isHidden: false },
      { id: 't2', input: 'A B\n2\nB 2026-11-29 1\nC 2026-11-25 0', expectedOutput: '0 1 1 0.69\n0 0 0 0.00', isHidden: true, explanation: 'Bẫy danh mục lạ C ra vector 0 0' },
    ],
    astRules: { mustUseNodes: ['For'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c9-14',
    stageId: 9,
    moduleIds: ['m14-data'],
    order: 14,
    title: 'Đường ống ETL Thương mại Điện tử (2 CSV -> JSON)',
    category: 'synthesis',
    difficulty: 7,
    estimatedMinutes: 12,
    tags: ['etl', 'csv', 'json', 'memfs', 'data-pipeline'],
    statementMarkdown: `**Mô tả bài toán:**
Xây dựng một đường ống ETL hoàn chỉnh trên \`MEMFS\`:
1. **Extract:** Lưu bảng sản phẩm (\`pid,price\`) vào \`products_c9_14.csv\` và bảng đơn hàng (\`oid,pid,qty,status\`) vào \`orders_c9_14.csv\`, rồi đọc lại bằng \`csv.DictReader\`.
2. **Transform:** Chỉ giữ các đơn hàng thỏa đủ $3$ điều kiện: \`status == "PAID"\`, \`int(qty) > 0\`, và \`pid\` tồn tại trong bảng sản phẩm. Tính tổng doanh thu, số đơn hợp lệ và doanh thu theo từng \`pid\`.
3. **Load:** Ghi báo cáo vào \`etl_c9_14.json\` (\`sort_keys=True\`) theo cấu trúc \`{"by_product": {...}, "total_revenue": ..., "valid_orders": ...}\` rồi đọc lại in ra màn hình.

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên $P, O$ (số dòng của từng file CSV tính cả tiêu đề).
* $P$ dòng tiếp theo: Nội dung \`products_c9_14.csv\`.
* $O$ dòng tiếp theo: Nội dung \`orders_c9_14.csv\`.

**Đầu ra (Output):**
* Chuỗi JSON đọc từ \`etl_c9_14.json\`.

**Ràng buộc (Constraints):**
* $2 \\le P, O \\le 500$

**Sample Test Case:**
* **Input:**
\`\`\`text
3 5
pid,price
P1,100
P2,50
oid,pid,qty,status
O1,P1,2,PAID
O2,P1,3,CANCELLED
O3,P2,4,PAID
O4,P9,1,PAID
\`\`\`
* **Output:** \`{"by_product": {"P1": 200, "P2": 200}, "total_revenue": 400, "valid_orders": 2}\`
* **Giải thích:** Chỉ đơn \`O1\` và \`O3\` hợp lệ; \`O2\` bị hủy và \`O4\` có mã sản phẩm không tồn tại.`,
    starterCode: `# Xây dựng đường ống ETL đọc 2 file CSV từ MEMFS, lọc/ghép và xuất báo cáo JSON
import csv
import json
`,
    solutionCode: `import csv
import json

p_lines_cnt, o_lines_cnt = [int(x) for x in input().split()]
p_lines = [input() for _ in range(p_lines_cnt)]
o_lines = [input() for _ in range(o_lines_cnt)]

with open("products_c9_14.csv", "w", encoding="utf-8", newline="") as f:
    f.write("\\n".join(p_lines) + "\\n")

with open("orders_c9_14.csv", "w", encoding="utf-8", newline="") as f:
    f.write("\\n".join(o_lines) + "\\n")

prices = {}
with open("products_c9_14.csv", "r", encoding="utf-8", newline="") as f:
    for row in csv.DictReader(f):
        prices[row["pid"].strip()] = int(row["price"].strip())

by_product = {}
total_revenue = 0
valid_orders = 0

with open("orders_c9_14.csv", "r", encoding="utf-8", newline="") as f:
    for row in csv.DictReader(f):
        status = row["status"].strip()
        pid = row["pid"].strip()
        qty = int(row["qty"].strip())
        if status != "PAID" or qty <= 0 or pid not in prices:
            continue
        rev = qty * prices[pid]
        by_product[pid] = by_product.get(pid, 0) + rev
        total_revenue += rev
        valid_orders += 1

report = {
    "by_product": by_product,
    "total_revenue": total_revenue,
    "valid_orders": valid_orders,
}

with open("etl_c9_14.json", "w", encoding="utf-8") as f:
    json.dump(report, f, sort_keys=True)

with open("etl_c9_14.json", "r", encoding="utf-8") as f:
    print(f.read())
`,
    hints: [
      'Lưu bảng products vào dict prices[pid] = price trước để thực hiện bước Transform trong O(O).',
      'Kiểm tra đồng thời 3 điều kiện loại bỏ: status != "PAID", qty <= 0, và pid not in prices.',
      'Dùng json.dump(report, f, sort_keys=True) để cấu trúc JSON đầu ra luôn nhất quán thứ tự khóa.',
    ],
    testCases: [
      {
        id: 't1',
        input: '3 5\npid,price\nP1,100\nP2,50\noid,pid,qty,status\nO1,P1,2,PAID\nO2,P1,3,CANCELLED\nO3,P2,4,PAID\nO4,P9,1,PAID',
        expectedOutput: '{"by_product": {"P1": 200, "P2": 200}, "total_revenue": 400, "valid_orders": 2}',
        isHidden: false,
      },
      {
        id: 't2',
        input: '2 3\npid,price\nP1,200\noid,pid,qty,status\nO1,P1,0,PAID\nO2,P1,-2,PAID',
        expectedOutput: '{"by_product": {}, "total_revenue": 0, "valid_orders": 0}',
        isHidden: true,
      },
    ],
    astRules: { mustUseNodes: ['With'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c9-15',
    stageId: 9,
    moduleIds: ['m14-data'],
    order: 15,
    title: 'Hệ thống gợi ý phim (User-Based Collaborative Filtering)',
    category: 'synthesis',
    difficulty: 7,
    estimatedMinutes: 12,
    tags: ['recommender-system', 'cosine-similarity', 'matrix'],
    statementMarkdown: `**Mô tả bài toán:**
Cho ma trận đánh giá gồm $U$ người dùng ($0$ đến $U - 1$) và $M$ bộ phim ($0$ đến $M - 1$), trong đó \`0\` nghĩa là chưa xem và \`1..5\` là điểm đánh giá. Hãy xây dựng bộ gợi ý phim cho **người dùng \`0\`**:
1. Tính Cosine Similarity giữa vector đánh giá của người dùng \`0\` và từng người dùng $v \\in [1, U - 1]$.
2. Chọn người dùng $v^*$ có độ tương đồng **lớn nhất và lớn hơn $0$** (hòa chọn chỉ số $v$ nhỏ hơn).
3. Gợi ý các bộ phim mà người dùng \`0\` **chưa xem** (\`== 0\`) nhưng $v^*$ **đã xem** (\`> 0\`), sắp xếp theo điểm của $v^*$ **giảm dần** (bằng nhau thì chỉ số phim tăng dần).

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên dương $U, M$ ($U \\ge 2$).
* $U$ dòng tiếp theo: Mỗi dòng gồm $M$ số nguyên trong đoạn $[0, 5]$.

**Đầu ra (Output):**
* Nếu không có người dùng nào có độ tương đồng $> 0$: In duy nhất \`NO_SIMILAR_USER\`.
* Ngược lại:
  * Dòng 1: \`BEST_USER: <v*> (<cos:.4f>)\`.
  * Dòng 2: \`RECOMMEND: <cac_chi_so_phim>\` (nếu không có phim mới nào để gợi ý thì in \`RECOMMEND: NONE\`).

**Ràng buộc (Constraints):**
* $2 \\le U \\le 200$, $1 \\le M \\le 200$

**Sample Test Case:**
* **Input:**
\`\`\`text
3 4
5 4 0 0
5 4 5 2
0 0 5 5
\`\`\`
* **Output:**
\`\`\`text
BEST_USER: 1 (0.7653)
RECOMMEND: 2 3
\`\`\`
* **Giải thích:** Người dùng \`1\` giống người dùng \`0\` nhất ($\\cos \\approx 0.7653$), gợi ý phim \`2\` (điểm $5$) trước phim \`3\` (điểm $2$).`,
    starterCode: `# Xây dựng bộ gợi ý phim theo người dùng gần nhất (Cosine Similarity)
import math
`,
    solutionCode: `import math

def cosine_sim(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    if na == 0 or nb == 0:
        return 0.0
    return dot / (na * nb)

u_cnt, m_cnt = [int(x) for x in input().split()]
ratings = [[int(x) for x in input().split()] for _ in range(u_cnt)]

target = ratings[0]
best_user = -1
best_sim = 0.0

for v in range(1, u_cnt):
    sim = cosine_sim(target, ratings[v])
    if sim > best_sim:
        best_sim = sim
        best_user = v

if best_user == -1:
    print("NO_SIMILAR_USER")
else:
    print(f"BEST_USER: {best_user} ({best_sim:.4f})")
    candidates = [
        (ratings[best_user][m], m)
        for m in range(m_cnt)
        if target[m] == 0 and ratings[best_user][m] > 0
    ]
    candidates.sort(key=lambda item: (-item[0], item[1]))
    if candidates:
        print("RECOMMEND: " + " ".join(str(m) for _, m in candidates))
    else:
        print("RECOMMEND: NONE")
`,
    hints: [
      'Duyệt v từ 1 đến U - 1, chỉ cập nhật best_user khi sim > best_sim (dấu > ngặt tự động ưu tiên chỉ số v nhỏ hơn khi hòa).',
      'Lọc các phim thỏa đồng thời target[m] == 0 và ratings[best_user][m] > 0.',
      'Sắp xếp các phim gợi ý theo (-diem_cua_best_user, chi_so_phim).',
    ],
    testCases: [
      { id: 't1', input: '3 4\n5 4 0 0\n5 4 5 2\n0 0 5 5', expectedOutput: 'BEST_USER: 1 (0.7653)\nRECOMMEND: 2 3', isHidden: false },
      { id: 't2', input: '2 3\n0 3 0\n0 4 3', expectedOutput: 'BEST_USER: 1 (0.8000)\nRECOMMEND: 2', isHidden: false },
      { id: 't3', input: '2 2\n5 4\n5 4', expectedOutput: 'BEST_USER: 1 (1.0000)\nRECOMMEND: NONE', isHidden: true },
      { id: 't4', input: '2 2\n5 0\n0 5', expectedOutput: 'NO_SIMILAR_USER', isHidden: true },
    ],
    astRules: { mustUseNodes: ['FunctionDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c9-16',
    stageId: 9,
    moduleIds: ['m14-data'],
    order: 16,
    title: 'Trực quan hóa dữ liệu: Biểu đồ cột chuẩn hóa & Tổng kết JSON',
    category: 'synthesis',
    difficulty: 6,
    estimatedMinutes: 10,
    tags: ['visualization', 'bar-chart', 'json', 'aggregation'],
    statementMarkdown: `**Mô tả bài toán:**
Cho $N$ bản ghi thống kê \`<nhan> <gia_tri>\` (các nhãn trùng nhau cần cộng dồn giá trị). Hãy:
1. Sắp xếp các nhãn theo tổng giá trị **giảm dần** (bằng nhau thì theo tên nhãn tăng dần A–Z).
2. Vẽ biểu đồ cột ngang chuẩn hóa trên chiều rộng tối đa $20$ ký tự \`#\`: độ dài thanh bằng \`round(val / max_val * 20)\` (nếu \`max_val == 0\` thì độ dài $0$).
3. In từng dòng dạng \`f"{label:<10} | {bar:<20} | {val}"\` và dòng cuối in đối tượng JSON \`{"max": max_val, "total": sum_val}\`.

**Đầu vào (Input):**
* Dòng 1: Số nguyên dương $N$.
* $N$ dòng tiếp theo: \`<nhan> <gia_tri>\` (giá trị là số nguyên không âm, nhãn dài tối đa $10$ ký tự).

**Đầu ra (Output):**
* Các dòng biểu đồ cột và dòng cuối là chuỗi JSON tổng hợp.

**Ràng buộc (Constraints):**
* $1 \\le N \\le 500$

**Sample Test Case:**
* **Input:**
\`\`\`text
3
Python 100
JS 50
Python 100
\`\`\`
* **Output:**
\`\`\`text
Python     | #################### | 200
JS         | #####                | 50
{"max": 200, "total": 250}
\`\`\`
* **Giải thích:** \`Python\` cộng dồn thành $200$ ($20$ dấu \`#\`), \`JS\` bằng $50$ ($5$ dấu \`#\`), tổng cộng $250$.`,
    starterCode: `# Cộng dồn theo nhãn, vẽ biểu đồ cột ngang chuẩn hóa 20 ô và xuất JSON tổng hợp
import json
`,
    solutionCode: `import json

n = int(input())
totals = {}
for _ in range(n):
    label, val_str = input().split()
    totals[label] = totals.get(label, 0) + int(val_str)

items = sorted(totals.items(), key=lambda x: (-x[1], x[0]))
max_val = items[0][1]
sum_val = sum(v for _, v in items)

for label, val in items:
    bar_len = round(val / max_val * 20) if max_val > 0 else 0
    bar = "#" * bar_len
    print(f"{label:<10} | {bar:<20} | {val}")

print(json.dumps({"max": max_val, "total": sum_val}, sort_keys=True))
`,
    hints: [
      'Cộng dồn giá trị của các nhãn trùng lặp vào dict totals trước khi tìm max_val.',
      'Chú ý xử lý biên khi tất cả giá trị đều bằng 0 (max_val == 0) để tránh chia cho 0.',
      'Dùng f"{label:<10} | {bar:<20} | {val}" để căn cột thẳng hàng chuẩn xác.',
    ],
    testCases: [
      {
        id: 't1',
        input: '3\nPython 100\nJS 50\nPython 100',
        expectedOutput: 'Python     | #################### | 200\nJS         | #####                | 50\n{"max": 200, "total": 250}',
        isHidden: false,
      },
      {
        id: 't2',
        input: '2\nA 0\nB 0',
        expectedOutput: 'A          |                      | 0\nB          |                      | 0\n{"max": 0, "total": 0}',
        isHidden: true,
      },
    ],
    astRules: { mustUseNodes: ['JoinedStr'], forbidHardcodedOutput: true },
  },
];