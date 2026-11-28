import type { LessonSpec } from '../../../types/lesson';

export const m08P17RpgLibrarySystem: LessonSpec = {
  id: 'm08-p17-rpg-library-system',
  moduleId: 'm08-oop',
  order: 10,
  titleVi: 'Dự án P17: Hệ thống Quản lý Nhân vật RPG (Kế thừa, super(), @property & __str__)',
  broCodeRef: {
    chapter: 57,
    topic: 'OOP RPG character hierarchy project',
  },
  estimatedMinutes: 30,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Tổng hợp 4 trụ cột OOP trong một dự án hoàn chỉnh: Đóng gói (@property giới hạn máu HP >= 0), Kế thừa (super()), Đa hình (tinh_sat_thuong / tan_cong) và Magic Method (__str__).',
    'Thiết kế lớp cha NhanVat và 2 lớp con ChienBinh, PhapSu có công thức sát thương đa hình khác nhau.',
    'Mô phỏng lượt giao tranh giữa các đối tượng nhân vật.',
  ],
  conceptMarkdownVi: `### Dự án thực chiến P17: Hệ thống Quản Lý Nhân Vật RPG (Tổng hợp 4 Trụ cột OOP)

Dự án cuối của Học phần M8 kết hợp trọn vẹn 4 trụ cột của Lập trình Hướng đối tượng:

1. **Đóng gói (\`@property\` cho \`hp\`):**
   Máu (\`hp\`) của nhân vật không bao giờ được nhỏ hơn \`0\`. Khi nhận sát thương, Setter \`@hp.setter\` tự động kẹp \`self._hp = max(0, gia_tri)\`.
2. **Kế thừa (\`super()\`):**
   Cả \`ChienBinh\` và \`PhapSu\` đều kế thừa \`ten\`, \`hp\`, \`suc_manh\` từ lớp cha \`NhanVat\`.
3. **Đa hình (\`tinh_sat_thuong()\`):**
   - \`ChienBinh\` cộng thêm sát thương vật lý \`vu_khi_cong\`.
   - \`PhapSu\` nhân đôi sát thương phép thuật \`suc_manh * 2\`.
4. **Magic Method (\`__str__\`):**
   Tự động hiển thị thanh trạng thái nhân vật khi gọi \`print(nhan_vat)\`.`,
  predictQuiz: {
    code: `class NhanVat:
    def __init__(self, hp: int):
        self._hp = max(0, hp)

    @property
    def hp(self) -> int:
        return self._hp

    @hp.setter
    def hp(self, val: int) -> None:
        self._hp = max(0, val)

nv = NhanVat(50)
nv.hp -= 80
print(nv.hp)`,
    options: [
      '-30',
      '0',
      '50',
      'ValueError',
    ],
    correctIndex: 1,
    explanationVi:
      'Dòng nv.hp -= 80 lấy 50 - 80 = -30 rồi truyền -30 vào @hp.setter. Bên trong setter, hàm max(0, -30) kẹp giá trị tối thiểu ở mức 0 nên nv.hp bằng 0 (không bị máu âm).',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết lời gọi muc_tieu.hp -= sat_thuong để thực hiện đòn tấn công giữa hai đối tượng RPG.',
    blocks: [
      '    def tan_cong(self, muc_tieu: "NhanVat") -> int:',
      '        sat_thuong = self.tinh_sat_thuong()',
      '        muc_tieu.hp -= sat_thuong',
      '        return sat_thuong',
    ],
    distractors: [],
    fadedBlanks: {
      2: 'muc_tieu.hp -= sat_thuong',
    },
  },
  codingChallenge: {
    promptVi: `Hãy xây dựng **Dự án P17: Hệ thống Quản lý Nhân vật RPG — Sơn Tinh & Thủy Tinh** tổng hợp toàn bộ kiến thức OOP theo 4 mốc tuần tự (Milestones) sau:

### Milestone 1: Lớp cha \`NhanVat\` với \`@property\` bảo vệ máu \`hp >= 0\` và \`__str__\`
- \`__init__(self, ten: str, hp: int, suc_manh: int) -> None\`:
  - Gán \`self.ten = ten\`, \`self._hp = max(0, hp)\` và \`self.suc_manh = suc_manh\`.
- Cài đặt \`@property def hp(self) -> int\` trả về \`self._hp\` và \`@hp.setter def hp(self, gia_tri: int) -> None\` gán \`self._hp = max(0, gia_tri)\`.
- Phương thức \`tinh_sat_thuong(self) -> int\`: \`return self.suc_manh\`.
- Phương thức \`tan_cong(self, muc_tieu: "NhanVat") -> int\`:
  - Tính \`st = self.tinh_sat_thuong()\`, trừ máu đối phương \`muc_tieu.hp -= st\` và \`return st\`.
- Phương thức \`__str__(self) -> str\`:
  \`return f"[{self.ten}] HP: {self.hp} | Sát thương: {self.tinh_sat_thuong()}"\`

### Milestone 2: Lớp con \`ChienBinh(NhanVat)\` dùng \`super()\`
- \`__init__(self, ten: str, hp: int, suc_manh: int, vu_khi_cong: int) -> None\`:
  - Gọi \`super().__init__(ten, hp, suc_manh)\` và gán \`self.vu_khi_cong = vu_khi_cong\`.
- Ghi đè \`tinh_sat_thuong(self) -> int\`: \`return self.suc_manh + self.vu_khi_cong\`.

### Milestone 3: Lớp con \`PhapSu(NhanVat)\` đa hình
- \`__init__(self, ten: str, hp: int, suc_manh: int) -> None\`:
  - Gọi \`super().__init__(ten, hp, suc_manh)\`.
- Ghi đè \`tinh_sat_thuong(self) -> int\`: \`return self.suc_manh * 2\` (sát thương phép nhân đôi).

### Milestone 4: Mô phỏng hiệp đấu
- Đọc 3 số nguyên từ \`input()\`: \`hp_cb = int(input())\`, \`sm_cb = int(input())\`, \`hp_ps = int(input())\`.
- Khởi tạo \`cb = ChienBinh("Sơn Tinh", hp_cb, sm_cb, 15)\` và \`ps = PhapSu("Thủy Tinh", hp_ps, 20)\`.
- Lượt 1: \`cb\` tấn công \`ps\` (\`st_1 = cb.tan_cong(ps)\`).
- Lượt 2: Nếu \`ps.hp > 0\`, \`ps\` phản công lại \`cb\` (\`st_2 = ps.tan_cong(cb)\`), ngược lại \`st_2 = 0\`.
- In ra đúng 3 dòng:
  - Dòng 1: \`Hiệp đấu: Sơn Tinh gây <st_1> ST | Thủy Tinh phản công <st_2> ST\`
  - Dòng 2: \`print(cb)\`
  - Dòng 3: \`print(ps)\``,
    starterFiles: {
      'main.py': `# Dự án P17: Hệ thống Quản lý Nhân vật RPG (Kế thừa, Đa hình, @property, __str__)
class NhanVat:
    def __init__(self, ten: str, hp: int, suc_manh: int) -> None:
        # TODO Milestone 1: Gán self.ten, self._hp = max(0, hp), self.suc_manh
        pass

    # TODO Milestone 1: Cài đặt @property cho hp, tinh_sat_thuong, tan_cong và __str__


# TODO Milestone 2: Định nghĩa class ChienBinh(NhanVat) có thêm vu_khi_cong

# TODO Milestone 3: Định nghĩa class PhapSu(NhanVat) có tinh_sat_thuong trả về suc_manh * 2

# TODO Milestone 4: Đọc hp_cb, sm_cb, hp_ps, mô phỏng hiệp đấu và in 3 dòng kết quả
`,
    },
    solutionCode: `# Dự án P17: Hệ thống Quản lý Nhân vật RPG (Kế thừa, Đa hình, @property, __str__)
class NhanVat:
    def __init__(self, ten: str, hp: int, suc_manh: int) -> None:
        self.ten = ten
        self._hp = max(0, hp)
        self.suc_manh = suc_manh

    @property
    def hp(self) -> int:
        return self._hp

    @hp.setter
    def hp(self, gia_tri: int) -> None:
        self._hp = max(0, gia_tri)

    def tinh_sat_thuong(self) -> int:
        return self.suc_manh

    def tan_cong(self, muc_tieu: "NhanVat") -> int:
        st = self.tinh_sat_thuong()
        muc_tieu.hp -= st
        return st

    def __str__(self) -> str:
        return (
            f"[{self.ten}] HP: {self.hp} "
            f"| Sát thương: {self.tinh_sat_thuong()}"
        )


class ChienBinh(NhanVat):
    def __init__(
        self, ten: str, hp: int, suc_manh: int, vu_khi_cong: int
    ) -> None:
        super().__init__(ten, hp, suc_manh)
        self.vu_khi_cong = vu_khi_cong

    def tinh_sat_thuong(self) -> int:
        return self.suc_manh + self.vu_khi_cong


class PhapSu(NhanVat):
    def __init__(self, ten: str, hp: int, suc_manh: int) -> None:
        super().__init__(ten, hp, suc_manh)

    def tinh_sat_thuong(self) -> int:
        return self.suc_manh * 2


hp_cb = int(input())
sm_cb = int(input())
hp_ps = int(input())

cb = ChienBinh("Sơn Tinh", hp_cb, sm_cb, 15)
ps = PhapSu("Thủy Tinh", hp_ps, 20)

st_1 = cb.tan_cong(ps)
st_2 = ps.tan_cong(cb) if ps.hp > 0 else 0

print(f"Hiệp đấu: Sơn Tinh gây {st_1} ST | Thủy Tinh phản công {st_2} ST")
print(cb)
print(ps)
`,
    progressiveHintsVi: [
      'Nhờ phương thức tan_cong(self, muc_tieu) ở lớp cha NhanVat gọi self.tinh_sat_thuong(), cả hai lớp con ChienBinh và PhapSu chỉ cần ghi đè tinh_sat_thuong(self) mà không cần viết lại tan_cong!',
      'Khi mục tiêu bị trừ máu vượt quá HP hiện có, nhờ @hp.setter dùng max(0, gia_tri) nên muc_tieu.hp sẽ tự động dừng ở mức 0 (không bao giờ âm).',
      'Khung điền khuyết tham khảo:\nclass NhanVat:\n    def __init__(self, ten: str, hp: int, suc_manh: int) -> None:\n        self.ten = ten\n        self._hp = max(0, hp)\n        self.suc_manh = suc_manh\n\n    @property\n    def hp(self) -> int:\n        return self._hp\n\n    @hp.setter\n    def hp(self, gia_tri: int) -> None:\n        self._hp = max(0, gia_tri)\n\n    def tinh_sat_thuong(self) -> int:\n        return self.suc_manh\n\n    def tan_cong(self, muc_tieu: "NhanVat") -> int:\n        st = self.tinh_sat_thuong()\n        muc_tieu.hp -= st\n        return st\n\n    def __str__(self) -> str:\n        return f"[{self.ten}] HP: {self.hp} | Sát thương: {self.tinh_sat_thuong()}"\n...',
    ],
    astRules: {
      mustUseNodes: ['ClassDef', 'FunctionDef', 'Return', 'Assign', 'Call', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-milestone1-base-class-and-property',
        descriptionVi: 'Milestone 1: Khởi tạo NhanVat kiểm tra @property hp kẹp >= 0, tan_cong() và __str__()',
        isHidden: false,
        stdinLines: ['120', '25', '100'],
        expectedStdoutContains: [
          'Hiệp đấu: Sơn Tinh gây 40 ST | Thủy Tinh phản công 40 ST',
          '[Sơn Tinh] HP: 80 | Sát thương: 40',
          '[Thủy Tinh] HP: 60 | Sát thương: 40',
        ],
        pythonAssertCode: `nv_cls = ns["NhanVat"]
assert isinstance(getattr(nv_cls, "hp", None), property), "Milestone 1: Thuộc tính hp của NhanVat phải dùng @property."
nv = nv_cls("Lính Canh", 50, 12)
nv.hp = -99
assert nv.hp == 0 and str(nv) == "[Lính Canh] HP: 0 | Sát thương: 12", "Milestone 1: @hp.setter phải kẹp hp >= 0 và __str__ phải trả về đúng định dạng."`,
      },
      {
        id: 'tc-02-milestone2-warrior-subclass-super',
        descriptionVi: 'Milestone 2: Khởi tạo ChienBinh kiểm tra kế thừa super() và công thức tinh_sat_thuong()',
        isHidden: false,
        stdinLines: ['100', '30', '30'],
        expectedStdoutContains: [
          'Hiệp đấu: Sơn Tinh gây 45 ST | Thủy Tinh phản công 0 ST',
          '[Sơn Tinh] HP: 100 | Sát thương: 45',
          '[Thủy Tinh] HP: 0 | Sát thương: 40',
        ],
        pythonAssertCode: `nv_cls, cb_cls = ns["NhanVat"], ns["ChienBinh"]
assert issubclass(cb_cls, nv_cls), "Milestone 2: ChienBinh phải kế thừa từ lớp cha NhanVat."
cb_test = cb_cls("Thánh Gióng", 200, 40, 25)
assert cb_test.tinh_sat_thuong() == 65 and str(cb_test) == "[Thánh Gióng] HP: 200 | Sát thương: 65", "Milestone 2: ChienBinh.tinh_sat_thuong() phải bằng suc_manh + vu_khi_cong."`,
      },
      {
        id: 'tc-03-milestone3-mage-subclass-polymorphism',
        descriptionVi: 'Milestone 3: Khởi tạo PhapSu kiểm tra đa hình tinh_sat_thuong() nhân đôi và tan_cong()',
        isHidden: false,
        stdinLines: ['35', '20', '40'],
        expectedStdoutContains: [
          'Hiệp đấu: Sơn Tinh gây 35 ST | Thủy Tinh phản công 40 ST',
          '[Sơn Tinh] HP: 0 | Sát thương: 35',
          '[Thủy Tinh] HP: 5 | Sát thương: 40',
        ],
        pythonAssertCode: `nv_cls, ps_cls = ns["NhanVat"], ns["PhapSu"]
assert issubclass(ps_cls, nv_cls), "Milestone 3: PhapSu phải kế thừa từ lớp cha NhanVat."
ps_test = ps_cls("Chử Đồng Tử", 90, 18)
muc_tieu = nv_cls("Quái Vật", 50, 5)
st = ps_test.tan_cong(muc_tieu)
assert st == 36 and muc_tieu.hp == 14, "Milestone 3: PhapSu.tan_cong() phải gây suc_manh * 2 sát thương và trừ đúng máu mục tiêu."`,
      },
      {
        id: 'tc-04-milestone4-duel-simulation',
        descriptionVi: 'Milestone 4: Mô phỏng hiệp đấu hoàn chỉnh giữa ChienBinh và PhapSu',
        isHidden: false,
        stdinLines: ['150', '35', '90'],
        expectedStdoutContains: [
          'Hiệp đấu: Sơn Tinh gây 50 ST | Thủy Tinh phản công 40 ST',
          '[Sơn Tinh] HP: 110 | Sát thương: 50',
          '[Thủy Tinh] HP: 40 | Sát thương: 40',
        ],
        pythonAssertCode: `cb_cls, ps_cls = ns["ChienBinh"], ns["PhapSu"]
c = cb_cls("A", 100, 20, 10)
p = ps_cls("B", 25, 15)
assert c.tan_cong(p) == 30 and p.hp == 0, "Milestone 4: Khi ChienBinh gây 30 ST lên PhapSu có 25 HP, máu của PhapSu phải dừng ở 0."`,
      },
      {
        id: 'tc-05-hidden-exact-zero-hp-no-counter',
        descriptionVi: 'Kiểm tra ẩn biên sát thương vừa khít bằng máu Thủy Tinh (50 - 50 = 0 HP -> phản công 0 ST)',
        isHidden: true,
        stdinLines: ['90', '35', '50'],
        expectedStdoutContains: [
          'Hiệp đấu: Sơn Tinh gây 50 ST | Thủy Tinh phản công 0 ST',
          '[Sơn Tinh] HP: 90 | Sát thương: 50',
          '[Thủy Tinh] HP: 0 | Sát thương: 40',
        ],
        pythonAssertCode: `nv_cls = ns["NhanVat"]
n_am = nv_cls("Test", -20, 10)
assert n_am.hp == 0, "Khởi tạo NhanVat với hp âm phải tự động kẹp về 0."`,
      },
    ],
  },
};

export default m08P17RpgLibrarySystem;
