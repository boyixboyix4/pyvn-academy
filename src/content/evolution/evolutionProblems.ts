import type { LessonSpec } from '../../types/lesson';

export interface EvolutionSampleSpec {
  inputLines: string[];
  outputLines: string[];
  explanationVi: string;
}

export interface EvolutionLevelSpec {
  id: string;
  levelNumber: 1 | 2 | 3;
  badgeVi: string;
  titleVi: string;
  complexityBadge: string;
  whyOldFailedVi?: string;
  descriptionMd: string;
  inputItems: string[];
  outputItems: string[];
  constraints: string[];
  sample: EvolutionSampleSpec;
  starterCode: string;
  solutionCode: string;
  hintVi: string;
  challenge: LessonSpec['codingChallenge'];
}

export interface EvolutionChainSpec {
  id: string;
  order: number;
  titleVi: string;
  shortTitleVi: string;
  taglineVi: string;
  levels: EvolutionLevelSpec[];
}

function makeStepGuardAssert(
  benchmarkLines: string[],
  expectedSubstring: string,
  tooSlowMessageVi: string,
  maxLineEvents = 320_000,
): string {
  const linesLiteral = JSON.stringify(benchmarkLines);
  const expectedLiteral = JSON.stringify(expectedSubstring);
  const msgLiteral = JSON.stringify(tooSlowMessageVi);

  return `import builtins, io, sys
from contextlib import redirect_stdout

_bench_lines = ${linesLiteral}
_bench_iter = iter(_bench_lines)
_bench_buf = io.StringIO()
_orig_input = builtins.input
_steps = 0

def _bench_input(prompt=""):
    if prompt:
        _bench_buf.write(str(prompt))
    return str(next(_bench_iter))

def _tracer(frame, event, arg):
    global _steps
    if event == "line":
        _steps += 1
        if _steps > ${maxLineEvents}:
            raise TimeoutError("STEP_LIMIT")
    return _tracer

_old_trace = sys.gettrace()
try:
    builtins.input = _bench_input
    sys.settrace(_tracer)
    with redirect_stdout(_bench_buf):
        exec(compile(user_source, "<evolution_bench>", "exec"), {"__name__": "__main__"})
except TimeoutError:
    raise AssertionError(${msgLiteral})
finally:
    sys.settrace(_old_trace)
    builtins.input = _orig_input

_out = _bench_buf.getvalue()
assert ${expectedLiteral} in _out, "Kết quả trên bộ dữ liệu lớn chưa khớp kỳ vọng."
`;
}

const RANGE_SUM_BENCH_ARR = Array.from({ length: 1200 }, (_, i) => (i % 9) + 1).join(' ');
const RANGE_SUM_LV2_BENCH_LINES = [
  '1200 600',
  RANGE_SUM_BENCH_ARR,
  ...Array.from({ length: 600 }, () => '0 1199'),
];
// Expected sum for 1200 elements cycling 1..9: 1200/9 = 133*45 + (1+2+3) = 5991 -> wait 1200 % 9 = 3 -> 133*45 + 6 = 5991

const RANGE_SUM_LV3_BENCH_LINES = [
  '1000 450',
  Array.from({ length: 1000 }, () => '1').join(' '),
  ...Array.from({ length: 449 }, (_, i) => (i % 2 === 0 ? `1 ${i % 1000} 2` : '2 0 999')),
  '2 0 999',
];
// 449 ops: i=0..448, even indices are 225 updates setting idx 0,2,4,...,448 from 1 -> 2 (+225 total)
// Final query `2 0 999` outputs 1225!

const TWO_SUM_LV2_BENCH_ARR = [
  ...Array.from({ length: 900 }, () => 1),
  4000,
  6000,
].join(' ');
const TWO_SUM_LV2_BENCH_LINES = ['902 10000', TWO_SUM_LV2_BENCH_ARR];

const TWO_SUM_LV3_BENCH_ARR = Array.from({ length: 700 }, () => 5).join(' ');
const TWO_SUM_LV3_BENCH_LINES = ['700 10', TWO_SUM_LV3_BENCH_ARR];
// C(700, 2) = 700 * 699 / 2 = 244650

