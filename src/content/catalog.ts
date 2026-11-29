// Auto-generated lightweight metadata catalog for instant Outline, Search & Dashboard

export interface LessonMeta {
  id: string;
  moduleId: string;
  order: number;
  titleVi: string;
  type: 'lesson' | 'project';
  estimatedMinutes: number;
  tags: string[];
}

export interface ModuleMeta {
  id: string;
  titleVi: string;
  lessons: LessonMeta[];
}

export const CURRICULUM_META_MODULES: ModuleMeta[] = [
  {
    "id": "m01-basics",
    "titleVi": "M1. Nhập môn & Khởi chạy",
    "lessons": [
      {
        "id": "m01-l01-intro-print",
        "moduleId": "m01-basics",
        "order": 1,
        "titleVi": "Giới thiệu Python & lệnh print()",
        "type": "lesson",
        "estimatedMinutes": 10,
        "tags": [
          "m01-basics",
          "bai-hoc",
          "core"
        ]
      },
      {
        "id": "m01-l02-variables-types",
        "moduleId": "m01-basics",
        "order": 2,
        "titleVi": "Biến & 4 kiểu dữ liệu lõi (str, int, float, bool)",
        "type": "lesson",
        "estimatedMinutes": 12,
        "tags": [
          "m01-basics",
          "bai-hoc",
          "core"
        ]
      },
      {
        "id": "m01-l03-type-casting",
        "moduleId": "m01-basics",
        "order": 3,
        "titleVi": "Ép kiểu dữ liệu (Type Casting) & nhận diện lỗi ValueError",
        "type": "lesson",
        "estimatedMinutes": 12,
        "tags": [
          "m01-basics",
          "bai-hoc",
          "core"
        ]
      },
      {
        "id": "m01-l04-input-fstrings",
        "moduleId": "m01-basics",
        "order": 4,
        "titleVi": "Nhập xuất với input() & Chuỗi định dạng f-string (PEP 701)",
        "type": "lesson",
        "estimatedMinutes": 15,
        "tags": [
          "m01-basics",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m01-l05-math-arithmetic",
        "moduleId": "m01-basics",
        "order": 5,
        "titleVi": "Toán học & Thư viện math",
        "type": "lesson",
        "estimatedMinutes": 15,
        "tags": [
          "m01-basics",
          "bai-hoc",
          "core"
        ]
      },
      {
        "id": "m01-p01-madlibs",
        "moduleId": "m01-basics",
        "order": 6,
        "titleVi": "Dự án P1: Trò chơi điền từ Madlibs — Nhật ký du lịch Việt Nam",
        "type": "project",
        "estimatedMinutes": 20,
        "tags": [
          "m01-basics",
          "du-an",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m01-p02-bill-splitter",
        "moduleId": "m01-basics",
        "order": 7,
        "titleVi": "Dự án P2: Ứng dụng Chia hóa đơn quán ăn (Bill Splitter)",
        "type": "project",
        "estimatedMinutes": 25,
        "tags": [
          "m01-basics",
          "du-an",
          "core",
          "stdin_sync"
        ]
      }
    ]
  },
  {
    "id": "m02-conditionals",
    "titleVi": "M2. Rẽ nhánh & Tư duy Logic",
    "lessons": [
      {
        "id": "m02-l01-if-elif-else",
        "moduleId": "m02-conditionals",
        "order": 1,
        "titleVi": "Rẽ nhánh if/elif/else & Toán tử so sánh",
        "type": "lesson",
        "estimatedMinutes": 15,
        "tags": [
          "m02-conditionals",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m02-l02-logical-operators",
        "moduleId": "m02-conditionals",
        "order": 2,
        "titleVi": "Toán tử logic (and, or, not) & Truthy/Falsy",
        "type": "lesson",
        "estimatedMinutes": 15,
        "tags": [
          "m02-conditionals",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m02-l03-ternary-expression",
        "moduleId": "m02-conditionals",
        "order": 3,
        "titleVi": "Biểu thức điều kiện rút gọn (Ternary Expression)",
        "type": "lesson",
        "estimatedMinutes": 12,
        "tags": [
          "m02-conditionals",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m02-l04-match-case",
        "moduleId": "m02-conditionals",
        "order": 4,
        "titleVi": "Rẽ nhánh đa lựa chọn hiện đại với match-case",
        "type": "lesson",
        "estimatedMinutes": 15,
        "tags": [
          "m02-conditionals",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m02-p03-calculator",
        "moduleId": "m02-conditionals",
        "order": 5,
        "titleVi": "Dự án P3: Máy tính cầm tay thông minh (4 phép tính & chống chia 0)",
        "type": "project",
        "estimatedMinutes": 20,
        "tags": [
          "m02-conditionals",
          "du-an",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m02-p04-unit-converter",
        "moduleId": "m02-conditionals",
        "order": 6,
        "titleVi": "Dự án P4: Bộ chuyển đổi đơn vị đa năng (Cân nặng & Nhiệt độ)",
        "type": "project",
        "estimatedMinutes": 25,
        "tags": [
          "m02-conditionals",
          "du-an",
          "core",
          "stdin_sync"
        ]
      }
    ]
  },
  {
    "id": "m03-strings",
    "titleVi": "M3. Xử lý Chuỗi & Định dạng",
    "lessons": [
      {
        "id": "m03-l01-string-methods",
        "moduleId": "m03-strings",
        "order": 1,
        "titleVi": "Phương thức chuỗi (strip, lower, find, replace, split) & Tính bất biến",
        "type": "lesson",
        "estimatedMinutes": 15,
        "tags": [
          "m03-strings",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m03-l02-indexing-slicing",
        "moduleId": "m03-strings",
        "order": 2,
        "titleVi": "Truy cập chỉ mục (Indexing) & Cắt chuỗi (Slicing)",
        "type": "lesson",
        "estimatedMinutes": 15,
        "tags": [
          "m03-strings",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m03-l03-format-specifiers",
        "moduleId": "m03-strings",
        "order": 3,
        "titleVi": "Format Specifiers & Định dạng f-string nâng cao",
        "type": "lesson",
        "estimatedMinutes": 15,
        "tags": [
          "m03-strings",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m03-p05-email-validator",
        "moduleId": "m03-strings",
        "order": 4,
        "titleVi": "Dự án P5: Trích xuất Username/Domain & Kiểm tra Email hợp lệ",
        "type": "project",
        "estimatedMinutes": 25,
        "tags": [
          "m03-strings",
          "du-an",
          "core",
          "stdin_sync"
        ]
      }
    ]
  },
  {
    "id": "m04-loops",
    "titleVi": "M4. Vòng lặp & Kiểm soát luồng",
    "lessons": [
      {
        "id": "m04-l01-while-loop",
        "moduleId": "m04-loops",
        "order": 1,
        "titleVi": "Vòng lặp while & Xác thực dữ liệu đầu vào",
        "type": "lesson",
        "estimatedMinutes": 15,
        "tags": [
          "m04-loops",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m04-l02-for-range",
        "moduleId": "m04-loops",
        "order": 2,
        "titleVi": "Vòng lặp for & hàm range() (Phòng tránh lỗi Off-by-one)",
        "type": "lesson",
        "estimatedMinutes": 15,
        "tags": [
          "m04-loops",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m04-l03-break-continue-pass",
        "moduleId": "m04-loops",
        "order": 3,
        "titleVi": "Kiểm soát luồng vòng lặp với break, continue, pass",
        "type": "lesson",
        "estimatedMinutes": 15,
        "tags": [
          "m04-loops",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m04-l04-nested-loops",
        "moduleId": "m04-loops",
        "order": 4,
        "titleVi": "Vòng lặp lồng nhau (Nested Loops) & Lưới tọa độ 2 chiều",
        "type": "lesson",
        "estimatedMinutes": 15,
        "tags": [
          "m04-loops",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m04-p06-compound-interest",
        "moduleId": "m04-loops",
        "order": 5,
        "titleVi": "Dự án P6: Máy tính lãi kép tiết kiệm (Compound Interest)",
        "type": "project",
        "estimatedMinutes": 25,
        "tags": [
          "m04-loops",
          "du-an",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m04-p07-countdown-timer",
        "moduleId": "m04-loops",
        "order": 6,
        "titleVi": "Dự án P7: Đồng hồ đếm ngược định dạng HH:MM:SS (Countdown Timer)",
        "type": "project",
        "estimatedMinutes": 25,
        "tags": [
          "m04-loops",
          "du-an",
          "core",
          "stdin_sync",
          "sleep_async"
        ]
      }
    ]
  },
  {
    "id": "m05-data-structures",
    "titleVi": "M5. Cấu trúc dữ liệu & Ngẫu nhiên",
    "lessons": [
      {
        "id": "m05-l01-list-set-tuple",
        "moduleId": "m05-data-structures",
        "order": 1,
        "titleVi": "Danh sách (list), Tập hợp (set) & Bộ (tuple) — Mutable vs Immutable",
        "type": "lesson",
        "estimatedMinutes": 15,
        "tags": [
          "m05-data-structures",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m05-l02-2d-collections",
        "moduleId": "m05-data-structures",
        "order": 2,
        "titleVi": "Danh sách 2 chiều (2D Lists) & Ma trận dữ liệu",
        "type": "lesson",
        "estimatedMinutes": 15,
        "tags": [
          "m05-data-structures",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m05-l03-dictionaries",
        "moduleId": "m05-data-structures",
        "order": 3,
        "titleVi": "Từ điển (dict) & Truy xuất cặp Khóa - Giá trị (Key - Value)",
        "type": "lesson",
        "estimatedMinutes": 15,
        "tags": [
          "m05-data-structures",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m05-l04-iterables-enumerate-zip",
        "moduleId": "m05-data-structures",
        "order": 4,
        "titleVi": "Iterables, hàm enumerate() & ghép đôi với zip()",
        "type": "lesson",
        "estimatedMinutes": 15,
        "tags": [
          "m05-data-structures",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m05-l05-membership-operators",
        "moduleId": "m05-data-structures",
        "order": 5,
        "titleVi": "Toán tử kiểm tra thành viên (in / not in)",
        "type": "lesson",
        "estimatedMinutes": 12,
        "tags": [
          "m05-data-structures",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m05-l06-random-module",
        "moduleId": "m05-data-structures",
        "order": 6,
        "titleVi": "Thư viện random & Mô phỏng ngẫu nhiên có kiểm soát (random.seed)",
        "type": "lesson",
        "estimatedMinutes": 15,
        "tags": [
          "m05-data-structures",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m05-p08-shopping-cart",
        "moduleId": "m05-data-structures",
        "order": 7,
        "titleVi": "Dự án P8: Ứng dụng Giỏ hàng siêu thị (Shopping Cart)",
        "type": "project",
        "estimatedMinutes": 25,
        "tags": [
          "m05-data-structures",
          "du-an",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m05-p09-quiz-game",
        "moduleId": "m05-data-structures",
        "order": 8,
        "titleVi": "Dự án P9: Trò chơi Đố vui trắc nghiệm (Quiz Game 2D Tuple)",
        "type": "project",
        "estimatedMinutes": 25,
        "tags": [
          "m05-data-structures",
          "du-an",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m05-p10-concession-stand",
        "moduleId": "m05-data-structures",
        "order": 9,
        "titleVi": "Dự án P10: Quầy đặt món rạp chiếu phim (Concession Stand)",
        "type": "project",
        "estimatedMinutes": 25,
        "tags": [
          "m05-data-structures",
          "du-an",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m05-p11-number-guess-rps",
        "moduleId": "m05-data-structures",
        "order": 10,
        "titleVi": "Dự án P11: Tổ hợp Mini-Game Đoán số bí mật & Oẳn tù tì (Random Games)",
        "type": "project",
        "estimatedMinutes": 25,
        "tags": [
          "m05-data-structures",
          "du-an",
          "core",
          "stdin_sync"
        ]
      }
    ]
  },
  {
    "id": "m06-functions-debugging",
    "titleVi": "M6. Hàm, Mô-đun & Gỡ lỗi",
    "lessons": [
      {
        "id": "m06-l01-functions-return",
        "moduleId": "m06-functions-debugging",
        "order": 1,
        "titleVi": "Định nghĩa hàm với def & Trả về giá trị bằng return",
        "type": "lesson",
        "estimatedMinutes": 15,
        "tags": [
          "m06-functions-debugging",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m06-l02-default-keyword-args",
        "moduleId": "m06-functions-debugging",
        "order": 2,
        "titleVi": "Tham số mặc định (Default) & Đối số từ khóa (Keyword Arguments)",
        "type": "lesson",
        "estimatedMinutes": 15,
        "tags": [
          "m06-functions-debugging",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m06-l03-args-kwargs",
        "moduleId": "m06-functions-debugging",
        "order": 3,
        "titleVi": "Đối số biến thiên *args (tuple) & **kwargs (dict)",
        "type": "lesson",
        "estimatedMinutes": 15,
        "tags": [
          "m06-functions-debugging",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m06-l04-modules-import",
        "moduleId": "m06-functions-debugging",
        "order": 4,
        "titleVi": "Mô-đun (import) & Tổ chức chương trình đa tệp trên MEMFS",
        "type": "lesson",
        "estimatedMinutes": 15,
        "tags": [
          "m06-functions-debugging",
          "bai-hoc",
          "core",
          "stdin_sync",
          "vfs_memfs"
        ]
      },
      {
        "id": "m06-l05-variable-scope-legb",
        "moduleId": "m06-functions-debugging",
        "order": 5,
        "titleVi": "Phạm vi biến & Quy tắc tìm kiếm LEGB (Local, Enclosing, Global, Built-in)",
        "type": "lesson",
        "estimatedMinutes": 15,
        "tags": [
          "m06-functions-debugging",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m06-l06-name-main-guard",
        "moduleId": "m06-functions-debugging",
        "order": 6,
        "titleVi": "Chốt chặn if __name__ == \"__main__\": trong dự án đa tệp",
        "type": "lesson",
        "estimatedMinutes": 15,
        "tags": [
          "m06-functions-debugging",
          "bai-hoc",
          "core",
          "stdin_sync",
          "vfs_memfs"
        ]
      },
      {
        "id": "m06-l07-debugging-assert",
        "moduleId": "m06-functions-debugging",
        "order": 7,
        "titleVi": "Gỡ lỗi từng dòng (sys.settrace) & Kiểm thử tự động với assert",
        "type": "lesson",
        "estimatedMinutes": 15,
        "tags": [
          "m06-functions-debugging",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m06-l08-type-hints-pep8",
        "moduleId": "m06-functions-debugging",
        "order": 8,
        "titleVi": "Chú thích kiểu hiện đại (Type Hints) & Chuẩn mã sạch PEP 8",
        "type": "lesson",
        "estimatedMinutes": 15,
        "tags": [
          "m06-functions-debugging",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m06-p12-cli-banking",
        "moduleId": "m06-functions-debugging",
        "order": 9,
        "titleVi": "Dự án P12: Ứng dụng Ngân hàng CLI (Modular Banking Program)",
        "type": "project",
        "estimatedMinutes": 25,
        "tags": [
          "m06-functions-debugging",
          "du-an",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m06-p13-caesar-cipher",
        "moduleId": "m06-functions-debugging",
        "order": 10,
        "titleVi": "Dự án P13: Mật mã Caesar — Mã hóa & Giải mã văn bản (Caesar Cipher)",
        "type": "project",
        "estimatedMinutes": 25,
        "tags": [
          "m06-functions-debugging",
          "du-an",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m06-p14-hangman",
        "moduleId": "m06-functions-debugging",
        "order": 11,
        "titleVi": "Dự án P14: Trò chơi Đoán chữ Hangman 3 chặng (Đa tệp MEMFS)",
        "type": "project",
        "estimatedMinutes": 30,
        "tags": [
          "m06-functions-debugging",
          "du-an",
          "core",
          "stdin_sync",
          "vfs_memfs"
        ]
      }
    ]
  },
  {
    "id": "m07-pythonic",
    "titleVi": "M7. Lập trình Pythonic Trung cấp",
    "lessons": [
      {
        "id": "m07-l01-list-comprehensions",
        "moduleId": "m07-pythonic",
        "order": 1,
        "titleVi": "List Comprehensions — Biến đổi & lọc danh sách chuẩn Pythonic",
        "type": "lesson",
        "estimatedMinutes": 15,
        "tags": [
          "m07-pythonic",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m07-l02-dict-set-comprehensions",
        "moduleId": "m07-pythonic",
        "order": 2,
        "titleVi": "Dict & Set Comprehensions — Biến đổi từ điển và lọc trùng tinh gọn",
        "type": "lesson",
        "estimatedMinutes": 15,
        "tags": [
          "m07-pythonic",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m07-l03-lambda-sorted",
        "moduleId": "m07-pythonic",
        "order": 3,
        "titleVi": "Hàm ẩn danh lambda & Sắp xếp tuỳ chỉnh với sorted(key=...)",
        "type": "lesson",
        "estimatedMinutes": 15,
        "tags": [
          "m07-pythonic",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m07-l04-dataclasses-intro",
        "moduleId": "m07-pythonic",
        "order": 4,
        "titleVi": "Nhận diện & Mô hình hóa dữ liệu sạch với @dataclass",
        "type": "lesson",
        "estimatedMinutes": 15,
        "tags": [
          "m07-pythonic",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m07-p15-student-analytics",
        "moduleId": "m07-pythonic",
        "order": 5,
        "titleVi": "Dự án P15: Phân tích bảng điểm & Lọc dữ liệu học sinh bằng Comprehension + sorted",
        "type": "project",
        "estimatedMinutes": 25,
        "tags": [
          "m07-pythonic",
          "du-an",
          "core",
          "stdin_sync"
        ]
      }
    ]
  },
  {
    "id": "m08-oop",
    "titleVi": "M8. Lập trình Hướng đối tượng (OOP)",
    "lessons": [
      {
        "id": "m08-l01-classes-objects",
        "moduleId": "m08-oop",
        "order": 1,
        "titleVi": "Class & Object (__init__, self) — Bản vẽ thiết kế và Thực thể",
        "type": "lesson",
        "estimatedMinutes": 15,
        "tags": [
          "m08-oop",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m08-l02-class-vs-instance-vars",
        "moduleId": "m08-oop",
        "order": 2,
        "titleVi": "Biến lớp (Class Variables) vs Biến thể hiện (Instance Variables)",
        "type": "lesson",
        "estimatedMinutes": 15,
        "tags": [
          "m08-oop",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m08-l03-inheritance-super",
        "moduleId": "m08-oop",
        "order": 3,
        "titleVi": "Kế thừa (Inheritance) & Tái sử dụng lớp cha với hàm super()",
        "type": "lesson",
        "estimatedMinutes": 15,
        "tags": [
          "m08-oop",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m08-l04-polymorphism-duck-typing",
        "moduleId": "m08-oop",
        "order": 4,
        "titleVi": "Đa hình (Polymorphism) & Triết lý Duck Typing trong Python",
        "type": "lesson",
        "estimatedMinutes": 15,
        "tags": [
          "m08-oop",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m08-l05-static-class-methods",
        "moduleId": "m08-oop",
        "order": 5,
        "titleVi": "Phương thức tĩnh (@staticmethod) & Phương thức lớp (@classmethod)",
        "type": "lesson",
        "estimatedMinutes": 15,
        "tags": [
          "m08-oop",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m08-l06-magic-methods",
        "moduleId": "m08-oop",
        "order": 6,
        "titleVi": "Phương thức đặc biệt Magic / Dunder Methods (__str__, __eq__, __len__)",
        "type": "lesson",
        "estimatedMinutes": 15,
        "tags": [
          "m08-oop",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m08-l07-property-decorator",
        "moduleId": "m08-oop",
        "order": 7,
        "titleVi": "Đóng gói dữ liệu sạch với @property, setter và deleter",
        "type": "lesson",
        "estimatedMinutes": 15,
        "tags": [
          "m08-oop",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m08-l08-decorators-basics",
        "moduleId": "m08-oop",
        "order": 8,
        "titleVi": "Bộ trang trí hàm cơ bản (Function Decorators @decorator)",
        "type": "lesson",
        "estimatedMinutes": 15,
        "tags": [
          "m08-oop",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m08-p16-budget-app",
        "moduleId": "m08-oop",
        "order": 9,
        "titleVi": "Dự án P16: Ứng dụng Quản lý Ngân sách Cá nhân OOP (Budget App)",
        "type": "project",
        "estimatedMinutes": 30,
        "tags": [
          "m08-oop",
          "du-an",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m08-p17-rpg-library-system",
        "moduleId": "m08-oop",
        "order": 10,
        "titleVi": "Dự án P17: Hệ thống Quản lý Nhân vật RPG (Kế thừa, super(), @property & __str__)",
        "type": "project",
        "estimatedMinutes": 30,
        "tags": [
          "m08-oop",
          "du-an",
          "core",
          "stdin_sync"
        ]
      }
    ]
  },
  {
    "id": "m09-files-exceptions",
    "titleVi": "M9. Ngoại lệ, Tệp tin & Dữ liệu thực",
    "lessons": [
      {
        "id": "m09-l01-exceptions-handling",
        "moduleId": "m09-files-exceptions",
        "order": 1,
        "titleVi": "Xử lý Ngoại lệ (try/except/else/finally, raise — chuẩn PEP 758 & PEP 765)",
        "type": "lesson",
        "estimatedMinutes": 15,
        "tags": [
          "m09-files-exceptions",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m09-l02-pathlib-detection",
        "moduleId": "m09-files-exceptions",
        "order": 2,
        "titleVi": "Đường dẫn & Phát hiện tệp tin hiện đại với pathlib.Path",
        "type": "lesson",
        "estimatedMinutes": 15,
        "tags": [
          "m09-files-exceptions",
          "bai-hoc",
          "core",
          "stdin_sync",
          "vfs_memfs"
        ]
      },
      {
        "id": "m09-l03-writing-files",
        "moduleId": "m09-files-exceptions",
        "order": 3,
        "titleVi": "Ghi tệp .txt, .json, .csv chuẩn encoding=\"utf-8\"",
        "type": "lesson",
        "estimatedMinutes": 18,
        "tags": [
          "m09-files-exceptions",
          "bai-hoc",
          "core",
          "stdin_sync",
          "vfs_memfs"
        ]
      },
      {
        "id": "m09-l04-reading-files",
        "moduleId": "m09-files-exceptions",
        "order": 4,
        "titleVi": "Đọc tệp .txt, .json, .csv tiếng Việt chuẩn encoding=\"utf-8\" & Bắt lỗi FileNotFoundError",
        "type": "lesson",
        "estimatedMinutes": 18,
        "tags": [
          "m09-files-exceptions",
          "bai-hoc",
          "core",
          "stdin_sync",
          "vfs_memfs"
        ]
      },
      {
        "id": "m09-l05-datetime-module",
        "moduleId": "m09-files-exceptions",
        "order": 5,
        "titleVi": "Xử lý Ngày giờ với mô-đun datetime (Định dạng DD/MM/YYYY & Tính khoảng cách ngày)",
        "type": "lesson",
        "estimatedMinutes": 15,
        "tags": [
          "m09-files-exceptions",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m09-l06-regex-basics",
        "moduleId": "m09-files-exceptions",
        "order": 6,
        "titleVi": "Biểu thức chính quy cơ bản với mô-đun re (Kiểm tra SĐT Việt Nam & Trích xuất Mã đơn)",
        "type": "lesson",
        "estimatedMinutes": 18,
        "tags": [
          "m09-files-exceptions",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m09-p18-expense-journal",
        "moduleId": "m09-files-exceptions",
        "order": 7,
        "titleVi": "Dự án P18: Nhật ký Chi tiêu Lưu trữ Bền vững JSON/CSV (Persistent Expense Journal)",
        "type": "project",
        "estimatedMinutes": 30,
        "tags": [
          "m09-files-exceptions",
          "du-an",
          "core",
          "vfs_idbfs"
        ]
      },
      {
        "id": "m09-p19-web-alarm-clock",
        "moduleId": "m09-files-exceptions",
        "order": 8,
        "titleVi": "Dự án P19: Đồng hồ Báo thức Web (datetime, time.sleep & Cầu nối Web Audio API)",
        "type": "project",
        "estimatedMinutes": 25,
        "tags": [
          "m09-files-exceptions",
          "du-an",
          "core",
          "sleep_async",
          "web_audio"
        ]
      }
    ]
  },
  {
    "id": "m10-async-api",
    "titleVi": "M10. Bất đồng bộ, API & Thế giới thực",
    "lessons": [
      {
        "id": "m10-l01-asyncio-concurrency",
        "moduleId": "m10-async-api",
        "order": 1,
        "titleVi": "Lập trình Bất đồng bộ với asyncio (async/await, asyncio.gather) & Tư duy Đa tác vụ",
        "type": "lesson",
        "estimatedMinutes": 18,
        "tags": [
          "m10-async-api",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m10-l02-rest-api-json",
        "moduleId": "m10-async-api",
        "order": 2,
        "titleVi": "Gọi REST API, Phân tích JSON & Mã trạng thái HTTP (200, 404, 500)",
        "type": "lesson",
        "estimatedMinutes": 18,
        "tags": [
          "m10-async-api",
          "bai-hoc",
          "core",
          "stdin_sync",
          "http_fetch"
        ]
      },
      {
        "id": "m10-l03-local-python-venv",
        "moduleId": "m10-async-api",
        "order": 3,
        "titleVi": "Chuyển tiếp ra Máy thật: Cài Python 3.14/3.15, Môi trường ảo venv & Quản lý gói pip / uv",
        "type": "lesson",
        "estimatedMinutes": 15,
        "tags": [
          "m10-async-api",
          "bai-hoc",
          "core",
          "stdin_sync",
          "vfs_memfs"
        ]
      },
      {
        "id": "m10-l04-code-quality-ruff",
        "moduleId": "m10-async-api",
        "order": 4,
        "titleVi": "Chuẩn hóa Mã sạch với Linter & Formatter ruff (Refactor PEP 8 & Type Hints)",
        "type": "lesson",
        "estimatedMinutes": 18,
        "tags": [
          "m10-async-api",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m10-p20-pokedex-api",
        "moduleId": "m10-async-api",
        "order": 5,
        "titleVi": "Dự án P20: Ứng dụng Tra cứu Pokédex từ PokéAPI (JSON Parser & HTTP Status)",
        "type": "project",
        "estimatedMinutes": 30,
        "tags": [
          "m10-async-api",
          "du-an",
          "core",
          "stdin_sync",
          "http_fetch"
        ]
      },
      {
        "id": "m10-p21-weather-api-card",
        "moduleId": "m10-async-api",
        "order": 6,
        "titleVi": "Dự án P21: Ứng dụng Dự báo Thời tiết Việt Nam (Mock Weather JSON API & Không lộ API Key)",
        "type": "project",
        "estimatedMinutes": 30,
        "tags": [
          "m10-async-api",
          "du-an",
          "core",
          "stdin_sync",
          "http_fetch"
        ]
      }
    ]
  },
  {
    "id": "m11-gui-track",
    "titleVi": "M11. Nhánh mở rộng: Giao diện & Ứng dụng GUI",
    "lessons": [
      {
        "id": "m11-l01-web-ui-dom-basics",
        "moduleId": "m11-gui-track",
        "order": 1,
        "titleVi": "Nhánh A — Điều khiển HTML/DOM bằng Python qua FFI của Pyodide (Nhãn, Nút bấm, Sự kiện & CSS)",
        "type": "lesson",
        "estimatedMinutes": 18,
        "tags": [
          "m11-gui-track",
          "bai-hoc",
          "core",
          "stdin_sync"
        ]
      },
      {
        "id": "m11-l02-local-pyqt5-guide",
        "moduleId": "m11-gui-track",
        "order": 2,
        "titleVi": "Nhánh B — Lộ trình chuyển đổi sang PyQt5 cục bộ & Kiến trúc tách biệt Dữ liệu Giao diện",
        "type": "lesson",
        "estimatedMinutes": 18,
        "tags": [
          "m11-gui-track",
          "bai-hoc",
          "core",
          "stdin_sync",
          "vfs_memfs"
        ]
      },
      {
        "id": "m11-p22-gui-apps-suite",
        "moduleId": "m11-gui-track",
        "order": 3,
        "titleVi": "Dự án P22: Bộ 3 Ứng dụng Giao diện (Đồng hồ số, Đồng hồ bấm giờ & Thẻ Thời tiết Đồ họa)",
        "type": "project",
        "estimatedMinutes": 30,
        "tags": [
          "m11-gui-track",
          "du-an",
          "core",
          "stdin_sync",
          "http_fetch"
        ]
      }
    ]
  }
];

export const ALL_LESSON_METAS: LessonMeta[] = CURRICULUM_META_MODULES.flatMap(
  (mod) => mod.lessons,
);

export const LESSON_META_BY_ID: Record<string, LessonMeta> = Object.fromEntries(
  ALL_LESSON_METAS.map((meta) => [meta.id, meta]),
);
