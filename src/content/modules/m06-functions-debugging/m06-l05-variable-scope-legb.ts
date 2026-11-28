import type { LessonSpec } from '../../../types/lesson';

export const m06L05VariableScopeLegb: LessonSpec = {
  id: 'm06-l05-variable-scope-legb',
  moduleId: 'm06-functions-debugging',
  order: 5,
  titleVi: 'Phạm vi biến & Quy tắc tìm kiếm LEGB (Local, Enclosing, Global, Built-in)',
  broCodeRef: {
    chapter: 40,
    topic: 'Variable scope and LEGB resolution order',
  },
  estimatedMinutes: 15,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Hiểu quy tắc tra cứu tên biến 4 tầng LEGB: Local (Cục bộ) -> Enclosing (Hàm bao) -> Global (Toàn cục) -> Built-in (Dựng sẵn).',
    'Hiểu tính cô lập của biến cục bộ (Local): biến tạo bên trong hàm không ảnh hưởng đến biến trùng tên ở ngoài hàm.',
    'Ưu tiên truyền tham số và nhận kết quả qua return thay vì lạm dụng từ khóa global.',
  ],
  conceptMarkdownVi: `### 1. Quy tắc 4 tầng phạm vi biến: \`L → E → G → B\`

Khi bạn nhắc đến một tên biến, Python tìm kiếm tuần tự từ trong ra ngoài theo quy tắc **LEGB**:
1. **\`L\` — Local (Cục bộ):** Biến hoặc tham số được khai báo **ngay bên trong hàm hiện tại**. Khi hàm kết thúc, biến Local bị hủy khỏi bộ nhớ.
2. **\`E\` — Enclosing (Hàm bao ngoài):** Biến của hàm cha khi có hàm lồng bên trong hàm.
3. **\`G\` — Global (Toàn cục):** Biến khai báo ở cấp ngoài cùng của tệp \`.py\` (nên dùng cho các **hằng số viết HOA** như \`TY_GIA_USD = 25000\`).
4. **\`B\` — Built-in (Dựng sẵn):** Các tên có sẵn của Python như \`print\`, \`len\`, \`sum\`, \`int\` *(tuyệt đối không đặt tên biến là \`sum = 10\` hay \`list = []\` làm che khuất hàm dựng sẵn!)*.

\`\`\`python
PHI_CO_DINH = 10000  # Global (G)

def tinh_gia(don_gia: int) -> int:
    phu_thu = 5000   # Local (L) - chỉ tồn tại trong hàm
    return don_gia + phu_thu + PHI_CO_DINH
\`\`\``,
  predictQuiz: {
    code: `diem = 10

def cap_nhat():
    diem = 25
    print("Trong hàm:", diem)

cap_nhat()
print("Ngoài hàm:", diem)`,
    options: [
      'Trong hàm: 25\nNgoài hàm: 25',
      'Trong hàm: 25\nNgoài hàm: 10',
      'Trong hàm: 10\nNgoài hàm: 10',
      'NameError',
    ],
    correctIndex: 1,
    explanationVi:
      'Dòng diem = 25 bên trong hàm cap_nhat() tạo ra một biến cục bộ (Local) mới tên là diem chỉ sống trong hàm đó. Biến toàn cục (Global) diem = 10 ở bên ngoài hoàn toàn không bị thay đổi.',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết hằng số toàn cục TY_GIA_USD để hàm quy đổi ngoại tệ sử dụng phạm vi Local và Global chuẩn PEP 8.',
    blocks: [
      'TY_GIA_USD = 25400',
      'def doi_sang_vnd(so_usd, phi_dich_vu):',
      '    tien_quy_doi = so_usd * TY_GIA_USD',
      '    return tien_quy_doi - phi_dich_vu',
      'usd = int(input())',
      'print(f"Thực nhận: {doi_sang_vnd(usd, 50000):,} VNĐ")',
    ],
    distractors: [],
    fadedBlanks: {
      2: '* TY_GIA_USD',
    },
  },
  codingChallenge: {
    promptVi: `Hệ thống tính điểm xét tuyển của **Trường Đại Học Bách Khoa** có một hằng số điểm cộng vùng ưu tiên toàn cục (Global):
\`DIEM_UU_TIEN_MAC_DINH = 1.5\`

Hãy viết chương trình minh họa rõ sự tách biệt giữa phạm vi **Local** và **Global** theo 3 bước:
1. Giữ nguyên hằng số toàn cục \`DIEM_UU_TIEN_MAC_DINH = 1.5\` ở đầu tệp.
2. Định nghĩa hàm **\`tinh_diem_xet_tuyen(toan, van, anh)\`**:
   - Tạo biến cục bộ (Local) \`diem_uu_tien = 0.5\` nếu \`toan + van + anh >= 24.0\`, ngược lại \`diem_uu_tien = DIEM_UU_TIEN_MAC_DINH\`.
   - Tính biến cục bộ \`tong_diem = round(toan + van + anh + diem_uu_tien, 2)\`.
   - Dùng **\`return\`** trả về \`tong_diem\`.
3. Ở ngoài hàm, đọc 3 điểm số thực \`d_toan = float(input())\`, \`d_van = float(input())\`, \`d_anh = float(input())\` và in ra đúng 2 dòng:
   - Dòng 1: \`Tổng điểm xét tuyển: <tinh_diem_xet_tuyen(d_toan, d_van, d_anh)>\`
   - Dòng 2: \`Hằng số ưu tiên toàn cục vẫn là: <DIEM_UU_TIEN_MAC_DINH>\``,
    starterFiles: {
      'main.py': `# Minh họa phạm vi biến LEGB trong xét tuyển đại học
DIEM_UU_TIEN_MAC_DINH = 1.5

# TODO 1: Định nghĩa hàm tinh_diem_xet_tuyen(toan, van, anh)
# Dùng biến cục bộ diem_uu_tien (0.5 nếu tổng 3 môn >= 24.0, ngược lại dùng DIEM_UU_TIEN_MAC_DINH)

# TODO 2: Đọc d_toan, d_van, d_anh (float) từ input()

# TODO 3: In 2 dòng kết quả theo định dạng đề bài
`,
    },
    solutionCode: `# Minh họa phạm vi biến LEGB trong xét tuyển đại học
DIEM_UU_TIEN_MAC_DINH = 1.5


def tinh_diem_xet_tuyen(toan: float, van: float, anh: float) -> float:
    tong_ba_mon = toan + van + anh
    diem_uu_tien = 0.5 if tong_ba_mon >= 24.0 else DIEM_UU_TIEN_MAC_DINH
    tong_diem = round(tong_ba_mon + diem_uu_tien, 2)
    return tong_diem


d_toan = float(input())
d_van = float(input())
d_anh = float(input())

print(f"Tổng điểm xét tuyển: {tinh_diem_xet_tuyen(d_toan, d_van, d_anh)}")
print(f"Hằng số ưu tiên toàn cục vẫn là: {DIEM_UU_TIEN_MAC_DINH}")
`,
    progressiveHintsVi: [
      'Bên trong hàm tinh_diem_xet_tuyen, bạn có thể đọc trực tiếp hằng số toàn cục DIEM_UU_TIEN_MAC_DINH theo quy tắc LEGB mà không cần từ khóa global.',
      'Nếu toan + van + anh >= 24.0 thì cộng thêm 0.5 điểm ưu tiên; nếu nhỏ hơn 24.0 thì cộng DIEM_UU_TIEN_MAC_DINH (1.5). Nhớ làm tròn round(..., 2) trước khi return.',
      'Khung điền khuyết tham khảo:\nDIEM_UU_TIEN_MAC_DINH = 1.5\n\ndef tinh_diem_xet_tuyen(toan, van, anh):\n    tong_ba_mon = toan + van + anh\n    diem_uu_tien = 0.5 if tong_ba_mon >= 24.0 else ...\n    return round(tong_ba_mon + diem_uu_tien, 2)\n\nd_toan = float(input())\nd_van = float(input())\nd_anh = float(input())\n\nprint(f"Tổng điểm xét tuyển: {tinh_diem_xet_tuyen(d_toan, d_van, d_anh)}")\nprint(f"Hằng số ưu tiên toàn cục vẫn là: {DIEM_UU_TIEN_MAC_DINH}")',
    ],
    astRules: {
      mustUseNodes: ['FunctionDef', 'Return', 'Assign', 'Call', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-below-24-gets-default-global-bonus',
        descriptionVi: 'Tổng 3 môn 21.0 (< 24.0) được cộng hằng số toàn cục 1.5 -> Tổng điểm 22.5',
        isHidden: false,
        stdinLines: ['7.0', '7.0', '7.0'],
        expectedStdoutContains: [
          'Tổng điểm xét tuyển: 22.5',
          'Hằng số ưu tiên toàn cục vẫn là: 1.5',
        ],
      },
      {
        id: 'tc-02-boundary-24-gets-local-bonus',
        descriptionVi: 'Trường hợp biên tổng 3 môn đúng 24.0 chỉ cộng biến cục bộ 0.5 -> Tổng điểm 24.5, hằng số toàn cục vẫn là 1.5',
        isHidden: false,
        stdinLines: ['8.0', '8.0', '8.0'],
        expectedStdoutContains: [
          'Tổng điểm xét tuyển: 24.5',
          'Hằng số ưu tiên toàn cục vẫn là: 1.5',
        ],
      },
      {
        id: 'tc-03-high-score-27',
        descriptionVi: 'Tổng 3 môn 27.25 (>= 24.0) cộng 0.5 -> Tổng điểm 27.75',
        isHidden: false,
        stdinLines: ['9.5', '8.75', '9.0'],
        expectedStdoutContains: [
          'Tổng điểm xét tuyển: 27.75',
          'Hằng số ưu tiên toàn cục vẫn là: 1.5',
        ],
      },
      {
        id: 'tc-04-local-isolation-check',
        descriptionVi: 'Kiểm tra biến cục bộ diem_uu_tien không bị rò rỉ ra phạm vi toàn cục (Global)',
        isHidden: false,
        stdinLines: ['6.5', '7.0', '6.5'],
        expectedStdoutContains: [
          'Tổng điểm xét tuyển: 21.5',
          'Hằng số ưu tiên toàn cục vẫn là: 1.5',
        ],
        pythonAssertCode: `assert "DIEM_UU_TIEN_MAC_DINH" in ns and ns["DIEM_UU_TIEN_MAC_DINH"] == 1.5, "Hằng số toàn cục DIEM_UU_TIEN_MAC_DINH phải giữ nguyên giá trị 1.5."`,
      },
      {
        id: 'tc-05-hidden-no-global-keyword-ast',
        descriptionVi: 'Kiểm tra ẩn xác thực không lạm dụng từ khóa global trong hàm',
        isHidden: true,
        stdinLines: ['8.5', '8.0', '8.5'],
        expectedStdoutContains: ['Tổng điểm xét tuyển: 25.5'],
        pythonAssertCode: `tree = ast.parse(user_source)
has_global_stmt = any(isinstance(node, ast.Global) for node in ast.walk(tree))
assert not has_global_stmt, "Không nên dùng từ khóa global để sửa hằng số toàn cục trong bài này."`,
      },
    ],
  },
};

export default m06L05VariableScopeLegb;
