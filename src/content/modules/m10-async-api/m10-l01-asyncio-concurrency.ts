import type { LessonSpec } from '../../../types/lesson';

export const m10L01AsyncioConcurrency: LessonSpec = {
  id: 'm10-l01-asyncio-concurrency',
  moduleId: 'm10-async-api',
  order: 1,
  titleVi: 'Lập trình Bất đồng bộ với asyncio (async/await, asyncio.gather) & Tư duy Đa tác vụ',
  broCodeRef: {
    chapter: 64,
    topic: 'Multithreading and Asynchronous concurrency (asyncio) in Python',
  },
  estimatedMinutes: 18,
  runtimeRequirements: ['core', 'stdin_sync'],
  learningObjectives: [
    'Phân biệt thực thi Đồng bộ (Synchronous — xếp hàng tuần tự) và Bất đồng bộ (Asynchronous — tận dụng thời gian chờ I/O để làm việc khác).',
    'Khai báo hàm bất đồng bộ với async def và tạm nhường luồng chờ bằng await asyncio.sleep(...).',
    'Chạy đồng thời nhiều tác vụ bằng await asyncio.gather(...) và khởi chạy vòng lặp sự kiện với asyncio.run(...).',
  ],
  conceptMarkdownVi: `### 1. Tư duy Đa tác vụ: Đồng bộ vs Bất đồng bộ (\`asyncio\`)

Hãy tưởng tượng quầy pha chế nhận đơn gồm **Ủ trà (3 giây)** và **Nướng bánh (2 giây)**:
- **Đồng bộ (Tuần tự):** Đứng nhìn bình trà đủ 3 giây rồi mới cho bánh vào lò nướng thêm 2 giây -> Mất **\`3 + 2 = 5\` giây**.
- **Bất đồng bộ (\`asyncio\`):** Trong lúc chờ bình trà ủ (\`await asyncio.sleep(3)\`), nhân viên tranh thủ cho bánh vào lò nướng luôn! Cả hai việc chạy song song và hoàn tất chỉ sau **\`max(3, 2) = 3\` giây**!

Trên môi trường WebAssembly (Pyodide) và các máy chủ hiện đại, **\`asyncio\`** là công cụ chuẩn để chạy hàng trăm tác vụ chờ (gọi API, đọc tệp, hẹn giờ) cùng lúc mà không làm đơ giao diện:

\`\`\`python
import asyncio

async def pha_che(mon: str, giay: int) -> str:
    await asyncio.sleep(giay)  # Nhường CPU cho tác vụ khác trong lúc chờ
    return f"Xong {mon} ({giay}s)"

async def main() -> None:
    # Chạy đồng thời cả 2 tác vụ và gom kết quả theo đúng thứ tự
    kq = await asyncio.gather(pha_che("Trà Đào", 3), pha_che("Bánh Mì", 2))
    print(kq)  # ['Xong Trà Đào (3s)', 'Xong Bánh Mì (2s)']

asyncio.run(main())
\`\`\``,
  predictQuiz: {
    code: `import asyncio

async def tac_vu(ten: str, giay: int) -> str:
    await asyncio.sleep(giay)
    return f"{ten}:{giay}s"

async def main():
    ds = await asyncio.gather(tac_vu("A", 3), tac_vu("B", 1))
    print(ds)

asyncio.run(main())`,
    options: [
      "['B:1s', 'A:3s']",
      "['A:3s', 'B:1s']",
      'A:3s B:1s',
      'TypeError',
    ],
    correctIndex: 1,
    explanationVi:
      'Mặc dù tác vụ B (1 giây) hoàn thành trước tác vụ A (3 giây), hàm asyncio.gather() luôn bảo toàn danh sách kết quả trả về theo đúng thứ tự các đối số truyền vào ban đầu: [\'A:3s\', \'B:1s\'].',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết lời gọi await asyncio.gather(tai_anh("A"), tai_anh("B")) để tải đồng thời 2 bức ảnh.',
    blocks: [
      'import asyncio',
      'async def tai_anh(ten: str) -> str:',
      '    await asyncio.sleep(1)',
      '    return f"Đã tải {ten}"',
      'async def main() -> None:',
      '    kq = await asyncio.gather(tai_anh("A"), tai_anh("B"))',
      '    print(" | ".join(kq))',
      'asyncio.run(main())',
    ],
    distractors: [],
    fadedBlanks: {
      5: 'await asyncio.gather(tai_anh("A"), tai_anh("B"))',
    },
  },
  codingChallenge: {
    promptVi: `Hệ thống điều phối quầy pha chế thông minh của **Phúc Long Coffee & Tea** sử dụng \`asyncio\` để chế biến đồng thời 2 món trong cùng một đơn hàng. Hãy hoàn thiện chương trình theo 3 bước:

1. Nhập \`import asyncio\` và định nghĩa hàm bất đồng bộ **\`async def pha_mon(ten_mon: str, giay_pha: int) -> str\`**:
   - Gọi \`await asyncio.sleep(giay_pha)\`.
   - Trả về chuỗi: \`f"Hoàn tất {ten_mon} ({giay_pha}s)"\`.
2. Định nghĩa hàm bất đồng bộ **\`async def xu_ly_don_hang(mon_1: str, t1: int, mon_2: str, t2: int) -> None\`**:
   - Chạy đồng thời cả 2 món bằng \`ket_qua = await asyncio.gather(pha_mon(mon_1, t1), pha_mon(mon_2, t2))\`.
   - Tính thời gian chạy song song \`tg_song_song = max(t1, t2)\` và thời gian tiết kiệm được \`tiet_kiem = (t1 + t2) - tg_song_song\`.
   - In ra đúng 2 dòng:
     - Dòng 1: \`Kết quả gather: <ket_qua[0]> | <ket_qua[1]>\`
     - Dòng 2: \`Thời gian song song: <tg_song_song>s (Tiết kiệm <tiet_kiem>s so với tuần tự)\`
3. Ở chương trình chính, đọc 4 dòng từ \`input()\`: \`m1 = input().strip()\`, \`t1 = int(input())\`, \`m2 = input().strip()\`, \`t2 = int(input())\` và khởi chạy bằng \`asyncio.run(xu_ly_don_hang(m1, t1, m2, t2))\`.`,
    starterFiles: {
      'main.py': `# Lập trình bất đồng bộ với async/await và asyncio.gather
import asyncio

# TODO 1: Định nghĩa async def pha_mon(ten_mon: str, giay_pha: int) -> str

# TODO 2: Định nghĩa async def xu_ly_don_hang(mon_1: str, t1: int, mon_2: str, t2: int) -> None
# dùng await asyncio.gather(...) và in 2 dòng kết quả

# TODO 3: Đọc m1, t1, m2, t2 và gọi asyncio.run(xu_ly_don_hang(m1, t1, m2, t2))
`,
    },
    solutionCode: `# Lập trình bất đồng bộ với async/await và asyncio.gather
import asyncio


async def pha_mon(ten_mon: str, giay_pha: int) -> str:
    await asyncio.sleep(giay_pha)
    return f"Hoàn tất {ten_mon} ({giay_pha}s)"


async def xu_ly_don_hang(mon_1: str, t1: int, mon_2: str, t2: int) -> None:
    ket_qua = await asyncio.gather(pha_mon(mon_1, t1), pha_mon(mon_2, t2))
    tg_song_song = max(t1, t2)
    tiet_kiem = (t1 + t2) - tg_song_song
    print(f"Kết quả gather: {ket_qua[0]} | {ket_qua[1]}")
    print(
        f"Thời gian song song: {tg_song_song}s "
        f"(Tiết kiệm {tiet_kiem}s so với tuần tự)"
    )


m1 = input().strip()
t1 = int(input())
m2 = input().strip()
t2 = int(input())

asyncio.run(xu_ly_don_hang(m1, t1, m2, t2))
`,
    progressiveHintsVi: [
      'Từ khóa await chỉ được phép đặt bên trong hàm được khai báo bằng async def. Trong pha_mon, hãy viết await asyncio.sleep(giay_pha).',
      'Hàm await asyncio.gather(pha_mon(mon_1, t1), pha_mon(mon_2, t2)) trả về một danh sách gồm 2 phần tử ket_qua[0] và ket_qua[1].',
      'Khung điền khuyết tham khảo:\nimport asyncio\n\nasync def pha_mon(ten_mon: str, giay_pha: int) -> str:\n    await asyncio.sleep(giay_pha)\n    return f"Hoàn tất {ten_mon} ({giay_pha}s)"\n\nasync def xu_ly_don_hang(mon_1: str, t1: int, mon_2: str, t2: int) -> None:\n    ket_qua = await asyncio.gather(pha_mon(mon_1, t1), pha_mon(mon_2, t2))\n    tg_song_song = max(t1, t2)\n    tiet_kiem = (t1 + t2) - tg_song_song\n    print(f"Kết quả gather: {ket_qua[0]} | {ket_qua[1]}")\n    print(f"Thời gian song song: {tg_song_song}s (Tiết kiệm {...}s so với tuần tự)")\n\nm1 = input().strip()\nt1 = int(input())\nm2 = input().strip()\nt2 = int(input())\nasyncio.run(xu_ly_don_hang(m1, t1, m2, t2))',
    ],
    astRules: {
      mustUseNodes: ['AsyncFunctionDef', 'Await', 'Return', 'Assign', 'Call', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-concurrent-tea-and-cake',
        descriptionVi: 'Chạy đồng thời Trà Ô Long (4s) và Bánh Tiramisu (3s) -> Song song 4s, tiết kiệm 3s',
        isHidden: false,
        stdinLines: ['Trà Ô Long Sữa', '4', 'Bánh Tiramisu', '3'],
        expectedStdoutContains: [
          'Kết quả gather: Hoàn tất Trà Ô Long Sữa (4s) | Hoàn tất Bánh Tiramisu (3s)',
          'Thời gian song song: 4s (Tiết kiệm 3s so với tuần tự)',
        ],
      },
      {
        id: 'tc-02-second-task-longer',
        descriptionVi: 'Món thứ hai lâu hơn món thứ nhất (Trà Vải 2s, Đá Xay Matcha 5s) -> gather vẫn giữ đúng thứ tự',
        isHidden: false,
        stdinLines: ['Trà Vải Lài', '2', 'Đá Xay Matcha', '5'],
        expectedStdoutContains: [
          'Kết quả gather: Hoàn tất Trà Vải Lài (2s) | Hoàn tất Đá Xay Matcha (5s)',
          'Thời gian song song: 5s (Tiết kiệm 2s so với tuần tự)',
        ],
      },
      {
        id: 'tc-03-equal-duration-tasks',
        descriptionVi: 'Hai món có cùng thời gian pha chế 3s -> Song song 3s, tiết kiệm 3s',
        isHidden: false,
        stdinLines: ['Cà Phê Sữa', '3', 'Hồng Trà Đào', '3'],
        expectedStdoutContains: [
          'Kết quả gather: Hoàn tất Cà Phê Sữa (3s) | Hoàn tất Hồng Trà Đào (3s)',
          'Thời gian song song: 3s (Tiết kiệm 3s so với tuần tự)',
        ],
      },
      {
        id: 'tc-04-verify-coroutine-function',
        descriptionVi: 'Kiểm thử trực tiếp hàm coroutine pha_mon bằng asyncio.run()',
        isHidden: false,
        stdinLines: ['Nước Ép Cam', '1', 'Bánh Sừng Bò', '2'],
        expectedStdoutContains: [
          'Thời gian song song: 2s (Tiết kiệm 1s so với tuần tự)',
        ],
        pythonAssertCode: `import asyncio, inspect
assert inspect.iscoroutinefunction(ns["pha_mon"]), "Hàm pha_mon phải được khai báo bằng từ khóa async def."
kq = asyncio.run(ns["pha_mon"]("Trà Sen", 2))
assert kq == "Hoàn tất Trà Sen (2s)", f"Kết quả trả về của pha_mon chưa đúng: {kq}"`,
      },
      {
        id: 'tc-05-hidden-zero-second-instant-item',
        descriptionVi: 'Kiểm tra ẩn với một món có sẵn ngay (0s) và một món pha 4s',
        isHidden: true,
        stdinLines: ['Nước Suối Đóng Chai', '0', 'Phin Sữa Đá', '4'],
        expectedStdoutContains: [
          'Kết quả gather: Hoàn tất Nước Suối Đóng Chai (0s) | Hoàn tất Phin Sữa Đá (4s)',
          'Thời gian song song: 4s (Tiết kiệm 0s so với tuần tự)',
        ],
      },
    ],
  },
};

export default m10L01AsyncioConcurrency;
