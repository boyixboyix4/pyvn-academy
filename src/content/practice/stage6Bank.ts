import type { PracticeExercise, PracticeStageMeta } from './practiceTypes';

export const STAGE_6_META: PracticeStageMeta = {
  stageId: 6,
  title: 'Chặng 6: Ngoại lệ, Tệp tin, Bất đồng bộ & Trạng thái GUI',
  subtitle: 'try-except, File TXT/CSV/JSON trong MEMFS, datetime, asyncio giả lập & Kiến trúc State Controller',
  moduleIds: ['m09-files-exceptions', 'm10-async-api', 'm11-gui-track'],
  difficultyRange: [4, 7],
};

export const STAGE_6_BANK: PracticeExercise[] = [
  // =========================================================================
  // NHÓM 1: BUGFIX PHẢN XẠ (4 BÀI)
  // =========================================================================
  {
    id: 'ar-c6-01',
    stageId: 6,
    moduleIds: ['m09-files-exceptions'],
    order: 1,
    title: 'Bẫy thứ tự khối except Exception nuốt lỗi cụ thể',
    category: 'bugfix',
    difficulty: 4,
    estimatedMinutes: 5,
    tags: ['exceptions', 'try-except', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Đoạn mã thực hiện phép chia $a / b$ cho $Q$ cặp giá trị đầu vào và phân loại lỗi cụ thể: \`LOI CHIA 0\` (\`ZeroDivisionError\`) hoặc \`LOI DINH DANG\` (\`ValueError\`). Tuy nhiên, do đặt khối \`except Exception\` lên trên cùng nên mọi lỗi đều bị nuốt thành \`LOI KHAC\`. Hãy sắp xếp lại đúng thứ tự.

**Đầu vào (Input):**
* Dòng 1: Số nguyên dương $Q$.
* $Q$ dòng tiếp theo: Mỗi dòng gồm hai chuỗi \`a b\` cách nhau bởi dấu cách.

**Đầu ra (Output):**
* $Q$ dòng: Kết quả \`a / b\` làm tròn $2$ chữ số thập phân, hoặc \`LOI CHIA 0\`, hoặc \`LOI DINH DANG\`.

**Ràng buộc (Constraints):**
* $1 \\le Q \\le 100$

**Sample Test Case:**
* **Input:**
\`\`\`text
3
10 4
5 0
abc 2
\`\`\`
* **Output:**
\`\`\`text
2.50
LOI CHIA 0
LOI DINH DANG
\`\`\`
* **Giải thích:** Lỗi cụ thể (\`ZeroDivisionError\`, \`ValueError\`) phải được đặt trước lớp cha \`Exception\`.`,
    starterCode: `# Sửa thứ tự các nhánh except để bắt đúng lỗi cụ thể thay vì bị Exception nuốt mất
q = int(input())
for _ in range(q):
    a_str, b_str = input().split()
    try:
        ket_qua = float(a_str) / float(b_str)
        print(f"{ket_qua:.2f}")
    except Exception:
        print("LOI KHAC")
    except ZeroDivisionError:
        print("LOI CHIA 0")
    except ValueError:
        print("LOI DINH DANG")
`,
    solutionCode: `q = int(input())
for _ in range(q):
    a_str, b_str = input().split()
    try:
        ket_qua = float(a_str) / float(b_str)
        print(f"{ket_qua:.2f}")
    except ZeroDivisionError:
        print("LOI CHIA 0")
    except ValueError:
        print("LOI DINH DANG")
    except Exception:
        print("LOI KHAC")
`,
    hints: [
      'Python kiểm tra các khối except theo thứ tự từ trên xuống dưới và dừng ở khối đầu tiên khớp kiểu lỗi.',
      'Vì ZeroDivisionError và ValueError đều là lớp con của Exception, đặt except Exception ở trên sẽ chặn toàn bộ các nhánh bên dưới.',
      'Luôn đặt các ngoại lệ cụ thể lên trước, còn except Exception để ở vị trí cuối cùng.',
    ],
    testCases: [
      { id: 't1', input: '3\n10 4\n5 0\nabc 2', expectedOutput: '2.50\nLOI CHIA 0\nLOI DINH DANG', isHidden: false },
      { id: 't2', input: '2\n0 5\n10 xyz', expectedOutput: '0.00\nLOI DINH DANG', isHidden: true },
      { id: 't3', input: '2\n-9 3\n1 0.0', expectedOutput: '-3.00\nLOI CHIA 0', isHidden: true },
    ],
    astRules: { mustUseNodes: ['Try'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c6-02',
    stageId: 6,
    moduleIds: ['m09-files-exceptions'],
    order: 2,
    title: 'Bẫy ghi đè chế độ "w" & rò rỉ tài nguyên file',
    category: 'bugfix',
    difficulty: 4,
    estimatedMinutes: 5,
    tags: ['file-io', 'with-open', 'append', 'memfs', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Đoạn mã ghi dòng tiêu đề ban đầu vào tệp \`notes_c6_02.txt\` trong hệ thống tệp ảo (\`MEMFS\`), sau đó cần **ghi nối tiếp** $N$ dòng ghi chú mới rồi đọc lại toàn bộ tệp để in ra. Tuy nhiên, bước ghi nối lại mở tệp ở chế độ \`"w"\` làm xóa sạch dòng tiêu đề và không dùng \`with open(..., encoding="utf-8")\`. Hãy sửa lại.

**Đầu vào (Input):**
* Dòng 1: Dòng tiêu đề ban đầu.
* Dòng 2: Số nguyên dương $N$.
* $N$ dòng tiếp theo: Các dòng ghi chú cần nối thêm.

**Đầu ra (Output):**
* Toàn bộ nội dung đọc lại từ tệp \`notes_c6_02.txt\` (gồm đủ dòng tiêu đề và $N$ dòng ghi chú).

**Ràng buộc (Constraints):**
* $1 \\le N \\le 50$

**Sample Test Case:**
* **Input:**
\`\`\`text
NHAT KY HOC PYTHON
2
Hoc File I/O
Luyen Active Recall
\`\`\`
* **Output:**
\`\`\`text
NHAT KY HOC PYTHON
Hoc File I/O
Luyen Active Recall
\`\`\`
* **Giải thích:** Mở tệp ở chế độ nối tiếp \`"a"\` trong khối \`with open(...)\` giúp giữ nguyên dòng tiêu đề ban đầu.`,
    starterCode: `# Sửa lỗi mất dòng tiêu đề do dùng sai chế độ mở file và chuyển sang with open(..., encoding="utf-8")
tieu_de = input()
n = int(input())
cac_dong = [input() for _ in range(n)]

f = open("notes_c6_02.txt", "w")
f.write(tieu_de + "\\n")

f2 = open("notes_c6_02.txt", "w")
for dong in cac_dong:
    f2.write(dong + "\\n")

f3 = open("notes_c6_02.txt", "r")
print(f3.read().strip())
`,
    solutionCode: `tieu_de = input()
n = int(input())
cac_dong = [input() for _ in range(n)]

with open("notes_c6_02.txt", "w", encoding="utf-8") as f:
    f.write(tieu_de + "\\n")

with open("notes_c6_02.txt", "a", encoding="utf-8") as f:
    for dong in cac_dong:
        f.write(dong + "\\n")

with open("notes_c6_02.txt", "r", encoding="utf-8") as f:
    print(f.read().strip())
`,
    hints: [
      'Chế độ "w" (write) luôn xóa trắng nội dung cũ của tệp ngay khi mở; để ghi nối vào cuối tệp phải dùng "a" (append).',
      'Mở tệp không đóng (f.close()) hoặc không dùng with có thể khiến dữ liệu chưa kịp xả (flush) xuống đĩa trước khi đọc lại.',
      'Hãy bọc cả 3 thao tác ghi, nối, đọc trong khối with open("notes_c6_02.txt", mode, encoding="utf-8") as f:.',
    ],
    testCases: [
      {
        id: 't1',
        input: 'NHAT KY HOC PYTHON\n2\nHoc File I/O\nLuyen Active Recall',
        expectedOutput: 'NHAT KY HOC PYTHON\nHoc File I/O\nLuyen Active Recall',
        isHidden: false,
      },
      {
        id: 't2',
        input: 'TIENG VIET CO DAU\n1\nLập trình Python 3.14',
        expectedOutput: 'TIENG VIET CO DAU\nLập trình Python 3.14',
        isHidden: true,
      },
      {
        id: 't3',
        input: 'HEADER\n3\nA\nB\nC',
        expectedOutput: 'HEADER\nA\nB\nC',
        isHidden: true,
      },
    ],
    astRules: { mustUseNodes: ['With'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c6-03',
    stageId: 6,
    moduleIds: ['m10-async-api'],
    order: 3,
    title: 'Bẫy quên await & dùng time.sleep chặn asyncio',
    category: 'bugfix',
    difficulty: 5,
    estimatedMinutes: 5,
    tags: ['asyncio', 'await', 'coroutine', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Đoạn mã bất đồng bộ mô phỏng tải giá của một sản phẩm rồi nhân với số lượng. Do bên trong hàm \`async\` lại dùng \`time.sleep\` (chặn cả event loop) và lúc gọi quên từ khóa \`await\` khiến biến \`don_gia\` nhận đối tượng \`<coroutine object>\` thay vì số nguyên, chương trình văng \`TypeError\`. Hãy sửa lại.

**Đầu vào (Input):**
* Dòng 1: Số nguyên là đơn giá.
* Dòng 2: Số nguyên là số lượng.

**Đầu ra (Output):**
* Một dòng duy nhất: \`Tong tien: <don_gia * so_luong>\`.

**Ràng buộc (Constraints):**
* $0 \\le \\text{don\\_gia}, \\text{so\\_luong} \\le 10^6$

**Sample Test Case:**
* **Input:**
\`\`\`text
25000
3
\`\`\`
* **Output:** \`Tong tien: 75000\`
* **Giải thích:** Gọi \`await tai_gia(gia)\` và dùng \`await asyncio.sleep(0.001)\` thay cho \`time.sleep\`.`,
    starterCode: `# Sửa lỗi thiếu await và thay time.sleep bằng asyncio.sleep
import asyncio
import time

async def tai_gia(gia):
    time.sleep(0.001)
    return gia

async def main():
    gia = int(input())
    sl = int(input())
    don_gia = tai_gia(gia)
    print(f"Tong tien: {don_gia * sl}")

asyncio.run(main())
`,
    solutionCode: `import asyncio

async def tai_gia(gia):
    await asyncio.sleep(0.001)
    return gia

async def main():
    gia = int(input())
    sl = int(input())
    don_gia = await tai_gia(gia)
    print(f"Tong tien: {don_gia * sl}")

asyncio.run(main())
`,
    hints: [
      'Gọi một hàm async mà thiếu từ khóa await chỉ tạo ra một đối tượng coroutine chưa thực thi chứ không trả về giá trị thật.',
      'Trong môi trường asyncio, time.sleep() làm đóng băng toàn bộ event loop — phải thay bằng await asyncio.sleep(...).',
      'Sửa thành await asyncio.sleep(0.001) và don_gia = await tai_gia(gia).',
    ],
    testCases: [
      { id: 't1', input: '25000\n3', expectedOutput: 'Tong tien: 75000', isHidden: false },
      { id: 't2', input: '0\n10', expectedOutput: 'Tong tien: 0', isHidden: true },
      { id: 't3', input: '120000\n5', expectedOutput: 'Tong tien: 600000', isHidden: true },
    ],
    astRules: { mustUseNodes: ['AsyncFunctionDef', 'Await'], forbidCalls: ['sleep_blocking'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c6-04',
    stageId: 6,
    moduleIds: ['m11-gui-track'],
    order: 4,
    title: 'Bẫy gọi hàm ngay khi gắn sự kiện (on_click=fn())',
    category: 'bugfix',
    difficulty: 4,
    estimatedMinutes: 5,
    tags: ['gui', 'callback', 'event-handler', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Trong lập trình giao diện (PyQt5 / Tkinter / Web), một lỗi cực kỳ phổ biến là viết \`btn.set_on_click(xu_ly())\` có cặp ngoặc \`()\` ở cuối. Điều này làm hàm \`xu_ly\` chạy ngay lập tức lúc khởi tạo nút và truyền \`None\` vào bộ gắn sự kiện thay vì chạy khi người dùng bấm nút. Hãy sửa lỗi này để sự kiện chỉ kích hoạt đúng số lần bấm $K$.

**Đầu vào (Input):**
* Một số nguyên không âm $K$ là số lần người dùng bấm nút.

**Đầu ra (Output):**
* Dòng 1: \`Khoi tao xong\` (phải xuất hiện TRƯỚC mọi thông báo bấm nút).
* $K$ dòng tiếp theo: \`Da luu lan <1..K>\`.

**Ràng buộc (Constraints):**
* $0 \\le K \\le 10$

**Sample Test Case:**
* **Input:** \`2\`
* **Output:**
\`\`\`text
Khoi tao xong
Da luu lan 1
Da luu lan 2
\`\`\`
* **Giải thích:** Khi gắn sự kiện chỉ truyền tham chiếu hàm \`xu_ly\`, không gọi \`xu_ly()\` ngay lập tức.`,
    starterCode: `# Sửa lỗi gọi hàm ngay lúc gắn sự kiện on_click
class Button:
    def __init__(self):
        self._callback = None

    def set_on_click(self, callback):
        self._callback = callback

    def click(self):
        if self._callback is not None:
            self._callback()

dem = 0
def xu_ly_luu():
    global dem
    dem += 1
    print(f"Da luu lan {dem}")

k = int(input())
btn = Button()
btn.set_on_click(xu_ly_luu())
print("Khoi tao xong")

for _ in range(k):
    btn.click()
`,
    solutionCode: `class Button:
    def __init__(self):
        self._callback = None

    def set_on_click(self, callback):
        self._callback = callback

    def click(self):
        if self._callback is not None:
            self._callback()

dem = 0
def xu_ly_luu():
    global dem
    dem += 1
    print(f"Da luu lan {dem}")

k = int(input())
btn = Button()
btn.set_on_click(xu_ly_luu)
print("Khoi tao xong")

for _ in range(k):
    btn.click()
`,
    hints: [
      'Cặp ngoặc () sau tên hàm xu_ly_luu() khiến Python thực thi hàm NGAY TẠI DÒNG ĐÓ trước khi in "Khoi tao xong".',
      'Giá trị trả về của xu_ly_luu() là None, nên self._callback bị gán thành None và mọi lần bấm btn.click() sau đó không làm gì cả.',
      'Bỏ cặp ngoặc tròn đi để truyền chính đối tượng hàm (callback): btn.set_on_click(xu_ly_luu).',
    ],
    testCases: [
      { id: 't1', input: '2', expectedOutput: 'Khoi tao xong\nDa luu lan 1\nDa luu lan 2', isHidden: false },
      { id: 't2', input: '0', expectedOutput: 'Khoi tao xong', isHidden: false, explanation: 'Không bấm nút thì không được chạy callback' },
      { id: 't3', input: '3', expectedOutput: 'Khoi tao xong\nDa luu lan 1\nDa luu lan 2\nDa luu lan 3', isHidden: true },
    ],
    astRules: { mustUseNodes: ['ClassDef', 'FunctionDef'], forbidHardcodedOutput: true },
  },

  // =========================================================================
  // NHÓM 2: LUYỆN ĐỀ CHUẨN LEETCODE (9 BÀI)
  // =========================================================================
  {
    id: 'ar-c6-05',
    stageId: 6,
    moduleIds: ['m09-files-exceptions'],
    order: 5,
    title: 'Bộ phân tích số liệu an toàn (Đa ngoại lệ)',
    category: 'leetcode',
    difficulty: 4,
    estimatedMinutes: 8,
    tags: ['exceptions', 'try-except', 'data-cleaning'],
    statementMarkdown: `**Mô tả bài toán:**
Bạn nhận được $N$ dòng dữ liệu thô dạng \`"tu_so/mau_so"\` (có thể chứa dòng hỏng thiếu dấu \`/\`, chứa chữ cái, hoặc mẫu bằng $0$). Hãy dùng \`try-except\` để phân tích từng dòng an toàn:
* Đếm số dòng hợp lệ và số dòng lỗi.
* Tính trung bình cộng của tất cả các giá trị \`tu_so / mau_so\` hợp lệ.

**Đầu vào (Input):**
* Dòng 1: Số nguyên dương $N$.
* $N$ dòng tiếp theo: Mỗi dòng là một chuỗi bất kỳ.

**Đầu ra (Output):**
* Dòng 1: \`Hop le: <so_hop_le> | Loi: <so_loi>\`.
* Dòng 2: \`Trung binh: <tb:.2f>\` (nếu không có dòng nào hợp lệ thì in \`Trung binh: N/A\`).

**Ràng buộc (Constraints):**
* $1 \\le N \\le 500$

**Sample Test Case:**
* **Input:**
\`\`\`text
4
10/2
5/0
abc/3
8/4
\`\`\`
* **Output:**
\`\`\`text
Hop le: 2 | Loi: 2
Trung binh: 3.50
\`\`\`
* **Giải thích:** Chỉ có \`10/2 = 5.0\` và \`8/4 = 2.0\` hợp lệ, trung bình bằng $(5.0 + 2.0) / 2 = 3.50$.`,
    starterCode: `# Phân tích N dòng "a/b" bằng try-except, đếm hợp lệ/lỗi và tính trung bình
`,
    solutionCode: `n = int(input())
gia_tri = []
so_loi = 0

for _ in range(n):
    dong = input().strip()
    try:
        parts = dong.split("/")
        if len(parts) != 2:
            raise ValueError("Thieu dau chia")
        kq = float(parts[0]) / float(parts[1])
        gia_tri.append(kq)
    except (ValueError, ZeroDivisionError):
        so_loi += 1

print(f"Hop le: {len(gia_tri)} | Loi: {so_loi}")
if gia_tri:
    tb = sum(gia_tri) / len(gia_tri)
    print(f"Trung binh: {tb:.2f}")
else:
    print("Trung binh: N/A")
`,
    hints: [
      'Tách chuỗi bằng dong.split("/") và kiểm tra len(parts) == 2 (nếu không thì ném ValueError).',
      'Bắt đồng thời (ValueError, ZeroDivisionError) trong cùng một khối except để tăng biến đếm lỗi.',
      'Chú ý trường hợp biên tất cả các dòng đều lỗi: kiểm tra if gia_tri: trước khi chia cho len(gia_tri).',
    ],
    testCases: [
      { id: 't1', input: '4\n10/2\n5/0\nabc/3\n8/4', expectedOutput: 'Hop le: 2 | Loi: 2\nTrung binh: 3.50', isHidden: false },
      { id: 't2', input: '2\n1/0\nkhong_co_dau', expectedOutput: 'Hop le: 0 | Loi: 2\nTrung binh: N/A', isHidden: false },
      { id: 't3', input: '3\n6/2\n1/2/3\n9/3', expectedOutput: 'Hop le: 2 | Loi: 1\nTrung binh: 3.00', isHidden: true },
      { id: 't4', input: '2\n-4/2\n6/3', expectedOutput: 'Hop le: 2 | Loi: 0\nTrung binh: 0.00', isHidden: true },
    ],
    astRules: { mustUseNodes: ['Try'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c6-06',
    stageId: 6,
    moduleIds: ['m09-files-exceptions'],
    order: 6,
    title: 'Đọc file CSV trong MEMFS & Lọc sinh viên GPA >= 8.0',
    category: 'leetcode',
    difficulty: 5,
    estimatedMinutes: 10,
    tags: ['csv', 'DictReader', 'memfs', 'data-cleaning'],
    statementMarkdown: `**Mô tả bài toán:**
Đọc $N$ dòng nội dung CSV từ đầu vào (dòng đầu là tiêu đề \`name,gpa\`), lưu xuống tệp \`students_c6_06.csv\` trong \`MEMFS\`, sau đó đọc lại bằng \`csv.DictReader\`:
* Bỏ qua các dòng trống, thiếu cột \`gpa\` hoặc \`gpa\` không thể ép sang số thực.
* Lọc các sinh viên có $\\text{gpa} \\ge 8.0$, sắp xếp theo **GPA giảm dần**, bằng nhau thì theo **tên A–Z**.

**Đầu vào (Input):**
* Dòng 1: Số nguyên dương $N$ (số dòng CSV tính cả dòng tiêu đề).
* $N$ dòng tiếp theo: Nội dung tệp CSV.

**Đầu ra (Output):**
* Mỗi sinh viên đạt chuẩn trên $1$ dòng: \`<name>: <gpa:.2f>\`. Nếu không có ai đạt, in \`KHONG CO\`.

**Ràng buộc (Constraints):**
* $2 \\le N \\le 500$

**Sample Test Case:**
* **Input:**
\`\`\`text
5
name,gpa
An,8.5
Binh,loi_diem
Cuong,7.9
Dung,9.2
\`\`\`
* **Output:**
\`\`\`text
Dung: 9.20
An: 8.50
\`\`\`
* **Giải thích:** Dòng \`Binh,loi_diem\` bị bỏ qua an toàn không văng lỗi; \`Cuong\` dưới $8.0$ bị loại.`,
    starterCode: `# Ghi dữ liệu CSV vào MEMFS, đọc lại bằng csv.DictReader và lọc sinh viên GPA >= 8.0
import csv
`,
    solutionCode: `import csv

n = int(input())
raw_lines = [input() for _ in range(n)]

with open("students_c6_06.csv", "w", encoding="utf-8", newline="") as f:
    f.write("\\n".join(raw_lines) + "\\n")

dat_chuan = []
with open("students_c6_06.csv", "r", encoding="utf-8", newline="") as f:
    reader = csv.DictReader(f)
    for row in reader:
        name = (row.get("name") or "").strip()
        gpa_raw = (row.get("gpa") or "").strip()
        if not name or not gpa_raw:
            continue
        try:
            gpa = float(gpa_raw)
        except ValueError:
            continue
        if gpa >= 8.0:
            dat_chuan.append((name, gpa))

dat_chuan.sort(key=lambda x: (-x[1], x[0]))

if not dat_chuan:
    print("KHONG CO")
else:
    for name, gpa in dat_chuan:
        print(f"{name}: {gpa:.2f}")
`,
    hints: [
      'Khi mở file CSV, luôn thêm newline="" vào with open(...) theo chuẩn module csv của Python.',
      'Khi dòng CSV bị thiếu cột, row.get("gpa") có thể trả về None — dùng (row.get("gpa") or "").strip() để tránh lỗi AttributeError.',
      'Bọc float(gpa_raw) trong try-except ValueError để bỏ qua các ô điểm bẩn.',
    ],
    testCases: [
      {
        id: 't1',
        input: '5\nname,gpa\nAn,8.5\nBinh,loi_diem\nCuong,7.9\nDung,9.2',
        expectedOutput: 'Dung: 9.20\nAn: 8.50',
        isHidden: false,
      },
      {
        id: 't2',
        input: '4\nname,gpa\nLan,7.5\nMai,\n,9.5',
        expectedOutput: 'KHONG CO',
        isHidden: true,
      },
      {
        id: 't3',
        input: '4\nname,gpa\nZ,8.0\nA,8.0\nM,9.0',
        expectedOutput: 'M: 9.00\nA: 8.00\nZ: 8.00',
        isHidden: true,
      },
    ],
    astRules: { mustUseNodes: ['With', 'Try'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c6-07',
    stageId: 6,
    moduleIds: ['m09-files-exceptions'],
    order: 7,
    title: 'Đọc/Ghi cấu hình JSON an toàn với giá trị dự phòng',
    category: 'leetcode',
    difficulty: 5,
    estimatedMinutes: 10,
    tags: ['json', 'memfs', 'exceptions', 'config'],
    statementMarkdown: `**Mô tả bài toán:**
Ứng dụng có bộ cấu hình mặc định:
\`DEFAULT_CONFIG = {"auto_save": True, "font_size": 14, "theme": "dark"}\`.
Tùy vào dòng 1 đầu vào:
* Nếu là \`MISSING\`: Xóa tệp \`config_c6_07.json\` nếu đang tồn tại (mô phỏng trường hợp tệp chưa tồn tại).
* Nếu là \`CONTENT\`: Ghi nội dung ở dòng 2 vào \`config_c6_07.json\` (có thể là JSON lỗi cú pháp hoặc thiếu khóa).

Hãy viết hàm đọc tệp cấu hình an toàn (bắt \`FileNotFoundError\` và \`json.JSONDecodeError\`), gộp các khóa thiếu từ \`DEFAULT_CONFIG\` (chỉ giữ 3 khóa hợp lệ), ghi lại tệp sạch bằng \`json.dump\` và in cấu hình cuối cùng theo thứ tự khóa A–Z.

**Đầu vào (Input):**
* Dòng 1: \`MISSING\` hoặc \`CONTENT\`.
* Dòng 2 (chỉ có nếu dòng 1 là \`CONTENT\`): Chuỗi nội dung tệp JSON thô.

**Đầu ra (Output):**
* Chuỗi JSON kết quả (dùng \`json.dumps(config, sort_keys=True)\`).

**Ràng buộc (Constraints):**
* Chỉ giữ lại $3$ khóa \`auto_save\`, \`font_size\`, \`theme\`.

**Sample Test Case:**
* **Input:**
\`\`\`text
CONTENT
{"theme": "light"}
\`\`\`
* **Output:** \`{"auto_save": true, "font_size": 14, "theme": "light"}\`
* **Giải thích:** Khóa \`theme\` lấy từ tệp, còn hai khóa \`auto_save\` và \`font_size\` tự bù từ mặc định.`,
    starterCode: `# Đọc/ghi cấu hình JSON an toàn, bắt FileNotFoundError & JSONDecodeError và gộp DEFAULT_CONFIG
import json
import os
`,
    solutionCode: `import json
import os

DEFAULT_CONFIG = {"auto_save": True, "font_size": 14, "theme": "dark"}
PATH = "config_c6_07.json"

mode = input().strip()
if mode == "MISSING":
    if os.path.exists(PATH):
        os.remove(PATH)
else:
    raw = input()
    with open(PATH, "w", encoding="utf-8") as f:
        f.write(raw)

config = DEFAULT_CONFIG.copy()
try:
    with open(PATH, "r", encoding="utf-8") as f:
        loaded = json.load(f)
    if isinstance(loaded, dict):
        for key in DEFAULT_CONFIG:
            if key in loaded:
                config[key] = loaded[key]
except (FileNotFoundError, json.JSONDecodeError):
    pass

with open(PATH, "w", encoding="utf-8") as f:
    json.dump(config, f, sort_keys=True)

with open(PATH, "r", encoding="utf-8") as f:
    print(f.read())
`,
    hints: [
      'Luôn bắt đầu từ bản sao DEFAULT_CONFIG.copy() rồi chỉ ghi đè các khóa hợp lệ đọc được từ tệp.',
      'Bắt đồng thời (FileNotFoundError, json.JSONDecodeError) để khi tệp thiếu hoặc hỏng JSON thì tự động giữ nguyên mặc định.',
      'Kiểm tra thêm isinstance(loaded, dict) phòng trường hợp tệp JSON chứa một mảng [] hoặc số thay vì object {}.',
    ],
    testCases: [
      { id: 't1', input: 'CONTENT\n{"theme": "light"}', expectedOutput: '{"auto_save": true, "font_size": 14, "theme": "light"}', isHidden: false },
      { id: 't2', input: 'MISSING', expectedOutput: '{"auto_save": true, "font_size": 14, "theme": "dark"}', isHidden: false },
      { id: 't3', input: 'CONTENT\n{hong json,,,', expectedOutput: '{"auto_save": true, "font_size": 14, "theme": "dark"}', isHidden: true },
      {
        id: 't4',
        input: 'CONTENT\n{"font_size": 18, "auto_save": false, "extra": 999}',
        expectedOutput: '{"auto_save": false, "font_size": 18, "theme": "dark"}',
        isHidden: true,
      },
    ],
    astRules: { mustUseNodes: ['Try', 'With'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c6-08',
    stageId: 6,
    moduleIds: ['m09-files-exceptions'],
    order: 8,
    title: 'Tính số ngày làm việc với datetime',
    category: 'leetcode',
    difficulty: 5,
    estimatedMinutes: 8,
    tags: ['datetime', 'timedelta', 'calendar'],
    statementMarkdown: `**Mô tả bài toán:**
Cho ngày bắt đầu \`start_date\`, ngày kết thúc \`end_date\` (định dạng \`YYYY-MM-DD\`) và danh sách các ngày nghỉ lễ. Hãy dùng module \`datetime\` đếm số **ngày làm việc** trong đoạn \`[start_date, end_date]\` (tính cả 2 đầu mút), loại trừ Thứ 7, Chủ nhật và các ngày nghỉ lễ.

**Đầu vào (Input):**
* Dòng 1: Chuỗi \`start_date\` (\`YYYY-MM-DD\`).
* Dòng 2: Chuỗi \`end_date\` (\`YYYY-MM-DD\`).
* Dòng 3: Các ngày nghỉ lễ (\`YYYY-MM-DD\`) cách nhau bởi dấu cách, hoặc \`NONE\` nếu không có ngày lễ.

**Đầu ra (Output):**
* Một số nguyên duy nhất là số ngày làm việc (nếu \`start_date > end_date\` thì in \`0\`).

**Ràng buộc (Constraints):**
* Khoảng cách tối đa $5$ năm.

**Sample Test Case:**
* **Input:**
\`\`\`text
2026-11-23
2026-11-29
2026-11-25
\`\`\`
* **Output:** \`4\`
* **Giải thích:** Tuần từ Thứ Hai $23/11$ đến Chủ Nhật $29/11/2026$ có $5$ ngày hành chính, trừ Thứ Tư $25/11$ nghỉ lễ còn $4$ ngày.`,
    starterCode: `# Dùng datetime.date và timedelta để đếm số ngày làm việc (trừ T7, CN và ngày lễ)
from datetime import date, timedelta
`,
    solutionCode: `from datetime import date, timedelta

start = date.fromisoformat(input().strip())
end = date.fromisoformat(input().strip())
raw_holidays = input().strip()

holidays = set()
if raw_holidays != "NONE":
    for token in raw_holidays.split():
        holidays.add(date.fromisoformat(token))

dem = 0
cur = start
while cur <= end:
    if cur.weekday() < 5 and cur not in holidays:
        dem += 1
    cur += timedelta(days=1)

print(dem)
`,
    hints: [
      'date.fromisoformat("2026-11-23") chuyển thẳng chuỗi YYYY-MM-DD thành đối tượng ngày rất gọn.',
      'Phương thức cur.weekday() trả về 0 cho Thứ Hai .. 4 cho Thứ Sáu, 5 cho Thứ Bảy và 6 cho Chủ Nhật.',
      'Lưu tập ngày lễ trong set để kiểm tra cur not in holidays trong O(1), đồng thời tránh trừ nhầm ngày lễ rơi vào cuối tuần.',
    ],
    testCases: [
      { id: 't1', input: '2026-11-23\n2026-11-29\n2026-11-25', expectedOutput: '4', isHidden: false },
      { id: 't2', input: '2026-11-28\n2026-11-29\nNONE', expectedOutput: '0', isHidden: false, explanation: 'Chỉ gồm Thứ Bảy và Chủ Nhật' },
      { id: 't3', input: '2026-11-23\n2026-11-30\n2026-11-28', expectedOutput: '6', isHidden: true, explanation: 'Ngày lễ trùng Thứ Bảy không bị trừ đúp' },
      { id: 't4', input: '2026-12-05\n2026-12-01\nNONE', expectedOutput: '0', isHidden: true, explanation: 'start > end' },
    ],
    astRules: { forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c6-09',
    stageId: 6,
    moduleIds: ['m10-async-api'],
    order: 9,
    title: 'Chạy tác vụ song song với asyncio.gather',
    category: 'leetcode',
    difficulty: 5,
    estimatedMinutes: 8,
    tags: ['asyncio', 'gather', 'concurrency'],
    statementMarkdown: `**Mô tả bài toán:**
Cho $N$ nguồn dữ liệu giả lập, mỗi nguồn gồm tên \`name\`, độ trễ \`delay_ms\` (mili-giây) và giá trị \`value\`. Hãy viết hàm bất đồng bộ \`async def fetch(name, delay_ms, value)\` chờ \`await asyncio.sleep(delay_ms / 1000)\` rồi trả về \`(name, value)\`, sau đó dùng \`await asyncio.gather(...)\` để chạy **đồng thời** tất cả các tác vụ.

In kết quả theo **đúng thứ tự đầu vào ban đầu** (tính chất bảo toàn thứ tự của \`gather\`) cùng tổng giá trị thu được.

**Đầu vào (Input):**
* Dòng 1: Số nguyên dương $N$.
* $N$ dòng tiếp theo: \`<name> <delay_ms> <value>\` (số nguyên).

**Đầu ra (Output):**
* $N$ dòng theo đúng thứ tự ban đầu: \`<name>: <value>\`.
* Dòng cuối: \`TONG: <sum_values>\`.

**Ràng buộc (Constraints):**
* $1 \\le N \\le 20$, $1 \\le \\text{delay\\_ms} \\le 30$

**Sample Test Case:**
* **Input:**
\`\`\`text
3
API_A 20 100
API_B 5 250
API_C 10 50
\`\`\`
* **Output:**
\`\`\`text
API_A: 100
API_B: 250
API_C: 50
TONG: 400
\`\`\`
* **Giải thích:** Dù \`API_B\` hoàn thành sớm nhất, \`asyncio.gather\` vẫn trả về danh sách theo đúng thứ tự \`API_A, API_B, API_C\`.`,
    starterCode: `# Dùng asyncio.gather để chạy đồng thời N tác vụ bất đồng bộ và giữ đúng thứ tự kết quả
import asyncio
`,
    solutionCode: `import asyncio

async def fetch(name, delay_ms, value):
    await asyncio.sleep(delay_ms / 1000.0)
    return name, value

async def main():
    n = int(input())
    tasks = []
    for _ in range(n):
        name, delay_ms, value = input().split()
        tasks.append(fetch(name, int(delay_ms), int(value)))

    results = await asyncio.gather(*tasks)
    tong = 0
    for name, value in results:
        tong += value
        print(f"{name}: {value}")
    print(f"TONG: {tong}")

asyncio.run(main())
`,
    hints: [
      'Gom các lời gọi coroutine fetch(...) vào một danh sách tasks, rồi giải nén vào asyncio.gather(*tasks).',
      'asyncio.gather() luôn trả về danh sách kết quả khớp chính xác thứ tự đầu vào bất kể tác vụ nào chạy xong trước.',
      'Chạy hàm bất đồng bộ gốc bằng asyncio.run(main()).',
    ],
    testCases: [
      {
        id: 't1',
        input: '3\nAPI_A 20 100\nAPI_B 5 250\nAPI_C 10 50',
        expectedOutput: 'API_A: 100\nAPI_B: 250\nAPI_C: 50\nTONG: 400',
        isHidden: false,
      },
      {
        id: 't2',
        input: '1\nONLY 1 42',
        expectedOutput: 'ONLY: 42\nTONG: 42',
        isHidden: true,
      },
      {
        id: 't3',
        input: '2\nSLOW 15 -10\nFAST 1 30',
        expectedOutput: 'SLOW: -10\nFAST: 30\nTONG: 20',
        isHidden: true,
      },
    ],
    astRules: { mustUseNodes: ['AsyncFunctionDef', 'Await'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c6-10',
    stageId: 6,
    moduleIds: ['m10-async-api'],
    order: 10,
    title: 'Bóc tách dữ liệu JSON API lồng sâu an toàn',
    category: 'leetcode',
    difficulty: 5,
    estimatedMinutes: 8,
    tags: ['json', 'api-payload', 'defensive-coding'],
    statementMarkdown: `**Mô tả bài toán:**
Dữ liệu JSON từ các API thời tiết thực tế thường bị thiếu trường hoặc chứa giá trị \`null\` (\`None\`) ở giữa đường dẫn lồng sâu. Cho một chuỗi JSON bất kỳ, hãy viết hàm trợ giúp \`safe_get(data, path, default)\` để trích xuất an toàn $3$ thông tin:
* \`city\` theo đường dẫn \`["location", "name"]\` (mặc định \`"Unknown"\`).
* \`temp\` theo đường dẫn \`["current", "temp_c"]\` (mặc định \`"N/A"\`).
* \`desc\` theo đường dẫn \`["current", "condition", "text"]\` (mặc định \`"Khong ro"\`).

**Đầu vào (Input):**
* Một dòng chứa chuỗi JSON hợp lệ.

**Đầu ra (Output):**
* Một dòng duy nhất: \`<city> | <temp> | <desc>\`.

**Ràng buộc (Constraints):**
* Bất kỳ nút trung gian nào cũng có thể bị thiếu, mang giá trị \`null\`, hoặc không phải \`dict\`.

**Sample Test Case:**
* **Input:** \`{"location": {"name": "Da Nang"}, "current": {"temp_c": 29, "condition": null}}\`
* **Output:** \`Da Nang | 29 | Khong ro\`
* **Giải thích:** Trường \`condition\` là \`null\` nên \`desc\` tự động lấy giá trị mặc định \`Khong ro\` mà không văng \`AttributeError\`.`,
    starterCode: `# Viết hàm safe_get(data, path, default) bóc tách an toàn chuỗi JSON API lồng sâu
import json
`,
    solutionCode: `import json

def safe_get(data, path, default):
    cur = data
    for key in path:
        if not isinstance(cur, dict) or key not in cur or cur[key] is None:
            return default
        cur = cur[key]
    return cur

payload = json.loads(input())
city = safe_get(payload, ["location", "name"], "Unknown")
temp = safe_get(payload, ["current", "temp_c"], "N/A")
desc = safe_get(payload, ["current", "condition", "text"], "Khong ro")

print(f"{city} | {temp} | {desc}")
`,
    hints: [
      'Đừng viết payload.get("current", {}).get("condition", {}).get("text") vì nếu "condition" tồn tại nhưng có giá trị None thì .get("condition", {}) vẫn trả về None và gọi .get("text") sẽ văng AttributeError!',
      'Trong vòng lặp duyệt từng key của path, kiểm tra đủ 3 điều kiện: isinstance(cur, dict), key in cur và cur[key] is not None.',
      'Chú ý giá trị nhiệt độ 0 độ C là giá trị hợp lệ (khác None), nên chỉ kiểm tra is None chứ không dùng if not cur[key].',
    ],
    testCases: [
      {
        id: 't1',
        input: '{"location": {"name": "Da Nang"}, "current": {"temp_c": 29, "condition": null}}',
        expectedOutput: 'Da Nang | 29 | Khong ro',
        isHidden: false,
      },
      {
        id: 't2',
        input: '{"location": {"name": "Ha Noi"}, "current": {"temp_c": 0, "condition": {"text": "Lanh"}}}',
        expectedOutput: 'Ha Noi | 0 | Lanh',
        isHidden: false,
        explanation: 'Bẫy biên temp_c = 0 không phải falsy/missing',
      },
      {
        id: 't3',
        input: '{}',
        expectedOutput: 'Unknown | N/A | Khong ro',
        isHidden: true,
      },
      {
        id: 't4',
        input: '{"location": null, "current": "invalid"}',
        expectedOutput: 'Unknown | N/A | Khong ro',
        isHidden: true,
      },
    ],
    astRules: { mustUseNodes: ['FunctionDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c6-11',
    stageId: 6,
    moduleIds: ['m10-async-api'],
    order: 11,
    title: 'Viết hàm async_retry thử lại tối đa K lần',
    category: 'leetcode',
    difficulty: 6,
    estimatedMinutes: 10,
    tags: ['asyncio', 'retry', 'exceptions'],
    statementMarkdown: `**Mô tả bài toán:**
Khi gọi API ngoài thực tế, mạng có thể chập chờn tạm thời. Hãy viết hàm bất đồng bộ \`async def async_retry(coro_fn, max_attempts)\`:
* Gọi \`await coro_fn()\` tối đa \`max_attempts\` lần.
* Nếu văng \`RuntimeError\` và chưa hết lượt, chờ \`await asyncio.sleep(0.001)\` rồi thử lại.
* Nếu thành công ở lần thử thứ \`k\`, trả về \`(True, k)\`; nếu thất bại hết cả \`max_attempts\` lần, trả về \`(False, max_attempts)\`.

Kiểm thử với một hàm giả lập luôn thất bại đúng \`fail_times\` lần đầu tiên rồi thành công ở lần thứ \`fail_times + 1\`.

**Đầu vào (Input):**
* Dòng 1: Số nguyên dương \`max_attempts\`.
* Dòng 2: Số nguyên không âm \`fail_times\`.

**Đầu ra (Output):**
* Nếu thành công: \`THANH CONG O LAN <k>\`.
* Nếu thất bại hoàn toàn: \`THAT BAI SAU <max_attempts> LAN\`.

**Ràng buộc (Constraints):**
* $1 \\le \\text{max\\_attempts} \\le 10$, $0 \\le \\text{fail\\_times} \\le 15$

**Sample Test Case:**
* **Input:**
\`\`\`text
4
2
\`\`\`
* **Output:** \`THANH CONG O LAN 3\`
* **Giải thích:** Thất bại $2$ lần đầu, sang lần thứ $3$ ($\le 4$) gọi thành công.`,
    starterCode: `# Viết hàm async_retry(coro_fn, max_attempts) thử lại khi gặp lỗi tạm thời RuntimeError
import asyncio
`,
    solutionCode: `import asyncio

async def async_retry(coro_fn, max_attempts):
    for attempt in range(1, max_attempts + 1):
        try:
            await coro_fn()
            return True, attempt
        except RuntimeError:
            if attempt < max_attempts:
                await asyncio.sleep(0.001)
    return False, max_attempts

async def main():
    max_attempts = int(input())
    fail_times = int(input())

    state = {"calls": 0}
    async def unstable_api():
        state["calls"] += 1
        if state["calls"] <= fail_times:
            raise RuntimeError("Loi mang tam thoi")
        return "OK"

    ok, lan = await async_retry(unstable_api, max_attempts)
    if ok:
        print(f"THANH CONG O LAN {lan}")
    else:
        print(f"THAT BAI SAU {lan} LAN")

asyncio.run(main())
`,
    hints: [
      'Truyền vào hàm nhà máy coro_fn (chưa gọi) để mỗi vòng thử lại tạo ra một coroutine mới qua await coro_fn().',
      'Chỉ gọi await asyncio.sleep(0.001) khi attempt < max_attempts để không ngủ thừa ở lần thất bại cuối cùng.',
      'Nếu vòng lặp kết thúc mà không return True thì trả về (False, max_attempts).',
    ],
    testCases: [
      { id: 't1', input: '4\n2', expectedOutput: 'THANH CONG O LAN 3', isHidden: false },
      { id: 't2', input: '3\n3', expectedOutput: 'THAT BAI SAU 3 LAN', isHidden: false },
      { id: 't3', input: '5\n0', expectedOutput: 'THANH CONG O LAN 1', isHidden: true },
      { id: 't4', input: '3\n2', expectedOutput: 'THANH CONG O LAN 3', isHidden: true },
    ],
    astRules: { mustUseNodes: ['AsyncFunctionDef', 'Try', 'Await'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c6-12',
    stageId: 6,
    moduleIds: ['m11-gui-track'],
    order: 12,
    title: 'Bộ điều khiển trạng thái Đổi đơn vị (GUI State)',
    category: 'leetcode',
    difficulty: 5,
    estimatedMinutes: 10,
    tags: ['gui-state', 'controller', 'oop', 'validation'],
    statementMarkdown: `**Mô tả bài toán:**
Trong kiến trúc giao diện tách biệt Logic và Hiển thị, hãy xây dựng lớp \`UnitConverterController\` quản lý trạng thái gồm \`mode\` (mặc định \`"C2F"\`), \`raw_input\` (mặc định \`""\`), \`output\` và \`error\`:
* \`C2F\`: Độ C $\\rightarrow$ Độ F ($F = C \\times \\frac{9}{5} + 32$, yêu cầu $C \\ge -273.15$).
* \`F2C\`: Độ F $\\rightarrow$ Độ C ($C = (F - 32) \\times \\frac{5}{9}$, yêu cầu $F \\ge -459.67$).
* \`K2L\`: kg $\\rightarrow$ lb ($\\text{lb} = \\text{kg} \\times 2.20462$, yêu cầu $\\text{kg} \\ge 0$).

Xử lý $Q$ sự kiện người dùng: \`MODE <m>\`, \`INPUT <text>\` (mỗi khi đổi mode hoặc đổi input phải tự tính lại trạng thái ngay), và \`RENDER\` để in trạng thái hiện tại.

**Đầu vào (Input):**
* Dòng 1: Số nguyên dương $Q$.
* $Q$ dòng tiếp theo: Các sự kiện \`MODE\`, \`INPUT\` hoặc \`RENDER\`.

**Đầu ra (Output):**
* Với mỗi lệnh \`RENDER\`:
  * Nếu đang có lỗi định dạng số hoặc vượt giới hạn vật lý: In \`[<mode>] ERR: <thong_bao>\` (\`"Sai dinh dang so"\` hoặc \`"Vuot gioi han"\`).
  * Nếu hợp lệ: In \`[<mode>] OK: <ket_qua:.2f>\`.

**Ràng buộc (Constraints):**
* $1 \\le Q \\le 200$

**Sample Test Case:**
* **Input:**
\`\`\`text
5
INPUT 37
RENDER
MODE K2L
INPUT -5
RENDER
\`\`\`
* **Output:**
\`\`\`text
[C2F] OK: 98.60
[K2L] ERR: Vuot gioi han
\`\`\`
* **Giải thích:** Đổi $37^\\circ\\text{C} = 98.60^\\circ\\text{F}$; sau đó chuyển sang \`K2L\` với khối lượng âm \`-5\` báo vượt giới hạn.`,
    starterCode: `# Xây dựng lớp UnitConverterController tự cập nhật trạng thái khi nhận sự kiện MODE / INPUT
`,
    solutionCode: `class UnitConverterController:
    def __init__(self):
        self.mode = "C2F"
        self.raw_input = ""
        self.output = None
        self.error = "Sai dinh dang so"

    def set_mode(self, mode):
        self.mode = mode
        self._recompute()

    def set_input(self, raw_text):
        self.raw_input = raw_text
        self._recompute()

    def _recompute(self):
        try:
            val = float(self.raw_input)
        except ValueError:
            self.output = None
            self.error = "Sai dinh dang so"
            return

        if self.mode == "C2F":
            if val < -273.15:
                self.output, self.error = None, "Vuot gioi han"
                return
            self.output, self.error = val * 9 / 5 + 32, None
        elif self.mode == "F2C":
            if val < -459.67:
                self.output, self.error = None, "Vuot gioi han"
                return
            self.output, self.error = (val - 32) * 5 / 9, None
        elif self.mode == "K2L":
            if val < 0:
                self.output, self.error = None, "Vuot gioi han"
                return
            self.output, self.error = val * 2.20462, None

    def render(self):
        if self.error is not None:
            return f"[{self.mode}] ERR: {self.error}"
        return f"[{self.mode}] OK: {self.output:.2f}"

q = int(input())
ctrl = UnitConverterController()

for _ in range(q):
    parts = input().split(maxsplit=1)
    cmd = parts[0]
    if cmd == "MODE":
        ctrl.set_mode(parts[1].strip())
    elif cmd == "INPUT":
        ctrl.set_input(parts[1].strip() if len(parts) > 1 else "")
    elif cmd == "RENDER":
        print(ctrl.render())
`,
    hints: [
      'Gom logic tính toán vào một phương thức nội bộ _recompute() và gọi nó ở cả set_mode() lẫn set_input().',
      'Thứ tự kiểm tra: ép float() trước (bắt ValueError -> "Sai dinh dang so"), sau đó mới kiểm tra ngưỡng vật lý ("Vuot gioi han").',
      'Khi thay đổi mode từ C2F sang K2L trong khi raw_input vẫn giữ giá trị cũ, _recompute() tự động cập nhật lại ngay.',
    ],
    testCases: [
      {
        id: 't1',
        input: '5\nINPUT 37\nRENDER\nMODE K2L\nINPUT -5\nRENDER',
        expectedOutput: '[C2F] OK: 98.60\n[K2L] ERR: Vuot gioi han',
        isHidden: false,
      },
      {
        id: 't2',
        input: '5\nINPUT abc\nRENDER\nINPUT 212\nMODE F2C\nRENDER',
        expectedOutput: '[C2F] ERR: Sai dinh dang so\n[F2C] OK: 100.00',
        isHidden: true,
      },
      {
        id: 't3',
        input: '5\nINPUT -300\nRENDER\nMODE K2L\nINPUT 70\nRENDER',
        expectedOutput: '[C2F] ERR: Vuot gioi han\n[K2L] OK: 154.32',
        isHidden: true,
      },
    ],
    astRules: { mustUseNodes: ['ClassDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c6-13',
    stageId: 6,
    moduleIds: ['m11-gui-track'],
    order: 13,
    title: 'Kiểm duyệt Form đăng ký tức thì (Live Validator)',
    category: 'leetcode',
    difficulty: 6,
    estimatedMinutes: 10,
    tags: ['gui-state', 'validation', 'form'],
    statementMarkdown: `**Mô tả bài toán:**
Viết bộ kiểm duyệt Form đăng ký người dùng kiểm tra đồng thời $4$ tiêu chí theo đúng thứ tự:
1. \`USERNAME\`: Độ dài $4$–$20$ ký tự, chỉ gồm chữ cái, chữ số hoặc dấu gạch dưới \`_\`.
2. \`EMAIL\`: Không chứa dấu cách, có đúng $1$ ký tự \`@\`, phần trước \`@\` khác rỗng và phần sau \`@\` có chứa dấu chấm \`.\` (không đứng đầu/cuối phần sau).
3. \`PASSWORD\`: Độ dài $\\ge 8$, có ít nhất $1$ chữ hoa và $1$ chữ số.
4. \`CONFIRM\`: Trùng khớp chính xác với \`password\`.

Nút Gửi chỉ được bật (\`CAN_SUBMIT: True\`) khi **không có lỗi nào**.

**Đầu vào (Input):**
* Dòng 1: \`username\`.
* Dòng 2: \`email\`.
* Dòng 3: \`password\`.
* Dòng 4: \`confirm_password\`.

**Đầu ra (Output):**
* Dòng 1: \`CAN_SUBMIT: <True/False>\`.
* Dòng 2: \`ERRORS: <danh_sach_ma_loi_cach_nhau_dau_cach>\` (nếu hợp lệ in \`ERRORS: NONE\`).

**Ràng buộc (Constraints):**
* Các chuỗi đầu vào có độ dài từ $0$ đến $100$.

**Sample Test Case:**
* **Input:**
\`\`\`text
an
an@py.vn
matkhau1
matkhau2
\`\`\`
* **Output:**
\`\`\`text
CAN_SUBMIT: False
ERRORS: USERNAME PASSWORD CONFIRM
\`\`\`
* **Giải thích:** \`username\` quá ngắn, \`password\` thiếu chữ hoa, \`confirm\` không khớp; riêng \`email\` hợp lệ.`,
    starterCode: `# Xây dựng hàm kiểm duyệt Form đăng ký trả về trạng thái bật nút Gửi và danh sách mã lỗi
`,
    solutionCode: `def validate_form(username, email, password, confirm):
    errors = []

    if not (4 <= len(username) <= 20 and all(ch.isalnum() or ch == "_" for ch in username)):
        errors.append("USERNAME")

    email_ok = False
    if " " not in email and email.count("@") == 1:
        user_part, domain_part = email.split("@")
        if user_part and "." in domain_part and not domain_part.startswith(".") and not domain_part.endswith("."):
            email_ok = True
    if not email_ok:
        errors.append("EMAIL")

    pass_ok = (
        len(password) >= 8
        and any(ch.isupper() for ch in password)
        and any(ch.isdigit() for ch in password)
    )
    if not pass_ok:
        errors.append("PASSWORD")

    if confirm != password:
        errors.append("CONFIRM")

    return len(errors) == 0, errors

u = input()
e = input()
p = input()
c = input()

can_submit, errs = validate_form(u, e, p, c)
print(f"CAN_SUBMIT: {can_submit}")
print("ERRORS: " + (" ".join(errs) if errs else "NONE"))
`,
    hints: [
      'Kiểm tra độc lập cả 4 tiêu chí và thêm mã lỗi vào danh sách errors theo đúng thứ tự (không dừng sớm ở lỗi đầu tiên).',
      'Với mật khẩu, dùng bộ đôi any(ch.isupper() for ch in password) và any(ch.isdigit() for ch in password) cực gọn.',
      'Trạng thái nút Gửi là len(errors) == 0.',
    ],
    testCases: [
      { id: 't1', input: 'an\nan@py.vn\nmatkhau1\nmatkhau2', expectedOutput: 'CAN_SUBMIT: False\nERRORS: USERNAME PASSWORD CONFIRM', isHidden: false },
      { id: 't2', input: 'py_dev_01\ndev@pyvn.edu\nPython314\nPython314', expectedOutput: 'CAN_SUBMIT: True\nERRORS: NONE', isHidden: false },
      { id: 't3', input: 'user name\n@abc.com\nAbc1234\nAbc1234', expectedOutput: 'CAN_SUBMIT: False\nERRORS: USERNAME EMAIL PASSWORD', isHidden: true },
      { id: 't4', input: 'valid_user\nuser@domain.\nSecret99\nSecret99', expectedOutput: 'CAN_SUBMIT: False\nERRORS: EMAIL', isHidden: true },
    ],
    astRules: { mustUseNodes: ['FunctionDef'], forbidHardcodedOutput: true },
  },

  // =========================================================================
  // NHÓM 3: TỔNG HỢP HỆ THỐNG THỰC CHIẾN (4 BÀI)
  // =========================================================================
  {
    id: 'ar-c6-14',
    stageId: 6,
    moduleIds: ['m09-files-exceptions'],
    order: 14,
    title: 'Trình dọn & Thống kê Log hệ thống (TXT -> JSON)',
    category: 'synthesis',
    difficulty: 6,
    estimatedMinutes: 12,
    tags: ['file-io', 'json', 'log-parser', 'memfs'],
    statementMarkdown: `**Mô tả bài toán:**
Đọc $N$ dòng nhật ký hệ thống thô, lưu vào \`app_c6_14.log\` trong \`MEMFS\`, sau đó đọc lại và phân tích:
* Dòng hợp lệ có đúng $3$ phần ngăn bởi \`" | "\`: \`YYYY-MM-DD HH:MM:SS | LEVEL | message\` với \`LEVEL\` thuộc \`{"INFO", "WARN", "ERROR"}\` và phần ngày dài $10$ ký tự hợp lệ theo \`date.fromisoformat()\`.
* Bỏ qua các dòng sai định dạng (đếm vào khóa \`"skipped"\`).
* Gom số lượng bản ghi theo từng ngày và từng cấp độ vào cấu trúc \`{"by_date": {ngay: {level: count}}, "skipped": so_dong_bo_qua}\`, lưu sang tệp \`report_c6_14.json\` rồi đọc lại để in ra.

**Đầu vào (Input):**
* Dòng 1: Số nguyên dương $N$.
* $N$ dòng tiếp theo: Các dòng nhật ký thô.

**Đầu ra (Output):**
* Chuỗi JSON đọc từ \`report_c6_14.json\` (xuất với \`sort_keys=True\`).

**Ràng buộc (Constraints):**
* $1 \\le N \\le 500$

**Sample Test Case:**
* **Input:**
\`\`\`text
4
2026-11-29 08:00:00 | INFO | Started
dong rac khong dung dinh dang
2026-11-29 08:05:00 | ERROR | Timeout
2026-11-29 08:10:00 | INFO | Retry ok
\`\`\`
* **Output:** \`{"by_date": {"2026-11-29": {"ERROR": 1, "INFO": 2}}, "skipped": 1}\`
* **Giải thích:** Bỏ qua $1$ dòng rác; ngày \`2026-11-29\` ghi nhận $2$ \`INFO\` và $1$ \`ERROR\`.`,
    starterCode: `# Đọc log từ MEMFS, lọc dòng hỏng, gom thống kê theo ngày & level rồi xuất báo cáo JSON
from datetime import date
import json
`,
    solutionCode: `from datetime import date
import json

n = int(input())
lines = [input() for _ in range(n)]

with open("app_c6_14.log", "w", encoding="utf-8") as f:
    f.write("\\n".join(lines) + "\\n")

VALID_LEVELS = {"INFO", "WARN", "ERROR"}
by_date = {}
skipped = 0

with open("app_c6_14.log", "r", encoding="utf-8") as f:
    for raw in f:
        dong = raw.strip()
        parts = dong.split(" | ")
        if len(parts) != 3:
            skipped += 1
            continue
        ts, level, msg = parts[0].strip(), parts[1].strip(), parts[2].strip()
        if level not in VALID_LEVELS or not msg or len(ts) < 10:
            skipped += 1
            continue
        ngay = ts[:10]
        try:
            date.fromisoformat(ngay)
        except ValueError:
            skipped += 1
            continue

        ngay_dict = by_date.setdefault(ngay, {})
        ngay_dict[level] = ngay_dict.get(level, 0) + 1

report = {"by_date": by_date, "skipped": skipped}
with open("report_c6_14.json", "w", encoding="utf-8") as f:
    json.dump(report, f, sort_keys=True)

with open("report_c6_14.json", "r", encoding="utf-8") as f:
    print(f.read())
`,
    hints: [
      'Dùng dong.split(" | ") để tách chính xác 3 trường thời gian, cấp độ và nội dung.',
      'Kiểm tra phần ngày ts[:10] bằng date.fromisoformat(ngay) trong khối try-except ValueError.',
      'Dùng by_date.setdefault(ngay, {}) để khởi tạo từ điển con cho từng ngày thật gọn.',
    ],
    testCases: [
      {
        id: 't1',
        input: '4\n2026-11-29 08:00:00 | INFO | Started\ndong rac khong dung dinh dang\n2026-11-29 08:05:00 | ERROR | Timeout\n2026-11-29 08:10:00 | INFO | Retry ok',
        expectedOutput: '{"by_date": {"2026-11-29": {"ERROR": 1, "INFO": 2}}, "skipped": 1}',
        isHidden: false,
      },
      {
        id: 't2',
        input: '3\n2026-99-99 10:00:00 | INFO | Bad date\n2026-11-28 09:00:00 | DEBUG | Unknown level\n2026-11-28 09:01:00 | WARN | Disk 85%',
        expectedOutput: '{"by_date": {"2026-11-28": {"WARN": 1}}, "skipped": 2}',
        isHidden: true,
      },
      {
        id: 't3',
        input: '2\n2026-01-01 00:00:00 | INFO | A\n2026-01-02 00:00:00 | ERROR | B',
        expectedOutput: '{"by_date": {"2026-01-01": {"INFO": 1}, "2026-01-02": {"ERROR": 1}}, "skipped": 0}',
        isHidden: true,
      },
    ],
    astRules: { mustUseNodes: ['With', 'Try'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c6-15',
    stageId: 6,
    moduleIds: ['m08-oop', 'm10-async-api'],
    order: 15,
    title: 'Lớp ApiCache bất đồng bộ có hạn sử dụng (TTL)',
    category: 'synthesis',
    difficulty: 7,
    estimatedMinutes: 14,
    tags: ['asyncio', 'oop', 'cache', 'ttl'],
    statementMarkdown: `**Mô tả bài toán:**
Kết hợp OOP + \`asyncio\` để xây dựng lớp \`ApiCache(ttl, fetcher)\` giúp giảm số lần gọi API trùng lặp:
* Khi gọi \`await cache.get(key, now)\`:
  * Nếu \`key\` đang nằm trong cache và \`now - saved_at < ttl\`: trả về \`("HIT", value)\` ngay mà **không gọi** \`fetcher\`.
  * Ngược lại (chưa có hoặc đã hết hạn \`now - saved_at >= ttl\`): gọi \`value = await fetcher(key)\`, lưu \`(value, now)\` vào cache và trả về \`("MISS", value)\`.
* Hàm \`fetcher(key)\` giả lập mỗi lần gọi sẽ tăng biến đếm \`fetch_count\` lên $1$ và trả về \`f"{key}_v{fetch_count}"\`.

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên dương \`ttl\` (giây) và $Q$ (số truy vấn).
* $Q$ dòng tiếp theo: \`GET <key> <now>\` (với \`now\` là mốc thời gian không giảm, số nguyên).

**Đầu ra (Output):**
* $Q$ dòng: \`<HIT/MISS> <value>\`.
* Dòng cuối cùng: \`FETCH_COUNT: <fetch_count>\`.

**Ràng buộc (Constraints):**
* $1 \\le \\text{ttl} \\le 10^4$, $1 \\le Q \\le 200$

**Sample Test Case:**
* **Input:**
\`\`\`text
10 4
GET weather 0
GET weather 5
GET weather 10
GET weather 12
\`\`\`
* **Output:**
\`\`\`text
MISS weather_v1
HIT weather_v1
MISS weather_v2
HIT weather_v2
FETCH_COUNT: 2
\`\`\`
* **Giải thích:** Tại $t = 5$ ($5 - 0 < 10$) trúng cache; tại $t = 10$ ($10 - 0 \\ge 10$) hết hạn nên gọi mới \`weather_v2\`.`,
    starterCode: `# Xây dựng lớp ApiCache bất đồng bộ có TTL (hạn sử dụng)
import asyncio
`,
    solutionCode: `import asyncio

class ApiCache:
    def __init__(self, ttl, fetcher):
        self.ttl = ttl
        self.fetcher = fetcher
        self._store = {}

    async def get(self, key, now):
        if key in self._store:
            val, saved_at = self._store[key]
            if now - saved_at < self.ttl:
                return "HIT", val
        val = await self.fetcher(key)
        self._store[key] = (val, now)
        return "MISS", val

async def main():
    ttl, q = [int(x) for x in input().split()]
    stats = {"count": 0}

    async def mock_fetcher(key):
        await asyncio.sleep(0)
        stats["count"] += 1
        return f"{key}_v{stats['count']}"

    cache = ApiCache(ttl, mock_fetcher)
    for _ in range(q):
        _, key, now_str = input().split()
        status, val = await cache.get(key, int(now_str))
        print(f"{status} {val}")
    print(f"FETCH_COUNT: {stats['count']}")

asyncio.run(main())
`,
    hints: [
      'Lưu mỗi mục trong self._store[key] dưới dạng cặp (value, saved_at).',
      'Kiểm tra kỹ điều kiện biên: còn hạn khi now - saved_at < self.ttl; đúng bằng ttl là đã hết hạn!',
      'Dùng await asyncio.sleep(0) bên trong mock_fetcher để giữ đúng tính chất bất đồng bộ mà vẫn chạy tức thì.',
    ],
    testCases: [
      {
        id: 't1',
        input: '10 4\nGET weather 0\nGET weather 5\nGET weather 10\nGET weather 12',
        expectedOutput: 'MISS weather_v1\nHIT weather_v1\nMISS weather_v2\nHIT weather_v2\nFETCH_COUNT: 2',
        isHidden: false,
      },
      {
        id: 't2',
        input: '5 4\nGET A 1\nGET B 2\nGET A 5\nGET B 7',
        expectedOutput: 'MISS A_v1\nMISS B_v2\nHIT A_v1\nMISS B_v3\nFETCH_COUNT: 3',
        isHidden: true,
      },
      {
        id: 't3',
        input: '1 2\nGET X 10\nGET X 10',
        expectedOutput: 'MISS X_v1\nHIT X_v1\nFETCH_COUNT: 1',
        isHidden: true,
      },
    ],
    astRules: { mustUseNodes: ['ClassDef', 'AsyncFunctionDef', 'Await'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c6-16',
    stageId: 6,
    moduleIds: ['m11-gui-track'],
    order: 16,
    title: 'Máy trạng thái Đồng hồ bấm giờ (Stopwatch)',
    category: 'synthesis',
    difficulty: 7,
    estimatedMinutes: 14,
    tags: ['state-machine', 'gui-state', 'oop', 'stopwatch'],
    statementMarkdown: `**Mô tả bài toán:**
Xây dựng máy trạng thái \`Stopwatch\` (giống lõi ứng dụng đồng hồ bấm giờ GUI) nhận $Q$ sự kiện kèm mốc thời gian tăng dần $t$ (số thực tính bằng giây):
* \`START <t>\`: Nếu đang dừng thì chuyển sang chạy từ mốc $t$ và in \`BAT DAU\`; nếu đang chạy sẵn thì in \`BO QUA\`.
* \`PAUSE <t>\`: Nếu đang chạy thì cộng dồn khoảng thời gian vừa chạy, chuyển sang dừng và in \`DA DUNG: <tong:.1f>s\`; nếu đang dừng thì in \`BO QUA\`.
* \`LAP <t>\`: Nếu đang chạy thì ghi nhận vòng mới: tính \`tong\` hiện tại và \`vong = tong - last_lap_total\`, cập nhật \`last_lap_total = tong\` và in \`LAP <so_vong>: <vong:.1f>s (Tong: <tong:.1f>s)\`; nếu đang dừng thì in \`BO QUA\`.
* \`RESET\`: Đưa toàn bộ trạng thái về ban đầu (dừng, tổng $0$, xóa các vòng) và in \`DA DAT LAI\`.
* \`STATUS <t>\`: In \`DANG CHAY: <tong:.1f>s\` hoặc \`DANG DUNG: <tong:.1f>s\`.

**Đầu vào (Input):**
* Dòng 1: Số nguyên dương $Q$.
* $Q$ dòng tiếp theo: Các lệnh trên.

**Đầu ra (Output):**
* $Q$ dòng phản hồi tương ứng.

**Ràng buộc (Constraints):**
* $1 \\le Q \\le 300$, các mốc thời gian $t$ không giảm ($t \\ge 0$).

**Sample Test Case:**
* **Input:**
\`\`\`text
7
START 0
LAP 10
PAUSE 15
LAP 20
START 30
LAP 35
STATUS 40
\`\`\`
* **Output:**
\`\`\`text
BAT DAU
LAP 1: 10.0s (Tong: 10.0s)
DA DUNG: 15.0s
BO QUA
BAT DAU
LAP 2: 10.0s (Tong: 20.0s)
DANG CHAY: 25.0s
\`\`\`
* **Giải thích:** Khoảng dừng từ $t = 15$ đến $t = 30$ không được tính vào đồng hồ; đến $t = 35$ tổng đạt $20.0\\text{s}$ nên vòng 2 dài $20.0 - 10.0 = 10.0\\text{s}$.`,
    starterCode: `# Xây dựng lớp máy trạng thái Stopwatch xử lý START, PAUSE, LAP, RESET, STATUS
`,
    solutionCode: `class Stopwatch:
    def __init__(self):
        self.reset()

    def reset(self):
        self.running = False
        self.accumulated = 0.0
        self.start_time = 0.0
        self.last_lap_total = 0.0
        self.lap_count = 0
        return "DA DAT LAI"

    def _elapsed(self, now):
        if self.running:
            return self.accumulated + (now - self.start_time)
        return self.accumulated

    def start(self, now):
        if self.running:
            return "BO QUA"
        self.running = True
        self.start_time = now
        return "BAT DAU"

    def pause(self, now):
        if not self.running:
            return "BO QUA"
        self.accumulated = self._elapsed(now)
        self.running = False
        return f"DA DUNG: {self.accumulated:.1f}s"

    def lap(self, now):
        if not self.running:
            return "BO QUA"
        total = self._elapsed(now)
        delta = total - self.last_lap_total
        self.last_lap_total = total
        self.lap_count += 1
        return f"LAP {self.lap_count}: {delta:.1f}s (Tong: {total:.1f}s)"

    def status(self, now):
        total = self._elapsed(now)
        label = "DANG CHAY" if self.running else "DANG DUNG"
        return f"{label}: {total:.1f}s"

q = int(input())
sw = Stopwatch()

for _ in range(q):
    parts = input().split()
    cmd = parts[0]
    if cmd == "START":
        print(sw.start(float(parts[1])))
    elif cmd == "PAUSE":
        print(sw.pause(float(parts[1])))
    elif cmd == "LAP":
        print(sw.lap(float(parts[1])))
    elif cmd == "RESET":
        print(sw.reset())
    elif cmd == "STATUS":
        print(sw.status(float(parts[1])))
`,
    hints: [
      'Tách riêng hàm _elapsed(now): khi đang chạy trả về accumulated + (now - start_time), khi đang dừng trả về đúng accumulated.',
      'Nhớ lưu last_lap_total để tính chính xác khoảng thời gian của từng vòng ngay cả khi có PAUSE xen giữa.',
      'Trong __init__, gọi thẳng self.reset() để tránh viết trùng lặp logic khởi tạo trạng thái.',
    ],
    testCases: [
      {
        id: 't1',
        input: '7\nSTART 0\nLAP 10\nPAUSE 15\nLAP 20\nSTART 30\nLAP 35\nSTATUS 40',
        expectedOutput: 'BAT DAU\nLAP 1: 10.0s (Tong: 10.0s)\nDA DUNG: 15.0s\nBO QUA\nBAT DAU\nLAP 2: 10.0s (Tong: 20.0s)\nDANG CHAY: 25.0s',
        isHidden: false,
      },
      {
        id: 't2',
        input: '5\nPAUSE 1\nSTART 2\nSTART 5\nRESET\nSTATUS 10',
        expectedOutput: 'BO QUA\nBAT DAU\nBO QUA\nDA DAT LAI\nDANG DUNG: 0.0s',
        isHidden: true,
      },
      {
        id: 't3',
        input: '4\nSTART 1.5\nLAP 4.0\nPAUSE 6.5\nSTATUS 20.0',
        expectedOutput: 'BAT DAU\nLAP 1: 2.5s (Tong: 2.5s)\nDA DUNG: 5.0s\nDANG DUNG: 5.0s',
        isHidden: true,
      },
    ],
    astRules: { mustUseNodes: ['ClassDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c6-17',
    stageId: 6,
    moduleIds: ['m08-oop', 'm09-files-exceptions', 'm11-gui-track'],
    order: 17,
    title: 'Ứng dụng Todo List Offline kèm Hoàn tác (Undo) & JSON',
    category: 'synthesis',
    difficulty: 7,
    estimatedMinutes: 15,
    tags: ['oop', 'stack', 'undo', 'json', 'memfs', 'gui-state'],
    statementMarkdown: `**Mô tả bài toán:**
Dự án tổng hợp kết hợp Stack (Chặng 3), OOP (Chặng 5), lưu tệp JSON trong \`MEMFS\` (M9) và quản lý trạng thái UI (M11): xây dựng lớp \`TodoApp\` với mã việc tự tăng từ $1$ (\`next_id = 1\`) hỗ trợ $Q$ lệnh:
* \`ADD <title>\`: Lưu bản chụp trạng thái vào ngăn xếp \`undo\`, thêm công việc mới \`{"id": id, "title": title, "done": False}\`.
* \`DONE <id>\`: Nếu tồn tại \`id\`, lưu bản chụp vào ngăn xếp \`undo\` và đánh dấu \`done = True\`.
* \`DEL <id>\`: Nếu tồn tại \`id\`, lưu bản chụp vào ngăn xếp \`undo\` và xóa công việc đó.
* \`UNDO\`: Khôi phục trạng thái ngay trước thao tác gần nhất (\`tasks\` và \`next_id\`); nếu ngăn xếp rỗng thì bỏ qua.
* \`SAVE\`: Lưu trạng thái hiện tại (\`tasks\` và \`next_id\`) vào tệp \`todo_c6_17.json\` trong \`MEMFS\`.
* \`LOAD\`: Tải lại trạng thái từ \`todo_c6_17.json\` (và xóa sạch ngăn xếp \`undo\`).
* \`LIST\`: In từng công việc theo thứ tự hiện có dạng \`[<x hoặc dấu cách>] #<id> <title>\` (nếu trống in \`TRONG\`).

**Đầu vào (Input):**
* Dòng 1: Số nguyên dương $Q$.
* $Q$ dòng tiếp theo: Các lệnh trên.

**Đầu ra (Output):**
* Kết quả của mỗi lệnh \`LIST\`.

**Ràng buộc (Constraints):**
* $1 \\le Q \\le 300$

**Sample Test Case:**
* **Input:**
\`\`\`text
9
ADD Hoc OOP
ADD Lam bai tap
DONE 1
SAVE
DEL 1
UNDO
LIST
DEL 2
LOAD
LIST
\`\`\`
* **Output:**
\`\`\`text
[x] #1 Hoc OOP
[ ] #2 Lam bai tap
[x] #1 Hoc OOP
[ ] #2 Lam bai tap
\`\`\`
* **Giải thích:** Lệnh \`UNDO\` khôi phục việc \`#1\` vừa xóa; lệnh \`LOAD\` khôi phục lại đúng bản đã \`SAVE\` trước khi xóa \`#2\`.`,
    starterCode: `# Xây dựng ứng dụng TodoApp kết hợp Stack Undo (deepcopy) và lưu/tải JSON trong MEMFS
import copy
import json
`,
    solutionCode: `import copy
import json

class TodoApp:
    PATH = "todo_c6_17.json"

    def __init__(self):
        self.tasks = []
        self.next_id = 1
        self.history = []

    def _snapshot(self):
        self.history.append((copy.deepcopy(self.tasks), self.next_id))

    def add(self, title):
        self._snapshot()
        self.tasks.append({"id": self.next_id, "title": title, "done": False})
        self.next_id += 1

    def mark_done(self, task_id):
        for t in self.tasks:
            if t["id"] == task_id:
                self._snapshot()
                t["done"] = True
                return

    def delete(self, task_id):
        for idx, t in enumerate(self.tasks):
            if t["id"] == task_id:
                self._snapshot()
                self.tasks.pop(idx)
                return

    def undo(self):
        if self.history:
            self.tasks, self.next_id = self.history.pop()

    def save(self):
        data = {"tasks": self.tasks, "next_id": self.next_id}
        with open(self.PATH, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False)

    def load(self):
        with open(self.PATH, "r", encoding="utf-8") as f:
            data = json.load(f)
        self.tasks = data["tasks"]
        self.next_id = data["next_id"]
        self.history.clear()

    def render_list(self):
        if not self.tasks:
            return "TRONG"
        lines = []
        for t in self.tasks:
            mark = "x" if t["done"] else " "
            lines.append(f"[{mark}] #{t['id']} {t['title']}")
        return "\\n".join(lines)

q = int(input())
app = TodoApp()

for _ in range(q):
    parts = input().split(maxsplit=1)
    cmd = parts[0]
    if cmd == "ADD":
        app.add(parts[1])
    elif cmd == "DONE":
        app.mark_done(int(parts[1]))
    elif cmd == "DEL":
        app.delete(int(parts[1]))
    elif cmd == "UNDO":
        app.undo()
    elif cmd == "SAVE":
        app.save()
    elif cmd == "LOAD":
        app.load()
    elif cmd == "LIST":
        print(app.render_list())
`,
    hints: [
      'Khi chụp bản sao trạng thái đưa vào ngăn xếp history, BẮT BUỘC dùng copy.deepcopy(self.tasks) vì tasks là danh sách chứa các dict!',
      'Chỉ lưu snapshot khi lệnh DONE hoặc DEL thực sự tìm thấy task_id hợp lệ (tránh đẩy bản chụp thừa khi xóa mã không tồn tại).',
      'Khi LOAD từ tệp JSON, nhớ gọi self.history.clear() theo đúng yêu cầu đề bài.',
    ],
    testCases: [
      {
        id: 't1',
        input: '10\nADD Hoc OOP\nADD Lam bai tap\nDONE 1\nSAVE\nDEL 1\nUNDO\nLIST\nDEL 2\nLOAD\nLIST',
        expectedOutput: '[x] #1 Hoc OOP\n[ ] #2 Lam bai tap\n[x] #1 Hoc OOP\n[ ] #2 Lam bai tap',
        isHidden: false,
      },
      {
        id: 't2',
        input: '6\nADD Viec A\nUNDO\nUNDO\nLIST\nADD Viec B\nLIST',
        expectedOutput: 'TRONG\n[ ] #1 Viec B',
        isHidden: true,
        explanation: 'Undo khôi phục cả next_id về 1',
      },
      {
        id: 't3',
        input: '6\nADD A\nDONE 99\nDEL 99\nUNDO\nLIST\nSAVE',
        expectedOutput: 'TRONG',
        isHidden: true,
        explanation: 'Lệnh sai id không tạo snapshot rác',
      },
    ],
    astRules: { mustUseNodes: ['ClassDef', 'With'], forbidHardcodedOutput: true },
  },
];