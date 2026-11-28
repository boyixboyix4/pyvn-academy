import type { LessonSpec } from '../../../types/lesson';

export const m06L06NameMainGuard: LessonSpec = {
  id: 'm06-l06-name-main-guard',
  moduleId: 'm06-functions-debugging',
  order: 6,
  titleVi: 'Chốt chặn if __name__ == "__main__": trong dự án đa tệp',
  broCodeRef: {
    chapter: 41,
    topic: 'if __name__ == "__main__": in Python',
  },
  estimatedMinutes: 15,
  runtimeRequirements: ['core', 'stdin_sync', 'vfs_memfs'],
  learningObjectives: [
    'Hiểu ý nghĩa của biến đặc biệt __name__: mang giá trị "__main__" khi tệp được chạy trực tiếp, và mang tên tệp khi được import từ tệp khác.',
    'Sử dụng chốt chặn if __name__ == "__main__": để ngăn mã chạy thử hoặc lệnh input() tự động kích hoạt ngoài ý muốn khi import mô-đun.',
    'Thiết kế hàm main() chuẩn công nghiệp trong dự án đa tệp trên MEMFS.',
  ],
  conceptMarkdownVi: `### 1. Biến đặc biệt \`__name__\` hoạt động thế nào?

Khi Python nạp một tệp \`.py\`, nó tự động gán biến ngầm định \`__name__\` theo 2 trường hợp:
- **Chạy trực tiếp tệp đó:** \`__name__\` có giá trị là chuỗi **\`"__main__"\`**.
- **Được \`import\` vào một tệp khác:** \`__name__\` có giá trị là **tên của mô-đun** (ví dụ: \`"chi_so_bmi"\`).

### 2. Vì sao cần chốt chặn \`if __name__ == "__main__":\`?

Trong dự án đa tệp của bài này (trên cây tệp ảo **MEMFS** có \`main.py\` và \`chi_so_bmi.py\`), tệp \`chi_so_bmi.py\` đặt khối chạy thử dưới \`if __name__ == "__main__":\`, nhờ đó khi \`main.py\` gọi \`import chi_so_bmi\`, khối chạy thử của \`chi_so_bmi.py\` hoàn toàn không bị kích hoạt nhầm!

> **Chuẩn công nghiệp:** Đặt toàn bộ mã khởi chạy trực tiếp vào trong hàm \`main()\` và bảo vệ dưới chốt chặn:

\`\`\`python
from chi_so_bmi import tinh_bmi

def main() -> None:
    print("Đang chạy trực tiếp tệp chính!")

if __name__ == "__main__":
    main()
\`\`\``,
  predictQuiz: {
    code: `# Giả sử đoạn mã này nằm trong tệp tien_ich.py
# và tệp main.py vừa chạy lệnh: import tien_ich
print("Nạp mô-đun:", __name__)
if __name__ == "__main__":
    print("Chạy trực tiếp!")`,
    options: [
      'Nạp mô-đun: __main__\nChạy trực tiếp!',
      'Nạp mô-đun: tien_ich',
      'Nạp mô-đun: tien_ich\nChạy trực tiếp!',
      'Chạy trực tiếp!',
    ],
    correctIndex: 1,
    explanationVi:
      'Khi tien_ich.py được import từ main.py, biến __name__ bên trong tien_ich.py mang giá trị "tien_ich" (khác "__main__"). Vì vậy chỉ có dòng ngoài in ra "Nạp mô-đun: tien_ich", còn khối if __name__ == "__main__": được bảo vệ không chạy.',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết điều kiện == "__main__": để bảo vệ điểm khởi chạy chương trình.',
    blocks: [
      'def chao_mung(ten):',
      '    return f"Xin chào, {ten}!"',
      'def main():',
      '    nguoi_dung = input()',
      '    print(chao_mung(nguoi_dung))',
      'if __name__ == "__main__":',
      '    main()',
    ],
    distractors: [],
    fadedBlanks: {
      5: '== "__main__":',
    },
  },
  codingChallenge: {
    promptVi: `Trong không gian tệp ảo **MEMFS** đã có sẵn tệp phụ **\`chi_so_bmi.py\`** (chứa hàm \`phan_loai_bmi(bmi)\` và có chốt chặn \`if __name__ == "__main__":\` riêng).

Tại tệp **\`main.py\`**, hãy hoàn thiện chương trình tính chỉ số sức khỏe **BMI** cho **Phòng Khám Đa Khoa Việt** theo 3 bước:
1. Nhập hàm \`phan_loai_bmi\` từ mô-đun \`chi_so_bmi\` (\`from chi_so_bmi import phan_loai_bmi\`) và định nghĩa hàm **\`tinh_bmi(can_nang, chieu_cao)\`** trả về (\`return\`) \`round(can_nang / (chieu_cao ** 2), 1)\`.
2. Định nghĩa hàm **\`main()\`** không nhận tham số:
   - Đọc cân nặng (kg) \`kg = float(input())\` và chiều cao (m) \`m = float(input())\`.
   - Gọi \`chi_so = tinh_bmi(kg, m)\` và \`danh_gia = phan_loai_bmi(chi_so)\`.
   - Dùng \`f-string\` in ra đúng 2 dòng:
     - Dòng 1: \`Chế độ thực thi: <__name__>\`
     - Dòng 2: \`Chỉ số BMI của bạn: <chi_so> (<danh_gia>)\`
3. Ở cuối tệp \`main.py\`, viết chốt chặn chuẩn **\`if __name__ == "__main__":\`** để gọi hàm \`main()\`.`,
    starterFiles: {
      'main.py': `# Chuẩn hóa điểm khởi chạy chương trình đa tệp với if __name__ == "__main__":
from chi_so_bmi import phan_loai_bmi

# TODO 1: Định nghĩa hàm tinh_bmi(can_nang, chieu_cao) return round(can_nang / (chieu_cao ** 2), 1)

# TODO 2: Định nghĩa hàm main() đọc kg, m và in 2 dòng kết quả kèm phan_loai_bmi(chi_so)

# TODO 3: Viết chốt chặn if __name__ == "__main__": gọi hàm main()
`,
      'chi_so_bmi.py': `"""Mô-đun phân loại chỉ số BMI có chốt chặn __name__ == '__main__'."""


def phan_loai_bmi(bmi: float) -> str:
    if bmi < 18.5:
        return "Thiếu cân"
    if bmi < 23.0:
        return "Bình thường"
    return "Thừa cân"


if __name__ == "__main__":
    print("Đang chạy thử độc lập mô-đun chi_so_bmi...")
`,
    },
    solutionCode: `# Chuẩn hóa điểm khởi chạy chương trình đa tệp với if __name__ == "__main__":
from chi_so_bmi import phan_loai_bmi


def tinh_bmi(can_nang: float, chieu_cao: float) -> float:
    return round(can_nang / (chieu_cao ** 2), 1)


def main() -> None:
    kg = float(input())
    m = float(input())
    chi_so = tinh_bmi(kg, m)
    danh_gia = phan_loai_bmi(chi_so)
    print(f"Chế độ thực thi: {__name__}")
    print(f"Chỉ số BMI của bạn: {chi_so} ({danh_gia})")


if __name__ == "__main__":
    main()
`,
    progressiveHintsVi: [
      'Đặt các lệnh float(input()) và print() vào bên trong thân hàm def main(): thay vì để trôi nổi ở ngoài tệp.',
      'Ở cuối tệp, kiểm tra if __name__ == "__main__": (chú ý có 2 dấu gạch dưới ở mỗi bên của name và main) rồi gọi main() ở dòng thụt lề bên trong.',
      'Khung điền khuyết tham khảo:\nfrom chi_so_bmi import phan_loai_bmi\n\ndef tinh_bmi(can_nang, chieu_cao):\n    return round(can_nang / (chieu_cao ** 2), 1)\n\ndef main():\n    kg = float(input())\n    m = float(input())\n    chi_so = tinh_bmi(kg, m)\n    danh_gia = phan_loai_bmi(chi_so)\n    print(f"Chế độ thực thi: {__name__}")\n    print(f"Chỉ số BMI của bạn: {chi_so} ({danh_gia})")\n\nif __name__ == "...":\n    main()',
    ],
    astRules: {
      mustUseNodes: ['FunctionDef', 'Return', 'If', 'Compare', 'Call', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-standard-bmi-60kg-1m65',
        descriptionVi: 'Chạy trực tiếp (__name__ là __main__) và tính đúng BMI 22.0 (Bình thường) cho 60 kg, 1.65 m',
        isHidden: false,
        stdinLines: ['60', '1.65'],
        expectedStdoutContains: [
          'Chế độ thực thi: __main__',
          'Chỉ số BMI của bạn: 22.0 (Bình thường)',
        ],
        pythonAssertCode: `assert "Đang chạy thử độc lập mô-đun chi_so_bmi" not in stdout, "Mô-đun chi_so_bmi được bảo vệ bởi if __name__ == '__main__' nên không in dòng chạy thử khi import."`,
      },
      {
        id: 'tc-02-bmi-72kg-1m75',
        descriptionVi: 'Tính đúng BMI 23.5 (Thừa cân) cho 72 kg, 1.75 m',
        isHidden: false,
        stdinLines: ['72', '1.75'],
        expectedStdoutContains: [
          'Chế độ thực thi: __main__',
          'Chỉ số BMI của bạn: 23.5 (Thừa cân)',
        ],
      },
      {
        id: 'tc-03-bmi-45kg-1m65-underweight',
        descriptionVi: 'Trường hợp biên thiếu cân (45 kg, 1.65 m -> BMI 16.5 (Thiếu cân))',
        isHidden: false,
        stdinLines: ['45', '1.65'],
        expectedStdoutContains: ['Chỉ số BMI của bạn: 16.5 (Thiếu cân)'],
      },
      {
        id: 'tc-04-import-safety-unit-test',
        descriptionVi: 'Hàm tinh_bmi(can_nang, chieu_cao) và main() được định nghĩa đúng chuẩn',
        isHidden: false,
        stdinLines: ['68', '1.7'],
        expectedStdoutContains: ['Chỉ số BMI của bạn: 23.5 (Thừa cân)'],
        pythonAssertCode: `assert "tinh_bmi" in ns and callable(ns["tinh_bmi"]), "Cần định nghĩa hàm tinh_bmi."
assert "main" in ns and callable(ns["main"]), "Cần định nghĩa hàm main()."
assert ns["tinh_bmi"](64, 1.6) == 25.0, "tinh_bmi(64, 1.6) phải trả về 25.0."`,
      },
      {
        id: 'tc-05-hidden-verify-main-guard-ast',
        descriptionVi: 'Kiểm tra ẩn xác thực cấu trúc AST có chốt chặn if __name__ == "__main__":',
        isHidden: true,
        stdinLines: ['55', '1.62'],
        expectedStdoutContains: ['Chỉ số BMI của bạn: 21.0 (Bình thường)'],
        pythonAssertCode: `tree = ast.parse(user_source)
has_main_guard = any(
    isinstance(node, ast.If)
    and isinstance(node.test, ast.Compare)
    and (
        (isinstance(node.test.left, ast.Name) and node.test.left.id == "__name__")
        or any(isinstance(c, ast.Constant) and c.value == "__main__" for c in node.test.comparators)
    )
    for node in ast.walk(tree)
)
assert has_main_guard, 'Cần có chốt chặn if __name__ == "__main__": ở cuối tệp.'`,
      },
    ],
  },
};

export default m06L06NameMainGuard;
