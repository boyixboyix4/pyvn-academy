import type { PracticeExercise, PracticeStageMeta } from './practiceTypes';

export const STAGE_4_META: PracticeStageMeta = {
  stageId: 4,
  title: 'Chặng 4: Hàm, Đệ quy & Tư duy Pythonic',
  subtitle: 'Functions, *args/**kwargs, Scope LEGB, Comprehension, match-case, Đệ quy, Stack & Memoization',
  moduleIds: ['m06-functions-debugging', 'm07-pythonic'],
  difficultyRange: [2, 6],
};

export const STAGE_4_BANK: PracticeExercise[] = [
  // =========================================================================
  // NHÓM 1: BUGFIX PHẢN XẠ (4 BÀI)
  // =========================================================================
  {
    id: 'ar-c4-01',
    stageId: 4,
    moduleIds: ['m06-functions-debugging'],
    order: 1,
    title: 'Bẫy tham số mặc định có thể biến đổi (def f(a=[]))',
    category: 'bugfix',
    difficulty: 4,
    estimatedMinutes: 5,
    tags: ['functions', 'mutable-default', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Đoạn mã cho sẵn tạo hai giỏ hàng độc lập cho 2 khách hàng bằng hàm \`tao_gio(ds_mon, gio=[])\`. Do dùng trực tiếp một danh sách \`[]\` làm giá trị tham số mặc định, món của khách 1 bị dính sang cả giỏ của khách 2. Hãy sửa lại đúng chuẩn Python.

**Đầu vào (Input):**
* Dòng 1: Các món hàng của Khách 1, cách nhau bởi dấu cách.
* Dòng 2: Các món hàng của Khách 2, cách nhau bởi dấu cách.

**Đầu ra (Output):**
* Dòng 1: Các món trong giỏ Khách 1, cách nhau bởi \`, \`.
* Dòng 2: Các món trong giỏ Khách 2, cách nhau bởi \`, \`.

**Ràng buộc (Constraints):**
* Mỗi dòng có từ $1$ đến $50$ món hàng.

**Sample Test Case:**
* **Input:**
\`\`\`text
Tao Cam
Chuoi
\`\`\`
* **Output:**
\`\`\`text
Tao, Cam
Chuoi
\`\`\`
* **Giải thích:** Hai giỏ hàng phải tách biệt hoàn toàn, giỏ Khách 2 chỉ có \`Chuoi\`.`,
    starterCode: `# Sửa lỗi tham số mặc định dạng list bị dùng chung qua nhiều lần gọi hàm
def tao_gio(ds_mon, gio=[]):
    for mon in ds_mon:
        gio.append(mon)
    return gio

gio_1 = tao_gio(input().split())
gio_2 = tao_gio(input().split())

print(", ".join(gio_1))
print(", ".join(gio_2))
`,
    solutionCode: `def tao_gio(ds_mon, gio=None):
    if gio is None:
        gio = []
    for mon in ds_mon:
        gio.append(mon)
    return gio

gio_1 = tao_gio(input().split())
gio_2 = tao_gio(input().split())

print(", ".join(gio_1))
print(", ".join(gio_2))
`,
    hints: [
      'Trong Python, giá trị tham số mặc định chỉ được khởi tạo ĐÚNG 1 LẦN lúc định nghĩa hàm (def), không phải mỗi khi gọi hàm.',
      'Nếu đặt gio=[], mọi lần gọi không truyền đối số thứ 2 đều dùng chung đúng một đối tượng list trong bộ nhớ.',
      'Chuẩn Python: đặt gio=None ở chữ ký hàm, rồi kiểm tra if gio is None: gio = [] bên trong thân hàm.',
    ],
    testCases: [
      { id: 't1', input: 'Tao Cam\nChuoi', expectedOutput: 'Tao, Cam\nChuoi', isHidden: false },
      { id: 't2', input: 'A\nB C', expectedOutput: 'A\nB, C', isHidden: true },
      { id: 't3', input: 'Sua\nSua', expectedOutput: 'Sua\nSua', isHidden: true },
      { id: 't4', input: 'Pho Bun\nCom Chao Mi', expectedOutput: 'Pho, Bun\nCom, Chao, Mi', isHidden: true },
    ],
    astRules: { mustUseNodes: ['FunctionDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c4-02',
    stageId: 4,
    moduleIds: ['m06-functions-debugging'],
    order: 2,
    title: 'Bẫy UnboundLocalError & Phạm vi biến (LEGB)',
    category: 'bugfix',
    difficulty: 3,
    estimatedMinutes: 5,
    tags: ['scope', 'UnboundLocalError', 'functions', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Đoạn mã cho sẵn cập nhật điểm số ban đầu sau một chuỗi lượt cộng/trừ điểm. Tuy nhiên, hàm \`cap_nhat\` cố đọc rồi gán trực tiếp biến toàn cục \`diem\` bên trong hàm gây lỗi \`UnboundLocalError\`. Hãy sửa hàm theo hướng hàm thuần (truyền tham số và dùng \`return\`) cho sạch và không lỗi.

**Đầu vào (Input):**
* Dòng 1: Số nguyên là điểm số ban đầu.
* Dòng 2: Các số nguyên thay đổi điểm (âm hoặc dương) cách nhau bởi dấu cách.

**Đầu ra (Output):**
* Một số nguyên duy nhất là điểm số cuối cùng.

**Ràng buộc (Constraints):**
* Số lượt thay đổi từ $1$ đến $1000$.

**Sample Test Case:**
* **Input:**
\`\`\`text
10
5 -3 8
\`\`\`
* **Output:** \`20\`
* **Giải thích:** $10 + 5 - 3 + 8 = 20$.`,
    starterCode: `# Sửa lỗi UnboundLocalError bằng cách truyền tham số và trả về giá trị sạch
diem = int(input())
thay_doi = [int(x) for x in input().split()]

def cap_nhat(delta):
    diem = diem + delta

for d in thay_doi:
    cap_nhat(d)

print(diem)
`,
    solutionCode: `diem = int(input())
thay_doi = [int(x) for x in input().split()]

def cap_nhat(diem_hien_tai, delta):
    return diem_hien_tai + delta

for d in thay_doi:
    diem = cap_nhat(diem, d)

print(diem)
`,
    hints: [
      'Bất cứ biến nào có phép gán (=) trong thân hàm đều được Python mặc định coi là biến cục bộ (local).',
      'Khi chạy dòng diem = diem + delta, Python cố đọc biến cục bộ diem trước khi nó được gán nên văng UnboundLocalError.',
      'Cách viết sạch nhất (tránh lạm dụng global): nhận diem_hien_tai qua tham số và return diem_hien_tai + delta.',
    ],
    testCases: [
      { id: 't1', input: '10\n5 -3 8', expectedOutput: '20', isHidden: false },
      { id: 't2', input: '0\n-5 -5', expectedOutput: '-10', isHidden: true },
      { id: 't3', input: '100\n0', expectedOutput: '100', isHidden: true },
      { id: 't4', input: '-20\n10 10 5', expectedOutput: '5', isHidden: true },
    ],
    astRules: { mustUseNodes: ['FunctionDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c4-03',
    stageId: 4,
    moduleIds: ['m06-functions-debugging'],
    order: 3,
    title: 'Bẫy nhầm print() với return dẫn đến None',
    category: 'bugfix',
    difficulty: 2,
    estimatedMinutes: 4,
    tags: ['return', 'None', 'functions', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Đoạn mã tính tổng tiền mua \`so_luong\` sản phẩm sau khi áp dụng phần trăm giảm giá. Do hàm \`gia_sau_giam\` chỉ dùng \`print()\` thay vì \`return\`, nó trả về \`None\` khiến phép nhân tiếp theo bị lỗi \`TypeError\`. Hãy sửa lại.

**Đầu vào (Input):**
* Dòng 1: Số nguyên là đơn giá gốc.
* Dòng 2: Số nguyên là phần trăm giảm giá ($0 \\le P \\le 100$).
* Dòng 3: Số nguyên dương là số lượng sản phẩm.

**Đầu ra (Output):**
* Một dòng duy nhất là tổng tiền thanh toán làm tròn $2$ chữ số thập phân.

**Ràng buộc (Constraints):**
* $0 \\le \\text{don\\_gia} \\le 10^8$, $1 \\le \\text{so\\_luong} \\le 10^4$

**Sample Test Case:**
* **Input:**
\`\`\`text
100000
20
3
\`\`\`
* **Output:** \`240000.00\`
* **Giải thích:** Mỗi sản phẩm sau giảm $20\\%$ còn $80000$, mua $3$ sản phẩm hết $240000.00$.`,
    starterCode: `# Sửa lỗi hàm dùng print() thay cho return làm kết quả bị None
def gia_sau_giam(don_gia, phan_tram):
    print(don_gia * (100 - phan_tram) / 100)

don_gia = int(input())
phan_tram = int(input())
so_luong = int(input())

tong = gia_sau_giam(don_gia, phan_tram) * so_luong
print(f"{tong:.2f}")
`,
    solutionCode: `def gia_sau_giam(don_gia, phan_tram):
    return don_gia * (100 - phan_tram) / 100

don_gia = int(input())
phan_tram = int(input())
so_luong = int(input())

tong = gia_sau_giam(don_gia, phan_tram) * so_luong
print(f"{tong:.2f}")
`,
    hints: [
      'Hàm print() chỉ hiển thị chữ ra màn hình chứ không truyền dữ liệu ngược về nơi gọi hàm.',
      'Một hàm không có lệnh return sẽ tự động trả về None, và None * so_luong sẽ văng TypeError.',
      'Đổi lệnh print(...) bên trong hàm gia_sau_giam thành return ....',
    ],
    testCases: [
      { id: 't1', input: '100000\n20\n3', expectedOutput: '240000.00', isHidden: false },
      { id: 't2', input: '50000\n0\n2', expectedOutput: '100000.00', isHidden: true },
      { id: 't3', input: '75000\n15\n4', expectedOutput: '255000.00', isHidden: true },
      { id: 't4', input: '1000\n100\n5', expectedOutput: '0.00', isHidden: true },
    ],
    astRules: { mustUseNodes: ['FunctionDef', 'Return'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c4-04',
    stageId: 4,
    moduleIds: ['m07-pythonic'],
    order: 4,
    title: 'Bẫy lambda late-binding trong vòng lặp',
    category: 'bugfix',
    difficulty: 4,
    estimatedMinutes: 5,
    tags: ['lambda', 'closure', 'late-binding', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Cho danh sách $N$ số nguyên $A_1, A_2, \\dots, A_N$. Đoạn mã muốn tạo một danh sách $N$ hàm ẩn danh \`lambda\` lần lượt nhân đầu vào với $1, 2, \\dots, N$, rồi áp dụng hàm thứ $i$ lên phần tử thứ $i$ ($A_i \\times i$). Tuy nhiên, do bẫy **late-binding** của closure, tất cả các hàm \`lambda\` đều nhân với $N$. Hãy sửa lại.

**Đầu vào (Input):**
* Một dòng gồm $N$ số nguyên cách nhau bởi dấu cách.

**Đầu ra (Output):**
* $N$ số nguyên kết quả $A_1 \\times 1, A_2 \\times 2, \\dots, A_N \\times N$, cách nhau bởi dấu cách.

**Ràng buộc (Constraints):**
* $1 \\le N \\le 1000$

**Sample Test Case:**
* **Input:** \`10 10 10\`
* **Output:** \`10 20 30\`
* **Giải thích:** $10 \\times 1 = 10$, $10 \\times 2 = 20$, $10 \\times 3 = 30$.`,
    starterCode: `# Sửa lỗi late-binding khiến mọi hàm lambda đều dùng giá trị cuối cùng của i
nums = [int(x) for x in input().split()]
funcs = [lambda x: x * i for i in range(1, len(nums) + 1)]
ket_qua = [f(val) for f, val in zip(funcs, nums)]
print(" ".join(str(x) for x in ket_qua))
`,
    solutionCode: `nums = [int(x) for x in input().split()]
funcs = [lambda x, he_so=i: x * he_so for i in range(1, len(nums) + 1)]
ket_qua = [f(val) for f, val in zip(funcs, nums)]
print(" ".join(str(x) for x in ket_qua))
`,
    hints: [
      'Hàm lambda không lưu giá trị của biến i lúc tạo ra mà chỉ tra cứu biến i lúc hàm thực sự được gọi.',
      'Khi vòng lặp tạo list kết thúc, biến i đang giữ giá trị cuối cùng là len(nums), nên mọi hàm đều nhân với len(nums).',
      'Khóa chặt giá trị của i ngay lúc tạo bằng tham số mặc định: lambda x, he_so=i: x * he_so.',
    ],
    testCases: [
      { id: 't1', input: '10 10 10', expectedOutput: '10 20 30', isHidden: false },
      { id: 't2', input: '2 3 4 5', expectedOutput: '2 6 12 20', isHidden: false },
      { id: 't3', input: '7', expectedOutput: '7', isHidden: true },
      { id: 't4', input: '-1 2 -3', expectedOutput: '-1 4 -9', isHidden: true },
    ],
    astRules: { mustUseNodes: ['Lambda'], forbidHardcodedOutput: true },
  },

  // =========================================================================
  // NHÓM 2: LUYỆN ĐỀ CHUẨN LEETCODE (8 BÀI)
  // =========================================================================
  {
    id: 'ar-c4-05',
    stageId: 4,
    moduleIds: ['m06-functions-debugging'],
    order: 5,
    title: 'Hàm kiểm tra số hoàn hảo & Liệt kê trong đoạn',
    category: 'leetcode',
    difficulty: 3,
    estimatedMinutes: 8,
    tags: ['functions', 'math', 'divisors'],
    statementMarkdown: `**Mô tả bài toán:**
Một số nguyên dương $n$ được gọi là **số hoàn hảo** nếu tổng tất cả các ước dương thực sự (nhỏ hơn $n$) của nó bằng chính $n$ (ví dụ $6 = 1 + 2 + 3$, lưu ý số $1$ không phải số hoàn hảo). Hãy viết hàm \`is_perfect(n)\` tối ưu chỉ duyệt ước đến $\\lfloor \\sqrt{n} \\rfloor$ để liệt kê tất cả các số hoàn hảo trong đoạn $[L, R]$.

**Đầu vào (Input):**
* Một dòng gồm hai số nguyên dương $L$ và $R$ cách nhau bởi dấu cách.

**Đầu ra (Output):**
* Các số hoàn hảo trong đoạn $[L, R]$ tăng dần, cách nhau bởi dấu cách. Nếu không có số nào, in \`NONE\`.

**Ràng buộc (Constraints):**
* $1 \\le L \\le R \\le 10^5$

**Sample Test Case:**
* **Input:** \`1 30\`
* **Output:** \`6 28\`
* **Giải thích:** Trong đoạn $[1, 30]$ có đúng $2$ số hoàn hảo là $6$ và $28$.`,
    starterCode: `# Viết hàm is_perfect(n) tối ưu đến căn bậc 2 và liệt kê số hoàn hảo trong [L, R]
`,
    solutionCode: `def is_perfect(n):
    if n < 2:
        return False
    tong_uoc = 1
    d = 2
    while d * d <= n:
        if n % d == 0:
            tong_uoc += d
            uoc_kia = n // d
            if uoc_kia != d:
                tong_uoc += uoc_kia
        d += 1
    return tong_uoc == n

left, right = [int(x) for x in input().split()]
ket_qua = [str(x) for x in range(left, right + 1) if is_perfect(x)]
print(" ".join(ket_qua) if ket_qua else "NONE")
`,
    hints: [
      'Số 1 không có ước nào nhỏ hơn nó nên is_perfect(1) phải trả về False.',
      'Với mỗi ước d tìm được trong khoảng [2, sqrt(n)], cặp ước còn lại là n // d; nhớ kiểm tra uoc_kia != d để không cộng đúp số chính phương.',
      'Khởi tạo tong_uoc = 1 (ước 1 luôn tồn tại với mọi n >= 2) rồi so sánh tong_uoc == n.',
    ],
    testCases: [
      { id: 't1', input: '1 30', expectedOutput: '6 28', isHidden: false },
      { id: 't2', input: '1 5', expectedOutput: 'NONE', isHidden: true, explanation: 'Bẫy số 1 không phải số hoàn hảo' },
      { id: 't3', input: '6 500', expectedOutput: '6 28 496', isHidden: true },
      { id: 't4', input: '8000 9000', expectedOutput: '8128', isHidden: true },
      { id: 't5', input: '28 28', expectedOutput: '28', isHidden: true },
    ],
    astRules: { mustUseNodes: ['FunctionDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c4-06',
    stageId: 4,
    moduleIds: ['m06-functions-debugging'],
    order: 6,
    title: 'Hàm tính điểm linh hoạt với *args & **kwargs',
    category: 'leetcode',
    difficulty: 4,
    estimatedMinutes: 8,
    tags: ['args', 'kwargs', 'functions'],
    statementMarkdown: `**Mô tả bài toán:**
Viết hàm \`tinh_diem_tb(*scores, **options)\` nhận số lượng điểm số tùy ý qua \`*scores\` và hai tùy chọn qua \`**options\`:
* \`drop_lowest\` (\`bool\`, mặc định \`False\`): Nếu là \`True\` và có **nhiều hơn $1$ đầu điểm**, loại bỏ đúng **$1$ điểm thấp nhất** trước khi tính trung bình.
* \`round_to\` (\`int\`, mặc định \`2\`): Số chữ số thập phân hiển thị.

**Đầu vào (Input):**
* Dòng 1: Các số thực là danh sách điểm cách nhau bởi dấu cách.
* Dòng 2: Chuỗi \`true\` hoặc \`false\` tương ứng với \`drop_lowest\`.
* Dòng 3: Số nguyên \`round_to\` ($0 \\le \\text{round\\_to} \\le 4$).

**Đầu ra (Output):**
* Giá trị trung bình định dạng chính xác \`round_to\` chữ số thập phân.

**Ràng buộc (Constraints):**
* Có từ $1$ đến $100$ đầu điểm.

**Sample Test Case:**
* **Input:**
\`\`\`text
8.0 5.0 9.0 10.0
true
2
\`\`\`
* **Output:** \`9.00\`
* **Giải thích:** Bỏ điểm thấp nhất $5.0$, trung bình $3$ điểm còn lại là $\\frac{8 + 9 + 10}{3} = 9.00$.`,
    starterCode: `# Viết hàm tinh_diem_tb(*scores, **options) xử lý drop_lowest và round_to
`,
    solutionCode: `def tinh_diem_tb(*scores, **options):
    drop_lowest = options.get("drop_lowest", False)
    round_to = options.get("round_to", 2)

    ds = list(scores)
    if drop_lowest and len(ds) > 1:
        ds.remove(min(ds))

    tb = sum(ds) / len(ds)
    return f"{tb:.{round_to}f}"

diem_list = [float(x) for x in input().split()]
bo_thap_nhat = input().strip().lower() == "true"
so_chu_so = int(input())

print(tinh_diem_tb(*diem_list, drop_lowest=bo_thap_nhat, round_to=so_chu_so))
`,
    hints: [
      'Bên trong hàm, scores là một tuple và options là một dict — dùng options.get("drop_lowest", False) để đọc tùy chọn an toàn.',
      'Chuyển ds = list(scores), chỉ gọi ds.remove(min(ds)) khi drop_lowest là True VÀ len(ds) > 1 (xóa đúng 1 phần tử nhỏ nhất).',
      'Khi gọi hàm, nhớ giải nén danh sách bằng dấu sao: tinh_diem_tb(*diem_list, drop_lowest=..., round_to=...).',
    ],
    testCases: [
      { id: 't1', input: '8.0 5.0 9.0 10.0\ntrue\n2', expectedOutput: '9.00', isHidden: false },
      { id: 't2', input: '8.0 5.0 9.0 10.0\nfalse\n2', expectedOutput: '8.00', isHidden: false },
      { id: 't3', input: '7.5\ntrue\n1', expectedOutput: '7.5', isHidden: true, explanation: 'Chỉ có 1 điểm nên không được bỏ' },
      { id: 't4', input: '6.0 6.0 9.0\ntrue\n2', expectedOutput: '7.50', isHidden: true, explanation: 'Chỉ bỏ đúng 1 số 6.0' },
      { id: 't5', input: '7 8 9\nfalse\n0', expectedOutput: '8', isHidden: true },
    ],
    astRules: { mustUseNodes: ['FunctionDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c4-07',
    stageId: 4,
    moduleIds: ['m07-pythonic'],
    order: 7,
    title: 'Làm phẳng mảng 2D & Chuyển vị ma trận',
    category: 'leetcode',
    difficulty: 4,
    estimatedMinutes: 7,
    tags: ['list-comprehension', 'zip', 'matrix', 'pythonic'],
    statementMarkdown: `**Mô tả bài toán:**
Cho ma trận số nguyên kích thước $R \\times C$. Hãy vận dụng cú pháp Pythonic để thực hiện hai phép biến đổi:
1. **Làm phẳng (Flatten)** ma trận $2$ chiều thành danh sách $1$ chiều theo thứ tự từng hàng bằng List Comprehension.
2. **Chuyển vị (Transpose)** ma trận thành kích thước $C \\times R$ (hàng thành cột, cột thành hàng) bằng \`zip(*matrix)\`.

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên dương $R$ và $C$.
* $R$ dòng tiếp theo: Mỗi dòng gồm $C$ số nguyên cách nhau bởi dấu cách.

**Đầu ra (Output):**
* Dòng 1: $R \\times C$ số nguyên của mảng đã làm phẳng, cách nhau bởi dấu cách.
* $C$ dòng tiếp theo: Ma trận chuyển vị kích thước $C \\times R$.

**Ràng buộc (Constraints):**
* $1 \\le R, C \\le 100$

**Sample Test Case:**
* **Input:**
\`\`\`text
2 3
1 2 3
4 5 6
\`\`\`
* **Output:**
\`\`\`text
1 2 3 4 5 6
1 4
2 5
3 6
\`\`\`
* **Giải thích:** Dòng 1 trải phẳng $2$ hàng liên tiếp; $3$ dòng sau là chuyển vị từ $2 \\times 3$ thành $3 \\times 2$.`,
    starterCode: `# Làm phẳng ma trận 2D bằng List Comprehension và chuyển vị bằng zip(*matrix)
`,
    solutionCode: `r, c = [int(x) for x in input().split()]
matrix = [[int(x) for x in input().split()] for _ in range(r)]

phang = [val for hang in matrix for val in hang]
chuyen_vi = [list(cot) for cot in zip(*matrix)]

print(" ".join(str(x) for x in phang))
for hang in chuyen_vi:
    print(" ".join(str(x) for x in hang))
`,
    hints: [
      'Cú pháp List Comprehension làm phẳng 2 vòng for: [val for hang in matrix for val in hang].',
      'Ký hiệu *matrix giải nén từng hàng của ma trận làm đối số cho zip(), tự động ghép các phần tử cùng cột lại với nhau.',
      'Mỗi phần tử trả về từ zip(*matrix) là một tuple đại diện cho một hàng của ma trận chuyển vị.',
    ],
    testCases: [
      { id: 't1', input: '2 3\n1 2 3\n4 5 6', expectedOutput: '1 2 3 4 5 6\n1 4\n2 5\n3 6', isHidden: false },
      { id: 't2', input: '1 3\n7 8 9', expectedOutput: '7 8 9\n7\n8\n9', isHidden: true },
      { id: 't3', input: '3 1\n1\n2\n3', expectedOutput: '1 2 3\n1 2 3', isHidden: true },
      { id: 't4', input: '2 2\n1 2\n3 4', expectedOutput: '1 2 3 4\n1 3\n2 4', isHidden: true },
    ],
    astRules: { mustUseNodes: ['ListComp'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c4-08',
    stageId: 4,
    moduleIds: ['m07-pythonic'],
    order: 8,
    title: 'Điều phối máy bán hàng bằng match-case',
    category: 'leetcode',
    difficulty: 4,
    estimatedMinutes: 8,
    tags: ['match-case', 'pattern-matching', 'simulation'],
    statementMarkdown: `**Mô tả bài toán:**
Mô phỏng máy bán hàng tự động bắt đầu với số dư \`balance = 0\`. Sử dụng cấu trúc \`match-case\` (Structural Pattern Matching) để xử lý $Q$ lệnh:
* \`["INSERT", amount]\`: Cộng \`int(amount)\` vào \`balance\` (không in gì).
* \`["BUY", price, qty]\`: Tính \`total = int(price) * int(qty)\`. Nếu \`balance >= total\` thì trừ tiền và in \`OK <balance>\`; ngược lại in \`KHONG DU TIEN\`.
* \`["REFUND"]\`: In \`HOAN <balance>\` rồi đặt \`balance = 0\`.
* Mọi cú pháp lệnh khác: In \`LENH KHONG HOP LE\`.

**Đầu vào (Input):**
* Dòng 1: Số nguyên dương $Q$.
* $Q$ dòng tiếp theo: Mỗi dòng là một lệnh.

**Đầu ra (Output):**
* In kết quả tương ứng cho các lệnh có đầu ra.

**Ràng buộc (Constraints):**
* $1 \\le Q \\le 500$

**Sample Test Case:**
* **Input:**
\`\`\`text
5
INSERT 50000
BUY 15000 2
BUY 30000 1
HELLO
REFUND
\`\`\`
* **Output:**
\`\`\`text
OK 20000
KHONG DU TIEN
LENH KHONG HOP LE
HOAN 20000
\`\`\`
* **Giải thích:** Nạp $50000$, mua $2 \\times 15000$ còn $20000$, không đủ mua $30000$, lệnh lạ báo không hợp lệ, hoàn lại $20000$.`,
    starterCode: `# Điều phối lệnh máy bán hàng bằng cấu trúc match-case
`,
    solutionCode: `q = int(input())
balance = 0

for _ in range(q):
    tokens = input().split()
    match tokens:
        case ["INSERT", amount]:
            balance += int(amount)
        case ["BUY", price, qty]:
            total = int(price) * int(qty)
            if balance >= total:
                balance -= total
                print(f"OK {balance}")
            else:
                print("KHONG DU TIEN")
        case ["REFUND"]:
            print(f"HOAN {balance}")
            balance = 0
        case _:
            print("LENH KHONG HOP LE")
`,
    hints: [
      'Tách dòng lệnh thành danh sách tokens = input().split() rồi đưa trực tiếp vào match tokens:.',
      'Structural Pattern Matching cho phép khớp đồng thời tên lệnh và số lượng tham số, ví dụ: case ["BUY", price, qty]:.',
      'Dùng nhánh mặc định case _: ở cuối cùng để bắt toàn bộ các lệnh sai định dạng.',
    ],
    testCases: [
      {
        id: 't1',
        input: '5\nINSERT 50000\nBUY 15000 2\nBUY 30000 1\nHELLO\nREFUND',
        expectedOutput: 'OK 20000\nKHONG DU TIEN\nLENH KHONG HOP LE\nHOAN 20000',
        isHidden: false,
      },
      {
        id: 't2',
        input: '2\nREFUND\nBUY 1000 1',
        expectedOutput: 'HOAN 0\nKHONG DU TIEN',
        isHidden: true,
      },
      {
        id: 't3',
        input: '3\nINSERT 10000\nINSERT 5000\nBUY 5000 3',
        expectedOutput: 'OK 0',
        isHidden: true,
      },
      {
        id: 't4',
        input: '2\nINSERT 100 200\nBUY 100',
        expectedOutput: 'LENH KHONG HOP LE\nLENH KHONG HOP LE',
        isHidden: true,
      },
    ],
    astRules: { mustUseNodes: ['Match'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c4-09',
    stageId: 4,
    moduleIds: ['m06-functions-debugging'],
    order: 9,
    title: 'Hàm lọc danh sách bản ghi đa tiêu chí (**filters)',
    category: 'leetcode',
    difficulty: 4,
    estimatedMinutes: 8,
    tags: ['kwargs', 'dict', 'filtering', 'functions'],
    statementMarkdown: `**Mô tả bài toán:**
Cho danh sách $N$ ứng viên dạng \`{"name": ..., "city": ..., "score": ...}\` và một dòng chứa các tiêu chí lọc tùy ý dạng \`key=value\` (hỗ trợ \`min_score=<float>\` và \`city=<str>\`). Hãy viết hàm \`loc_ung_vien(ds, **filters)\` trả về danh sách tên các ứng viên thỏa **tất cả** các tiêu chí được truyền vào.

**Đầu vào (Input):**
* Dòng 1: Số nguyên dương $N$.
* $N$ dòng tiếp theo: Mỗi dòng gồm \`<name> <city> <score>\`.
* Dòng cuối: Một hoặc nhiều cặp \`key=value\` cách nhau bởi dấu cách.

**Đầu ra (Output):**
* Tên từng ứng viên thỏa mãn trên mỗi dòng (giữ đúng thứ tự ban đầu). Nếu không có ai đạt, in \`NONE\`.

**Ràng buộc (Constraints):**
* $1 \\le N \\le 1000$

**Sample Test Case:**
* **Input:**
\`\`\`text
3
An HN 8.5
Binh HCM 9.0
Cuong HN 7.0
min_score=8.0 city=HN
\`\`\`
* **Output:** \`An\`
* **Giải thích:** Chỉ có \`An\` vừa ở \`HN\` vừa có điểm $8.5 \\ge 8.0$.`,
    starterCode: `# Viết hàm loc_ung_vien(ds, **filters) lọc linh hoạt theo min_score và city
`,
    solutionCode: `def loc_ung_vien(ds, **filters):
    min_score = filters.get("min_score")
    city = filters.get("city")
    ket_qua = []

    for uv in ds:
        if min_score is not None and uv["score"] < min_score:
            continue
        if city is not None and uv["city"] != city:
            continue
        ket_qua.append(uv["name"])
    return ket_qua

n = int(input())
danh_sach = []
for _ in range(n):
    name, city, score = input().split()
    danh_sach.append({"name": name, "city": city, "score": float(score)})

bo_loc = {}
for cap in input().split():
    k, v = cap.split("=", 1)
    bo_loc[k] = float(v) if k == "min_score" else v

dat = loc_ung_vien(danh_sach, **bo_loc)
print("\\n".join(dat) if dat else "NONE")
`,
    hints: [
      'Tách từng cặp key=value ở dòng cuối vào một dict bo_loc (nhớ ép float cho min_score), sau đó giải nén vào hàm bằng **bo_loc.',
      'Trong hàm loc_ung_vien, lấy tiêu chí bằng filters.get("min_score") và filters.get("city") để tiêu chí nào không truyền sẽ mang giá trị None.',
      'Nếu danh sách kết quả rỗng thì in "NONE".',
    ],
    testCases: [
      { id: 't1', input: '3\nAn HN 8.5\nBinh HCM 9.0\nCuong HN 7.0\nmin_score=8.0 city=HN', expectedOutput: 'An', isHidden: false },
      { id: 't2', input: '3\nAn HN 8.5\nBinh HCM 9.0\nCuong HN 7.0\nmin_score=8.0', expectedOutput: 'An\nBinh', isHidden: false },
      { id: 't3', input: '2\nLan DN 6.5\nMai HN 7.5\nmin_score=9.0', expectedOutput: 'NONE', isHidden: true },
      { id: 't4', input: '2\nHoa HCM 8.0\nNam HCM 8.0\ncity=HCM min_score=8.0', expectedOutput: 'Hoa\nNam', isHidden: true },
    ],
    astRules: { mustUseNodes: ['FunctionDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c4-10',
    stageId: 4,
    moduleIds: ['m06-functions-debugging'],
    order: 10,
    title: 'Đệ quy tính lũy thừa nhanh a^n mod m',
    category: 'leetcode',
    difficulty: 5,
    estimatedMinutes: 10,
    tags: ['recursion', 'divide-and-conquer', 'modulo'],
    statementMarkdown: `**Mô tả bài toán:**
Cho ba số nguyên $a, n, m$ ($m \\ge 1$). Hãy tự cài đặt **hàm đệ quy** tính $a^n \\bmod m$ trong thời gian $O(\\log n)$ bằng phương pháp chia để trị (**không sử dụng** hàm dựng sẵn \`pow()\` hay toán tử \`**\` cho số mũ $n$).

**Đầu vào (Input):**
* Một dòng gồm ba số nguyên $a, n, m$ cách nhau bởi dấu cách.

**Đầu ra (Output):**
* Một số nguyên duy nhất là kết quả của $a^n \\bmod m$.

**Ràng buộc (Constraints):**
* $0 \\le a \\le 10^9$
* $0 \\le n \\le 10^{12}$
* $1 \\le m \\le 10^9$

**Sample Test Case:**
* **Input:** \`2 10 1000\`
* **Output:** \`24\`
* **Giải thích:** $2^{10} = 1024$, lấy dư cho $1000$ được $24$.`,
    starterCode: `# Tự cài đặt hàm đệ quy fast_pow(a, n, m) trong O(log n), không dùng pow()
`,
    solutionCode: `def fast_pow(a, n, m):
    if m == 1:
        return 0
    if n == 0:
        return 1
    half = fast_pow(a, n // 2, m)
    res = (half * half) % m
    if n % 2 == 1:
        res = (res * (a % m)) % m
    return res

a, n, m = [int(x) for x in input().split()]
print(fast_pow(a, n, m))
`,
    hints: [
      'Chú ý hai trường hợp cơ sở: nếu m == 1 thì mọi số chia dư 1 đều bằng 0; nếu n == 0 thì a^0 = 1.',
      'Tính trước half = fast_pow(a, n // 2, m) đúng 1 lần (đừng gọi đệ quy 2 lần gây chậm thành O(n)!).',
      'Bình phương half rồi lấy dư m; nếu n là số lẻ thì nhân thêm (a % m) và lấy dư m lần nữa.',
    ],
    testCases: [
      { id: 't1', input: '2 10 1000', expectedOutput: '24', isHidden: false },
      { id: 't2', input: '3 0 7', expectedOutput: '1', isHidden: false },
      { id: 't3', input: '5 100 1', expectedOutput: '0', isHidden: true, explanation: 'Bẫy biên m = 1' },
      { id: 't4', input: '2 30 1000000007', expectedOutput: '73741817', isHidden: true },
      { id: 't5', input: '7 13 100', expectedOutput: '7', isHidden: true },
    ],
    astRules: {
      mustUseNodes: ['FunctionDef'],
      forbidCalls: ['pow'],
      forbidHardcodedOutput: true,
    },
  },

  {
    id: 'ar-c4-11',
    stageId: 4,
    moduleIds: ['m06-functions-debugging'],
    order: 11,
    title: 'Đệ quy tính tổng mảng lồng độ sâu bất kỳ',
    category: 'leetcode',
    difficulty: 5,
    estimatedMinutes: 8,
    tags: ['recursion', 'nested-list', 'isinstance', 'json'],
    statementMarkdown: `**Mô tả bài toán:**
Cho một chuỗi JSON biểu diễn một danh sách có thể chứa các số nguyên và các danh sách con lồng nhau ở độ sâu tùy ý (có thể chứa cả danh sách rỗng \`[]\`). Hãy dùng \`json.loads()\` để đọc dữ liệu và viết **hàm đệ quy** tính tổng toàn bộ các số nguyên bên trong.

**Đầu vào (Input):**
* Một dòng chứa chuỗi mảng JSON hợp lệ.

**Đầu ra (Output):**
* Một số nguyên duy nhất là tổng tất cả các số nguyên nằm trong cấu trúc lồng nhau.

**Ràng buộc (Constraints):**
* Tổng số phần tử không quá $10^4$, độ sâu lồng tối đa $50$.

**Sample Test Case:**
* **Input:** \`[1, [2, [3, 4]], [], 5]\`
* **Output:** \`15\`
* **Giải thích:** Tổng các số nguyên là $1 + 2 + 3 + 4 + 5 = 15$.`,
    starterCode: `# Đọc mảng JSON lồng nhau và viết hàm đệ quy tính tổng tất cả số nguyên
import json
`,
    solutionCode: `import json

def tong_mang_long(arr):
    tong = 0
    for item in arr:
        if isinstance(item, list):
            tong += tong_mang_long(item)
        else:
            tong += item
    return tong

du_lieu = json.loads(input())
print(tong_mang_long(du_lieu))
`,
    hints: [
      'Dùng json.loads(input()) để chuyển chuỗi đầu vào thành danh sách Python thật.',
      'Duyệt từng phần tử item: dùng isinstance(item, list) để phân biệt danh sách con với số nguyên.',
      'Nếu là list thì cộng dồn kết quả gọi đệ quy tong_mang_long(item); nếu là số thì cộng thẳng item.',
    ],
    testCases: [
      { id: 't1', input: '[1, [2, [3, 4]], [], 5]', expectedOutput: '15', isHidden: false },
      { id: 't2', input: '[]', expectedOutput: '0', isHidden: true },
      { id: 't3', input: '[[[]], [[[-5]]], [10, [-2, 3]]]', expectedOutput: '6', isHidden: true },
      { id: 't4', input: '[100]', expectedOutput: '100', isHidden: true },
      { id: 't5', input: '[1, [2, [3, [4, [5]]]]]', expectedOutput: '15', isHidden: true },
    ],
    astRules: { mustUseNodes: ['FunctionDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c4-12',
    stageId: 4,
    moduleIds: ['m06-functions-debugging'],
    order: 12,
    title: 'Phân rã mô-đun hàm sạch & khối __main__',
    category: 'leetcode',
    difficulty: 4,
    estimatedMinutes: 8,
    tags: ['modular', 'clean-code', 'main-guard'],
    statementMarkdown: `**Mô tả bài toán:**
Hãy áp dụng nguyên tắc chia nhỏ chương trình thành các hàm độc lập (mỗi hàm làm đúng $1$ nhiệm vụ) và đặt điểm chạy chính trong khối \`if __name__ == "__main__":\` để xây dựng công cụ đánh giá chỉ số BMI:
* \`chuan_hoa_ten(raw)\`: Xóa khoảng trắng thừa và viết hoa đầu mỗi từ.
* \`tinh_bmi(can_nang, chieu_cao)\`: Trả về $\\frac{\\text{can\\_nang}}{\\text{chieu\\_cao}^2}$.
* \`phan_loai_bmi(bmi)\`: \`< 18.5\` $\\rightarrow$ \`Thieu can\`, \`< 25.0\` $\\rightarrow$ \`Binh thuong\`, \`< 30.0\` $\\rightarrow$ \`Thua can\`, còn lại $\\rightarrow$ \`Beo phi\`.

**Đầu vào (Input):**
* Dòng 1: Họ tên thô.
* Dòng 2: Cân nặng (kg, số thực).
* Dòng 3: Chiều cao (m, số thực).

**Đầu ra (Output):**
* Một dòng duy nhất theo mẫu: \`<Ten chuan> | BMI: <bmi:.1f> | <Phan loai>\`.

**Ràng buộc (Constraints):**
* $20 \\le \\text{can\\_nang} \\le 300$, $0.5 \\le \\text{chieu\\_cao} \\le 2.5$

**Sample Test Case:**
* **Input:**
\`\`\`text
  nguyen   an 
65
1.70
\`\`\`
* **Output:** \`Nguyen An | BMI: 22.5 | Binh thuong\`
* **Giải thích:** $\\text{BMI} = 65 / 1.7^2 \\approx 22.49$, làm tròn $1$ số lẻ thành $22.5$ thuộc nhóm \`Binh thuong\`.`,
    starterCode: `# Chia chương trình thành 3 hàm độc lập và đặt phần chạy chính trong if __name__ == "__main__":
`,
    solutionCode: `def chuan_hoa_ten(raw):
    return " ".join(tu.capitalize() for tu in raw.split())

def tinh_bmi(can_nang, chieu_cao):
    return can_nang / (chieu_cao ** 2)

def phan_loai_bmi(bmi):
    if bmi < 18.5:
        return "Thieu can"
    if bmi < 25.0:
        return "Binh thuong"
    if bmi < 30.0:
        return "Thua can"
    return "Beo phi"

def main():
    ten = chuan_hoa_ten(input())
    can_nang = float(input())
    chieu_cao = float(input())
    bmi = tinh_bmi(can_nang, chieu_cao)
    loai = phan_loai_bmi(bmi)
    print(f"{ten} | BMI: {bmi:.1f} | {loai}")

if __name__ == "__main__":
    main()
`,
    hints: [
      'Viết 3 hàm riêng biệt chỉ xử lý tính toán và trả về kết quả bằng return (không gọi input()/print() bên trong hàm tiện ích).',
      'So sánh ngưỡng BMI trên giá trị gốc chưa làm tròn: < 18.5, < 25.0, < 30.0.',
      'Đặt phần đọc đầu vào và in kết quả vào hàm main() rồi gọi trong khối if __name__ == "__main__":.',
    ],
    testCases: [
      { id: 't1', input: '  nguyen   an \n65\n1.70', expectedOutput: 'Nguyen An | BMI: 22.5 | Binh thuong', isHidden: false },
      { id: 't2', input: 'tran  B\n45\n1.65', expectedOutput: 'Tran B | BMI: 16.5 | Thieu can', isHidden: true },
      { id: 't3', input: 'le c\n80\n1.70', expectedOutput: 'Le C | BMI: 27.7 | Thua can', isHidden: true },
      { id: 't4', input: 'pham d\n95\n1.70', expectedOutput: 'Pham D | BMI: 32.9 | Beo phi', isHidden: true },
    ],
    astRules: { mustUseNodes: ['FunctionDef', 'If'], forbidHardcodedOutput: true },
  },

  // =========================================================================
  // NHÓM 3: TỔNG HỢP & TIỆM CẬN CAO CẤP (4 BÀI)
  // =========================================================================
  {
    id: 'ar-c4-13',
    stageId: 4,
    moduleIds: ['m06-functions-debugging'],
    order: 13,
    title: 'Tìm kiếm nhị phân trả về vị trí đầu tiên',
    category: 'synthesis',
    difficulty: 6,
    estimatedMinutes: 10,
    tags: ['binary-search', 'edge-case', 'optimization'],
    statementMarkdown: `**Mô tả bài toán:**
Cho một mảng $A$ gồm $N$ số nguyên **đã sắp xếp tăng dần** (có thể có nhiều phần tử trùng nhau) và số cần tìm $X$. Hãy viết hàm tìm kiếm nhị phân trong $O(\\log N)$ để trả về **chỉ số nhỏ nhất** ($0$-based) mà tại đó $A[i] = X$, hoặc \`-1\` nếu $X$ không tồn tại (**không dùng** \`.index()\` hay \`bisect\`).

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên $N$ và $X$.
* Dòng 2: $N$ số nguyên tăng dần (có thể trống nếu $N = 0$).

**Đầu ra (Output):**
* Một số nguyên duy nhất là chỉ số đầu tiên của $X$, hoặc \`-1\`.

**Ràng buộc (Constraints):**
* $0 \\le N \\le 10^5$
* $-10^9 \\le A_i, X \\le 10^9$

**Sample Test Case:**
* **Input:**
\`\`\`text
6 4
1 2 4 4 4 9
\`\`\`
* **Output:** \`2\`
* **Giải thích:** Số $4$ xuất hiện tại các chỉ số $2, 3, 4$, vị trí đầu tiên là $2$.`,
    starterCode: `# Cài đặt hàm tìm kiếm nhị phân trả về vị trí đầu tiên của X trong O(log N)
`,
    solutionCode: `def tim_vi_tri_dau(arr, target):
    left, right = 0, len(arr) - 1
    ans = -1
    while left <= right:
        mid = (left + right) // 2
        if arr[mid] == target:
            ans = mid
            right = mid - 1
        elif arr[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return ans

n, x = [int(v) for v in input().split()]
try:
    nums = [int(v) for v in input().split()[:n]]
except EOFError:
    nums = []
print(tim_vi_tri_dau(nums, x))
`,
    hints: [
      'Khác với tìm kiếm nhị phân thường: khi thấy arr[mid] == target, KHÔNG dừng ngay mà lưu ans = mid rồi tiếp tục thu hẹp sang trái (right = mid - 1).',
      'Kiểm tra trường hợp biên mảng rỗng (N = 0): vòng while left <= right không chạy và trả về -1 ngay.',
      'Dùng sys.stdin.read().split() giúp đọc an toàn ngay cả khi dòng 2 trống lúc N = 0.',
    ],
    testCases: [
      { id: 't1', input: '6 4\n1 2 4 4 4 9', expectedOutput: '2', isHidden: false },
      { id: 't2', input: '5 7\n1 3 5 8 9', expectedOutput: '-1', isHidden: false },
      { id: 't3', input: '4 2\n2 2 2 2', expectedOutput: '0', isHidden: true },
      { id: 't4', input: '1 5\n5', expectedOutput: '0', isHidden: true },
      { id: 't5', input: '0 10\n', expectedOutput: '-1', isHidden: true, explanation: 'Bẫy biên mảng rỗng' },
    ],
    astRules: {
      mustUseNodes: ['FunctionDef', 'While'],
      forbidCalls: ['index', 'bisect_left', 'bisect'],
      forbidHardcodedOutput: true,
    },
  },

  {
    id: 'ar-c4-14',
    stageId: 4,
    moduleIds: ['m06-functions-debugging', 'm07-pythonic'],
    order: 14,
    title: 'Kiểm tra dấu ngoặc hợp lệ ()[]{} bằng Stack',
    category: 'synthesis',
    difficulty: 6,
    estimatedMinutes: 10,
    tags: ['stack', 'dict', 'valid-parentheses'],
    statementMarkdown: `**Mô tả bài toán:**
Cho chuỗi $S$ chỉ gồm các ký tự ngoặc \`(\`, \`)\`, \`[\`, \`]\`, \`{\`, \`}\` (có thể rỗng). Chuỗi được gọi là **hợp lệ** nếu mọi ngoặc mở đều được đóng bằng đúng loại ngoặc tương ứng và theo đúng thứ tự lồng nhau. Hãy viết hàm \`kiem_tra_ngoac(s)\` dùng ngăn xếp (Stack).

**Đầu vào (Input):**
* Một dòng chứa chuỗi $S$ (có thể rỗng).

**Đầu ra (Output):**
* In \`True\` nếu chuỗi ngoặc hợp lệ, ngược lại in \`False\`.

**Ràng buộc (Constraints):**
* $0 \\le \\vert S \\vert \\le 10^5$

**Sample Test Case:**
* **Input:** \`({[]})\`
* **Output:** \`True\`
* **Giải thích:** Các cặp ngoặc đóng đúng theo thứ tự từ trong ra ngoài.`,
    starterCode: `# Viết hàm kiem_tra_ngoac(s) sử dụng list làm ngăn xếp (Stack)
`,
    solutionCode: `def kiem_tra_ngoac(s):
    cap_ngoac = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in "([{":
            stack.append(ch)
        elif ch in cap_ngoac:
            if not stack or stack[-1] != cap_ngoac[ch]:
                return False
            stack.pop()
    return len(stack) == 0

try:
    raw = input().strip()
except EOFError:
    raw = ""
print(kiem_tra_ngoac(raw))
`,
    hints: [
      'Dùng một list làm ngăn xếp: gặp ngoặc mở thì .append(), gặp ngoặc đóng thì kiểm tra đỉnh ngăn xếp stack[-1].',
      'Hai bẫy biên quan trọng: (1) gặp ngoặc đóng khi stack đang rỗng -> False ngay; (2) duyệt hết chuỗi mà stack vẫn còn ngoặc mở thừa -> False.',
      'Dùng dict ánh xạ {")": "(", "]": "[", "}": "{"} để kiểm tra khớp cực gọn không cần viết nhiều if-elif.',
    ],
    testCases: [
      { id: 't1', input: '({[]})', expectedOutput: 'True', isHidden: false },
      { id: 't2', input: '([)]', expectedOutput: 'False', isHidden: false },
      { id: 't3', input: '(((', expectedOutput: 'False', isHidden: true, explanation: 'Bẫy ngoặc mở thừa' },
      { id: 't4', input: ']', expectedOutput: 'False', isHidden: true, explanation: 'Bẫy ngoặc đóng sớm khi stack rỗng' },
      { id: 't5', input: '()[]{}', expectedOutput: 'True', isHidden: true },
      { id: 't6', input: '', expectedOutput: 'True', isHidden: true, explanation: 'Chuỗi rỗng hợp lệ' },
    ],
    astRules: { mustUseNodes: ['FunctionDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c4-15',
    stageId: 4,
    moduleIds: ['m07-pythonic'],
    order: 15,
    title: 'Đường ống xử lý bảng điểm 100% Pythonic',
    category: 'synthesis',
    difficulty: 5,
    estimatedMinutes: 10,
    tags: ['zip', 'comprehension', 'enumerate', 'sorting', 'pythonic'],
    statementMarkdown: `**Mô tả bài toán:**
Cho $3$ dòng dữ liệu cùng số lượng phần tử: danh sách tên học sinh, điểm Toán và điểm Tiếng Anh. Một học sinh đạt danh hiệu **Xuất sắc** khi thỏa đồng thời hai điều kiện:
* Điểm trung bình hai môn $\\ge 8.0$.
* Không có môn nào dưới $6.5$.

Hãy lọc danh sách học sinh Xuất sắc, sắp xếp theo điểm trung bình **giảm dần** (bằng nhau thì tên **tăng dần** A–Z) và in bảng xếp hạng đánh số từ $1$.

**Đầu vào (Input):**
* Dòng 1: Tên các học sinh cách nhau bởi dấu cách.
* Dòng 2: Điểm Toán tương ứng (số thực).
* Dòng 3: Điểm Tiếng Anh tương ứng (số thực).

**Đầu ra (Output):**
* Từng học sinh đạt chuẩn trên $1$ dòng theo định dạng \`<stt>. <ten> - <dtb:.2f>\`. Nếu không có ai đạt, in \`KHONG CO\`.

**Ràng buộc (Constraints):**
* $1 \\le N \\le 1000$
* $0.0 \\le \\text{diem} \\le 10.0$

**Sample Test Case:**
* **Input:**
\`\`\`text
An Binh Cuong Dung
9.0 10.0 8.0 8.5
8.0 6.0 8.5 8.5
\`\`\`
* **Output:**
\`\`\`text
1. An - 8.50
2. Dung - 8.50
3. Cuong - 8.25
\`\`\`
* **Giải thích:** \`Binh\` có trung bình $8.0$ nhưng môn Anh $6.0 < 6.5$ nên bị loại; \`An\` và \`Dung\` cùng $8.50$ nên \`An\` xếp trước theo A–Z.`,
    starterCode: `# Kết hợp zip, List Comprehension, sorted và enumerate để lập bảng xếp hạng Xuất sắc
`,
    solutionCode: `ds_ten = input().split()
ds_toan = [float(x) for x in input().split()]
ds_anh = [float(x) for x in input().split()]

xuat_sac = [
    (ten, (toan + anh) / 2)
    for ten, toan, anh in zip(ds_ten, ds_toan, ds_anh)
    if (toan + anh) / 2 >= 8.0 and toan >= 6.5 and anh >= 6.5
]

xuat_sac.sort(key=lambda x: (-x[1], x[0]))

if not xuat_sac:
    print("KHONG CO")
else:
    for stt, (ten, dtb) in enumerate(xuat_sac, start=1):
        print(f"{stt}. {ten} - {dtb:.2f}")
`,
    hints: [
      'Dùng zip(ds_ten, ds_toan, ds_anh) để duyệt đồng thời 3 danh sách trong một List Comprehension duy nhất.',
      'Kiểm tra đồng thời 3 điều kiện: trung bình >= 8.0, toan >= 6.5 và anh >= 6.5.',
      'Sắp xếp với key=lambda x: (-x[1], x[0]) rồi in bằng enumerate(..., start=1).',
    ],
    testCases: [
      {
        id: 't1',
        input: 'An Binh Cuong Dung\n9.0 10.0 8.0 8.5\n8.0 6.0 8.5 8.5',
        expectedOutput: '1. An - 8.50\n2. Dung - 8.50\n3. Cuong - 8.25',
        isHidden: false,
      },
      {
        id: 't2',
        input: 'Nam Lan\n5.0 9.0\n9.0 6.0',
        expectedOutput: 'KHONG CO',
        isHidden: true,
      },
      {
        id: 't3',
        input: 'Hoa\n8.0\n8.0',
        expectedOutput: '1. Hoa - 8.00',
        isHidden: true,
      },
      {
        id: 't4',
        input: 'Z A M\n9.5 9.5 6.5\n9.5 9.5 9.5',
        expectedOutput: '1. A - 9.50\n2. Z - 9.50\n3. M - 8.00',
        isHidden: true,
      },
    ],
    astRules: { mustUseNodes: ['ListComp'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c4-16',
    stageId: 4,
    moduleIds: ['m06-functions-debugging', 'm07-pythonic'],
    order: 16,
    title: 'Tăng tốc đệ quy bằng Memoization (Leo cầu thang)',
    category: 'synthesis',
    difficulty: 6,
    estimatedMinutes: 10,
    tags: ['recursion', 'memoization', 'dynamic-programming', 'dict'],
    statementMarkdown: `**Mô tả bài toán:**
Một cầu thang có $N$ bậc. Mỗi bước đi, bạn có thể bước lên đúng **$1$ bậc** hoặc **$2$ bậc**. Hãy tính tổng số cách khác nhau để leo từ mặt đất lên đúng bậc thứ $N$.

Nếu dùng đệ quy thuần \`f(n-1) + f(n-2)\`, chương trình sẽ bị quá thời gian khi $N \\ge 35$. Hãy dùng **bộ nhớ đệm (Memoization)** bằng \`dict\` (hoặc \`@functools.lru_cache\`) để đạt độ phức tạp $O(N)$.

**Đầu vào (Input):**
* Một số nguyên dương $N$.

**Đầu ra (Output):**
* Một số nguyên duy nhất là số cách leo lên bậc thứ $N$.

**Ràng buộc (Constraints):**
* $1 \\le N \\le 100$

**Sample Test Case:**
* **Input:** \`4\`
* **Output:** \`5\`
* **Giải thích:** Có $5$ cách leo $4$ bậc: \`1+1+1+1\`, \`1+1+2\`, \`1+2+1\`, \`2+1+1\`, \`2+2\`.`,
    starterCode: `# Giải bài toán leo cầu thang N bậc bằng đệ quy có Memoization (O(N))
`,
    solutionCode: `def leo_cau_thang(n, memo=None):
    if memo is None:
        memo = {1: 1, 2: 2}
    if n in memo:
        return memo[n]
    memo[n] = leo_cau_thang(n - 1, memo) + leo_cau_thang(n - 2, memo)
    return memo[n]

n = int(input())
print(leo_cau_thang(n))
`,
    hints: [
      'Để lên bậc n, bước cuối cùng chỉ có thể đến từ bậc (n - 1) hoặc bậc (n - 2), nên f(n) = f(n - 1) + f(n - 2).',
      'Khởi tạo bảng nhớ memo = {1: 1, 2: 2}; nếu n đã có trong memo thì trả về ngay trong O(1).',
      'Khi tính xong memo[n], lưu lại vào dict trước khi return để các nhánh đệ quy khác không bao giờ phải tính lại.',
    ],
    testCases: [
      { id: 't1', input: '4', expectedOutput: '5', isHidden: false },
      { id: 't2', input: '1', expectedOutput: '1', isHidden: true },
      { id: 't3', input: '2', expectedOutput: '2', isHidden: true },
      { id: 't4', input: '10', expectedOutput: '89', isHidden: true },
      { id: 't5', input: '40', expectedOutput: '165580141', isHidden: true, explanation: 'Đệ quy không có Memoization sẽ bị treo ở N = 40' },
    ],
    astRules: { mustUseNodes: ['FunctionDef'], forbidHardcodedOutput: true },
  },
];