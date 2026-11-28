import type { LessonSpec } from '../../../types/lesson';

export const m10P20PokedexApi: LessonSpec = {
  id: 'm10-p20-pokedex-api',
  moduleId: 'm10-async-api',
  order: 5,
  titleVi: 'Dự án P20: Ứng dụng Tra cứu Pokédex từ PokéAPI (JSON Parser & HTTP Status)',
  broCodeRef: {
    chapter: 65,
    topic: 'PokéAPI REST client project in Python',
  },
  estimatedMinutes: 30,
  runtimeRequirements: ['core', 'stdin_sync', 'http_fetch'],
  learningObjectives: [
    'Hiểu cấu trúc JSON lồng nhau thực tế của PokéAPI v2 (id, name, height theo dm, weight theo hg, danh sách types).',
    'Tách biệt tầng truy vấn dữ liệu (có bộ đệm Offline Cache chuẩn PokéAPI v2) và tầng bóc tách JSON (phan_tich_pokemon_json) để kiểm thử đơn vị độc lập với kết nối mạng.',
    'Trích xuất danh sách hệ (types) bằng List Comprehension và định dạng thẻ thông tin Pokédex chuyên nghiệp.',
  ],
  conceptMarkdownVi: `### Dự án thực chiến P20: Ứng dụng Tra Cứu Pokédex từ PokéAPI v2

**PokéAPI** (\`https://pokeapi.co/api/v2/pokemon/<name>\`) là REST API mở nổi tiếng nhất thế giới dành cho người học lập trình. Khi tra cứu một Pokémon, máy chủ trả về gói JSON có cấu trúc đặc trưng:

\`\`\`json
{
  "id": 25,
  "name": "pikachu",
  "height": 4,
  "weight": 60,
  "types": [
    { "slot": 1, "type": { "name": "electric" } }
  ]
}
\`\`\`

### Hai lưu ý quan trọng khi bóc tách JSON từ PokéAPI
1. **Đơn vị đo lường:** Trong PokéAPI, \`height\` tính bằng **decimet (dm)** và \`weight\` tính bằng **hectogram (hg)**. Để đổi sang **mét (m)** và **kilôgam (kg)**, ta phải **chia cho \`10\`** (\`4 / 10 = 0.4m\`, \`60 / 10 = 6.0kg\`).
2. **Mảng lồng từ điển (\`types\`):** Một Pokémon có thể mang 1 hoặc 2 hệ (ví dụ Charizard mang hệ \`fire\` và \`flying\`). Dùng List Comprehension sẽ trích xuất cực gọn:
   \`ds_he = [muc["type"]["name"] for muc in raw_json["types"]]\``,
  predictQuiz: {
    code: `raw_json = {
    "name": "charizard",
    "height": 17,
    "types": [
        {"type": {"name": "fire"}},
        {"type": {"name": "flying"}},
    ],
}
ds_he = [m["type"]["name"] for m in raw_json["types"]]
print(raw_json["height"] / 10, "+".join(ds_he))`,
    options: [
      '17 fire+flying',
      '1.7 fire+flying',
      '1.7 type',
      'KeyError',
    ],
    correctIndex: 1,
    explanationVi:
      'raw_json["height"] / 10 lấy 17 / 10 = 1.7 (mét). List Comprehension trích xuất tên của từng hệ trong danh sách "types" thành ["fire", "flying"], nối lại bằng dấu "+" thành "fire+flying".',
  },
  parsonsTask: {
    promptVi:
      'Sắp xếp các khối mã và điền khuyết biểu thức [m["type"]["name"] for m in raw["types"]] để bóc tách danh sách hệ từ JSON PokéAPI.',
    blocks: [
      'def phan_tich_pokemon_json(raw: dict) -> dict:',
      '    ds_he = [m["type"]["name"] for m in raw["types"]]',
      '    return {',
      '        "ma_so": raw["id"],',
      '        "ten": raw["name"].capitalize(),',
      '        "cao_m": raw["height"] / 10,',
      '        "nang_kg": raw["weight"] / 10,',
      '        "ds_he": ds_he,',
      '    }',
    ],
    distractors: [],
    fadedBlanks: {
      1: '[m["type"]["name"] for m in raw["types"]]',
    },
  },
  codingChallenge: {
    promptVi: `Hãy xây dựng **Dự án P20: Ứng dụng Tra cứu Pokédex chuẩn cấu trúc PokéAPI v2** theo 4 mốc kiểm tra tuần tự (Milestones) sau (tệp khởi đầu đã nạp sẵn \`POKEAPI_OFFLINE_CACHE\` giúp kiểm thử không phụ thuộc đường truyền mạng):

### Milestone 1: Hàm truy vấn \`tai_du_lieu_pokemon(ten_pokemon: str) -> dict\`
- Chuẩn hóa \`khoa = ten_pokemon.strip().lower()\`.
- Nếu \`khoa in POKEAPI_OFFLINE_CACHE\`: trả về \`{"status": 200, "json": POKEAPI_OFFLINE_CACHE[khoa]}\`.
- Ngược lại: trả về \`{"status": 404, "json": None}\`.

### Milestone 2: Hàm bóc tách JSON độc lập \`phan_tich_pokemon_json(raw_json: dict) -> dict\`
- Nhận một từ điển \`raw_json\` chuẩn PokéAPI v2 và trả về từ điển mới gồm 5 khóa:
  - \`"ma_so"\`: \`raw_json["id"]\`
  - \`"ten"\`: \`raw_json["name"].capitalize()\`
  - \`"cao_m"\`: \`raw_json["height"] / 10\`
  - \`"nang_kg"\`: \`raw_json["weight"] / 10\`
  - \`"ds_he"\`: \`[muc["type"]["name"] for muc in raw_json["types"]]\`

### Milestone 3: Hàm định dạng thẻ \`dinh_dang_the_pokedex(ten_pokemon: str) -> str\`
- Gọi \`res = tai_du_lieu_pokemon(ten_pokemon)\`.
- Nếu \`res["status"] != 200\`:
  - Trả về: \`f"[Pokédex 404] Không tìm thấy Pokémon '{ten_pokemon.strip()}' trong cơ sở dữ liệu!"\`
- Nếu \`res["status"] == 200\`:
  - Gọi \`info = phan_tich_pokemon_json(res["json"])\` và nối \`chuoi_he = ", ".join(info["ds_he"])\`.
  - Trả về chuỗi 2 dòng (ngăn cách bởi \`\\n\`):
    - Dòng 1: \`f"#{info['ma_so']:03d} {info['ten']} | Hệ: {chuoi_he}"\`
    - Dòng 2: \`f"Chiều cao: {info['cao_m']:.1f}m | Cân nặng: {info['nang_kg']:.1f}kg"\`

### Milestone 4: Chương trình chính
- Đọc \`ten_nhap = input().strip()\` và in \`print(dinh_dang_the_pokedex(ten_nhap))\`.`,
    starterFiles: {
      'main.py': `# Dự án P20: Ứng dụng Tra cứu Pokédex từ PokéAPI v2
POKEAPI_OFFLINE_CACHE = {
    "pikachu": {
        "id": 25,
        "name": "pikachu",
        "height": 4,
        "weight": 60,
        "types": [{"slot": 1, "type": {"name": "electric"}}],
    },
    "charizard": {
        "id": 6,
        "name": "charizard",
        "height": 17,
        "weight": 905,
        "types": [
            {"slot": 1, "type": {"name": "fire"}},
            {"slot": 2, "type": {"name": "flying"}},
        ],
    },
    "bulbasaur": {
        "id": 1,
        "name": "bulbasaur",
        "height": 7,
        "weight": 69,
        "types": [
            {"slot": 1, "type": {"name": "grass"}},
            {"slot": 2, "type": {"name": "poison"}},
        ],
    },
    "lucario": {
        "id": 448,
        "name": "lucario",
        "height": 12,
        "weight": 540,
        "types": [
            {"slot": 1, "type": {"name": "fighting"}},
            {"slot": 2, "type": {"name": "steel"}},
        ],
    },
}


def tai_du_lieu_pokemon(ten_pokemon: str) -> dict:
    # TODO Milestone 1: Trả về {"status": 200, "json": ...} hoặc {"status": 404, "json": None}
    return {"status": 404, "json": None}


def phan_tich_pokemon_json(raw_json: dict) -> dict:
    # TODO Milestone 2: Bóc tách ma_so, ten, cao_m (/10), nang_kg (/10) và ds_he
    return {}


def dinh_dang_the_pokedex(ten_pokemon: str) -> str:
    # TODO Milestone 3: Kết hợp tai_du_lieu_pokemon và phan_tich_pokemon_json để xuất thẻ 2 dòng
    return ""


# TODO Milestone 4: Đọc ten_nhap = input().strip() và in thẻ Pokédex
`,
    },
    solutionCode: `# Dự án P20: Ứng dụng Tra cứu Pokédex từ PokéAPI v2
POKEAPI_OFFLINE_CACHE = {
    "pikachu": {
        "id": 25,
        "name": "pikachu",
        "height": 4,
        "weight": 60,
        "types": [{"slot": 1, "type": {"name": "electric"}}],
    },
    "charizard": {
        "id": 6,
        "name": "charizard",
        "height": 17,
        "weight": 905,
        "types": [
            {"slot": 1, "type": {"name": "fire"}},
            {"slot": 2, "type": {"name": "flying"}},
        ],
    },
    "bulbasaur": {
        "id": 1,
        "name": "bulbasaur",
        "height": 7,
        "weight": 69,
        "types": [
            {"slot": 1, "type": {"name": "grass"}},
            {"slot": 2, "type": {"name": "poison"}},
        ],
    },
    "lucario": {
        "id": 448,
        "name": "lucario",
        "height": 12,
        "weight": 540,
        "types": [
            {"slot": 1, "type": {"name": "fighting"}},
            {"slot": 2, "type": {"name": "steel"}},
        ],
    },
}


def tai_du_lieu_pokemon(ten_pokemon: str) -> dict:
    khoa = ten_pokemon.strip().lower()
    if khoa in POKEAPI_OFFLINE_CACHE:
        return {"status": 200, "json": POKEAPI_OFFLINE_CACHE[khoa]}
    try:
        import pyvn_http
        live = pyvn_http.get_json(f"https://pokeapi.co/api/v2/pokemon/{khoa}")
        if live.get("status") == 200 and live.get("json"):
            return {"status": 200, "json": live["json"]}
    except Exception:
        pass
    return {"status": 404, "json": None}


def phan_tich_pokemon_json(raw_json: dict) -> dict:
    return {
        "ma_so": raw_json["id"],
        "ten": raw_json["name"].capitalize(),
        "cao_m": raw_json["height"] / 10,
        "nang_kg": raw_json["weight"] / 10,
        "ds_he": [muc["type"]["name"] for muc in raw_json["types"]],
    }


def dinh_dang_the_pokedex(ten_pokemon: str) -> str:
    res = tai_du_lieu_pokemon(ten_pokemon)
    if res["status"] != 200:
        return (
            f"[Pokédex 404] Không tìm thấy Pokémon "
            f"'{ten_pokemon.strip()}' trong cơ sở dữ liệu!"
        )
    info = phan_tich_pokemon_json(res["json"])
    chuoi_he = ", ".join(info["ds_he"])
    dong_1 = f"#{info['ma_so']:03d} {info['ten']} | Hệ: {chuoi_he}"
    dong_2 = (
        f"Chiều cao: {info['cao_m']:.1f}m "
        f"| Cân nặng: {info['nang_kg']:.1f}kg"
    )
    return f"{dong_1}\\n{dong_2}"


ten_nhap = input().strip()
print(dinh_dang_the_pokedex(ten_nhap))
`,
    progressiveHintsVi: [
      'Trong phan_tich_pokemon_json, nhớ chia raw_json["height"] / 10 và raw_json["weight"] / 10 để đổi sang mét và kilôgam.',
      'Để in mã số có 3 chữ số kèm số 0 ở đầu (ví dụ #025 hoặc #006), hãy dùng bộ định dạng f"#{info[\'ma_so\']:03d}".',
      'Khung điền khuyết tham khảo:\ndef tai_du_lieu_pokemon(ten_pokemon: str) -> dict:\n    khoa = ten_pokemon.strip().lower()\n    if khoa in POKEAPI_OFFLINE_CACHE:\n        return {"status": 200, "json": POKEAPI_OFFLINE_CACHE[khoa]}\n    return {"status": 404, "json": None}\n\ndef phan_tich_pokemon_json(raw_json: dict) -> dict:\n    return {\n        "ma_so": raw_json["id"],\n        "ten": raw_json["name"].capitalize(),\n        "cao_m": raw_json["height"] / 10,\n        "nang_kg": raw_json["weight"] / 10,\n        "ds_he": [muc["type"]["name"] for muc in raw_json["types"]],\n    }\n\ndef dinh_dang_the_pokedex(ten_pokemon: str) -> str:\n    res = tai_du_lieu_pokemon(ten_pokemon)\n    if res["status"] != 200:\n        return f"[Pokédex 404] Không tìm thấy Pokémon \'{ten_pokemon.strip()}\' trong cơ sở dữ liệu!"\n    info = phan_tich_pokemon_json(res["json"])\n    chuoi_he = ", ".join(info["ds_he"])\n    return f"#{info[\'ma_so\']:03d} {info[\'ten\']} | Hệ: {chuoi_he}\\nChiều cao: {info[\'cao_m\']:.1f}m | Cân nặng: {...:.1f}kg"\n...',
    ],
    astRules: {
      mustUseNodes: ['FunctionDef', 'ListComp', 'If', 'Return', 'Subscript', 'Call', 'JoinedStr'],
      forbidHardcodedOutput: true,
    },
    testCases: [
      {
        id: 'tc-01-milestone1-2-pikachu-single-type',
        descriptionVi: 'Milestone 1 & 2: Tra cứu Pikachu (#025, hệ electric, cao 0.4m, nặng 6.0kg)',
        isHidden: false,
        stdinLines: ['pikachu'],
        expectedStdoutContains: [
          '#025 Pikachu | Hệ: electric',
          'Chiều cao: 0.4m | Cân nặng: 6.0kg',
        ],
        pythonAssertCode: `res = ns["tai_du_lieu_pokemon"]("PIKACHU")
assert res["status"] == 200 and res["json"]["id"] == 25, "Milestone 1: tai_du_lieu_pokemon phải không phân biệt hoa thường."`,
      },
      {
        id: 'tc-02-milestone2-3-charizard-dual-type',
        descriptionVi: 'Milestone 2 & 3: Tra cứu Charizard có 2 hệ (fire, flying), cao 1.7m, nặng 90.5kg',
        isHidden: false,
        stdinLines: ['Charizard'],
        expectedStdoutContains: [
          '#006 Charizard | Hệ: fire, flying',
          'Chiều cao: 1.7m | Cân nặng: 90.5kg',
        ],
        pythonAssertCode: `fn_parse = ns["phan_tich_pokemon_json"]
mau_mewtwo = {"id": 150, "name": "mewtwo", "height": 20, "weight": 1220, "types": [{"type": {"name": "psychic"}}]}
kq = fn_parse(mau_mewtwo)
assert kq == {"ma_so": 150, "ten": "Mewtwo", "cao_m": 2.0, "nang_kg": 122.0, "ds_he": ["psychic"]}, f"Milestone 2: phan_tich_pokemon_json chưa bóc tách đúng JSON: {kq}"`,
      },
      {
        id: 'tc-03-milestone3-404-unknown-pokemon',
        descriptionVi: 'Milestone 3: Tra cứu tên Pokémon không tồn tại ("agumon") trả về thông báo lỗi 404',
        isHidden: false,
        stdinLines: ['agumon'],
        expectedStdoutContains: [
          "[Pokédex 404] Không tìm thấy Pokémon 'agumon' trong cơ sở dữ liệu!",
        ],
      },
      {
        id: 'tc-04-milestone4-three-digit-id-lucario',
        descriptionVi: 'Milestone 4: Tra cứu Lucario có mã 3 chữ số (#448, hệ fighting, steel)',
        isHidden: false,
        stdinLines: ['LUCARIO'],
        expectedStdoutContains: [
          '#448 Lucario | Hệ: fighting, steel',
          'Chiều cao: 1.2m | Cân nặng: 54.0kg',
        ],
      },
      {
        id: 'tc-05-hidden-bulbasaur-001',
        descriptionVi: 'Kiểm tra ẩn với Bulbasaur (#001, hệ grass, poison, cao 0.7m, nặng 6.9kg)',
        isHidden: true,
        stdinLines: ['  bulbasaur  '],
        expectedStdoutContains: [
          '#001 Bulbasaur | Hệ: grass, poison',
          'Chiều cao: 0.7m | Cân nặng: 6.9kg',
        ],
      },
    ],
  },
};

export default m10P20PokedexApi;