export const EVOLUTION_CHAINS: EvolutionChainSpec[] = [
  {
    id: 'evo-range-sum',
    order: 1,
    titleVi: 'Chuỗi 1 — Bài toán Tính tổng đoạn [L, R]',
    shortTitleVi: '1. Tổng đoạn [L, R]',
    taglineVi:
      'Từ vòng lặp trực diện $O(N)$ đến Mảng cộng dồn $O(1)$ và Fenwick Tree $O(\\log N)$.',
    levels: [
      {
        id: 'evo-range-sum-lv1',
        levelNumber: 1,
        badgeVi: 'Cấp 1 · Khởi động',
        titleVi: 'Tính tổng một đoạn $[L, R]$ bằng vòng lặp',
        complexityBadge: 'O(N)',
        descriptionMd:
          'Cho dãy gồm $N$ số nguyên $A_0, A_1, \\dots, A_{N-1}$ và một đoạn chỉ số $[L, R]$. Hãy tính tổng các phần tử từ vị trí $L$ đến vị trí $R$ ($\\sum_{i=L}^{R} A_i$).',
        inputItems: [
          'Dòng 1: Số nguyên dương $N$.',
          'Dòng 2: $N$ số nguyên $A_i$ cách nhau bởi dấu cách.',
          'Dòng 3: Hai số nguyên $L$ và $R$ ($0 \\le L \\le R < N$).',
        ],
        outputItems: [
          'In ra một số nguyên duy nhất là tổng các phần tử thuộc đoạn $[L, R]$.',
        ],
        constraints: [
          '$1 \\le N \\le 10^3$',
          '$-10^6 \\le A_i \\le 10^6$',
        ],
        sample: {
          inputLines: ['5', '2 4 6 8 10', '1 3'],
          outputLines: ['18'],
          explanationVi:
            'Các phần tử từ chỉ số $1$ đến $3$ là $4 + 6 + 8 = 18$.',
        },
        starterCode: `n = int(input())
arr = list(map(int, input().split()))
l, r = map(int, input().split())

# Tính tổng từ vị trí l đến r và in kết quả
tong = 0
for i in range(l, r + 1):
    tong += arr[i]

print(tong)
`,
        solutionCode: `n = int(input())
arr = list(map(int, input().split()))
l, r = map(int, input().split())

tong = 0
for i in range(l, r + 1):
    tong += arr[i]

print(tong)
`,
        hintVi:
          'Dùng vòng lặp `for i in range(l, r + 1): tong += arr[i]` hoặc `sum(arr[l : r + 1])`.',
        challenge: {
          promptVi: 'Tính tổng đoạn [L, R] với N <= 1000.',
          starterFiles: { 'main.py': '' },
          solutionCode: `n = int(input())
arr = list(map(int, input().split()))
l, r = map(int, input().split())
print(sum(arr[l : r + 1]))`,
          progressiveHintsVi: ['Dùng range(l, r + 1)', 'Cộng dồn vào tong', 'print(tong)'],
          astRules: { forbidHardcodedOutput: true },
          testCases: [
            {
              id: 'evo-rs1-sample',
              descriptionVi: 'Mẫu cơ bản đoạn [1, 3]',
              isHidden: false,
              stdinLines: ['5', '2 4 6 8 10', '1 3'],
              expectedStdoutContains: ['18'],
            },
            {
              id: 'evo-rs1-single',
              descriptionVi: 'Trường hợp biên đoạn chỉ có 1 phần tử [2, 2]',
              isHidden: false,
              stdinLines: ['4', '-5 12 7 -3', '2 2'],
              expectedStdoutContains: ['7'],
            },
            {
              id: 'evo-rs1-full',
              descriptionVi: 'Tổng toàn dãy có số âm',
              isHidden: true,
              stdinLines: ['4', '10 -4 5 -11', '0 3'],
              expectedStdoutContains: ['0'],
            },
          ],
        },
      },
      {
        id: 'evo-range-sum-lv2',
        levelNumber: 2,
        badgeVi: 'Cấp 2 · Tối ưu',
        titleVi: 'Trả lời $Q$ truy vấn tổng đoạn bằng Mảng cộng dồn',
        complexityBadge: 'O(N + Q)',
        whyOldFailedVi:
          'Ở Cấp 1, mỗi truy vấn phải duyệt lại tối đa $N$ phần tử nên $Q$ truy vấn tốn $O(N \\times Q)$. Khi $N, Q = 10^5$, số phép cộng vọt lên $10^{10}$ làm chương trình quá thời gian.\n\n**Giải pháp:** Dựng trước mảng cộng dồn $P$ dài $N + 1$ trong $O(N)$ với $P[i + 1] = P[i] + A[i]$. Khi đó mỗi truy vấn $[L, R]$ chỉ tốn đúng **1 phép trừ** $O(1)$: $P[R + 1] - P[L]$.',
        descriptionMd:
          'Vẫn là bài toán tính tổng đoạn $[L, R]$, nhưng lần này bạn phải trả lời liên tiếp $Q$ truy vấn trên cùng một dãy $A$ kích thước lớn.',
        inputItems: [
          'Dòng 1: Hai số nguyên $N$ và $Q$.',
          'Dòng 2: $N$ số nguyên $A_0, A_1, \\dots, A_{N-1}$.',
          '$Q$ dòng tiếp theo: Mỗi dòng chứa cặp $L$ và $R$ ($0 \\le L \\le R < N$).',
        ],
        outputItems: [
          'In ra $Q$ dòng, dòng thứ $k$ là tổng đoạn $[L, R]$ của truy vấn thứ $k$.',
        ],
        constraints: [
          '$1 \\le N, Q \\le 10^5$',
          '$-10^6 \\le A_i \\le 10^6$',
          'Độ phức tạp mục tiêu: $O(N + Q)$ với mảng cộng dồn Prefix Sum.',
        ],
        sample: {
          inputLines: ['5 2', '2 4 6 8 10', '1 3', '0 4'],
          outputLines: ['18', '30'],
          explanationVi:
            'Với $P = [0, 2, 6, 12, 20, 30]$: đoạn $[1, 3]$ là $P[4] - P[1] = 20 - 2 = 18$; đoạn $[0, 4]$ là $P[5] - P[0] = 30$.',
        },
        starterCode: `n, q = map(int, input().split())
arr = list(map(int, input().split()))

# Nâng cấp từ Cấp 1: Dựng mảng cộng dồn pref độ dài n + 1 trước khi đọc Q truy vấn
`,
        solutionCode: `n, q = map(int, input().split())
arr = list(map(int, input().split()))

pref = [0] * (n + 1)
for i in range(n):
    pref[i + 1] = pref[i] + arr[i]

out = []
for _ in range(q):
    l, r = map(int, input().split())
    out.append(str(pref[r + 1] - pref[l]))

print("\\n".join(out))
`,
        hintVi:
          'Khởi tạo `pref = [0] * (n + 1)`, tính `pref[i + 1] = pref[i] + arr[i]`, rồi mỗi truy vấn lấy `pref[r + 1] - pref[l]`.',
        challenge: {
          promptVi: 'Trả lời Q truy vấn tổng đoạn bằng Prefix Sum.',
          starterFiles: { 'main.py': '' },
          solutionCode: `n, q = map(int, input().split())
arr = list(map(int, input().split()))
pref = [0] * (n + 1)
for i in range(n):
    pref[i + 1] = pref[i] + arr[i]
for _ in range(q):
    l, r = map(int, input().split())
    print(pref[r + 1] - pref[l])`,
          progressiveHintsVi: ['Tạo pref = [0]*(n+1)', 'pref[r+1] - pref[l]', 'Không lặp l..r trong truy vấn'],
          astRules: { forbidHardcodedOutput: true },
          testCases: [
            {
              id: 'evo-rs2-sample',
              descriptionVi: 'Mẫu 2 truy vấn trên dãy 5 số',
              isHidden: false,
              stdinLines: ['5 2', '2 4 6 8 10', '1 3', '0 4'],
              expectedStdoutContains: ['18', '30'],
            },
            {
              id: 'evo-rs2-neg',
              descriptionVi: 'Dãy có số âm và truy vấn 1 phần tử',
              isHidden: false,
              stdinLines: ['4 2', '-3 7 -2 8', '0 0', '1 3'],
              expectedStdoutContains: ['-3', '13'],
            },
            {
              id: 'evo-rs2-perf',
              descriptionVi: 'Kiểm tra hiệu năng O(N + Q) trên dữ liệu lớn',
              isHidden: true,
              stdinLines: ['5 1', '1 2 3 4 5', '0 4'],
              expectedStdoutContains: ['15'],
              pythonAssertCode: makeStepGuardAssert(
                RANGE_SUM_LV2_BENCH_LINES,
                '5991',
                'Thuật toán quá chậm cho N, Q lớn (độ phức tạp O(N×Q)). Hãy dựng mảng cộng dồn Prefix Sum trước khi xử lý truy vấn!',
                260_000,
              ),
            },
          ],
        },
      },
      {
        id: 'evo-range-sum-lv3',
        levelNumber: 3,
        badgeVi: 'Cấp 3 · Nâng cao',
        titleVi: 'Mảng động vừa cập nhật điểm vừa tính tổng đoạn',
        complexityBadge: 'O(Q log N)',
        whyOldFailedVi:
          'Mảng cộng dồn $P$ ở Cấp 2 chỉ nhanh khi dãy $A$ đứng yên. Nếu bài toán cho phép xen kẽ thao tác **cập nhật** $A[idx] = val$ và **hỏi tổng** $[L, R]$, việc tính lại $P$ sau mỗi lần sửa tốn $O(N)$, kéo độ phức tạp quay về $O(N \\times Q) \\approx 2{,}5 \\times 10^9$.\n\n**Giải pháp:** Dùng cây **Fenwick Tree (BIT)** lưu các tổng lũy thừa 2 để cả cập nhật lẫn truy vấn tổng đoạn chỉ mất $O(\\log N)$.',
        descriptionMd:
          'Dãy số $A$ giờ đây có thể thay đổi giá trị trong quá trình xử lý. Hãy thực hiện lần lượt $Q$ thao tác thuộc 2 loại: cập nhật phần tử tại chỉ số $idx$ thành giá trị $val$, hoặc tính tổng đoạn $[L, R]$.',
        inputItems: [
          'Dòng 1: Hai số nguyên $N$ và $Q$.',
          'Dòng 2: $N$ số nguyên ban đầu $A_0, \\dots, A_{N-1}$.',
          '$Q$ dòng tiếp theo: Dạng `1 idx val` (gán $A[idx] = val$) hoặc `2 L R` (in tổng đoạn $[L, R]$).',
        ],
        outputItems: [
          'Với mỗi thao tác loại `2`, in kết quả tổng đoạn trên một dòng.',
        ],
        constraints: [
          '$1 \\le N, Q \\le 5 \\times 10^4$',
          '$0 \\le idx < N$ và $0 \\le L \\le R < N$',
          'Độ phức tạp mục tiêu: $O(\\log N)$ cho mỗi thao tác (Fenwick Tree).',
        ],
        sample: {
          inputLines: ['5 3', '2 4 6 8 10', '2 1 3', '1 2 10', '2 1 3'],
          outputLines: ['18', '22'],
          explanationVi:
            'Ban đầu tổng $[1, 3] = 4 + 6 + 8 = 18$. Sau khi gán $A[2] = 10$, dãy thành $[2, 4, 10, 8, 10]$ nên tổng $[1, 3] = 4 + 10 + 8 = 22$.',
        },
        starterCode: `n, q = map(int, input().split())
arr = list(map(int, input().split()))

# Gợi ý: Xây dựng Fenwick Tree (BIT 1-indexed) hỗ trợ add(idx, delta) và prefix_sum(idx)
`,
        solutionCode: `n, q = map(int, input().split())
arr = list(map(int, input().split()))

bit = [0] * (n + 1)

def bit_add(pos: int, delta: int) -> None:
    i = pos + 1
    while i <= n:
        bit[i] += delta
        i += i & -i

def bit_prefix(pos: int) -> int:
    s = 0
    i = pos + 1
    while i > 0:
        s += bit[i]
        i -= i & -i
    return s

for idx, val in enumerate(arr):
    bit_add(idx, val)

out = []
for _ in range(q):
    op, a, b = map(int, input().split())
    if op == 1:
        delta = b - arr[a]
        arr[a] = b
        bit_add(a, delta)
    else:
        total = bit_prefix(b) - (bit_prefix(a - 1) if a > 0 else 0)
        out.append(str(total))

print("\\n".join(out))
`,
        hintVi:
          'Với Fenwick Tree 1-indexed: cập nhật nhảy tiến bằng `i += i & -i`, cộng dồn lùi bằng `i -= i & -i`. Khi gán `arr[a] = b`, truyền phần chênh `delta = b - arr[a]`.',
        challenge: {
          promptVi: 'Xử lý cập nhật điểm và truy vấn tổng đoạn bằng Fenwick Tree.',
          starterFiles: { 'main.py': '' },
          solutionCode: `n, q = map(int, input().split())
arr = list(map(int, input().split()))
bit = [0] * (n + 1)
def bit_add(pos, delta):
    i = pos + 1
    while i <= n:
        bit[i] += delta
        i += i & -i
def bit_prefix(pos):
    s = 0
    i = pos + 1
    while i > 0:
        s += bit[i]
        i -= i & -i
    return s
for idx, val in enumerate(arr):
    bit_add(idx, val)
for _ in range(q):
    op, a, b = map(int, input().split())
    if op == 1:
        bit_add(a, b - arr[a])
        arr[a] = b
    else:
        print(bit_prefix(b) - (bit_prefix(a - 1) if a > 0 else 0))`,
          progressiveHintsVi: ['BIT dùng i += i & -i', 'Query dùng i -= i & -i', 'Cập nhật phần chênh b - arr[a]'],
          astRules: { forbidHardcodedOutput: true },
          testCases: [
            {
              id: 'evo-rs3-sample',
              descriptionVi: 'Cập nhật 1 phần tử rồi hỏi lại tổng đoạn',
              isHidden: false,
              stdinLines: ['5 3', '2 4 6 8 10', '2 1 3', '1 2 10', '2 1 3'],
              expectedStdoutContains: ['18', '22'],
            },
            {
              id: 'evo-rs3-perf',
              descriptionVi: 'Kiểm tra tốc độ O(Q log N) khi cập nhật và hỏi xen kẽ',
              isHidden: true,
              stdinLines: ['3 2', '1 2 3', '1 0 5', '2 0 2'],
              expectedStdoutContains: ['10'],
              pythonAssertCode: makeStepGuardAssert(
                RANGE_SUM_LV3_BENCH_LINES,
                '1225',
                'Việc tính lại toàn mảng hoặc lặp L..R sau mỗi lần cập nhật tốn O(N×Q). Hãy dùng Fenwick Tree (BIT) để đạt O(log N) mỗi thao tác!',
                180_000,
              ),
            },
          ],
        },
      },
    ],
  },
  {
    id: 'evo-two-sum',
    order: 2,
    titleVi: 'Chuỗi 2 — Tìm cặp số có tổng bằng K (Two Sum)',
    shortTitleVi: '2. Cặp tổng bằng K',
    taglineVi:
      'Từ 2 vòng lặp $O(N^2)$ đến bảng băm `dict` $O(N)$ và đếm cặp trùng lặp.',
    levels: [
      {
        id: 'evo-two-sum-lv1',
        levelNumber: 1,
        badgeVi: 'Cấp 1 · Khởi động',
        titleVi: 'Tìm một cặp chỉ số có tổng bằng $K$ ($O(N^2)$)',
        complexityBadge: 'O(N²)',
        descriptionMd:
          'Cho mảng gồm $N$ số nguyên và một số mục tiêu $K$. Hãy tìm hai chỉ số phân biệt $i < j$ sao cho $A_i + A_j = K$. Nếu có nhiều cặp hợp lệ, in cặp bất kỳ (hoặc in `-1` nếu không tồn tại).',
        inputItems: [
          'Dòng 1: Hai số nguyên $N$ và $K$.',
          'Dòng 2: $N$ số nguyên $A_0, A_1, \\dots, A_{N-1}$.',
        ],
        outputItems: [
          'In ra hai chỉ số `i j` ($0 \\le i < j < N$) cách nhau bằng 1 dấu cách, hoặc `-1` nếu không tìm thấy.',
        ],
        constraints: ['$2 \\le N \\le 500$', '$-10^6 \\le A_i, K \\le 10^6$'],
        sample: {
          inputLines: ['4 9', '2 7 11 15'],
          outputLines: ['0 1'],
          explanationVi: '$A_0 + A_1 = 2 + 7 = 9$.',
        },
        starterCode: `n, k = map(int, input().split())
arr = list(map(int, input().split()))

# Duyệt cặp (i, j) với i < j để tìm arr[i] + arr[j] == k
ans = "-1"
for i in range(n):
    for j in range(i + 1, n):
        if arr[i] + arr[j] == k:
            ans = f"{i} {j}"
            break
    if ans != "-1":
        break

print(ans)
`,
        solutionCode: `n, k = map(int, input().split())
arr = list(map(int, input().split()))

ans = "-1"
for i in range(n):
    for j in range(i + 1, n):
        if arr[i] + arr[j] == k:
            ans = f"{i} {j}"
            break
    if ans != "-1":
        break

print(ans)
`,
        hintVi: 'Dùng hai vòng lặp lồng `for i in range(n): for j in range(i + 1, n):`.',
        challenge: {
          promptVi: 'Tìm cặp chỉ số có tổng bằng K.',
          starterFiles: { 'main.py': '' },
          solutionCode: `n, k = map(int, input().split())
arr = list(map(int, input().split()))
ans = "-1"
for i in range(n):
    for j in range(i + 1, n):
        if arr[i] + arr[j] == k:
            ans = f"{i} {j}"
            break
    if ans != "-1":
        break
print(ans)`,
          progressiveHintsVi: ['Lặp j từ i + 1', 'Kiểm tra arr[i] + arr[j] == k', 'Không thấy thì in -1'],
          astRules: { forbidHardcodedOutput: true },
          testCases: [
            {
              id: 'evo-ts1-sample',
              descriptionVi: 'Mẫu [2, 7, 11, 15], K = 9',
              isHidden: false,
              stdinLines: ['4 9', '2 7 11 15'],
              expectedStdoutContains: ['0 1'],
            },
            {
              id: 'evo-ts1-none',
              descriptionVi: 'Không có cặp nào thỏa mãn -> -1',
              isHidden: false,
              stdinLines: ['3 10', '1 2 4'],
              expectedStdoutContains: ['-1'],
            },
          ],
        },
      },
      {
        id: 'evo-two-sum-lv2',
        levelNumber: 2,
        badgeVi: 'Cấp 2 · Tối ưu',
        titleVi: 'Tìm cặp tổng bằng $K$ trong một lượt duyệt $O(N)$',
        complexityBadge: 'O(N)',
        whyOldFailedVi:
          'Ở Cấp 1, 2 vòng lặp lồng phải thử tới $\\frac{N(N-1)}{2}$ cặp. Khi $N = 10^5$, số phép so sánh đạt gần $5 \\times 10^9$ khiến trình duyệt bị treo.\n\n**Giải pháp:** Duyệt mảng một lần và dùng từ điển `seen = {}` để ghi nhớ vị trí của các phần tử đã đi qua. Tại phần tử `x`, kiểm tra `need = k - x in seen` trong $O(1)$.',
        descriptionMd:
          'Vẫn yêu cầu tìm hai chỉ số $i < j$ sao cho $A_i + A_j = K$, nhưng kích thước mảng tăng lên tới $10^5$ phần tử.',
        inputItems: [
          'Dòng 1: Hai số nguyên $N$ và $K$.',
          'Dòng 2: $N$ số nguyên $A_0, \\dots, A_{N-1}$.',
        ],
        outputItems: [
          'In ra `i j` ($0 \\le i < j < N$) hoặc `-1` nếu không có cặp nào.',
        ],
        constraints: [
          '$2 \\le N \\le 10^5$',
          'Độ phức tạp mục tiêu: $O(N)$ sử dụng `dict`.',
        ],
        sample: {
          inputLines: ['5 10', '3 1 8 2 6'],
          outputLines: ['2 3'],
          explanationVi: 'Khi duyệt đến $A_3 = 2$, phần bù $10 - 2 = 8$ đã có ở chỉ số $2$ nên kết quả là `2 3`.',
        },
        starterCode: `n, k = map(int, input().split())
arr = list(map(int, input().split()))

# Nâng cấp từ Cấp 1: Dùng dict seen để đạt độ phức tạp O(N)
`,
        solutionCode: `n, k = map(int, input().split())
arr = list(map(int, input().split()))

seen = {}
ans = "-1"
for i, x in enumerate(arr):
    need = k - x
    if need in seen:
        ans = f"{seen[need]} {i}"
        break
    seen[x] = i

print(ans)
`,
        hintVi:
          'Với mỗi `(i, x)` trong `enumerate(arr)`: kiểm tra `if (k - x) in seen:` trước rồi mới gán `seen[x] = i`.',
        challenge: {
          promptVi: 'Tìm cặp chỉ số có tổng bằng K trong O(N).',
          starterFiles: { 'main.py': '' },
          solutionCode: `n, k = map(int, input().split())
arr = list(map(int, input().split()))
seen = {}
ans = "-1"
for i, x in enumerate(arr):
    if k - x in seen:
        ans = f"{seen[k - x]} {i}"
        break
    seen[x] = i
print(ans)`,
          progressiveHintsVi: ['Tạo seen = {}', 'Kiểm tra k - x in seen', 'Lưu seen[x] = i'],
          astRules: { forbidHardcodedOutput: true },
          testCases: [
            {
              id: 'evo-ts2-sample',
              descriptionVi: 'Mẫu [3, 1, 8, 2, 6], K = 10 -> 2 3',
              isHidden: false,
              stdinLines: ['5 10', '3 1 8 2 6'],
              expectedStdoutContains: ['2 3'],
            },
            {
              id: 'evo-ts2-none',
              descriptionVi: 'Không trùng chính mình khi 5 + 5 = 10 nhưng chỉ có một số 5',
              isHidden: false,
              stdinLines: ['3 10', '5 1 2'],
              expectedStdoutContains: ['-1'],
            },
            {
              id: 'evo-ts2-perf',
              descriptionVi: 'Kiểm tra tốc độ O(N) với cặp nằm cuối mảng lớn',
              isHidden: true,
              stdinLines: ['4 9', '2 7 11 15'],
              expectedStdoutContains: ['0 1'],
              pythonAssertCode: makeStepGuardAssert(
                TWO_SUM_LV2_BENCH_LINES,
                '900 901',
                'Hai vòng lặp lồng O(N²) quá chậm trên dữ liệu lớn! Hãy dùng `dict` lưu phần bù để đạt O(N).',
                150_000,
              ),
            },
          ],
        },
      },
      {
        id: 'evo-two-sum-lv3',
        levelNumber: 3,
        badgeVi: 'Cấp 3 · Nâng cao',
        titleVi: 'Đếm tất cả cặp hợp lệ hỗ trợ phần tử trùng lặp',
        complexityBadge: 'O(N)',
        whyOldFailedVi:
          'Ở Cấp 2, `seen[x] = i` chỉ giữ lại một vị trí cuối cùng nên sẽ mất thông tin nếu có nhiều phần tử bằng nhau. Ví dụ mảng `[2, 2, 2, 2]` với $K = 4$ có tới $\\binom{4}{2} = 6$ cặp.\n\n**Giải pháp:** Đổi từ lưu vị trí sang lưu **bảng tần suất** `freq[x]`. Trước khi tăng `freq[x] += 1`, cộng thêm `freq.get(k - x, 0)` vào tổng số cặp.',
        descriptionMd:
          'Cho mảng gồm $N$ số nguyên (có thể chứa nhiều phần tử giống nhau hoặc số âm). Hãy đếm **tổng số cặp chỉ số** $(i, j)$ với $0 \\le i < j < N$ sao cho $A_i + A_j = K$.',
        inputItems: [
          'Dòng 1: Hai số nguyên $N$ và $K$.',
          'Dòng 2: $N$ số nguyên $A_0, \\dots, A_{N-1}$.',
        ],
        outputItems: [
          'In ra một số nguyên duy nhất là tổng số cặp $(i, j)$ hợp lệ.',
        ],
        constraints: [
          '$2 \\le N \\le 10^5$',
          'Các phần tử có thể trùng nhau hoặc âm.',
        ],
        sample: {
          inputLines: ['4 4', '2 2 2 2'],
          outputLines: ['6'],
          explanationVi:
            'Có $4$ số $2$, số cặp chọn $2$ vị trí từ $4$ vị trí là $\\frac{4 \\times 3}{2} = 6$.',
        },
        starterCode: `n, k = map(int, input().split())
arr = list(map(int, input().split()))

# Nâng cấp từ Cấp 2: Dùng dict đếm tần suất freq để cộng dồn số cặp trùng nhau
`,
        solutionCode: `n, k = map(int, input().split())
arr = list(map(int, input().split()))

freq = {}
count = 0
for x in arr:
    need = k - x
    count += freq.get(need, 0)
    freq[x] = freq.get(x, 0) + 1

print(count)
`,
        hintVi:
          'Dùng `freq = {}`. Với mỗi `x`: cộng `freq.get(k - x, 0)` vào `count` trước, sau đó tăng `freq[x] = freq.get(x, 0) + 1`.',
        challenge: {
          promptVi: 'Đếm tất cả cặp (i < j) có tổng bằng K.',
          starterFiles: { 'main.py': '' },
          solutionCode: `n, k = map(int, input().split())
arr = list(map(int, input().split()))
freq = {}
count = 0
for x in arr:
    count += freq.get(k - x, 0)
    freq[x] = freq.get(x, 0) + 1
print(count)`,
          progressiveHintsVi: ['Dùng freq.get(k - x, 0)', 'Cộng count trước khi tăng freq[x]', 'Không dùng 2 vòng lặp'],
          astRules: { forbidHardcodedOutput: true },
          testCases: [
            {
              id: 'evo-ts3-sample',
              descriptionVi: 'Mảng toàn phần tử trùng [2, 2, 2, 2], K = 4 -> 6',
              isHidden: false,
              stdinLines: ['4 4', '2 2 2 2'],
              expectedStdoutContains: ['6'],
            },
            {
              id: 'evo-ts3-neg',
              descriptionVi: 'Có số âm và nhiều cặp trùng [-1, 5, 5, -1, 3], K = 4 -> 4',
              isHidden: false,
              stdinLines: ['5 4', '-1 5 5 -1 3'],
              expectedStdoutContains: ['4'],
            },
            {
              id: 'evo-ts3-perf',
              descriptionVi: 'Kiểm tra tốc độ O(N) đếm hàng trăm nghìn cặp trùng',
              isHidden: true,
              stdinLines: ['4 4', '2 2 2 2'],
              expectedStdoutContains: ['6'],
              pythonAssertCode: makeStepGuardAssert(
                TWO_SUM_LV3_BENCH_LINES,
                '244650',
                'Đếm từng cặp bằng 2 vòng lặp O(N²) quá chậm! Hãy cộng dồn `freq.get(k - x, 0)` trong O(N).',
                150_000,
              ),
            },
          ],
        },
      },
    ],
  },
  {
    id: 'evo-primes',
    order: 3,
    titleVi: 'Chuỗi 3 — Kiểm tra & Đếm số nguyên tố',
    shortTitleVi: '3. Số nguyên tố',
    taglineVi:
      'Từ vòng lặp $O(N)$ đến kiểm tra $\\sqrt{N}$ và Sàng Eratosthenes $O(N \\log \\log N)$.',
    levels: [
      {
        id: 'evo-primes-lv1',
        levelNumber: 1,
        badgeVi: 'Cấp 1 · Khởi động',
        titleVi: 'Kiểm tra một số nguyên tố cơ bản',
        complexityBadge: 'O(N)',
        descriptionMd:
          'Số nguyên tố là số nguyên dương lớn hơn $1$ và chỉ có đúng hai ước là $1$ và chính nó. Hãy kiểm tra xem số nguyên $N$ có phải số nguyên tố hay không.',
        inputItems: ['Một dòng duy nhất chứa số nguyên $N$.'],
        outputItems: ['In `YES` nếu $N$ là số nguyên tố, ngược lại in `NO`.'],
        constraints: ['$1 \\le N \\le 10^4$'],
        sample: {
          inputLines: ['17'],
          outputLines: ['YES'],
          explanationVi: 'Số $17 > 1$ và không chia hết cho số nào trong đoạn $[2, 16]$.',
        },
        starterCode: `n = int(input())

if n < 2:
    print("NO")
else:
    is_prime = True
    for i in range(2, n):
        if n % i == 0:
            is_prime = False
            break
    print("YES" if is_prime else "NO")
`,
        solutionCode: `n = int(input())

if n < 2:
    print("NO")
else:
    is_prime = True
    for i in range(2, n):
        if n % i == 0:
            is_prime = False
            break
    print("YES" if is_prime else "NO")
`,
        hintVi: 'Nhớ xử lý trường hợp $N < 2$ trả về `NO`, rồi kiểm tra chia hết từ `2` trở đi.',
        challenge: {
          promptVi: 'Kiểm tra số nguyên tố cho N <= 10^4.',
          starterFiles: { 'main.py': '' },
          solutionCode: `n = int(input())
if n < 2:
    print("NO")
else:
    ok = True
    for i in range(2, n):
        if n % i == 0:
            ok = False
            break
    print("YES" if ok else "NO")`,
          progressiveHintsVi: ['n < 2 -> NO', 'Duyệt i từ 2', 'Chia hết -> False'],
          astRules: { forbidHardcodedOutput: true },
          testCases: [
            {
              id: 'evo-pr1-sample',
              descriptionVi: '17 là số nguyên tố -> YES',
              isHidden: false,
              stdinLines: ['17'],
              expectedStdoutContains: ['YES'],
            },
            {
              id: 'evo-pr1-edge1',
              descriptionVi: 'Trường hợp biên N = 1 không phải số nguyên tố -> NO',
              isHidden: false,
              stdinLines: ['1'],
              expectedStdoutContains: ['NO'],
            },
            {
              id: 'evo-pr1-comp',
              descriptionVi: 'Hợp số 100 -> NO',
              isHidden: true,
              stdinLines: ['100'],
              expectedStdoutContains: ['NO'],
            },
          ],
        },
      },
      {
        id: 'evo-primes-lv2',
        levelNumber: 2,
        badgeVi: 'Cấp 2 · Tối ưu',
        titleVi: 'Kiểm tra số nguyên tố lớn tới $10^{12}$ bằng giới hạn $\\sqrt{N}$',
        complexityBadge: 'O(√N)',
        whyOldFailedVi:
          'Ở Cấp 1, vòng lặp chạy tới $N - 1$. Khi $N$ tăng lên $10^{12}$, máy tính phải chạy $10^{12}$ lần (mất hàng giờ).\n\n**Giải pháp:** Mọi hợp số $N$ đều có ít nhất một ước $d \\le \\sqrt{N}$. Vì vậy chỉ cần kiểm tra đến $\\lfloor\\sqrt{N}\\rfloor$ (tối đa $10^6$ bước) — rút ngắn từ hàng giờ xuống vài mili-giây!',
        descriptionMd:
          'Kiểm tra xem số nguyên lớn $N$ có phải số nguyên tố hay không trong thời gian tức thì.',
        inputItems: ['Một số nguyên $N$.'],
        outputItems: ['In `YES` nếu $N$ là số nguyên tố, ngược lại in `NO`.'],
        constraints: [
          '$1 \\le N \\le 10^{12}$',
          'Độ phức tạp mục tiêu: $O(\\sqrt{N})$.',
        ],
        sample: {
          inputLines: ['9999999967'],
          outputLines: ['YES'],
          explanationVi:
            'Chỉ cần kiểm tra các ước từ $2$ đến $\\lfloor\\sqrt{9999999967}\\rfloor = 99999$ là khẳng định được ngay.',
        },
        starterCode: `n = int(input())

# Nâng cấp từ Cấp 1: Chỉ kiểm tra ước đến căn bậc hai (i * i <= n)
`,
        solutionCode: `n = int(input())

if n < 2:
    print("NO")
elif n == 2:
    print("YES")
elif n % 2 == 0:
    print("NO")
else:
    is_prime = True
    i = 3
    while i * i <= n:
        if n % i == 0:
            is_prime = False
            break
        i += 2
    print("YES" if is_prime else "NO")
`,
        hintVi:
          'Tối ưu bằng `i = 3; while i * i <= n: ... i += 2` (hoặc `range(3, math.isqrt(n) + 1, 2)`), nhớ xử lý riêng `n < 2`, `n == 2` và số chẵn.',
        challenge: {
          promptVi: 'Kiểm tra số nguyên tố trong O(sqrt(N)).',
          starterFiles: { 'main.py': '' },
          solutionCode: `n = int(input())
if n < 2:
    print("NO")
elif n == 2:
    print("YES")
elif n % 2 == 0:
    print("NO")
else:
    ok = True
    i = 3
    while i * i <= n:
        if n % i == 0:
            ok = False
            break
        i += 2
    print("YES" if ok else "NO")`,
          progressiveHintsVi: ['Xử lý n=2 và số chẵn', 'Dùng while i * i <= n', 'Tăng i += 2'],
          astRules: { forbidHardcodedOutput: true },
          testCases: [
            {
              id: 'evo-pr2-two',
              descriptionVi: 'Số 2 là số nguyên tố chẵn duy nhất -> YES',
              isHidden: false,
              stdinLines: ['2'],
              expectedStdoutContains: ['YES'],
            },
            {
              id: 'evo-pr2-small',
              descriptionVi: 'Kiểm tra số 104729 -> YES',
              isHidden: false,
              stdinLines: ['104729'],
              expectedStdoutContains: ['YES'],
            },
            {
              id: 'evo-pr2-big-prime',
              descriptionVi: 'Kiểm tra hiệu năng O(√N) với số nguyên tố 10 chữ số 9999999967',
              isHidden: true,
              stdinLines: ['17'],
              expectedStdoutContains: ['YES'],
              pythonAssertCode: makeStepGuardAssert(
                ['9999999967'],
                'YES',
                'Duyệt đến N bị quá tải với N lớn! Hãy chỉ kiểm tra ước đến căn bậc hai (i * i <= n).',
                350_000,
              ),
            },
            {
              id: 'evo-pr2-big-semi',
              descriptionVi: 'Hợp số lớn tích 2 số nguyên tố (9999999961 = 3911 × 2556891)',
              isHidden: true,
              stdinLines: ['9'],
              expectedStdoutContains: ['NO'],
              pythonAssertCode: makeStepGuardAssert(
                ['9999999961'],
                'NO',
                'Kiểm tra lại điều kiện dừng i * i <= n để phát hiện ước lớn nhanh chóng.',
                200_000,
              ),
            },
          ],
        },
      },
      {
        id: 'evo-primes-lv3',
        levelNumber: 3,
        badgeVi: 'Cấp 3 · Nâng cao',
        titleVi: 'Đếm số nguyên tố trong $[1, N]$ bằng Sàng Eratosthenes',
        complexityBadge: 'O(N log log N)',
        whyOldFailedVi:
          'Nếu gọi hàm $O(\\sqrt{x})$ ở Cấp 2 cho từng số từ $1$ đến $N = 10^5$, tổng số bước đạt $O(N\\sqrt{N}) \\approx 3 \\times 10^7$.\n\n**Giải pháp:** Dùng **Sàng Eratosthenes**: tạo mảng đánh dấu `is_prime = [True] * (n + 1)` và lần lượt gạch bỏ bội số của từng số nguyên tố $p$ bắt đầu từ $p^2$. Độ phức tạp giảm xuống $O(N \\log \\log N)$ siêu mượt!',
        descriptionMd:
          'Cho số nguyên dương $N$. Hãy đếm xem có bao nhiêu số nguyên tố nằm trong đoạn $[1, N]$.',
        inputItems: ['Một số nguyên dương $N$.'],
        outputItems: ['In ra một số nguyên duy nhất là số lượng số nguyên tố $\\le N$.'],
        constraints: [
          '$1 \\le N \\le 10^5$',
          'Độ phức tạp mục tiêu: $O(N \\log \\log N)$ với Sàng Eratosthenes.',
        ],
        sample: {
          inputLines: ['10'],
          outputLines: ['4'],
          explanationVi: 'Trong đoạn $[1, 10]$ có $4$ số nguyên tố là $2, 3, 5, 7$.',
        },
        starterCode: `n = int(input())

# Nâng cấp từ Cấp 2: Dùng Sàng Eratosthenes đánh dấu bội số từ p * p đến n
`,
        solutionCode: `n = int(input())

if n < 2:
    print(0)
else:
    is_prime = [True] * (n + 1)
    is_prime[0] = is_prime[1] = False
    p = 2
    while p * p <= n:
        if is_prime[p]:
            step = p
            start = p * p
            count_multiples = (n - start) // step + 1
            is_prime[start : n + 1 : step] = [False] * count_multiples
        p += 1
    print(sum(is_prime))
`,
        hintVi:
          'Khởi tạo `is_prime = [True] * (n + 1)`. Với mỗi `p` nguyên tố (`p * p <= n`), đánh dấu `False` cho các bội số từ `p * p` đến `n` bước nhảy `p` (có thể gán slice hoặc dùng `for`).',
        challenge: {
          promptVi: 'Đếm số nguyên tố <= N bằng Sàng Eratosthenes.',
          starterFiles: { 'main.py': '' },
          solutionCode: `n = int(input())
if n < 2:
    print(0)
else:
    is_prime = [True] * (n + 1)
    is_prime[0] = is_prime[1] = False
    p = 2
    while p * p <= n:
        if is_prime[p]:
            for m in range(p * p, n + 1, p):
                is_prime[m] = False
        p += 1
    print(sum(is_prime))`,
          progressiveHintsVi: ['Tạo is_prime dài n + 1', 'Gạch bội từ p * p', 'In sum(is_prime)'],
          astRules: { forbidHardcodedOutput: true },
          testCases: [
            {
              id: 'evo-pr3-sample',
              descriptionVi: 'Đếm số nguyên tố <= 10 -> 4',
              isHidden: false,
              stdinLines: ['10'],
              expectedStdoutContains: ['4'],
            },
            {
              id: 'evo-pr3-edge1',
              descriptionVi: 'Trường hợp biên N = 1 -> 0',
              isHidden: false,
              stdinLines: ['1'],
              expectedStdoutContains: ['0'],
            },
            {
              id: 'evo-pr3-sieve-perf',
              descriptionVi: 'Kiểm tra tốc độ Sàng Eratosthenes với N = 30,000 (3245 số nguyên tố)',
              isHidden: true,
              stdinLines: ['100'],
              expectedStdoutContains: ['25'],
              pythonAssertCode: makeStepGuardAssert(
                ['30000'],
                '3245',
                'Kiểm tra từng số bằng vòng lặp √x quá chậm cho hàng chục nghìn số! Hãy dùng Sàng Eratosthenes gạch bội số.',
                260_000,
              ),
            },
          ],
        },
      },
    ],
  },
];
