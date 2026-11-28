import type { LessonSpec } from '../../../types/lesson';

export const m09L01ExceptionsHandling: LessonSpec = {
  id: 'm09-l01-exceptions-handling',
  moduleId: 'm09-files-exceptions',
  order: 1,
  titleVi: 'Xử lý Ngoại lệ (try/except/else/finally, raise — chuẩn PEP 758 & PEP 765)',
  broCodeRef: {
    chapter: 58,
    topic: 'Exception handling in Python',
  },
  estimatedMinutes: 15,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Sử dụng cấu trúc 4 nhánh try / except / else / finally để bắt lỗi an toàn mà không làm sập chương trình.',
    'Chủ động phát sinh ngoại lệ có kiểm soát bằng từ khóa raise ValueError("...").',
    'Áp dụng chuẩn Python 3.14 mới: cú pháp bắt nhiều ngoại lệ không cần ngoặc đơn (PEP 758) và nguyên tắc không đặt return/break/continue trong khối finally (PEP 765).',
  ],
  conceptMarkdownVi: `### 1. Bắt lỗi an toàn với \`try / except / else / finally\`

Khi người dùng nhập chữ vào \`int(input())\` hoặc chia cho \`0\`, chương trình sẽ văng **Ngoại lệ (Exception)** và dừng đột ngột. Cấu trúc 4 nhánh giúp bạn kiểm soát hoàn toàn luồng lỗi:

- **\`try\`:** Chứa đoạn mã có nguy cơ phát sinh lỗi.
- **\`except\`:** Chạy khi khối \`try\` gặp lỗi khớp kiểu (ví dụ \`ValueError\`, \`ZeroDivisionError\`).
- **\`else\`:** Chỉ chạy khi khối \`try\` **thành công hoàn toàn** (không gặp lỗi nào).
- **\`finally\`:** **Luôn luôn chạy** ở cuối cùng để đóng tệp hoặc giải phóng tài nguyên.

### 2. Hai quy tắc vàng chuẩn Python 3.14 (PEP 758 & PEP 765)

1. **Bắt nhiều lỗi gọn gàng (PEP 758):** Trong Python 3.14, khi không cần gán biến \`as e\`, bạn có thể viết \`except ValueError, ZeroDivisionError:\` không cần ngoặc đơn (hoặc giữ \`except (ValueError, ZeroDivisionError):\` truyền thống đều hợp lệ).
2. **Cấm dùng \`return\` / \`break\` / \`continue\` trong \`finally\` (PEP 765):** Đặt \`return\` trong \`finally\` sẽ âm thầm "nuốt mất" ngoại lệ hoặc ghi đè kết quả của \`try\`.

\`\`\`python
try:
    so_nguoi = int(input())
    if so_nguoi < 0:
        raise ValueError("Số người không được âm!")
    chia_phan = 100 // so_nguoi
except (ValueError, ZeroDivisionError):
    print("Dữ liệu không hợp lệ!")
else:
    print(f"Mỗi người: {chia_phan}")
finally:
    print("Kết thúc phiên tính.")
\`\`\``,
  predictQuiz: {
    code: `try:
    x = int("25")
except ValueError:
    print("Lỗi ép kiểu")
else:
    print("Ép kiểu thành công")
finally:
    print("Đóng phiên")`,
    options: [
      'Ép kiểu thành công',
      'Lỗi ép kiểu\nĐóng phiên',
      'Ép kiểu thành công\nĐóng phiên',
      'Lỗi ép kiểu\nÉp kiểu thành công\nĐóng phiên',
    ],
    correctIndex: 2,
    explanationVi:
      'int("25") hợp lệ nên khối except bị bỏ qua, khối else được thực thi in ra "Ép kiểu thành công", và cuối cùng khối finally luôn luôn chạy in ra "Đóng phiên".',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết nhánh bắt đa lỗi except (ValueError, ZeroDivisionError): để bảo vệ phép chia.',
    blocks: [
      'try:',
      '    ket_qua = 1000 // int(input())',
      'except (ValueError, ZeroDivisionError):',
      '    print("Đầu vào sai hoặc chia cho 0")',
      'else:',
      '    print(f"Kết quả: {ket_qua}")',
      'finally:',
      '    print("Hoàn tất")',
    ],
    distractors: [],
    fadedBlanks: {
      2: 'except (ValueError, ZeroDivisionError):',
    },
  },
  codingChallenge: {
    promptVi: `Hệ thống chia quỹ thưởng dự án của **FPT Software** cần một hàm xử lý an toàn mọi tình huống nhập sai chữ, nhập số âm hoặc chia cho \`0\` thành viên. Hãy hoàn thiện chương trình theo 2 bước:

1. Định nghĩa hàm **\`chia_quy_thuong(chuoi_quy: str, chuoi_nguoi: str) -> str\`**:
   - Trong khối **\`try\`**:
     - Ép kiểu \`tong_quy = int(chuoi_quy)\` và \`so_nguoi = int(chuoi_nguoi)\`.
     - Nếu \`tong_quy < 0\` hoặc \`so_nguoi < 0\`: chủ động phát sinh lỗi bằng \`raise ValueError("Số âm không hợp lệ")\`.
     - Tính \`muc_thuong = tong_quy // so_nguoi\`.
   - Trong khối **\`except\`** (bắt cả \`ValueError\` và \`ZeroDivisionError\`):
     - Gán \`thong_bao = "Lỗi: Dữ liệu không hợp lệ hoặc số người bằng 0!"\`.
   - Trong khối **\`else\`**:
     - Gán \`thong_bao = f"Mỗi thành viên nhận: {muc_thuong:,} VNĐ"\`.
   - Trong khối **\`finally\`**:
     - In ra đúng dòng: \`print("Hoàn tất kiểm tra quỹ thưởng.")\` *(Lưu ý PEP 765: tuyệt đối không đặt lệnh \`return\` bên trong \`finally\`!)*.
   - Cuối hàm (ngoài \`try/finally\`), trả về \`return thong_bao\`.
2. Ở chương trình chính, đọc 2 dòng \`q = input()\` và \`n = input()\`, gọi \`kq = chia_quy_thuong(q, n)\` rồi in \`print(kq)\`.`,
    starterFiles: {
      'main.py': `# Xử lý ngoại lệ chuẩn PEP 758 & PEP 765
def chia_quy_thuong(chuoi_quy: str, chuoi_nguoi: str) -> str:
    # TODO 1: Sử dụng try / except / else / finally và raise ValueError khi số âm
    pass


# TODO 2: Đọc 2 dòng q = input(), n = input() và in kết quả chia_quy_thuong(q, n)
`,
    },
    solutionCode: `# Xử lý ngoại lệ chuẩn PEP 758 & PEP 765
def chia_quy_thuong(chuoi_quy: str, chuoi_nguoi: str) -> str:
    try:
        tong_quy = int(chuoi_quy)
        so_nguoi = int(chuoi_nguoi)
        if tong_quy < 0 or so_nguoi < 0:
            raise ValueError("Số âm không hợp lệ")
        muc_thuong = tong_quy // so_nguoi
    except (ValueError, ZeroDivisionError):
        thong_bao = "Lỗi: Dữ liệu không hợp lệ hoặc số người bằng 0!"
    else:
        thong_bao = f"Mỗi thành viên nhận: {muc_thuong:,} VNĐ"
    finally:
        print("Hoàn tất kiểm tra quỹ thưởng.")
    return thong_bao


q = input()
n = input()
print(chia_quy_thuong(q, n))
`,
    progressiveHintsVi: [
      'Khi kiểm tra if tong_quy < 0 or so_nguoi < 0:, hãy dùng lệnh raise ValueError("...") ngay bên trong khối try để luồng nhảy xuống khối except xử lý chung.',
      'Theo chuẩn PEP 765 của Python 3.14, khối finally chỉ dùng để in thông báo dọn dẹp print("Hoàn tất kiểm tra quỹ thưởng."), còn lệnh return thong_bao phải đặt sau khi kết thúc khối finally.',
      'Khung điền khuyết tham khảo:\ndef chia_quy_thuong(chuoi_quy: str, chuoi_nguoi: str) -> str:\n    try:\n        tong_quy = int(chuoi_quy)\n        so_nguoi = int(chuoi_nguoi)\n        if tong_quy < 0 or so_nguoi < 0:\n            raise ValueError("...")\n        muc_thuong = tong_quy // so_nguoi\n    except (ValueError, ZeroDivisionError):\n        thong_bao = "Lỗi: Dữ liệu không hợp lệ hoặc số người bằng 0!"\n    else:\n        thong_bao = f"Mỗi thành viên nhận: {muc_thuong:,} VNĐ"\n    finally:\n        print("Hoàn tất kiểm tra quỹ thưởng.")\n    return ...\n\nq = input()\nn = input()\nprint(chia_quy_thuong(q, n))',
    ],
    astRules: {
      mustUseNodes: ['FunctionDef', 'Try', 'ExceptHandler', 'Raise', 'Return', 'Call'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-valid-bonus-division',
        descriptionVi: 'Chia quỹ thưởng hợp lệ 15,000,000 VNĐ cho 5 thành viên (chạy nhánh try -> else -> finally)',
        isHidden: false,
        stdinLines: ['15000000', '5'],
        expectedStdoutContains: [
          'Hoàn tất kiểm tra quỹ thưởng.\nMỗi thành viên nhận: 3,000,000 VNĐ',
        ],
      },
      {
        id: 'tc-02-zero-division-caught',
        descriptionVi: 'Bắt lỗi ZeroDivisionError khi nhập số người bằng 0 và vẫn chạy nhánh finally',
        isHidden: false,
        stdinLines: ['10000000', '0'],
        expectedStdoutContains: [
          'Hoàn tất kiểm tra quỹ thưởng.\nLỗi: Dữ liệu không hợp lệ hoặc số người bằng 0!',
        ],
      },
      {
        id: 'tc-03-non-numeric-value-error',
        descriptionVi: 'Bắt lỗi ValueError khi nhập chuỗi không phải số ("mười triệu")',
        isHidden: false,
        stdinLines: ['mười triệu', '4'],
        expectedStdoutContains: [
          'Hoàn tất kiểm tra quỹ thưởng.\nLỗi: Dữ liệu không hợp lệ hoặc số người bằng 0!',
        ],
      },
      {
        id: 'tc-04-negative-input-raise-and-pep765',
        descriptionVi: 'Chủ động raise ValueError khi nhập số âm (-5000000) và tuân thủ PEP 765 (không return trong finally)',
        isHidden: false,
        stdinLines: ['-5000000', '5'],
        expectedStdoutContains: [
          'Hoàn tất kiểm tra quỹ thưởng.\nLỗi: Dữ liệu không hợp lệ hoặc số người bằng 0!',
        ],
        pythonAssertCode: `tree = ast.parse(user_source)
for node in ast.walk(tree):
    if isinstance(node, ast.Try):
        for fin_stmt in node.finalbody:
            for sub in ast.walk(fin_stmt):
                assert not isinstance(sub, (ast.Return, ast.Break, ast.Continue)), "PEP 765: Không được đặt return, break hoặc continue bên trong khối finally."`,
      },
      {
        id: 'tc-05-hidden-zero-fund-and-negative-members',
        descriptionVi: 'Kiểm tra ẩn: quỹ 0 VNĐ hợp lệ và kiểm thử trực tiếp hàm chia_quy_thuong với số người âm',
        isHidden: true,
        stdinLines: ['0', '8'],
        expectedStdoutContains: [
          'Hoàn tất kiểm tra quỹ thưởng.\nMỗi thành viên nhận: 0 VNĐ',
        ],
        pythonAssertCode: `fn = ns["chia_quy_thuong"]
assert fn("100000", "-2") == "Lỗi: Dữ liệu không hợp lệ hoặc số người bằng 0!", "Hàm phải bắt lỗi khi số người âm (-2)."`,
      },
    ],
  },
};

export default m09L01ExceptionsHandling;
