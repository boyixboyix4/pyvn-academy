import type { PracticeExercise, PracticeStageMeta } from './practiceTypes';

export const STAGE_5_META: PracticeStageMeta = {
  stageId: 5,
  title: 'Chặng 5: Lập trình Hướng đối tượng (OOP)',
  subtitle: 'Class, Object, Kế thừa, super(), @property, Magic Methods, Đa hình, Duck Typing, Decorator & MRO',
  moduleIds: ['m08-oop'],
  difficultyRange: [4, 7],
};

export const STAGE_5_BANK: PracticeExercise[] = [
  // =========================================================================
  // NHÓM 1: BUGFIX PHẢN XẠ (4 BÀI)
  // =========================================================================
  {
    id: 'ar-c5-01',
    stageId: 5,
    moduleIds: ['m08-oop'],
    order: 1,
    title: 'Bẫy Class Variable dùng chung cho mọi Object',
    category: 'bugfix',
    difficulty: 4,
    estimatedMinutes: 5,
    tags: ['oop', 'class-variable', 'instance-variable', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Đoạn mã cho sẵn định nghĩa lớp \`Student\` để lưu điểm của hai học sinh độc lập. Tuy nhiên, do khai báo \`scores = []\` ở cấp độ lớp (Class Variable), mọi đối tượng \`Student\` đang dùng chung cùng một danh sách điểm nên điểm của học sinh 1 bị trộn sang học sinh 2. Hãy sửa lại cho đúng.

**Đầu vào (Input):**
* Dòng 1: Tên và các điểm số nguyên của học sinh 1 (cách nhau bởi dấu cách).
* Dòng 2: Tên và các điểm số nguyên của học sinh 2 (cách nhau bởi dấu cách).

**Đầu ra (Output):**
* Dòng 1: \`<Ten_1>: <Diem_TB:.2f>\`.
* Dòng 2: \`<Ten_2>: <Diem_TB:.2f>\`.

**Ràng buộc (Constraints):**
* Mỗi học sinh có từ $1$ đến $20$ đầu điểm nguyên trong đoạn $[0, 10]$.

**Sample Test Case:**
* **Input:**
\`\`\`text
An 8 10
Binh 6 8
\`\`\`
* **Output:**
\`\`\`text
An: 9.00
Binh: 7.00
\`\`\`
* **Giải thích:** Danh sách điểm của \`An\` và \`Binh\` phải tách biệt hoàn toàn.`,
    starterCode: `# Sửa lỗi danh sách scores bị dùng chung giữa mọi đối tượng Student
class Student:
    scores = []

    def __init__(self, name):
        self.name = name

    def add_score(self, score):
        self.scores.append(score)

    def average(self):
        return sum(self.scores) / len(self.scores)

p1 = input().split()
s1 = Student(p1[0])
for x in p1[1:]:
    s1.add_score(int(x))

p2 = input().split()
s2 = Student(p2[0])
for x in p2[1:]:
    s2.add_score(int(x))

print(f"{s1.name}: {s1.average():.2f}")
print(f"{s2.name}: {s2.average():.2f}")
`,
    solutionCode: `class Student:
    def __init__(self, name):
        self.name = name
        self.scores = []

    def add_score(self, score):
        self.scores.append(score)

    def average(self):
        return sum(self.scores) / len(self.scores)

p1 = input().split()
s1 = Student(p1[0])
for x in p1[1:]:
    s1.add_score(int(x))

p2 = input().split()
s2 = Student(p2[0])
for x in p2[1:]:
    s2.add_score(int(x))

print(f"{s1.name}: {s1.average():.2f}")
print(f"{s2.name}: {s2.average():.2f}")
`,
    hints: [
      'Các thuộc tính kiểu có thể biến đổi (list, dict, set) khai báo trực tiếp trong thân class sẽ bị chia sẻ chung giữa tất cả các instance.',
      'Khi gọi s1.add_score(...), bạn đang thêm thẳng vào Student.scores dùng chung.',
      'Xóa scores = [] ở ngoài class và khởi tạo self.scores = [] bên trong hàm tạo __init__.',
    ],
    testCases: [
      { id: 't1', input: 'An 8 10\nBinh 6 8', expectedOutput: 'An: 9.00\nBinh: 7.00', isHidden: false },
      { id: 't2', input: 'Lan 10\nMai 5 5 5', expectedOutput: 'Lan: 10.00\nMai: 5.00', isHidden: true },
      { id: 't3', input: 'Nam 7 8 9\nHoa 10 9', expectedOutput: 'Nam: 8.00\nHoa: 9.50', isHidden: true },
      { id: 't4', input: 'A 0\nB 10', expectedOutput: 'A: 0.00\nB: 10.00', isHidden: true },
    ],
    astRules: { mustUseNodes: ['ClassDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c5-02',
    stageId: 5,
    moduleIds: ['m08-oop'],
    order: 2,
    title: 'Bẫy quên super().__init__() & thiếu tham số self',
    category: 'bugfix',
    difficulty: 4,
    estimatedMinutes: 5,
    tags: ['inheritance', 'super', 'self', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Lớp \`Manager\` kế thừa từ lớp \`Employee\`, bổ sung thêm khoản phụ cấp \`bonus\`. Tuy nhiên, đoạn mã đang gặp $2$ lỗi OOP kinh điển: quên gọi \`super().__init__()\` khiến lớp con thiếu thuộc tính của lớp cha, và thiếu tham số \`self\` ở phương thức \`total_income\`. Hãy sửa lại.

**Đầu vào (Input):**
* Dòng 1: Tên quản lý (chuỗi).
* Dòng 2: Lương cơ bản (số nguyên).
* Dòng 3: Khoản thưởng (số nguyên).

**Đầu ra (Output):**
* Một dòng duy nhất: \`<Ten> - Tong thu nhap: <luong_co_ban + thuong>\`.

**Ràng buộc (Constraints):**
* $0 \\le \\text{luong\\_co\\_ban}, \\text{thuong} \\le 10^9$

**Sample Test Case:**
* **Input:**
\`\`\`text
Minh
15000000
3000000
\`\`\`
* **Output:** \`Minh - Tong thu nhap: 18000000\`
* **Giải thích:** Tổng thu nhập của quản lý \`Minh\` là $15\\,000\\,000 + 3\\,000\\,000 = 18\\,000\\,000$.`,
    starterCode: `# Sửa lỗi kế thừa thiếu super().__init__() và thiếu tham số self
class Employee:
    def __init__(self, name, base_salary):
        self.name = name
        self.base_salary = base_salary

class Manager(Employee):
    def __init__(self, name, base_salary, bonus):
        self.bonus = bonus

    def total_income():
        return self.base_salary + self.bonus

ten = input().strip()
luong = int(input())
thuong = int(input())

ql = Manager(ten, luong, thuong)
print(f"{ql.name} - Tong thu nhap: {ql.total_income()}")
`,
    solutionCode: `class Employee:
    def __init__(self, name, base_salary):
        self.name = name
        self.base_salary = base_salary

class Manager(Employee):
    def __init__(self, name, base_salary, bonus):
        super().__init__(name, base_salary)
        self.bonus = bonus

    def total_income(self):
        return self.base_salary + self.bonus

ten = input().strip()
luong = int(input())
thuong = int(input())

ql = Manager(ten, luong, thuong)
print(f"{ql.name} - Tong thu nhap: {ql.total_income()}")
`,
    hints: [
      'Khi lớp con định nghĩa lại __init__, Python KHÔNG tự động gọi __init__ của lớp cha.',
      'Hãy gọi super().__init__(name, base_salary) ở đầu Manager.__init__ để khởi tạo thuộc tính kế thừa.',
      'Mọi instance method trong lớp đều bắt buộc nhận self làm tham số đầu tiên: def total_income(self):.',
    ],
    testCases: [
      { id: 't1', input: 'Minh\n15000000\n3000000', expectedOutput: 'Minh - Tong thu nhap: 18000000', isHidden: false },
      { id: 't2', input: 'Lan\n10000000\n0', expectedOutput: 'Lan - Tong thu nhap: 10000000', isHidden: true },
      { id: 't3', input: 'Tuan Anh\n25000000\n5500000', expectedOutput: 'Tuan Anh - Tong thu nhap: 30500000', isHidden: true },
      { id: 't4', input: 'An\n0\n500000', expectedOutput: 'An - Tong thu nhap: 500000', isHidden: true },
    ],
    astRules: { mustUseNodes: ['ClassDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c5-03',
    stageId: 5,
    moduleIds: ['m08-oop'],
    order: 3,
    title: 'Bẫy đệ quy vô hạn trong @property Setter',
    category: 'bugfix',
    difficulty: 4,
    estimatedMinutes: 5,
    tags: ['property', 'setter', 'RecursionError', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Lớp \`Product\` dùng \`@property\` để bảo vệ giá bán luôn không âm (nếu truyền giá $< 0$ thì ném \`ValueError\`). Tuy nhiên, bên trong \`@price.setter\` lại gán \`self.price = value\` khiến setter gọi ngược lại chính nó dẫn đến lỗi \`RecursionError\`. Hãy sửa lại bằng biến nội bộ \`_price\`.

**Đầu vào (Input):**
* Dòng 1: Tên sản phẩm.
* Dòng 2: Giá khởi tạo (số nguyên không âm).
* Dòng 3: Giá mới cần cập nhật (số nguyên, có thể âm).

**Đầu ra (Output):**
* Nếu giá mới $< 0$: In dòng 1 là \`Gia khong hop le!\`, dòng 2 in giá cũ \`<Ten>: <gia_cu>\`.
* Nếu giá mới $\\ge 0$: In duy nhất \`<Ten>: <gia_moi>\`.

**Ràng buộc (Constraints):**
* $-10^9 \\le \\text{gia} \\le 10^9$

**Sample Test Case:**
* **Input:**
\`\`\`text
Laptop
20000000
-500000
\`\`\`
* **Output:**
\`\`\`text
Gia khong hop le!
Laptop: 20000000
\`\`\`
* **Giải thích:** Giá mới âm bị chặn lại bởi \`ValueError\`, sản phẩm giữ nguyên giá cũ $20\\,000\\,000$.`,
    starterCode: `# Sửa lỗi đệ quy vô hạn (RecursionError) trong @property và @price.setter
class Product:
    def __init__(self, name, price):
        self.name = name
        self.price = price

    @property
    def price(self):
        return self.price

    @price.setter
    def price(self, value):
        if value < 0:
            raise ValueError("Gia khong hop le!")
        self.price = value

ten = input().strip()
gia_cu = int(input())
gia_moi = int(input())

sp = Product(ten, gia_cu)
try:
    sp.price = gia_moi
except ValueError as err:
    print(err)

print(f"{sp.name}: {sp.price}")
`,
    solutionCode: `class Product:
    def __init__(self, name, price):
        self.name = name
        self.price = price

    @property
    def price(self):
        return self._price

    @price.setter
    def price(self, value):
        if value < 0:
            raise ValueError("Gia khong hop le!")
        self._price = value

ten = input().strip()
gia_cu = int(input())
gia_moi = int(input())

sp = Product(ten, gia_cu)
try:
    sp.price = gia_moi
except ValueError as err:
    print(err)

print(f"{sp.name}: {sp.price}")
`,
    hints: [
      'Khi bạn gán self.price = value bên trong @price.setter, Python lại kích hoạt tiếp chính hàm setter đó mãi mãi.',
      'Tương tự, return self.price bên trong @property cũng gọi lại chính getter gây RecursionError.',
      'Hãy lưu trữ giá trị thật trong thuộc tính nội bộ có dấu gạch dưới: self._price.',
    ],
    testCases: [
      { id: 't1', input: 'Laptop\n20000000\n-500000', expectedOutput: 'Gia khong hop le!\nLaptop: 20000000', isHidden: false },
      { id: 't2', input: 'Chuot\n300000\n250000', expectedOutput: 'Chuot: 250000', isHidden: false },
      { id: 't3', input: 'Sach\n50000\n0', expectedOutput: 'Sach: 0', isHidden: true },
      { id: 't4', input: 'Ban phim\n1000000\n-1', expectedOutput: 'Gia khong hop le!\nBan phim: 1000000', isHidden: true },
    ],
    astRules: { mustUseNodes: ['ClassDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c5-04',
    stageId: 5,
    moduleIds: ['m08-oop'],
    order: 4,
    title: 'Bẫy so sánh Object bằng == khi thiếu __eq__',
    category: 'bugfix',
    difficulty: 4,
    estimatedMinutes: 5,
    tags: ['dunder', 'eq', 'isinstance', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Đoạn mã tạo hai đối tượng tọa độ \`Point(x, y)\` và so sánh bằng toán tử \`==\`. Do lớp \`Point\` chưa định nghĩa phương thức đặc biệt \`__eq__\`, Python mặc định so sánh địa chỉ bộ nhớ nên hai điểm có cùng tọa độ vẫn trả về \`False\`. Hãy bổ sung \`__eq__\` đúng chuẩn (có kiểm tra \`isinstance\` để không văng lỗi khi so sánh với kiểu dữ liệu khác).

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên $x_1, y_1$.
* Dòng 2: Hai số nguyên $x_2, y_2$.

**Đầu ra (Output):**
* Dòng 1: Kết quả \`p1 == p2\` (\`True\` hoặc \`False\`).
* Dòng 2: Kết quả \`p1 == (x1, y1)\` (phải luôn là \`False\` và không văng lỗi \`AttributeError\`).

**Ràng buộc (Constraints):**
* $-10^6 \\le x_1, y_1, x_2, y_2 \\le 10^6$

**Sample Test Case:**
* **Input:**
\`\`\`text
3 5
3 5
\`\`\`
* **Output:**
\`\`\`text
True
False
\`\`\`
* **Giải thích:** Hai đối tượng \`Point(3, 5)\` có cùng tọa độ nên bằng nhau; so sánh \`Point\` với \`tuple\` trả về \`False\`.`,
    starterCode: `# Bổ sung phương thức __eq__ an toàn (có kiểm tra isinstance) cho lớp Point
class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

x1, y1 = [int(v) for v in input().split()]
x2, y2 = [int(v) for v in input().split()]

p1 = Point(x1, y1)
p2 = Point(x2, y2)

print(p1 == p2)
print(p1 == (x1, y1))
`,
    solutionCode: `class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __eq__(self, other):
        if not isinstance(other, Point):
            return NotImplemented
        return self.x == other.x and self.y == other.y

x1, y1 = [int(v) for v in input().split()]
x2, y2 = [int(v) for v in input().split()]

p1 = Point(x1, y1)
p2 = Point(x2, y2)

print(p1 == p2)
print(p1 == (x1, y1))
`,
    hints: [
      'Mặc định, toán tử == giữa hai instance tự định nghĩa hoạt động giống toán tử is (kiểm tra cùng địa chỉ RAM).',
      'Định nghĩa def __eq__(self, other): bên trong lớp Point để so sánh self.x == other.x and self.y == other.y.',
      'Trước khi truy cập other.x, nhớ kiểm tra if not isinstance(other, Point): return NotImplemented (hoặc return False).',
    ],
    testCases: [
      { id: 't1', input: '3 5\n3 5', expectedOutput: 'True\nFalse', isHidden: false },
      { id: 't2', input: '3 5\n5 3', expectedOutput: 'False\nFalse', isHidden: false },
      { id: 't3', input: '0 0\n0 0', expectedOutput: 'True\nFalse', isHidden: true },
      { id: 't4', input: '-10 20\n-10 21', expectedOutput: 'False\nFalse', isHidden: true },
    ],
    astRules: { mustUseNodes: ['ClassDef'], forbidHardcodedOutput: true },
  },

  // =========================================================================
  // NHÓM 2: LUYỆN ĐỀ CHUẨN LEETCODE (8 BÀI)
  // =========================================================================
  {
    id: 'ar-c5-05',
    stageId: 5,
    moduleIds: ['m08-oop'],
    order: 5,
    title: 'Lớp Vector2D với Magic Methods',
    category: 'leetcode',
    difficulty: 5,
    estimatedMinutes: 8,
    tags: ['oop', 'magic-methods', 'operator-overloading'],
    statementMarkdown: `**Mô tả bài toán:**
Xây dựng lớp \`Vector2D(x, y)\` cài đặt đầy đủ các Magic Methods:
* \`__add__\`: Cộng hai vector $(x_1 + x_2, y_1 + y_2)$.
* \`__sub__\`: Trừ hai vector $(x_1 - x_2, y_1 - y_2)$.
* \`__mul__\`: Tích vô hướng hai vector $x_1 x_2 + y_1 y_2$.
* \`__abs__\`: Độ dài vector $\\sqrt{x^2 + y^2}$.
* \`__str__\`: Trả về chuỗi \`"(<x>, <y>)"\`.

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên $x_1, y_1$ của vector $v_1$.
* Dòng 2: Hai số nguyên $x_2, y_2$ của vector $v_2$.

**Đầu ra (Output):**
* Dòng 1: \`Tong: <v1 + v2>\`
* Dòng 2: \`Hieu: <v1 - v2>\`
* Dòng 3: \`Tich vo huong: <v1 * v2>\`
* Dòng 4: \`Do dai v1: <abs(v1):.2f>\`

**Ràng buộc (Constraints):**
* $-10^4 \\le x_1, y_1, x_2, y_2 \\le 10^4$

**Sample Test Case:**
* **Input:**
\`\`\`text
3 4
1 2
\`\`\`
* **Output:**
\`\`\`text
Tong: (4, 6)
Hieu: (2, 2)
Tich vo huong: 11
Do dai v1: 5.00
\`\`\`
* **Giải thích:** $(3,4)+(1,2)=(4,6)$, tích vô hướng $3\\cdot 1 + 4\\cdot 2 = 11$, độ dài $\\sqrt{3^2+4^2}=5.00$.`,
    starterCode: `# Xây dựng lớp Vector2D cài đặt __add__, __sub__, __mul__, __abs__, __str__
import math
`,
    solutionCode: `import math

class Vector2D:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __add__(self, other):
        return Vector2D(self.x + other.x, self.y + other.y)

    def __sub__(self, other):
        return Vector2D(self.x - other.x, self.y - other.y)

    def __mul__(self, other):
        return self.x * other.x + self.y * other.y

    def __abs__(self):
        return math.hypot(self.x, self.y)

    def __str__(self):
        return f"({self.x}, {self.y})"

x1, y1 = [int(v) for v in input().split()]
x2, y2 = [int(v) for v in input().split()]
v1 = Vector2D(x1, y1)
v2 = Vector2D(x2, y2)

print(f"Tong: {v1 + v2}")
print(f"Hieu: {v1 - v2}")
print(f"Tich vo huong: {v1 * v2}")
print(f"Do dai v1: {abs(v1):.2f}")
`,
    hints: [
      'Phép __add__ và __sub__ trả về một đối tượng Vector2D mới để có thể in bằng __str__.',
      'Phép __mul__ trả về một số nguyên là tổng tích các tọa độ tương ứng: self.x * other.x + self.y * other.y.',
      'Phép __abs__ dùng math.hypot(self.x, self.y) hoặc math.sqrt(self.x**2 + self.y**2).',
    ],
    testCases: [
      { id: 't1', input: '3 4\n1 2', expectedOutput: 'Tong: (4, 6)\nHieu: (2, 2)\nTich vo huong: 11\nDo dai v1: 5.00', isHidden: false },
      { id: 't2', input: '-3 4\n3 -4', expectedOutput: 'Tong: (0, 0)\nHieu: (-6, 8)\nTich vo huong: -25\nDo dai v1: 5.00', isHidden: true },
      { id: 't3', input: '0 0\n5 -2', expectedOutput: 'Tong: (5, -2)\nHieu: (-5, 2)\nTich vo huong: 0\nDo dai v1: 0.00', isHidden: true },
      { id: 't4', input: '1 1\n-1 1', expectedOutput: 'Tong: (0, 2)\nHieu: (2, 0)\nTich vo huong: 0\nDo dai v1: 1.41', isHidden: true },
    ],
    astRules: { mustUseNodes: ['ClassDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c5-06',
    stageId: 5,
    moduleIds: ['m08-oop'],
    order: 6,
    title: 'Lớp Fraction (Phân số tự rút gọn)',
    category: 'leetcode',
    difficulty: 5,
    estimatedMinutes: 10,
    tags: ['oop', 'magic-methods', 'gcd', 'validation'],
    statementMarkdown: `**Mô tả bài toán:**
Xây dựng lớp \`Fraction(num, den)\` biểu diễn phân số $\\frac{\\text{num}}{\\text{den}}$ thỏa mãn:
* Nếu \`den == 0\`: ném \`ZeroDivisionError("Mau so bang 0!")\`.
* Tự động rút gọn phân số bằng \`math.gcd\`, luôn đưa dấu âm lên tử số (mẫu số luôn dương).
* Cài đặt \`__add__\`, \`__eq__\` và \`__str__\` (nếu mẫu bằng $1$ thì chỉ in tử số, ngược lại in \`"<tu>/<mau>"\`).

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên $a, b$ của phân số thứ nhất.
* Dòng 2: Hai số nguyên $c, d$ của phân số thứ hai.

**Đầu ra (Output):**
* Nếu có phân số nào có mẫu bằng $0$: In duy nhất \`Mau so bang 0!\`.
* Ngược lại, in 3 dòng:
  * Dòng 1: Hai phân số sau khi rút gọn cách nhau bởi dấu cách (\`<f1> <f2>\`).
  * Dòng 2: Tổng \`<f1 + f2>\`.
  * Dòng 3: So sánh \`<f1 == f2>\` (\`True\` hoặc \`False\`).

**Ràng buộc (Constraints):**
* $-10^6 \\le a, b, c, d \\le 10^6$

**Sample Test Case:**
* **Input:**
\`\`\`text
2 4
1 6
\`\`\`
* **Output:**
\`\`\`text
1/2 1/6
2/3
False
\`\`\`
* **Giải thích:** $\\frac{2}{4} = \\frac{1}{2}$, cộng $\\frac{1}{6}$ được $\\frac{4}{6} = \\frac{2}{3}$, hai phân số khác nhau.`,
    starterCode: `# Xây dựng lớp Fraction tự rút gọn, chuẩn hóa dấu âm, hỗ trợ +, == và str
import math
`,
    solutionCode: `import math

class Fraction:
    def __init__(self, num, den):
        if den == 0:
            raise ZeroDivisionError("Mau so bang 0!")
        if den < 0:
            num, den = -num, -den
        g = math.gcd(abs(num), den)
        self.num = num // g
        self.den = den // g

    def __add__(self, other):
        return Fraction(self.num * other.den + other.num * self.den, self.den * other.den)

    def __eq__(self, other):
        if not isinstance(other, Fraction):
            return NotImplemented
        return self.num == other.num and self.den == other.den

    def __str__(self):
        return str(self.num) if self.den == 1 else f"{self.num}/{self.den}"

a, b = [int(x) for x in input().split()]
c, d = [int(x) for x in input().split()]

try:
    f1 = Fraction(a, b)
    f2 = Fraction(c, d)
    print(f"{f1} {f2}")
    print(f1 + f2)
    print(f1 == f2)
except ZeroDivisionError as err:
    print(err)
`,
    hints: [
      'Chuẩn hóa dấu trước: nếu den < 0 thì đổi dấu cả hai num, den = -num, -den.',
      'Dùng g = math.gcd(abs(num), den) rồi chia nguyên // g cho cả tử và mẫu (khi num == 0 thì gcd(0, den) == den nên mẫu tự về 1!).',
      'Trong __str__, kiểm tra if self.den == 1: return str(self.num).',
    ],
    testCases: [
      { id: 't1', input: '2 4\n1 6', expectedOutput: '1/2 1/6\n2/3\nFalse', isHidden: false },
      { id: 't2', input: '3 -6\n-1 2', expectedOutput: '-1/2 -1/2\n-1\nTrue', isHidden: false, explanation: 'Chuẩn hóa dấu âm lên tử và rút gọn số nguyên' },
      { id: 't3', input: '0 5\n0 -3', expectedOutput: '0 0\n0\nTrue', isHidden: true },
      { id: 't4', input: '5 0\n1 2', expectedOutput: 'Mau so bang 0!', isHidden: true },
      { id: 't5', input: '-2 4\n1 2', expectedOutput: '-1/2 1/2\n0\nFalse', isHidden: true },
    ],
    astRules: { mustUseNodes: ['ClassDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c5-07',
    stageId: 5,
    moduleIds: ['m08-oop'],
    order: 7,
    title: 'Lớp BankAccount đóng gói với @property',
    category: 'leetcode',
    difficulty: 5,
    estimatedMinutes: 10,
    tags: ['encapsulation', 'property', 'oop', 'simulation'],
    statementMarkdown: `**Mô tả bài toán:**
Xây dựng lớp \`BankAccount\` bảo vệ thuộc tính nội bộ \`_balance\` qua \`@property def balance(self)\` (chỉ đọc) và lưu danh sách lịch sử giao dịch hợp lệ \`_history\`. Xử lý $Q$ lệnh liên tiếp trên tài khoản khởi tạo với số dư \`init_balance\`:
* \`DEP <amount>\`: Nếu \`amount > 0\` thì cộng vào số dư, lưu \`"+<amount>"\` vào lịch sử và in \`OK <balance>\`; ngược lại in \`LOI\`.
* \`WDR <amount>\`: Nếu \`0 < amount <= balance\` thì trừ số dư, lưu \`"-<amount>"\` vào lịch sử và in \`OK <balance>\`; ngược lại in \`LOI\`.
* \`HIST\`: In toàn bộ lịch sử cách nhau bởi \`, \` (nếu chưa có giao dịch hợp lệ nào thì in \`TRONG\`).

**Đầu vào (Input):**
* Dòng 1: Số nguyên không âm \`init_balance\`.
* Dòng 2: Số nguyên dương $Q$.
* $Q$ dòng tiếp theo: Các lệnh \`DEP\`, \`WDR\` hoặc \`HIST\`.

**Đầu ra (Output):**
* Kết quả tương ứng của từng lệnh trên mỗi dòng.

**Ràng buộc (Constraints):**
* $0 \\le \\text{init\\_balance} \\le 10^9$, $1 \\le Q \\le 500$

**Sample Test Case:**
* **Input:**
\`\`\`text
100
4
DEP 50
WDR 200
WDR 40
HIST
\`\`\`
* **Output:**
\`\`\`text
OK 150
LOI
OK 110
+50, -40
\`\`\`
* **Giải thích:** Rút $200$ vượt số dư $150$ bị từ chối và không ghi vào lịch sử.`,
    starterCode: `# Xây dựng lớp BankAccount đóng gói _balance (property chỉ đọc) và lịch sử giao dịch
`,
    solutionCode: `class BankAccount:
    def __init__(self, initial_balance=0):
        self._balance = initial_balance
        self._history = []

    @property
    def balance(self):
        return self._balance

    def deposit(self, amount):
        if amount <= 0:
            return False
        self._balance += amount
        self._history.append(f"+{amount}")
        return True

    def withdraw(self, amount):
        if amount <= 0 or amount > self._balance:
            return False
        self._balance -= amount
        self._history.append(f"-{amount}")
        return True

    def format_history(self):
        return ", ".join(self._history) if self._history else "TRONG"

init_bal = int(input())
q = int(input())
acc = BankAccount(init_bal)

for _ in range(q):
    parts = input().split()
    cmd = parts[0]
    if cmd == "DEP":
        ok = acc.deposit(int(parts[1]))
        print(f"OK {acc.balance}" if ok else "LOI")
    elif cmd == "WDR":
        ok = acc.withdraw(int(parts[1]))
        print(f"OK {acc.balance}" if ok else "LOI")
    elif cmd == "HIST":
        print(acc.format_history())
`,
    hints: [
      'Chỉ viết @property def balance(self): return self._balance (không viết setter) để chặn gán trực tiếp từ bên ngoài.',
      'Hàm deposit() và withdraw() trả về True/False giúp vòng lặp xử lý lệnh gọn gàng.',
      'Chú ý chặn cả trường hợp nạp/rút số tiền <= 0 (không chỉ kiểm tra vượt số dư).',
    ],
    testCases: [
      { id: 't1', input: '100\n4\nDEP 50\nWDR 200\nWDR 40\nHIST', expectedOutput: 'OK 150\nLOI\nOK 110\n+50, -40', isHidden: false },
      { id: 't2', input: '0\n3\nDEP -10\nWDR 0\nHIST', expectedOutput: 'LOI\nLOI\nTRONG', isHidden: true },
      { id: 't3', input: '500\n3\nWDR 500\nDEP 100\nHIST', expectedOutput: 'OK 0\nOK 100\n-500, +100', isHidden: true },
      { id: 't4', input: '1000\n2\nDEP 0\nHIST', expectedOutput: 'LOI\nTRONG', isHidden: true },
    ],
    astRules: { mustUseNodes: ['ClassDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c5-08',
    stageId: 5,
    moduleIds: ['m08-oop'],
    order: 8,
    title: 'Lớp Student với @classmethod và @staticmethod',
    category: 'leetcode',
    difficulty: 5,
    estimatedMinutes: 8,
    tags: ['classmethod', 'staticmethod', 'oop', 'validation'],
    statementMarkdown: `**Mô tả bài toán:**
Xây dựng lớp \`Student(code, name, scores)\` với hai phương thức đặc thù:
* \`@staticmethod def is_valid_code(code)\`: Trả về \`True\` nếu \`code\` có đúng $6$ ký tự, bắt đầu bằng \`"SV"\` và $4$ ký tự sau là chữ số.
* \`@classmethod def from_csv_row(cls, row)\`: Nhận chuỗi dạng \`"<code_sv>,<ten>,<d1>,<d2>,..."\` để khởi tạo và trả về đối tượng \`Student\`.

Đọc $N$ dòng CSV: với dòng có mã hợp lệ, in \`<code_sv> | <ten> | GPA: <gpa:.2f>\`; với dòng có mã không hợp lệ, in \`MA KHONG HOP LE: <code_sv>\`.

**Đầu vào (Input):**
* Dòng 1: Số nguyên dương $N$.
* $N$ dòng tiếp theo: Mỗi dòng có dạng \`<code_sv>,<ten>,<d1>,<d2>,...\`.

**Đầu ra (Output):**
* $N$ dòng kết quả tương ứng.

**Ràng buộc (Constraints):**
* $1 \\le N \\le 200$, mỗi dòng có ít nhất $1$ đầu điểm thực.

**Sample Test Case:**
* **Input:**
\`\`\`text
2
SV0012,An,8.0,9.0,8.5
ST0012,Binh,7.0,8.0
\`\`\`
* **Output:**
\`\`\`text
SV0012 | An | GPA: 8.50
MA KHONG HOP LE: ST0012
\`\`\`
* **Giải thích:** \`SV0012\` đúng chuẩn \`SV\` + $4$ chữ số; \`ST0012\` sai tiền tố nên báo không hợp lệ.`,
    starterCode: `# Xây dựng lớp Student có @staticmethod is_valid_code và @classmethod from_csv_row
`,
    solutionCode: `class Student:
    def __init__(self, code, name, scores):
        self.code = code
        self.name = name
        self.scores = scores

    @staticmethod
    def is_valid_code(code):
        return len(code) == 6 and code.startswith("SV") and code[2:].isdigit()

    @classmethod
    def from_csv_row(cls, row):
        parts = [p.strip() for p in row.split(",")]
        code = parts[0]
        name = parts[1]
        scores = [float(x) for x in parts[2:]]
        return cls(code, name, scores)

    def gpa(self):
        return sum(self.scores) / len(self.scores)

n = int(input())
for _ in range(n):
    line = input().strip()
    sv = Student.from_csv_row(line)
    if Student.is_valid_code(sv.code):
        print(f"{sv.code} | {sv.name} | GPA: {sv.gpa():.2f}")
    else:
        print(f"MA KHONG HOP LE: {sv.code}")
`,
    hints: [
      '@staticmethod không nhận self hay cls — dùng rất hợp cho hàm kiểm tra độc lập như is_valid_code(code).',
      '@classmethod nhận cls làm tham số đầu tiên và trả về cls(code, name, scores) (alternative constructor).',
      'Kiểm tra mã chuẩn gồm 3 ý: len(code) == 6, code.startswith("SV") và code[2:].isdigit().',
    ],
    testCases: [
      {
        id: 't1',
        input: '2\nSV0012,An,8.0,9.0,8.5\nST0012,Binh,7.0,8.0',
        expectedOutput: 'SV0012 | An | GPA: 8.50\nMA KHONG HOP LE: ST0012',
        isHidden: false,
      },
      {
        id: 't2',
        input: '3\nSV123,Lan,9.0\nSV12AB,Mai,8.0\nSV9999,Cuong,10.0',
        expectedOutput: 'MA KHONG HOP LE: SV123\nMA KHONG HOP LE: SV12AB\nSV9999 | Cuong | GPA: 10.00',
        isHidden: true,
      },
      {
        id: 't3',
        input: '1\nSV0000,Dung,7.5,8.0,8.5,9.0',
        expectedOutput: 'SV0000 | Dung | GPA: 8.25',
        isHidden: true,
      },
    ],
    astRules: { mustUseNodes: ['ClassDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c5-09',
    stageId: 5,
    moduleIds: ['m08-oop'],
    order: 9,
    title: 'Đa hình Hình học (Shape Polymorphism)',
    category: 'leetcode',
    difficulty: 5,
    estimatedMinutes: 10,
    tags: ['polymorphism', 'inheritance', 'oop', 'geometry'],
    statementMarkdown: `**Mô tả bài toán:**
Xây dựng lớp cơ sở \`Shape\` (có phương thức \`area()\` và \`perimeter()\`) cùng $3$ lớp con kế thừa và ghi đè:
* \`Circle(r)\`: Diện tích $\\pi r^2$, chu vi $2\\pi r$ (dùng \`math.pi\`).
* \`Rectangle(w, h)\`: Diện tích $w \\cdot h$, chu vi $2(w + h)$.
* \`Triangle(a, b, c)\`: Chu vi $a + b + c$, diện tích theo công thức Heron $\\sqrt{p(p-a)(p-b)(p-c)}$ với $p = \\frac{a+b+c}{2}$.

Lưu $N$ hình vào cùng một danh sách \`shapes\` rồi duyệt đa hình để tính tổng diện tích và tổng chu vi.

**Đầu vào (Input):**
* Dòng 1: Số nguyên dương $N$.
* $N$ dòng tiếp theo: Mỗi dòng có dạng \`CIRCLE r\`, \`RECT w h\`, hoặc \`TRI a b c\` (các kích thước đều là số thực dương hợp lệ).

**Đầu ra (Output):**
* Dòng 1: \`Tong dien tich: <sum_area:.2f>\`
* Dòng 2: \`Tong chu vi: <sum_perimeter:.2f>\`

**Ràng buộc (Constraints):**
* $1 \\le N \\le 500$

**Sample Test Case:**
* **Input:**
\`\`\`text
2
RECT 3 4
TRI 3 4 5
\`\`\`
* **Output:**
\`\`\`text
Tong dien tich: 18.00
Tong chu vi: 26.00
\`\`\`
* **Giải thích:** Hình chữ nhật có diện tích $12$, chu vi $14$; tam giác $(3,4,5)$ có diện tích $6$, chu vi $12$.`,
    starterCode: `# Xây dựng lớp Shape và 3 lớp con Circle, Rectangle, Triangle ghi đè area() và perimeter()
import math
`,
    solutionCode: `import math

class Shape:
    def area(self):
        raise NotImplementedError

    def perimeter(self):
        raise NotImplementedError

class Circle(Shape):
    def __init__(self, r):
        self.r = r

    def area(self):
        return math.pi * self.r * self.r

    def perimeter(self):
        return 2 * math.pi * self.r

class Rectangle(Shape):
    def __init__(self, w, h):
        self.w = w
        self.h = h

    def area(self):
        return self.w * self.h

    def perimeter(self):
        return 2 * (self.w + self.h)

class Triangle(Shape):
    def __init__(self, a, b, c):
        self.a = a
        self.b = b
        self.c = c

    def perimeter(self):
        return self.a + self.b + self.c

    def area(self):
        p = self.perimeter() / 2
        return math.sqrt(p * (p - self.a) * (p - self.b) * (p - self.c))

n = int(input())
shapes = []
for _ in range(n):
    parts = input().split()
    kind = parts[0]
    if kind == "CIRCLE":
        shapes.append(Circle(float(parts[1])))
    elif kind == "RECT":
        shapes.append(Rectangle(float(parts[1]), float(parts[2])))
    elif kind == "TRI":
        shapes.append(Triangle(float(parts[1]), float(parts[2]), float(parts[3])))

tong_dt = sum(s.area() for s in shapes)
tong_cv = sum(s.perimeter() for s in shapes)
print(f"Tong dien tich: {tong_dt:.2f}")
print(f"Tong chu vi: {tong_cv:.2f}")
`,
    hints: [
      'Tính đa hình cho phép bạn gom mọi đối tượng Circle, Rectangle, Triangle vào chung một list và gọi s.area() mà không cần kiểm tra isinstance.',
      'Công thức Heron cho tam giác: p = (a + b + c) / 2, diện tích = math.sqrt(p * (p - a) * (p - b) * (p - c)).',
      'Nhớ cộng tổng ở độ chính xác gốc rồi mới làm tròn :.2f khi in ra màn hình.',
    ],
    testCases: [
      { id: 't1', input: '2\nRECT 3 4\nTRI 3 4 5', expectedOutput: 'Tong dien tich: 18.00\nTong chu vi: 26.00', isHidden: false },
      { id: 't2', input: '2\nCIRCLE 2\nRECT 2 5', expectedOutput: 'Tong dien tich: 22.57\nTong chu vi: 26.57', isHidden: false },
      { id: 't3', input: '1\nCIRCLE 1', expectedOutput: 'Tong dien tich: 3.14\nTong chu vi: 6.28', isHidden: true },
      { id: 't4', input: '1\nTRI 5 12 13', expectedOutput: 'Tong dien tich: 30.00\nTong chu vi: 30.00', isHidden: true },
    ],
    astRules: { mustUseNodes: ['ClassDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c5-10',
    stageId: 5,
    moduleIds: ['m08-oop'],
    order: 10,
    title: 'Duck Typing cho Hệ thống Gửi Thông Báo',
    category: 'leetcode',
    difficulty: 5,
    estimatedMinutes: 8,
    tags: ['duck-typing', 'oop', 'protocol'],
    statementMarkdown: `**Mô tả bài toán:**
Áp dụng nguyên lý **Duck Typing** ("nếu nó có phương thức \`.send(msg)\` thì cứ gọi mà không cần kế thừa chung lớp cha"):
* Tạo $3$ lớp hoàn toàn độc lập: \`EmailChannel(target)\`, \`SmsChannel(target)\`, \`PushChannel(target)\` cùng định nghĩa phương thức \`send(self, msg)\` trả về:
  * \`EmailChannel\`: \`"[EMAIL -> <target>] <msg>"\`
  * \`SmsChannel\`: \`"[SMS -> <target>] <msg>"\`
  * \`PushChannel\`: \`"[PUSH -> <target>] <msg>"\`
* Viết hàm \`broadcast(channels, msg)\` duyệt từng kênh, gọi \`.send(msg)\` và trả về danh sách chuỗi kết quả.

**Đầu vào (Input):**
* Dòng 1: Nội dung thông báo \`msg\`.
* Dòng 2: Số nguyên dương $N$ là số kênh gửi.
* $N$ dòng tiếp theo: Mỗi dòng có dạng \`<LOAI> <target>\` (\`LOAI\` là \`EMAIL\`, \`SMS\` hoặc \`PUSH\`).

**Đầu ra (Output):**
* $N$ dòng kết quả do hàm \`broadcast\` trả về.

**Ràng buộc (Constraints):**
* $1 \\le N \\le 100$

**Sample Test Case:**
* **Input:**
\`\`\`text
He thong bao tri
2
EMAIL an@py.vn
SMS 0909123456
\`\`\`
* **Output:**
\`\`\`text
[EMAIL -> an@py.vn] He thong bao tri
[SMS -> 0909123456] He thong bao tri
\`\`\`
* **Giải thích:** Hàm \`broadcast\` chỉ cần mọi đối tượng có phương thức \`send(msg)\` mà không cần chung lớp cha.`,
    starterCode: `# Cài đặt 3 lớp kênh độc lập (EmailChannel, SmsChannel, PushChannel) và hàm broadcast(channels, msg)
`,
    solutionCode: `class EmailChannel:
    def __init__(self, target):
        self.target = target

    def send(self, msg):
        return f"[EMAIL -> {self.target}] {msg}"

class SmsChannel:
    def __init__(self, target):
        self.target = target

    def send(self, msg):
        return f"[SMS -> {self.target}] {msg}"

class PushChannel:
    def __init__(self, target):
        self.target = target

    def send(self, msg):
        return f"[PUSH -> {self.target}] {msg}"

def broadcast(channels, msg):
    return [channel.send(msg) for channel in channels]

msg = input().strip()
n = int(input())
channels = []
for _ in range(n):
    kind, target = input().split(maxsplit=1)
    if kind == "EMAIL":
        channels.append(EmailChannel(target))
    elif kind == "SMS":
        channels.append(SmsChannel(target))
    elif kind == "PUSH":
        channels.append(PushChannel(target))

for line in broadcast(channels, msg):
    print(line)
`,
    hints: [
      'Cả 3 lớp đều không kế thừa nhau, chỉ cần thống nhất cùng chữ ký phương thức def send(self, msg):.',
      'Hàm broadcast(channels, msg) chỉ việc trả về [c.send(msg) for c in channels].',
      'Dùng input().split(maxsplit=1) để tách đúng loại kênh và đích nhận.',
    ],
    testCases: [
      {
        id: 't1',
        input: 'He thong bao tri\n2\nEMAIL an@py.vn\nSMS 0909123456',
        expectedOutput: '[EMAIL -> an@py.vn] He thong bao tri\n[SMS -> 0909123456] He thong bao tri',
        isHidden: false,
      },
      {
        id: 't2',
        input: 'Flash sale 50%\n3\nPUSH device-01\nEMAIL a@b.c\nSMS 0123',
        expectedOutput: '[PUSH -> device-01] Flash sale 50%\n[EMAIL -> a@b.c] Flash sale 50%\n[SMS -> 0123] Flash sale 50%',
        isHidden: true,
      },
      {
        id: 't3',
        input: 'OTP 8899\n1\nSMS 0988777666',
        expectedOutput: '[SMS -> 0988777666] OTP 8899',
        isHidden: true,
      },
    ],
    astRules: { mustUseNodes: ['ClassDef', 'FunctionDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c5-11',
    stageId: 5,
    moduleIds: ['m08-oop'],
    order: 11,
    title: 'Lớp BoundedList kế thừa list có giới hạn sức chứa',
    category: 'leetcode',
    difficulty: 6,
    estimatedMinutes: 10,
    tags: ['inheritance', 'builtin-subclass', 'OverflowError'],
    statementMarkdown: `**Mô tả bài toán:**
Xây dựng lớp \`BoundedList(list)\` kế thừa trực tiếp từ kiểu \`list\` dựng sẵn của Python, có sức chứa tối đa \`max_size\`:
* Ghi đè \`append(item)\`: Nếu danh sách đã đạt \`max_size\`, ném \`OverflowError("DAY BO NHO")\`.
* Ghi đè \`extend(iterable)\`: Chuyển \`iterable\` thành danh sách; nếu \`len(self) + len(items) > max_size\` thì ném \`OverflowError("DAY BO NHO")\` và **không thêm bất kỳ phần tử nào** trong đợt đó (tính toàn vẹn).

Thực thi $Q$ lệnh \`APPEND <x>\` và \`EXTEND <x1> <x2> ...\` (in \`DAY BO NHO\` mỗi khi bị tràn). Cuối cùng in các phần tử trong danh sách.

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên dương \`max_size\` và $Q$.
* $Q$ dòng tiếp theo: Các lệnh \`APPEND\` hoặc \`EXTEND\`.

**Đầu ra (Output):**
* In \`DAY BO NHO\` cho mỗi lệnh vượt sức chứa.
* Dòng cuối cùng: Các phần tử trong \`BoundedList\` cách nhau bởi dấu cách (nếu rỗng in \`EMPTY\`).

**Ràng buộc (Constraints):**
* $1 \\le \\text{max\\_size} \\le 1000$, $1 \\le Q \\le 500$

**Sample Test Case:**
* **Input:**
\`\`\`text
4 4
APPEND 10
EXTEND 20 30
EXTEND 40 50
APPEND 40
\`\`\`
* **Output:**
\`\`\`text
DAY BO NHO
10 20 30 40
\`\`\`
* **Giải thích:** Lệnh \`EXTEND 40 50\` làm tổng thành $5 > 4$ nên bị từ chối trọn gói; lệnh \`APPEND 40\` sau đó vừa khít sức chứa $4$.`,
    starterCode: `# Xây dựng lớp BoundedList kế thừa list, ghi đè append và extend có kiểm tra max_size
`,
    solutionCode: `class BoundedList(list):
    def __init__(self, max_size):
        super().__init__()
        self.max_size = max_size

    def append(self, item):
        if len(self) >= self.max_size:
            raise OverflowError("DAY BO NHO")
        super().append(item)

    def extend(self, iterable):
        items = list(iterable)
        if len(self) + len(items) > self.max_size:
            raise OverflowError("DAY BO NHO")
        super().extend(items)

max_size, q = [int(x) for x in input().split()]
ds = BoundedList(max_size)

for _ in range(q):
    parts = input().split()
    cmd = parts[0]
    try:
        if cmd == "APPEND":
            ds.append(parts[1])
        elif cmd == "EXTEND":
            ds.extend(parts[1:])
    except OverflowError as err:
        print(err)

print(" ".join(ds) if ds else "EMPTY")
`,
    hints: [
      'Gọi super().append(item) và super().extend(items) sau khi đã kiểm tra đủ chỗ để tận dụng lại cơ chế gốc của list.',
      'Trong extend, nhớ kiểm tra trước len(self) + len(items) > self.max_size để tránh thêm nửa chừng rồi mới báo lỗi.',
      'Không quên gọi super().__init__() trong hàm khởi tạo của BoundedList.',
    ],
    testCases: [
      { id: 't1', input: '4 4\nAPPEND 10\nEXTEND 20 30\nEXTEND 40 50\nAPPEND 40', expectedOutput: 'DAY BO NHO\n10 20 30 40', isHidden: false },
      { id: 't2', input: '2 3\nEXTEND 1 2 3\nAPPEND 5\nAPPEND 6', expectedOutput: 'DAY BO NHO\n5 6', isHidden: true },
      { id: 't3', input: '1 2\nEXTEND A B\nEXTEND C D', expectedOutput: 'DAY BO NHO\nDAY BO NHO\nEMPTY', isHidden: true },
      { id: 't4', input: '3 3\nAPPEND A\nAPPEND B\nAPPEND C', expectedOutput: 'A B C', isHidden: true },
    ],
    astRules: { mustUseNodes: ['ClassDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c5-12',
    stageId: 5,
    moduleIds: ['m08-oop'],
    order: 12,
    title: 'Decorator @validate_positive & @count_calls',
    category: 'leetcode',
    difficulty: 6,
    estimatedMinutes: 10,
    tags: ['decorator', 'functools', 'closure', 'validation'],
    statementMarkdown: `**Mô tả bài toán:**
Viết hai Decorator dùng \`functools.wraps\`:
1. \`@validate_positive\`: Kiểm tra mọi đối số vị trí (\`*args\`); nếu có số $\\le 0$ thì ném \`ValueError("LOI DU LIEU")\`.
2. \`@count_calls\`: Gắn thuộc tính \`wrapper.calls = 0\` và tăng thêm $1$ mỗi khi hàm bên trong được thực thi thành công.

Gắn chồng theo thứ tự \`@validate_positive\` ở ngoài, \`@count_calls\` ở trong cho hàm \`dien_tich_hcn(w, h)\` trả về $w \\times h$. Xử lý $Q$ truy vấn tính diện tích và cuối cùng in số lần gọi hợp lệ.

**Đầu vào (Input):**
* Dòng 1: Số nguyên dương $Q$.
* $Q$ dòng tiếp theo: Hai số thực $w, h$ cách nhau bởi dấu cách.

**Đầu ra (Output):**
* $Q$ dòng: Kết quả diện tích làm tròn $2$ chữ số thập phân, hoặc \`LOI DU LIEU\` nếu có cạnh $\\le 0$.
* Dòng cuối cùng: \`So lan hop le: <so_lan>\`.

**Ràng buộc (Constraints):**
* $1 \\le Q \\le 200$

**Sample Test Case:**
* **Input:**
\`\`\`text
3
3 4
-2 5
2.5 4
\`\`\`
* **Output:**
\`\`\`text
12.00
LOI DU LIEU
10.00
So lan hop le: 2
\`\`\`
* **Giải thích:** Lần gọi \`(-2, 5)\` bị \`@validate_positive\` chặn ngay ở lớp ngoài nên bộ đếm bên trong chỉ ghi nhận $2$ lần hợp lệ.`,
    starterCode: `# Cài đặt 2 decorator @validate_positive và @count_calls dùng functools.wraps
from functools import wraps
`,
    solutionCode: `from functools import wraps

def validate_positive(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        for val in args:
            if val <= 0:
                raise ValueError("LOI DU LIEU")
        return fn(*args, **kwargs)
    return wrapper

def count_calls(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        wrapper.calls += 1
        return fn(*args, **kwargs)
    wrapper.calls = 0
    return wrapper

@validate_positive
@count_calls
def dien_tich_hcn(w, h):
    return w * h

q = int(input())
for _ in range(q):
    w, h = [float(x) for x in input().split()]
    try:
        dt = dien_tich_hcn(w, h)
        print(f"{dt:.2f}")
    except ValueError as err:
        print(err)

print(f"So lan hop le: {dien_tich_hcn.__wrapped__.calls}")
`,
    hints: [
      'Khi xếp chồng @validate_positive ở trên @count_calls, Python chạy validate_positive(count_calls(dien_tich_hcn)).',
      'Nhờ @wraps(fn), bạn có thể truy cập lớp wrapper bên trong qua thuộc tính __wrapped__ (hoặc gán thuộc tính đếm chung).',
      'Nếu bất kỳ đối số nào <= 0, ném ValueError("LOI DU LIEU") trước khi gọi fn(*args, **kwargs).',
    ],
    testCases: [
      { id: 't1', input: '3\n3 4\n-2 5\n2.5 4', expectedOutput: '12.00\nLOI DU LIEU\n10.00\nSo lan hop le: 2', isHidden: false },
      { id: 't2', input: '2\n0 5\n-1 -1', expectedOutput: 'LOI DU LIEU\nLOI DU LIEU\nSo lan hop le: 0', isHidden: true },
      { id: 't3', input: '2\n1.5 2.0\n10 0.5', expectedOutput: '3.00\n5.00\nSo lan hop le: 2', isHidden: true },
    ],
    astRules: { mustUseNodes: ['FunctionDef'], forbidHardcodedOutput: true },
  },

  // =========================================================================
  // NHÓM 3: TỔNG HỢP HỆ THỐNG OOP (4 BÀI)
  // =========================================================================
  {
    id: 'ar-c5-13',
    stageId: 5,
    moduleIds: ['m08-oop'],
    order: 13,
    title: 'Hệ thống Tính lương Đa hình + Hoa hồng',
    category: 'synthesis',
    difficulty: 6,
    estimatedMinutes: 12,
    tags: ['polymorphism', 'oop', 'sorting', 'payroll'],
    statementMarkdown: `**Mô tả bài toán:**
Xây dựng hệ thống bảng lương gồm lớp cơ sở \`Employee(name)\` và $3$ lớp con ghi đè \`calc_salary()\`:
* \`FULL <name> <base> <bonus>\`: Lương $= \\text{base} + \\text{bonus}$.
* \`PART <name> <hours> <rate>\`: Lương $= \\text{hours} \\times \\text{rate}$.
* \`SALES <name> <base> <revenue> <pct>\`: Lương $= \\text{base} + \\text{revenue} \\times \\text{pct} // 100$.

Sắp xếp bảng lương theo **lương giảm dần**, nếu bằng lương thì theo **tên tăng dần A–Z**, sau đó in bảng lương và dòng tổng chi lương toàn công ty.

**Đầu vào (Input):**
* Dòng 1: Số nguyên dương $N$.
* $N$ dòng tiếp theo: Mô tả từng nhân viên theo 3 mẫu trên (tất cả giá trị số là số nguyên).

**Đầu ra (Output):**
* $N$ dòng: \`<name>: <salary>\`.
* Dòng cuối: \`TONG QUY LUONG: <total_salary>\`.

**Ràng buộc (Constraints):**
* $1 \\le N \\le 500$

**Sample Test Case:**
* **Input:**
\`\`\`text
3
FULL An 10000 2000
PART Binh 80 150
SALES Cuong 8000 50000 10
\`\`\`
* **Output:**
\`\`\`text
Cuong: 13000
An: 12000
Binh: 12000
TONG QUY LUONG: 37000
\`\`\`
* **Giải thích:** \`Cuong\` ($8000 + 5000 = 13000$) đứng đầu; \`An\` và \`Binh\` cùng $12000$ nên \`An\` xếp trước.`,
    starterCode: `# Thiết kế hệ thống tính lương đa hình với 3 lớp con FullTime, PartTime, Sales
`,
    solutionCode: `class Employee:
    def __init__(self, name):
        self.name = name

    def calc_salary(self):
        raise NotImplementedError

class FullTime(Employee):
    def __init__(self, name, base, bonus):
        super().__init__(name)
        self.base = base
        self.bonus = bonus

    def calc_salary(self):
        return self.base + self.bonus

class PartTime(Employee):
    def __init__(self, name, hours, rate):
        super().__init__(name)
        self.hours = hours
        self.rate = rate

    def calc_salary(self):
        return self.hours * self.rate

class Sales(Employee):
    def __init__(self, name, base, revenue, pct):
        super().__init__(name)
        self.base = base
        self.revenue = revenue
        self.pct = pct

    def calc_salary(self):
        return self.base + (self.revenue * self.pct) // 100

n = int(input())
staff = []
for _ in range(n):
    parts = input().split()
    role = parts[0]
    if role == "FULL":
        staff.append(FullTime(parts[1], int(parts[2]), int(parts[3])))
    elif role == "PART":
        staff.append(PartTime(parts[1], int(parts[2]), int(parts[3])))
    elif role == "SALES":
        staff.append(Sales(parts[1], int(parts[2]), int(parts[3]), int(parts[4])))

staff.sort(key=lambda emp: (-emp.calc_salary(), emp.name))
tong = 0
for emp in staff:
    sal = emp.calc_salary()
    tong += sal
    print(f"{emp.name}: {sal}")
print(f"TONG QUY LUONG: {tong}")
`,
    hints: [
      'Cả 3 lớp con đều kế thừa Employee và cài đặt cùng phương thức calc_salary().',
      'Dùng key=lambda emp: (-emp.calc_salary(), emp.name) để sắp xếp giảm dần theo lương và tăng dần theo tên.',
      'Chú ý hoa hồng của nhân viên Sales dùng phép chia lấy phần nguyên (revenue * pct) // 100.',
    ],
    testCases: [
      {
        id: 't1',
        input: '3\nFULL An 10000 2000\nPART Binh 80 150\nSALES Cuong 8000 50000 10',
        expectedOutput: 'Cuong: 13000\nAn: 12000\nBinh: 12000\nTONG QUY LUONG: 37000',
        isHidden: false,
      },
      {
        id: 't2',
        input: '2\nPART Lan 0 100\nSALES Mai 5000 0 15',
        expectedOutput: 'Mai: 5000\nLan: 0\nTONG QUY LUONG: 5000',
        isHidden: true,
      },
      {
        id: 't3',
        input: '2\nFULL Z 5000 500\nFULL A 5500 0',
        expectedOutput: 'A: 5500\nZ: 5500\nTONG QUY LUONG: 11000',
        isHidden: true,
      },
    ],
    astRules: { mustUseNodes: ['ClassDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c5-14',
    stageId: 5,
    moduleIds: ['m08-oop'],
    order: 14,
    title: 'Giỏ hàng Thương mại Điện tử & Mã giảm giá',
    category: 'synthesis',
    difficulty: 6,
    estimatedMinutes: 12,
    tags: ['oop', 'composition', 'ecommerce'],
    statementMarkdown: `**Mô tả bài toán:**
Thiết kế $3$ lớp phối hợp (Composition): \`Product(code, price)\`, \`CartItem(product, qty)\`, và \`ShoppingCart\` hỗ trợ $Q$ lệnh:
* \`ADD <code> <price> <qty>\`: Thêm sản phẩm vào giỏ (nếu mã đã có thì cập nhật đơn giá mới và cộng dồn \`qty\`).
* \`SET <code> <qty>\`: Đặt lại số lượng của mã hàng; nếu \`qty <= 0\` thì xóa khỏi giỏ (nếu mã chưa có thì bỏ qua).
* \`VOUCHER PCT <p>\`: Áp dụng mã giảm giá theo phần trăm $p\\%$ (lấy phần nguyên \`subtotal * p // 100\`, ghi đè voucher cũ nếu có).
* \`VOUCHER CASH <amt>\`: Áp dụng mã giảm trực tiếp \`amt\` (ghi đè voucher cũ; tổng cuối không nhỏ hơn $0$).

Cuối cùng, in các mặt hàng trong giỏ theo thứ tự mã A–Z và tổng tiền thanh toán.

**Đầu vào (Input):**
* Dòng 1: Số nguyên dương $Q$.
* $Q$ dòng tiếp theo: Các lệnh trên.

**Đầu ra (Output):**
* Từng mặt hàng trong giỏ: \`<code> x<qty> = <subtotal_item>\` (nếu giỏ trống thì in \`GIO TRONG\`).
* Dòng cuối cùng: \`TONG THANH TOAN: <final_total>\`.

**Ràng buộc (Constraints):**
* $1 \\le Q \\le 500$

**Sample Test Case:**
* **Input:**
\`\`\`text
5
ADD SP02 50000 2
ADD SP01 30000 1
SET SP02 1
VOUCHER PCT 10
ADD SP01 30000 1
\`\`\`
* **Output:**
\`\`\`text
SP01 x2 = 60000
SP02 x1 = 50000
TONG THANH TOAN: 99000
\`\`\`
* **Giải thích:** Tạm tính $60000 + 50000 = 110000$, giảm $10\\%$ ($11000$) còn $99000$.`,
    starterCode: `# Thiết kế 3 lớp Product, CartItem và ShoppingCart xử lý giỏ hàng và voucher
`,
    solutionCode: `class Product:
    def __init__(self, code, price):
        self.code = code
        self.price = price

class CartItem:
    def __init__(self, product, qty):
        self.product = product
        self.qty = qty

    def subtotal(self):
        return self.product.price * self.qty

class ShoppingCart:
    def __init__(self):
        self.items = {}
        self.voucher = None

    def add(self, code, price, qty):
        if qty <= 0:
            return
        if code in self.items:
            self.items[code].product.price = price
            self.items[code].qty += qty
        else:
            self.items[code] = CartItem(Product(code, price), qty)

    def set_qty(self, code, qty):
        if code not in self.items:
            return
        if qty <= 0:
            del self.items[code]
        else:
            self.items[code].qty = qty

    def apply_voucher(self, kind, value):
        self.voucher = (kind, value)

    def final_total(self):
        sub = sum(item.subtotal() for item in self.items.values())
        if self.voucher is None:
            return sub
        kind, val = self.voucher
        discount = (sub * val) // 100 if kind == "PCT" else val
        return max(0, sub - discount)

q = int(input())
cart = ShoppingCart()

for _ in range(q):
    parts = input().split()
    cmd = parts[0]
    if cmd == "ADD":
        cart.add(parts[1], int(parts[2]), int(parts[3]))
    elif cmd == "SET":
        cart.set_qty(parts[1], int(parts[2]))
    elif cmd == "VOUCHER":
        cart.apply_voucher(parts[1], int(parts[2]))

if not cart.items:
    print("GIO TRONG")
else:
    for code in sorted(cart.items):
        item = cart.items[code]
        print(f"{code} x{item.qty} = {item.subtotal()}")

print(f"TONG THANH TOAN: {cart.final_total()}")
`,
    hints: [
      'Lưu self.items dưới dạng dict ánh xạ code -> CartItem để cập nhật/xóa trong O(1).',
      'Khi có voucher tiền mặt lớn hơn tổng tạm tính, dùng max(0, sub - discount) để tránh tổng thanh toán âm.',
      'Sắp xếp các khóa bằng sorted(cart.items) trước khi in từng dòng mặt hàng.',
    ],
    testCases: [
      {
        id: 't1',
        input: '5\nADD SP02 50000 2\nADD SP01 30000 1\nSET SP02 1\nVOUCHER PCT 10\nADD SP01 30000 1',
        expectedOutput: 'SP01 x2 = 60000\nSP02 x1 = 50000\nTONG THANH TOAN: 99000',
        isHidden: false,
      },
      {
        id: 't2',
        input: '3\nADD A 10000 1\nVOUCHER CASH 50000\nSET A 1',
        expectedOutput: 'A x1 = 10000\nTONG THANH TOAN: 0',
        isHidden: true,
        explanation: 'Voucher vượt quá tổng tiền thì tổng cuối bằng 0',
      },
      {
        id: 't3',
        input: '2\nADD A 20000 2\nSET A 0',
        expectedOutput: 'GIO TRONG\nTONG THANH TOAN: 0',
        isHidden: true,
      },
    ],
    astRules: { mustUseNodes: ['ClassDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c5-15',
    stageId: 5,
    moduleIds: ['m08-oop'],
    order: 15,
    title: 'Hệ thống Quản lý Thư viện (OOP)',
    category: 'synthesis',
    difficulty: 7,
    estimatedMinutes: 14,
    tags: ['oop', 'library', 'domain-modeling'],
    statementMarkdown: `**Mô tả bài toán:**
Thiết kế hệ thống Thư viện gồm $3$ lớp \`Book\`, \`Member\` và \`Library\` xử lý $Q$ thao tác:
* \`BOOK <isbn> <copies>\`: Thêm đầu sách mới (hoặc cộng thêm bản sao nếu đã có).
* \`BORROW <member_id> <isbn>\`: Độc giả mượn sách (tự tạo \`Member\` nếu chưa tồn tại). Thành công khi thỏa đủ $3$ điều kiện:
  1. Sách tồn tại và còn ít nhất $1$ bản sao.
  2. Độc giả đang giữ **ít hơn $3$ cuốn**.
  3. Độc giả **chưa mượn** chính mã \`isbn\` đó.
  In \`OK\` nếu thành công, ngược lại in \`TU CHOI\`.
* \`RETURN <member_id> <isbn>\`: Nếu độc giả đang mượn mã sách đó thì trả lại kho (+1 bản sao) và in \`OK\`; ngược lại in \`TU CHOI\`.
* \`STATUS <member_id>\`: In danh sách mã sách độc giả đang giữ theo thứ tự A–Z (cách nhau bởi dấu cách; nếu không giữ cuốn nào in \`TRONG\`).

**Đầu vào (Input):**
* Dòng 1: Số nguyên dương $Q$.
* $Q$ dòng tiếp theo: Các lệnh trên.

**Đầu ra (Output):**
* In kết quả của các lệnh \`BORROW\`, \`RETURN\`, \`STATUS\`.

**Ràng buộc (Constraints):**
* $1 \\le Q \\le 500$

**Sample Test Case:**
* **Input:**
\`\`\`text
7
BOOK B01 1
BOOK B02 2
BORROW M1 B01
BORROW M2 B01
BORROW M1 B02
RETURN M1 B01
STATUS M1
\`\`\`
* **Output:**
\`\`\`text
OK
TU CHOI
OK
OK
B02
\`\`\`
* **Giải thích:** \`B01\` chỉ có $1$ bản nên \`M2\` bị từ chối khi \`M1\` chưa trả; sau khi \`M1\` trả \`B01\` thì chỉ còn giữ \`B02\`.`,
    starterCode: `# Thiết kế 3 lớp Book, Member (tối đa 3 cuốn, không mượn trùng) và Library
`,
    solutionCode: `class Book:
    def __init__(self, isbn, copies):
        self.isbn = isbn
        self.copies = copies

class Member:
    MAX_BOOKS = 3

    def __init__(self, member_id):
        self.member_id = member_id
        self.borrowed = set()

class Library:
    def __init__(self):
        self.books = {}
        self.members = {}

    def add_book(self, isbn, copies):
        if isbn in self.books:
            self.books[isbn].copies += copies
        else:
            self.books[isbn] = Book(isbn, copies)

    def _get_member(self, member_id):
        if member_id not in self.members:
            self.members[member_id] = Member(member_id)
        return self.members[member_id]

    def borrow(self, member_id, isbn):
        if isbn not in self.books or self.books[isbn].copies <= 0:
            return False
        member = self._get_member(member_id)
        if len(member.borrowed) >= Member.MAX_BOOKS or isbn in member.borrowed:
            return False
        self.books[isbn].copies -= 1
        member.borrowed.add(isbn)
        return True

    def return_book(self, member_id, isbn):
        if member_id not in self.members or isbn not in self.members[member_id].borrowed:
            return False
        self.members[member_id].borrowed.remove(isbn)
        self.books[isbn].copies += 1
        return True

    def status(self, member_id):
        if member_id not in self.members or not self.members[member_id].borrowed:
            return "TRONG"
        return " ".join(sorted(self.members[member_id].borrowed))

q = int(input())
lib = Library()

for _ in range(q):
    parts = input().split()
    cmd = parts[0]
    if cmd == "BOOK":
        lib.add_book(parts[1], int(parts[2]))
    elif cmd == "BORROW":
        print("OK" if lib.borrow(parts[1], parts[2]) else "TU CHOI")
    elif cmd == "RETURN":
        print("OK" if lib.return_book(parts[1], parts[2]) else "TU CHOI")
    elif cmd == "STATUS":
        print(lib.status(parts[1]))
`,
    hints: [
      'Dùng set() cho member.borrowed giúp kiểm tra mượn trùng trong O(1) và tránh trùng lặp tuyệt đối.',
      'Tạo phương thức nội bộ _get_member(member_id) để tự động khởi tạo thành viên khi mượn lần đầu.',
      'Kiểm tra đủ 3 điều kiện khi mượn: sách còn > 0, chưa đạt giới hạn 3 cuốn, và chưa mượn chính mã sách này.',
    ],
    testCases: [
      {
        id: 't1',
        input: '7\nBOOK B01 1\nBOOK B02 2\nBORROW M1 B01\nBORROW M2 B01\nBORROW M1 B02\nRETURN M1 B01\nSTATUS M1',
        expectedOutput: 'OK\nTU CHOI\nOK\nOK\nB02',
        isHidden: false,
      },
      {
        id: 't2',
        input: '9\nBOOK B1 2\nBOOK B2 2\nBOOK B3 2\nBOOK B4 2\nBORROW M1 B1\nBORROW M1 B2\nBORROW M1 B3\nBORROW M1 B4\nSTATUS M1',
        expectedOutput: 'OK\nOK\nOK\nTU CHOI\nB1 B2 B3',
        isHidden: true,
        explanation: 'Kiểm tra giới hạn tối đa 3 cuốn',
      },
      {
        id: 't3',
        input: '5\nBOOK B1 5\nBORROW M1 B1\nBORROW M1 B1\nRETURN M1 B2\nSTATUS M2',
        expectedOutput: 'OK\nTU CHOI\nTU CHOI\nTRONG',
        isHidden: true,
      },
    ],
    astRules: { mustUseNodes: ['ClassDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c5-16',
    stageId: 5,
    moduleIds: ['m08-oop'],
    order: 16,
    title: 'Đa kế thừa & Thứ tự phân giải MRO chuẩn super()',
    category: 'synthesis',
    difficulty: 7,
    estimatedMinutes: 12,
    tags: ['multiple-inheritance', 'mro', 'mixin', 'super'],
    statementMarkdown: `**Mô tả bài toán:**
Trong cấu trúc kim cương (Diamond Inheritance), dùng \`super()\` hợp tác giúp lớp gốc chỉ được khởi tạo **đúng $1$ lần** thay vì bị gọi lặp. Hãy xây dựng đúng hệ phân cấp sau:
* \`Device\`: Lưu \`name\` và \`init_order = ["Device"]\` (mỗi lớp khi \`__init__\` xong tự thêm tên lớp mình vào \`init_order\`).
* \`LoggableMixin(Device)\`: Kế thừa hợp tác bằng \`super().__init__(**kwargs)\`, thêm \`"LoggableMixin"\` vào \`init_order\`, có phương thức \`log(msg)\` trả về \`"[LOG:<name>] <msg>"\`.
* \`SerializableMixin(Device)\`: Kế thừa hợp tác bằng \`super().__init__(**kwargs)\`, thêm \`"SerializableMixin"\` vào \`init_order\`, có phương thức \`to_dict()\` trả về \`{"name": self.name, "power": self.power}\`.
* \`SmartDevice(LoggableMixin, SerializableMixin)\`: Nhận \`name\` và \`power\`, gọi \`super().__init__(name=name)\`, lưu \`self.power = power\` và thêm \`"SmartDevice"\` vào \`init_order\`.

**Đầu vào (Input):**
* Dòng 1: Tên thiết bị \`name\`.
* Dòng 2: Trạng thái \`power\` (\`ON\` hoặc \`OFF\`).
* Dòng 3: Nội dung thông điệp cần ghi log \`msg\`.

**Đầu ra (Output):**
* Dòng 1: Chuỗi thứ tự MRO của \`SmartDevice\` (bỏ \`object\`): \`SmartDevice -> LoggableMixin -> SerializableMixin -> Device\`.
* Dòng 2: Thứ tự khởi tạo thực tế \`" -> ".join(dev.init_order)\` (đảm bảo \`Device\` chỉ xuất hiện đúng 1 lần!).
* Dòng 3: Kết quả \`dev.log(msg)\`.
* Dòng 4: Chuỗi JSON của \`dev.to_dict()\` với \`sort_keys=True\`.

**Ràng buộc (Constraints):**
* Tên thiết bị và thông điệp khác rỗng.

**Sample Test Case:**
* **Input:**
\`\`\`text
DenPhongKhach
ON
Bat den
\`\`\`
* **Output:**
\`\`\`text
SmartDevice -> LoggableMixin -> SerializableMixin -> Device
Device -> SerializableMixin -> LoggableMixin -> SmartDevice
[LOG:DenPhongKhach] Bat den
{"name": "DenPhongKhach", "power": "ON"}
\`\`\`
* **Giải thích:** Nhờ \`super()\` hợp tác, \`Device.__init__\` chỉ chạy duy nhất 1 lần ở đáy chuỗi MRO trước khi quay ngược lên các Mixin và \`SmartDevice\`.`,
    starterCode: `# Xây dựng cây đa kế thừa kim cương Device -> LoggableMixin / SerializableMixin -> SmartDevice dùng super()
import json
`,
    solutionCode: `import json

class Device:
    def __init__(self, name, **kwargs):
        super().__init__(**kwargs)
        self.name = name
        self.init_order = ["Device"]

class LoggableMixin(Device):
    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        self.init_order.append("LoggableMixin")

    def log(self, msg):
        return f"[LOG:{self.name}] {msg}"

class SerializableMixin(Device):
    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        self.init_order.append("SerializableMixin")

    def to_dict(self):
        return {"name": self.name, "power": self.power}

class SmartDevice(LoggableMixin, SerializableMixin):
    def __init__(self, name, power):
        super().__init__(name=name)
        self.power = power
        self.init_order.append("SmartDevice")

name = input().strip()
power = input().strip()
msg = input().strip()

dev = SmartDevice(name, power)
mro_names = [cls.__name__ for cls in SmartDevice.__mro__ if cls is not object]

print(" -> ".join(mro_names))
print(" -> ".join(dev.init_order))
print(dev.log(msg))
print(json.dumps(dev.to_dict(), sort_keys=True))
`,
    hints: [
      'Để super() truyền tham số trơn tru qua các lớp Mixin không biết tham số của nhau, hãy dùng **kwargs trong __init__.',
      'Thứ tự xuất hiện trong SmartDevice.__mro__ quyết định thứ tự gọi super() từ trái sang phải.',
      'Gọi super().__init__(**kwargs) TRƯỚC khi thêm tên lớp vào self.init_order để thứ tự khởi tạo đi từ gốc Device lên SmartDevice.',
    ],
    testCases: [
      {
        id: 't1',
        input: 'DenPhongKhach\nON\nBat den',
        expectedOutput: 'SmartDevice -> LoggableMixin -> SerializableMixin -> Device\nDevice -> SerializableMixin -> LoggableMixin -> SmartDevice\n[LOG:DenPhongKhach] Bat den\n{"name": "DenPhongKhach", "power": "ON"}',
        isHidden: false,
      },
      {
        id: 't2',
        input: 'MayLanh\nOFF\nTat nguon',
        expectedOutput: 'SmartDevice -> LoggableMixin -> SerializableMixin -> Device\nDevice -> SerializableMixin -> LoggableMixin -> SmartDevice\n[LOG:MayLanh] Tat nguon\n{"name": "MayLanh", "power": "OFF"}',
        isHidden: true,
      },
    ],
    astRules: { mustUseNodes: ['ClassDef'], forbidHardcodedOutput: true },
  },
];