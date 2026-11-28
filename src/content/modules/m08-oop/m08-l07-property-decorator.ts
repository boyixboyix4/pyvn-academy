import type { LessonSpec } from '../../../types/lesson';

export const m08L07PropertyDecorator: LessonSpec = {
  id: 'm08-l07-property-decorator',
  moduleId: 'm08-oop',
  order: 7,
  titleVi: 'Đóng gói dữ liệu sạch với @property, setter và deleter',
  broCodeRef: {
    chapter: 56,
    topic: '@property decorator (getters and setters) in Python',
  },
  estimatedMinutes: 15,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Sử dụng quy ước dấu gạch dưới đơn self._thuoc_tinh để đánh dấu thuộc tính nội bộ (protected/internal attribute).',
    'Sử dụng @property để tạo Getter cho phép đọc thuộc tính nội bộ hoặc thuộc tính tính toán tự nhiên như biến thường (obj.ten).',
    'Sử dụng @<ten>.setter để kiểm soát giá trị gán và @<ten>.deleter để đặt lại hoặc dọn dẹp thuộc tính khi gọi del obj.ten.',
  ],
  conceptMarkdownVi: `### 1. Vì sao cần Đóng gói (Encapsulation) với \`@property\`?

Nếu để thuộc tính công khai \`sp.gia = -50000\`, bất kỳ ai cũng có thể gán số tiền âm vô lý làm hỏng dữ liệu! Trong Python, ta bảo vệ thuộc tính qua bộ ba chuẩn Pythonic:

1. **Lưu vào thuộc tính nội bộ có dấu \`_\` ở đầu:** \`self._gia = ...\` (quy ước không sửa trực tiếp \`_gia\` từ bên ngoài).
2. **Tạo Getter với \`@property\`:** Cho phép đọc \`sp.gia\` tự nhiên như biến thường (không cần \`()\`).
3. **Tạo Setter với \`@gia.setter\` & Deleter với \`@gia.deleter\`:**
   - \`@gia.setter\` tự động chạy khi gán \`sp.gia = gia_moi\`, giúp chặn dữ liệu sai.
   - \`@gia.deleter\` tự động chạy khi gọi \`del sp.gia\`, giúp đặt lại giá trị an toàn hoặc giải phóng tài nguyên.

\`\`\`python
class DieuHoa:
    def __init__(self, nhiet_do: int) -> None:
        self._nhiet_do = 25
        self.nhiet_do = nhiet_do  # Đi qua @nhiet_do.setter!

    @property
    def nhiet_do(self) -> int:
        return self._nhiet_do

    @nhiet_do.setter
    def nhiet_do(self, muc_moi: int) -> None:
        if 16 <= muc_moi <= 30:
            self._nhiet_do = muc_moi
        else:
            print("Nhiệt độ phải từ 16 đến 30 °C!")

    @nhiet_do.deleter
    def nhiet_do(self) -> None:
        self._nhiet_do = 25  # Đặt lại mặc định khi gọi del dh.nhiet_do
\`\`\``,
  predictQuiz: {
    code: `class HinhVuong:
    def __init__(self, canh: int):
        self.canh = canh

    @property
    def dien_tich(self) -> int:
        return self.canh ** 2

hv = HinhVuong(4)
hv.canh = 5
print(hv.dien_tich)`,
    options: [
      '16',
      '25',
      '<bound method HinhVuong.dien_tich>',
      'TypeError',
    ],
    correctIndex: 1,
    explanationVi:
      'Nhờ @property, hv.dien_tich được truy cập như một thuộc tính nhưng luôn tự động tính lại self.canh ** 2 tại thời điểm truy cập. Khi hv.canh đổi từ 4 sang 5, hv.dien_tich trả về 5 ** 2 = 25.',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết bộ trang trí @gia_ban.setter để chặn việc gán giá bán âm cho sản phẩm.',
    blocks: [
      'class MatHang:',
      '    def __init__(self, gia_ban: int) -> None:',
      '        self._gia_ban = max(0, gia_ban)',
      '    @property',
      '    def gia_ban(self) -> int:',
      '        return self._gia_ban',
      '    @gia_ban.setter',
      '    def gia_ban(self, gia_moi: int) -> None:',
      '        if gia_moi >= 0:',
      '            self._gia_ban = gia_moi',
    ],
    distractors: [],
    fadedBlanks: {
      6: '@gia_ban.setter',
    },
  },
  codingChallenge: {
    promptVi: `Hệ thống điều khiển trạm sạc xe điện của **VinFast V-Green** cần lớp **\`TramSacPin\`** kiểm soát chặt mức giới hạn sạc \`muc_sac\` trong đoạn từ \`0\` đến \`100\` (%) bằng bộ ba \`@property\`, \`@muc_sac.setter\` và \`@muc_sac.deleter\`. Hãy hoàn thiện chương trình theo 3 bước:

1. Định nghĩa lớp **\`TramSacPin\`**:
   - \`__init__(self, ma_tram: str, muc_sac_ban_dau: int) -> None\`:
     - Gán \`self.ma_tram = ma_tram\` và khởi tạo thuộc tính nội bộ \`self._muc_sac = 0\`.
     - Gán \`self.muc_sac = muc_sac_ban_dau\` (để kích hoạt kiểm tra qua setter).
   - Getter gắn **\`@property\`** cho **\`def muc_sac(self) -> int\`**: trả về \`self._muc_sac\`.
   - Setter gắn **\`@muc_sac.setter\`** cho **\`def muc_sac(self, gia_tri: int) -> None\`**:
     - Nếu \`0 <= gia_tri <= 100\`: Cập nhật \`self._muc_sac = gia_tri\`.
     - Ngược lại: In \`Cảnh báo: Mức sạc <gia_tri>% nằm ngoài giới hạn (0-100%)! Giữ nguyên <self._muc_sac>%.\`
   - Deleter gắn **\`@muc_sac.deleter\`** cho **\`def muc_sac(self) -> None\`**:
     - Đặt lại \`self._muc_sac = 0\` (hủy cấu hình sạc về \`0%\` khi gọi \`del tram.muc_sac\`).
2. Đọc mã trạm \`ten_tram = input()\`, mức sạc ban đầu \`sac_1 = int(input())\` và mức sạc điều chỉnh \`sac_2 = int(input())\`.
3. Tạo đối tượng \`tram = TramSacPin(ten_tram, sac_1)\`, sau đó gán \`tram.muc_sac = sac_2\` và in dòng trạng thái cuối:
   \`Trạm <tram.ma_tram> | Mức sạc thiết lập: <tram.muc_sac>%\``,
    starterFiles: {
      'main.py': `# Bảo vệ thuộc tính với @property, @muc_sac.setter và @muc_sac.deleter
# TODO 1: Định nghĩa class TramSacPin với thuộc tính nội bộ _muc_sac,
# @property, @muc_sac.setter và @muc_sac.deleter cho muc_sac

# TODO 2: Đọc ten_tram (str), sac_1 (int), sac_2 (int)

# TODO 3: Tạo tram = TramSacPin(ten_tram, sac_1), gán tram.muc_sac = sac_2 và in kết quả
`,
    },
    solutionCode: `# Bảo vệ thuộc tính với @property, @muc_sac.setter và @muc_sac.deleter
class TramSacPin:
    def __init__(self, ma_tram: str, muc_sac_ban_dau: int) -> None:
        self.ma_tram = ma_tram
        self._muc_sac = 0
        self.muc_sac = muc_sac_ban_dau

    @property
    def muc_sac(self) -> int:
        return self._muc_sac

    @muc_sac.setter
    def muc_sac(self, gia_tri: int) -> None:
        if 0 <= gia_tri <= 100:
            self._muc_sac = gia_tri
        else:
            print(
                f"Cảnh báo: Mức sạc {gia_tri}% nằm ngoài giới hạn (0-100%)! "
                f"Giữ nguyên {self._muc_sac}%."
            )

    @muc_sac.deleter
    def muc_sac(self) -> None:
        self._muc_sac = 0


ten_tram = input()
sac_1 = int(input())
sac_2 = int(input())

tram = TramSacPin(ten_tram, sac_1)
tram.muc_sac = sac_2
print(f"Trạm {tram.ma_tram} | Mức sạc thiết lập: {tram.muc_sac}%")
`,
    progressiveHintsVi: [
      'Trong __init__, hãy khởi tạo self._muc_sac = 0 trước, rồi gán self.muc_sac = muc_sac_ban_dau để tận dụng luôn logic kiểm tra của @muc_sac.setter.',
      'Tên hàm của Getter (@property), Setter (@muc_sac.setter) và Deleter (@muc_sac.deleter) phải giống hệt nhau là def muc_sac(...):, trong khi biến lưu trữ bên trong có dấu gạch dưới self._muc_sac.',
      'Khung điền khuyết tham khảo:\nclass TramSacPin:\n    def __init__(self, ma_tram: str, muc_sac_ban_dau: int) -> None:\n        self.ma_tram = ma_tram\n        self._muc_sac = 0\n        self.muc_sac = muc_sac_ban_dau\n\n    @property\n    def muc_sac(self) -> int:\n        return self._muc_sac\n\n    @muc_sac.setter\n    def muc_sac(self, gia_tri: int) -> None:\n        if 0 <= gia_tri <= 100:\n            self._muc_sac = ...\n        else:\n            print(f"Cảnh báo: Mức sạc {gia_tri}% nằm ngoài giới hạn (0-100%)! Giữ nguyên {self._muc_sac}%.")\n\n    @muc_sac.deleter\n    def muc_sac(self) -> None:\n        self._muc_sac = 0\n\nten_tram = input()\nsac_1 = int(input())\nsac_2 = int(input())\ntram = TramSacPin(ten_tram, sac_1)\ntram.muc_sac = sac_2\nprint(f"Trạm {tram.ma_tram} | Mức sạc thiết lập: {tram.muc_sac}%")',
    ],
    astRules: {
      mustUseNodes: ['ClassDef', 'FunctionDef', 'Return', 'If', 'Assign', 'Call', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-valid-update-80-to-90',
        descriptionVi: 'Khởi tạo mức sạc 80% rồi cập nhật hợp lệ lên 90% (không in cảnh báo)',
        isHidden: false,
        stdinLines: ['VF-HN01', '80', '90'],
        expectedStdoutContains: [
          'Trạm VF-HN01 | Mức sạc thiết lập: 90%',
        ],
        pythonAssertCode: `assert "Cảnh báo:" not in stdout, "Khi cả hai mức sạc đều hợp lệ (80 và 90), không được in cảnh báo."`,
      },
      {
        id: 'tc-02-reject-over-100-percent',
        descriptionVi: 'Khởi tạo 85%, sau đó gán 120% bị @muc_sac.setter chặn và giữ nguyên 85%',
        isHidden: false,
        stdinLines: ['VF-SG02', '85', '120'],
        expectedStdoutContains: [
          'Cảnh báo: Mức sạc 120% nằm ngoài giới hạn (0-100%)! Giữ nguyên 85%.',
          'Trạm VF-SG02 | Mức sạc thiết lập: 85%',
        ],
      },
      {
        id: 'tc-03-reject-negative-percent',
        descriptionVi: 'Trường hợp biên gán mức sạc âm (-15%) bị chặn và giữ nguyên mức 50%',
        isHidden: false,
        stdinLines: ['VF-DN03', '50', '-15'],
        expectedStdoutContains: [
          'Cảnh báo: Mức sạc -15% nằm ngoài giới hạn (0-100%)! Giữ nguyên 50%.',
          'Trạm VF-DN03 | Mức sạc thiết lập: 50%',
        ],
      },
      {
        id: 'tc-04-boundary-0-and-100-plus-deleter',
        descriptionVi: 'Trường hợp biên 0% -> 100% và kiểm tra @muc_sac.deleter đặt lại mức sạc về 0%',
        isHidden: false,
        stdinLines: ['VF-CT04', '0', '100'],
        expectedStdoutContains: [
          'Trạm VF-CT04 | Mức sạc thiết lập: 100%',
        ],
        pythonAssertCode: `cls = ns["TramSacPin"]
t = cls("TEST", 60)
del t.muc_sac
assert t.muc_sac == 0, "Khi gọi del tram.muc_sac, @muc_sac.deleter phải đặt lại _muc_sac về 0."`,
      },
      {
        id: 'tc-05-hidden-invalid-init-then-valid',
        descriptionVi: 'Kiểm tra ẩn: khởi tạo ban đầu sai (-10% -> giữ 0%) rồi cập nhật lên 75% và xác thực @property',
        isHidden: true,
        stdinLines: ['VF-HP05', '-10', '75'],
        expectedStdoutContains: [
          'Cảnh báo: Mức sạc -10% nằm ngoài giới hạn (0-100%)! Giữ nguyên 0%.',
          'Trạm VF-HP05 | Mức sạc thiết lập: 75%',
        ],
        pythonAssertCode: `cls = ns["TramSacPin"]
prop = getattr(cls, "muc_sac", None)
assert isinstance(prop, property) and prop.fset is not None and prop.fdel is not None, "muc_sac phải có đủ @property, @muc_sac.setter và @muc_sac.deleter."`,
      },
    ],
  },
};

export default m08L07PropertyDecorator;
