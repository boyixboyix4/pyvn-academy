import type { PracticeExercise, PracticeStageMeta } from './practiceTypes';

export const STAGE_10_META: PracticeStageMeta = {
  stageId: 10,
  title: 'Chặng 10: Học Máy Cơ Bản & Nhập Môn AI Thực Chiến',
  subtitle: 'Chống Data Leakage, F1-Score, Gradient Descent, Logistic, K-Means, Naive Bayes, Backprop, Self-Attention, Mini RAG & AI Agent',
  moduleIds: ['m15-ai'],
  difficultyRange: [6, 8],
};

export const STAGE_10_BANK: PracticeExercise[] = [
  // =========================================================================
  // NHÓM 1: BUGFIX PHẢN XẠ AI / ML (4 BÀI)
  // =========================================================================
  {
    id: 'ar-c10-01',
    stageId: 10,
    moduleIds: ['m15-ai'],
    order: 1,
    title: 'Bẫy rò rỉ dữ liệu (Data Leakage) khi chuẩn hóa Train/Test',
    category: 'bugfix',
    difficulty: 6,
    estimatedMinutes: 6,
    tags: ['data-leakage', 'standard-scaler', 'ml-pipeline', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Một lỗi kinh điển trong Học Máy là gọi \`fit_transform\` trên **toàn bộ dữ liệu** trước khi chia tập Train/Test, khiến thông tin thống kê của tập Test bị rò rỉ vào quá trình huấn luyện. Đoạn mã dưới đây đang tính \`mean\` và \`std\` trên \`train + test\`. Hãy sửa lại: chỉ học tham số $(\\mu, \\sigma)$ trên tập **Train**, rồi áp dụng chính cặp tham số đó để biến đổi cả Train lẫn Test.

**Đầu vào (Input):**
* Dòng 1: Các số thực của tập \`train\`, cách nhau bởi dấu cách.
* Dòng 2: Các số thực của tập \`test\`, cách nhau bởi dấu cách.

**Đầu ra (Output):**
* Dòng 1: \`TRAIN: <cac_gia_tri_z_score:.2f>\`
* Dòng 2: \`TEST: <cac_gia_tri_z_score:.2f>\`

**Ràng buộc (Constraints):**
* Tập \`train\` có ít nhất $2$ giá trị khác nhau ($\\sigma_{\\text{train}} > 0$).

**Sample Test Case:**
* **Input:**
\`\`\`text
10 10 30 30
40 50
\`\`\`
* **Output:**
\`\`\`text
TRAIN: -1.00 -1.00 1.00 1.00
TEST: 2.00 3.00
\`\`\`
* **Giải thích:** Tập Train có $\\mu = 20, \\sigma = 10$; áp dụng lên Test \`[40, 50]\` cho ra \`[2.00, 3.00]\`.`,
    starterCode: `# Sửa lỗi Data Leakage: chỉ tính mean và std trên tập train, KHÔNG dùng tập test
import math

train = [float(x) for x in input().split()]
test = [float(x) for x in input().split()]

all_data = train + test
mu = sum(all_data) / len(all_data)
std = math.sqrt(sum((x - mu) ** 2 for x in all_data) / len(all_data))

train_scaled = [(x - mu) / std for x in train]
test_scaled = [(x - mu) / std for x in test]

print("TRAIN: " + " ".join(f"{x:.2f}" for x in train_scaled))
print("TEST: " + " ".join(f"{x:.2f}" for x in test_scaled))
`,
    solutionCode: `import math

train = [float(x) for x in input().split()]
test = [float(x) for x in input().split()]

mu = sum(train) / len(train)
std = math.sqrt(sum((x - mu) ** 2 for x in train) / len(train))

train_scaled = [(x - mu) / std for x in train]
test_scaled = [(x - mu) / std for x in test]

print("TRAIN: " + " ".join(f"{x:.2f}" for x in train_scaled))
print("TEST: " + " ".join(f"{x:.2f}" for x in test_scaled))
`,
    hints: [
      'Trong thực tế, tập Test đại diện cho dữ liệu tương lai mà mô hình chưa từng nhìn thấy — tuyệt đối không được gộp vào bước fit.',
      'Tính mu và std chỉ từ danh sách train.',
      'Dùng đúng mu và std vừa học từ train để biến đổi cả train và test.',
    ],
    testCases: [
      { id: 't1', input: '10 10 30 30\n40 50', expectedOutput: 'TRAIN: -1.00 -1.00 1.00 1.00\nTEST: 2.00 3.00', isHidden: false },
      { id: 't2', input: '0 4\n2 6', expectedOutput: 'TRAIN: -1.00 1.00\nTEST: 0.00 2.00', isHidden: true },
    ],
    astRules: { forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c10-02',
    stageId: 10,
    moduleIds: ['m15-ai'],
    order: 2,
    title: 'Bẫy ảo giác Accuracy trên tập mất cân bằng — sửa sang F1-Score',
    category: 'bugfix',
    difficulty: 6,
    estimatedMinutes: 6,
    tags: ['metrics', 'f1-score', 'precision', 'recall', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Trên bài toán phát hiện gian lận ($99\\%$ bình thường, $1\\%$ gian lận), một mô hình "lười biếng" đoán toàn \`0\` vẫn đạt Accuracy $99\\%$ nhưng hoàn toàn vô dụng. Đoạn mã cho sẵn chỉ in Accuracy và sẽ văng \`ZeroDivisionError\` khi tính Precision/Recall với mô hình đoán toàn \`0\`. Hãy sửa lại để tính an toàn \`Precision\`, \`Recall\` và \`F1-Score\` (quy ước bằng \`0.00\` nếu mẫu số bằng $0$):
$$P = \\frac{TP}{TP + FP}, \\quad R = \\frac{TP}{TP + FN}, \\quad F_1 = \\frac{2 P R}{P + R}$$

**Đầu vào (Input):**
* Dòng 1: Các nhãn thực tế \`y_true\` (\`0\` hoặc \`1\`).
* Dòng 2: Các nhãn dự đoán \`y_pred\` (\`0\` hoặc \`1\`).

**Đầu ra (Output):**
* Một dòng duy nhất: \`P=<p:.2f> R=<r:.2f> F1=<f1:.2f>\`.

**Ràng buộc (Constraints):**
* $1 \\le N \\le 10^4$

**Sample Test Case:**
* **Input:**
\`\`\`text
1 0 0 0 0
0 0 0 0 0
\`\`\`
* **Output:** \`P=0.00 R=0.00 F1=0.00\`
* **Giải thích:** Mô hình đoán toàn \`0\` có $TP = 0$ nên cả Precision, Recall và F1 đều bằng \`0.00\` (không còn bị đánh lừa bởi Accuracy $80\\%$).`,
    starterCode: `# Sửa đoạn mã sang tính an toàn Precision, Recall, F1-Score (tránh chia cho 0)
y_true = [int(x) for x in input().split()]
y_pred = [int(x) for x in input().split()]

tp = sum(1 for yt, yp in zip(y_true, y_pred) if yt == 1 and yp == 1)
fp = sum(1 for yt, yp in zip(y_true, y_pred) if yt == 0 and yp == 1)
fn = sum(1 for yt, yp in zip(y_true, y_pred) if yt == 1 and yp == 0)

p = tp / (tp + fp)
r = tp / (tp + fn)
f1 = 2 * p * r / (p + r)
print(f"P={p:.2f} R={r:.2f} F1={f1:.2f}")
`,
    solutionCode: `y_true = [int(x) for x in input().split()]
y_pred = [int(x) for x in input().split()]

tp = sum(1 for yt, yp in zip(y_true, y_pred) if yt == 1 and yp == 1)
fp = sum(1 for yt, yp in zip(y_true, y_pred) if yt == 0 and yp == 1)
fn = sum(1 for yt, yp in zip(y_true, y_pred) if yt == 1 and yp == 0)

p = tp / (tp + fp) if (tp + fp) > 0 else 0.0
r = tp / (tp + fn) if (tp + fn) > 0 else 0.0
f1 = (2 * p * r / (p + r)) if (p + r) > 0 else 0.0
print(f"P={p:.2f} R={r:.2f} F1={f1:.2f}")
`,
    hints: [
      'Khi mô hình không dự đoán mẫu nào là 1 thì tp + fp == 0; khi tập dữ liệu không có mẫu dương nào thì tp + fn == 0.',
      'Kiểm tra mẫu số > 0 trước khi chia cho cả p, r và f1.',
      'Đặt giá trị mặc định 0.0 khi mẫu số bằng 0.',
    ],
    testCases: [
      { id: 't1', input: '1 0 0 0 0\n0 0 0 0 0', expectedOutput: 'P=0.00 R=0.00 F1=0.00', isHidden: false },
      { id: 't2', input: '1 1 0 0 0\n1 0 1 0 0', expectedOutput: 'P=0.50 R=0.50 F1=0.50', isHidden: false },
      { id: 't3', input: '1 1 0 0\n1 1 0 0', expectedOutput: 'P=1.00 R=1.00 F1=1.00', isHidden: true },
    ],
    astRules: { forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c10-03',
    stageId: 10,
    moduleIds: ['m15-ai'],
    order: 3,
    title: 'Bẫy tràn số OverflowError trong hàm Softmax',
    category: 'bugfix',
    difficulty: 6,
    estimatedMinutes: 5,
    tags: ['softmax', 'numerical-stability', 'deep-learning', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Hàm **Softmax** chuyển vector điểm thô (logits) thành phân phối xác suất có tổng bằng $1$:
$$\\text{Softmax}(x_i) = \\frac{e^{x_i}}{\\sum_j e^{x_j}}$$
Tuy nhiên, với các logits lớn (ví dụ \`1000\`), hàm \`math.exp(1000)\` sẽ tràn số thực 64-bit và văng \`OverflowError\`. Hãy sửa bằng bất biến dịch chuyển toán học: trừ đi $M = \\max(x)$ trước khi tính hàm mũ ($e^{x_i - M}$ luôn nằm trong $(0, 1]$).

**Đầu vào (Input):**
* Một dòng chứa $N$ số thực là các logits cách nhau bởi dấu cách.

**Đầu ra (Output):**
* $N$ xác suất Softmax làm tròn $4$ chữ số thập phân cách nhau bởi dấu cách.

**Ràng buộc (Constraints):**
* $1 \\le N \\le 1000$, $-10^6 \\le x_i \\le 10^6$

**Sample Test Case:**
* **Input:** \`1000 1000 1000\`
* **Output:** \`0.3333 0.3333 0.3333\`
* **Giải thích:** Trừ đi $\\max = 1000$ biến vector thành \`[0, 0, 0]\` nên không bao giờ bị tràn hàm mũ.`,
    starterCode: `# Sửa lỗi OverflowError trong Softmax bằng kỹ thuật trừ max(logits)
import math

logits = [float(x) for x in input().split()]
exps = [math.exp(x) for x in logits]
total = sum(exps)
probs = [e / total for e in exps]
print(" ".join(f"{p:.4f}" for p in probs))
`,
    solutionCode: `import math

logits = [float(x) for x in input().split()]
max_val = max(logits)
exps = [math.exp(x - max_val) for x in logits]
total = sum(exps)
probs = [e / total for e in exps]
print(" ".join(f"{p:.4f}" for p in probs))
`,
    hints: [
      'Chia cả tử và mẫu của công thức Softmax cho cùng hằng số e^M không hề làm thay đổi kết quả toán học.',
      'Đặt max_val = max(logits) và tính math.exp(x - max_val): mọi số mũ đều <= 0 nên không bao giờ tràn số!',
      'Tối thiểu sẽ luôn có một phần tử đạt x - max_val == 0 (e^0 = 1), nên tổng mẫu số luôn >= 1 (không bao giờ chia 0).',
    ],
    testCases: [
      { id: 't1', input: '1000 1000 1000', expectedOutput: '0.3333 0.3333 0.3333', isHidden: false },
      { id: 't2', input: '1000 1001', expectedOutput: '0.2689 0.7311', isHidden: false },
      { id: 't3', input: '-5000 -5000', expectedOutput: '0.5000 0.5000', isHidden: true, explanation: 'Bẫy underflow khi logits rất âm' },
    ],
    astRules: { mustUseNodes: ['Import'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c10-04',
    stageId: 10,
    moduleIds: ['m15-ai'],
    order: 4,
    title: 'Bẫy bóc JSON từ phản hồi LLM & Cắt lịch sử theo ngân sách token',
    category: 'bugfix',
    difficulty: 6,
    estimatedMinutes: 6,
    tags: ['llm', 'json-parsing', 'context-window', 'bugfix'],
    statementMarkdown: `**Mô tả bài toán:**
Khi gọi LLM ngoài thực tế, phản hồi thường kèm chữ giải thích và bọc JSON trong khối Markdown \`\`\`json ... \`\`\`, khiến \`json.loads(raw)\` văng lỗi \`JSONDecodeError\`. Hãy sửa đoạn mã để trích xuất đúng khối đối tượng JSON \`{...}\`, sau đó cắt gọn danh sách \`messages\` bằng cách chỉ giữ các tin nhắn **mới nhất từ cuối lên** sao cho tổng số từ (ước lượng token) $\\le$ \`max_tokens\`.

**Đầu vào (Input):**
* Dòng 1: Số nguyên dương \`max_tokens\`.
* Các dòng còn lại (đọc hết bằng \`sys.stdin.read()\`): Chuỗi phản hồi thô từ LLM chứa một JSON hợp lệ dạng \`{"messages": [...]}\`.

**Đầu ra (Output):**
* Các tin nhắn được giữ lại theo đúng thứ tự thời gian, mỗi tin nhắn trên $1$ dòng (nếu không giữ được tin nào in \`EMPTY\`).

**Ràng buộc (Constraints):**
* $1 \\le \\text{max\\_tokens} \\le 1000$

**Sample Test Case:**
* **Input:**
\`\`\`text
5
Day la ket qua:
\`\`\`json
{"messages": ["xin chao ban", "toi hoc python", "rat vui"]}
\`\`\`
\`\`\`
* **Output:**
\`\`\`text
toi hoc python
rat vui
\`\`\`
* **Giải thích:** Từ cuối lên: \`"rat vui"\` ($2$ từ) + \`"toi hoc python"\` ($3$ từ) $= 5 \\le 5$; thêm \`"xin chao ban"\` ($3$ từ) sẽ thành $8 > 5$ nên dừng.`,
    starterCode: `# Sửa lỗi parse JSON dính văn bản/markdown LLM và cắt lịch sử theo ngân sách token
import json
import sys

lines = sys.stdin.read().splitlines()
max_tokens = int(lines[0])
raw_response = "\\n".join(lines[1:])

data = json.loads(raw_response)
kept = data["messages"]

print("\\n".join(kept) if kept else "EMPTY")
`,
    solutionCode: `import json

max_tokens = int(input())
raw_lines = []
while True:
    try:
        raw_lines.append(input())
    except EOFError:
        break
raw_response = "\\n".join(raw_lines)

start = raw_response.find("{")
end = raw_response.rfind("}")
data = json.loads(raw_response[start:end + 1])

kept_rev = []
used = 0
for msg in reversed(data["messages"]):
    cost = len(msg.split())
    if used + cost <= max_tokens:
        kept_rev.append(msg)
        used += cost
    else:
        break

kept = list(reversed(kept_rev))
print("\\n".join(kept) if kept else "EMPTY")
`,
    hints: [
      'Trích đoạn JSON thuần giữa dấu "{" đầu tiên (raw.find("{")) và dấu "}" cuối cùng (raw.rfind("}")).',
      'Duyệt ngược danh sách tin nhắn từ cuối lên bằng reversed(data["messages"]) để ưu tiên giữ ngữ cảnh gần nhất.',
      'Đừng quên đảo ngược lại danh sách đã giữ trước khi in để bảo toàn thứ tự hội thoại.',
    ],
    testCases: [
      {
        id: 't1',
        input: '5\nDay la ket qua:\n```json\n{"messages": ["xin chao ban", "toi hoc python", "rat vui"]}\n```',
        expectedOutput: 'toi hoc python\nrat vui',
        isHidden: false,
      },
      {
        id: 't2',
        input: '2\nOK {"messages": ["mot hai ba", "bon nam sau"]}',
        expectedOutput: 'EMPTY',
        isHidden: false,
      },
      {
        id: 't3',
        input: '10\n{"messages": ["a b", "c d"]}',
        expectedOutput: 'a b\nc d',
        isHidden: true,
      },
    ],
    astRules: { mustUseNodes: ['Import'], forbidHardcodedOutput: true },
  },

  // =========================================================================
  // NHÓM 2: LUYỆN ĐỀ CHUẨN LEETCODE HỌC MÁY & DEEP LEARNING (8 BÀI)
  // =========================================================================
  {
    id: 'ar-c10-05',
    stageId: 10,
    moduleIds: ['m15-ai'],
    order: 5,
    title: 'Tự viết Hồi quy Tuyến tính bằng Gradient Descent',
    category: 'leetcode',
    difficulty: 6,
    estimatedMinutes: 10,
    tags: ['linear-regression', 'gradient-descent', 'mse'],
    statementMarkdown: `**Mô tả bài toán:**
Cài đặt thuật toán **Hồi quy Tuyến tính** $\\hat{y} = w x + b$ tối ưu hàm mất mát MSE bằng **Gradient Descent** thuần Python:
* Khởi tạo $w = 0.0$, $b = 0.0$.
* Trong mỗi epoch (lặp \`epochs\` lần):
$$dw = \\frac{2}{N} \\sum_{i=1}^{N} (\\hat{y}_i - y_i) x_i, \\qquad db = \\frac{2}{N} \\sum_{i=1}^{N} (\\hat{y}_i - y_i)$$
$$w \\leftarrow w - \\text{lr} \\cdot dw, \\qquad b \\leftarrow b - \\text{lr} \\cdot db$$
* Cuối cùng dự đoán giá trị tại \`x_test\`.

**Đầu vào (Input):**
* Dòng 1: \`N lr epochs x_test\` ($N$ nguyên, \`lr\` thực, \`epochs\` nguyên, \`x_test\` thực).
* $N$ dòng tiếp theo: Mỗi dòng gồm cặp số thực \`x_i y_i\`.

**Đầu ra (Output):**
* Một dòng duy nhất: \`w=<w:.2f> b=<b:.2f> pred=<pred:.2f>\`.

**Ràng buộc (Constraints):**
* $2 \\le N \\le 200$, $1 \\le \\text{epochs} \\le 5000$

**Sample Test Case:**
* **Input:**
\`\`\`text
4 0.05 1000 5
1 3
2 5
3 7
4 9
\`\`\`
* **Output:** \`w=2.00 b=1.00 pred=11.00\`
* **Giải thích:** Dữ liệu tuân theo đường thẳng $y = 2x + 1$; Gradient Descent hội tụ về $w = 2.00, b = 1.00$ và dự đoán $x = 5 \\Rightarrow 11.00$.`,
    starterCode: `# Cài đặt Hồi quy Tuyến tính (w*x + b) bằng Gradient Descent thuần Python
`,
    solutionCode: `parts = input().split()
n = int(parts[0])
lr = float(parts[1])
epochs = int(parts[2])
x_test = float(parts[3])

xs = []
ys = []
for _ in range(n):
    x, y = [float(v) for v in input().split()]
    xs.append(x)
    ys.append(y)

w = 0.0
b = 0.0

for _ in range(epochs):
    dw = 0.0
    db = 0.0
    for x, y in zip(xs, ys):
        err = (w * x + b) - y
        dw += err * x
        db += err
    dw = (2.0 / n) * dw
    db = (2.0 / n) * db
    w -= lr * dw
    b -= lr * db

pred = w * x_test + b
if abs(w) < 1e-9:
    w = 0.0
if abs(b) < 1e-9:
    b = 0.0
if abs(pred) < 1e-9:
    pred = 0.0

print(f"w={w:.2f} b={b:.2f} pred={pred:.2f}")
`,
    hints: [
      'Với mỗi epoch, tính đồng thời cả dw và db dựa trên giá trị (w, b) hiện tại rồi mới cập nhật cùng lúc.',
      'Chú ý dấu của sai số err = (w * x + b) - y khi cập nhật theo hướng ngược gradient (w -= lr * dw).',
      'Khử số -0.00 trước khi in bằng kiểm tra abs(val) < 1e-9.',
    ],
    testCases: [
      { id: 't1', input: '4 0.05 1000 5\n1 3\n2 5\n3 7\n4 9', expectedOutput: 'w=2.00 b=1.00 pred=11.00', isHidden: false },
      { id: 't2', input: '3 0.05 1000 10\n0 0\n1 3\n2 6', expectedOutput: 'w=3.00 b=0.00 pred=30.00', isHidden: false },
      { id: 't3', input: '3 0.05 1000 0\n0 5\n1 4\n2 3', expectedOutput: 'w=-1.00 b=5.00 pred=5.00', isHidden: true },
    ],
    astRules: { mustUseNodes: ['For'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c10-06',
    stageId: 10,
    moduleIds: ['m15-ai'],
    order: 6,
    title: 'Hồi quy Logistic & Đọc Ma trận nhầm lẫn (Confusion Matrix)',
    category: 'leetcode',
    difficulty: 6,
    estimatedMinutes: 8,
    tags: ['logistic-regression', 'sigmoid', 'confusion-matrix'],
    statementMarkdown: `**Mô tả bài toán:**
Cho mô hình **Hồi quy Logistic** đã huấn luyện gồm vector trọng số $w \\in \\mathbb{R}^D$, hệ số chặn $b$ và ngưỡng phân loại \`threshold\`. Với mỗi mẫu dữ liệu $(x, y_{\\text{true}})$, tính xác suất:
$$z = w \\cdot x + b, \\qquad p = \\sigma(z) = \\frac{1}{1 + e^{-z}}$$
Dự đoán $\\hat{y} = 1$ nếu $p \\ge \\text{threshold}$, ngược lại $\\hat{y} = 0$. Hãy lập Ma trận nhầm lẫn (\`TP, FP, FN, TN\`) và tính \`F1-Score\`.

**Đầu vào (Input):**
* Dòng 1: Ba giá trị \`D N threshold\`.
* Dòng 2: $D$ số thực của vector $w$, theo sau là số thực $b$ (tổng $D + 1$ số).
* $N$ dòng tiếp theo: $D$ số thực của đặc trưng $x$ và số nguyên \`y_true\` (\`0\` hoặc \`1\`).

**Đầu ra (Output):**
* Dòng 1: \`TP=<tp> FP=<fp> FN=<fn> TN=<tn>\`.
* Dòng 2: \`F1=<f1:.2f>\`.

**Ràng buộc (Constraints):**
* $1 \\le D \\le 50$, $1 \\le N \\le 1000$

**Sample Test Case:**
* **Input:**
\`\`\`text
2 4 0.5
1 1 -5
3 3 1
2 2 0
4 2 0
1 1 1
\`\`\`
* **Output:**
\`\`\`text
TP=1 FP=1 FN=1 TN=1
F1=0.50
\`\`\`
* **Giải thích:** Có đúng $1$ dự đoán đúng dương, $1$ báo giả dương, $1$ bỏ sót dương và $1$ đúng âm $\\Rightarrow F_1 = 0.50$.`,
    starterCode: `# Cài đặt suy luận Hồi quy Logistic (Sigmoid ổn định số học) và lập Ma trận nhầm lẫn
import math
`,
    solutionCode: `import math

def sigmoid(z):
    if z >= 0:
        return 1.0 / (1.0 + math.exp(-z))
    ez = math.exp(z)
    return ez / (1.0 + ez)

parts = input().split()
d, n, thresh = int(parts[0]), int(parts[1]), float(parts[2])
params = [float(x) for x in input().split()]
w = params[:d]
b = params[d]

tp = fp = fn = tn = 0
for _ in range(n):
    row = input().split()
    x = [float(v) for v in row[:d]]
    y_true = int(row[d])
    z = sum(wi * xi for wi, xi in zip(w, x)) + b
    y_pred = 1 if sigmoid(z) >= thresh else 0

    if y_true == 1 and y_pred == 1:
        tp += 1
    elif y_true == 0 and y_pred == 1:
        fp += 1
    elif y_true == 1 and y_pred == 0:
        fn += 1
    else:
        tn += 1

p = tp / (tp + fp) if (tp + fp) > 0 else 0.0
r = tp / (tp + fn) if (tp + fn) > 0 else 0.0
f1 = (2 * p * r / (p + r)) if (p + r) > 0 else 0.0

print(f"TP={tp} FP={fp} FN={fn} TN={tn}")
print(f"F1={f1:.2f}")
`,
    hints: [
      'Viết hàm sigmoid(z) tách 2 nhánh z >= 0 và z < 0 để không bao giờ bị OverflowError khi z rất âm (như z = -1000).',
      'Tính tích vô hướng z = sum(wi * xi for wi, xi in zip(w, x)) + b.',
      'Đếm đủ 4 ô TP, FP, FN, TN rồi tính F1 có bảo vệ chia cho 0.',
    ],
    testCases: [
      { id: 't1', input: '2 4 0.5\n1 1 -5\n3 3 1\n2 2 0\n4 2 0\n1 1 1', expectedOutput: 'TP=1 FP=1 FN=1 TN=1\nF1=0.50', isHidden: false },
      { id: 't2', input: '1 3 0.5\n2 0\n1000 1\n-1000 0\n0 1', expectedOutput: 'TP=2 FP=0 FN=0 TN=1\nF1=1.00', isHidden: true, explanation: 'Bẫy biên z = -1000 và z = 0 (p = 0.5 >= 0.5)' },
    ],
    astRules: { mustUseNodes: ['FunctionDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c10-07',
    stageId: 10,
    moduleIds: ['m15-ai'],
    order: 7,
    title: 'Đánh giá chéo K-Fold Cross-Validation chống rò rỉ',
    category: 'leetcode',
    difficulty: 6,
    estimatedMinutes: 10,
    tags: ['cross-validation', 'k-fold', 'ml-evaluation'],
    statementMarkdown: `**Mô tả bài toán:**
Cho $N$ mẫu 1 chiều $(x_i, y_i)$ ($y_i \\in \\{0, 1\\}$) và số phần $K$ ($N$ chia hết cho $K$). Chia dữ liệu thành $K$ phần liên tiếp bằng nhau (mỗi phần $S = N / K$ mẫu). Ở vòng đánh giá thứ $f$ ($0 \\le f < K$):
* Lấy phần $f$ (chỉ số $[f \\cdot S, (f + 1) \\cdot S)$) làm tập **Validation**, toàn bộ phần còn lại làm tập **Train**.
* Chỉ dùng tập **Train** tính trung bình $\\mu_0$ (nhóm nhãn \`0\`) và $\\mu_1$ (nhóm nhãn \`1\`), đặt ngưỡng $t = \\frac{\\mu_0 + \\mu_1}{2}$.
* Dự đoán trên **Validation**: nếu $\\mu_1 \\ge \\mu_0$ thì đoán \`1\` khi $x \\ge t$; ngược lại đoán \`1\` khi $x \\le t$. Tính độ chính xác (Accuracy) của fold đó.

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên dương $N, K$.
* $N$ dòng tiếp theo: \`<x_i> <y_i>\`.

**Đầu ra (Output):**
* $K$ dòng: \`Fold <1..K>: <acc:.2f>\`.
* Dòng cuối: \`Mean CV: <mean_acc:.2f>\`.

**Ràng buộc (Constraints):**
* $2 \\le K \\le N \\le 500$, $N \\bmod K = 0$, mọi tập Train đều có đủ cả 2 nhãn \`0\` và \`1\`.

**Sample Test Case:**
* **Input:**
\`\`\`text
4 2
1 0
10 1
2 0
9 1
\`\`\`
* **Output:**
\`\`\`text
Fold 1: 1.00
Fold 2: 1.00
Mean CV: 1.00
\`\`\`
* **Giải thích:** Cả hai fold đều học được ngưỡng $t = 5.5$ từ tập Train và dự đoán chính xác $100\\%$ trên Validation.`,
    starterCode: `# Cài đặt vòng lặp K-Fold Cross-Validation tính Accuracy từng fold và Mean CV
`,
    solutionCode: `n, k = [int(x) for x in input().split()]
data = []
for _ in range(n):
    x, y = input().split()
    data.append((float(x), int(y)))

fold_size = n // k
accs = []

for f in range(k):
    start = f * fold_size
    end = start + fold_size
    val_set = data[start:end]
    train_set = data[:start] + data[end:]

    c0 = [x for x, y in train_set if y == 0]
    c1 = [x for x, y in train_set if y == 1]
    mu0 = sum(c0) / len(c0)
    mu1 = sum(c1) / len(c1)
    thresh = (mu0 + mu1) / 2.0

    correct = 0
    for x, y in val_set:
        if mu1 >= mu0:
            pred = 1 if x >= thresh else 0
        else:
            pred = 1 if x <= thresh else 0
        if pred == y:
            correct += 1

    acc = correct / len(val_set)
    accs.append(acc)
    print(f"Fold {f + 1}: {acc:.2f}")

print(f"Mean CV: {sum(accs) / len(accs):.2f}")
`,
    hints: [
      'Tách tập bằng cắt lát rất gọn: val_set = data[start:end], train_set = data[:start] + data[end:].',
      'Mọi phép tính thống kê (mu0, mu1, thresh) chỉ được thực hiện trên train_set của từng fold.',
      'Chú ý hỗ trợ cả hai chiều phân bố (mu1 >= mu0 và mu1 < mu0).',
    ],
    testCases: [
      { id: 't1', input: '4 2\n1 0\n10 1\n2 0\n9 1', expectedOutput: 'Fold 1: 1.00\nFold 2: 1.00\nMean CV: 1.00', isHidden: false },
      { id: 't2', input: '4 2\n2 0\n1 1\n9 0\n10 1', expectedOutput: 'Fold 1: 0.50\nFold 2: 0.50\nMean CV: 0.50', isHidden: true },
    ],
    astRules: { mustUseNodes: ['For'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c10-08',
    stageId: 10,
    moduleIds: ['m15-ai'],
    order: 8,
    title: 'Gom cụm khách hàng (K-Means) từ gốc',
    category: 'leetcode',
    difficulty: 7,
    estimatedMinutes: 12,
    tags: ['k-means', 'clustering', 'unsupervised-learning'],
    statementMarkdown: `**Mô tả bài toán:**
Cài đặt thuật toán học không giám sát **K-Means** cho $N$ điểm 2D $(x_i, y_i)$:
1. Khởi tạo $K$ tâm cụm ban đầu đúng bằng **$K$ điểm đầu tiên** của đầu vào ($C_0, \\dots, C_{K-1}$).
2. Lặp tối đa \`max_iter\` vòng:
   * **Bước gán (Assign):** Gán mỗi điểm vào cụm có khoảng cách Euclid bình phương $(x - c_x)^2 + (y - c_y)^2$ nhỏ nhất (hòa chọn cụm có chỉ số nhỏ hơn). Nếu không có điểm nào đổi cụm so với vòng trước, dừng sớm.
   * **Bước cập nhật (Update):** Tính lại tọa độ từng tâm bằng trung bình cộng các điểm thuộc cụm đó (nếu cụm rỗng thì giữ nguyên tâm cũ).

**Đầu vào (Input):**
* Dòng 1: Ba số nguyên dương $N, K, \\text{max\\_iter}$.
* $N$ dòng tiếp theo: Tọa độ số thực \`x_i y_i\`.

**Đầu ra (Output):**
* Dòng 1: \`LABELS: <c_0> <c_1> ... <c_{N-1}>\`.
* $K$ dòng tiếp theo: \`C<idx>: <cx:.2f> <cy:.2f>\`.

**Ràng buộc (Constraints):**
* $1 \\le K \\le N \\le 500$, $1 \\le \\text{max\\_iter} \\le 100$

**Sample Test Case:**
* **Input:**
\`\`\`text
4 2 10
0 0
10 10
0 2
10 12
\`\`\`
* **Output:**
\`\`\`text
LABELS: 0 1 0 1
C0: 0.00 1.00
C1: 10.00 11.00
\`\`\`
* **Giải thích:** Hai cụm tách rõ quanh tâm $(0.00, 1.00)$ và $(10.00, 11.00)$.`,
    starterCode: `# Cài đặt thuật toán gom cụm K-Means 2D từ gốc (Assign -> Update -> Dừng sớm khi hội tụ)
`,
    solutionCode: `n, k, max_iter = [int(x) for x in input().split()]
points = [tuple(float(v) for v in input().split()) for _ in range(n)]

centroids = [points[i] for i in range(k)]
labels = [-1] * n

for _ in range(max_iter):
    new_labels = []
    for px, py in points:
        best_c = 0
        best_dist = float("inf")
        for idx, (cx, cy) in enumerate(centroids):
            dist = (px - cx) ** 2 + (py - cy) ** 2
            if dist < best_dist:
                best_dist = dist
                best_c = idx
        new_labels.append(best_c)

    if new_labels == labels:
        break
    labels = new_labels

    new_centroids = []
    for idx in range(k):
        members = [points[i] for i in range(n) if labels[i] == idx]
        if members:
            mx = sum(p[0] for p in members) / len(members)
            my = sum(p[1] for p in members) / len(members)
            new_centroids.append((mx, my))
        else:
            new_centroids.append(centroids[idx])
    centroids = new_centroids

print("LABELS: " + " ".join(str(c) for c in labels))
for idx, (cx, cy) in enumerate(centroids):
    print(f"C{idx}: {cx:.2f} {cy:.2f}")
`,
    hints: [
      'So sánh khoảng cách bình phương (px - cx)**2 + (py - cy)**2 cho cùng thứ tự với khoảng cách Euclid mà nhanh hơn vì không cần gọi sqrt.',
      'Dùng dấu < ngặt khi cập nhật best_dist để tự động chọn cụm có chỉ số nhỏ hơn khi khoảng cách bằng nhau.',
      'Nếu cụm nào không có thành viên nào (if not members), nhớ giữ nguyên tọa độ tâm cũ tránh chia cho 0.',
    ],
    testCases: [
      { id: 't1', input: '4 2 10\n0 0\n10 10\n0 2\n10 12', expectedOutput: 'LABELS: 0 1 0 1\nC0: 0.00 1.00\nC1: 10.00 11.00', isHidden: false },
      { id: 't2', input: '3 1 5\n1 2\n3 4\n5 6', expectedOutput: 'LABELS: 0 0 0\nC0: 3.00 4.00', isHidden: true },
    ],
    astRules: { mustUseNodes: ['For'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c10-09',
    stageId: 10,
    moduleIds: ['m15-ai'],
    order: 9,
    title: 'Bộ lọc thư rác: Multinomial Naive Bayes với Laplace Smoothing',
    category: 'leetcode',
    difficulty: 7,
    estimatedMinutes: 12,
    tags: ['naive-bayes', 'nlp', 'spam-filter', 'laplace-smoothing'],
    statementMarkdown: `**Mô tả bài toán:**
Xây dựng bộ phân loại văn bản **Multinomial Naive Bayes** từ gốc cho $2$ lớp \`SPAM\` và \`HAM\`:
* Tập từ vựng $V$ là tập hợp tất cả các từ chữ thường khác nhau xuất hiện trong tập huấn luyện.
* Với mỗi tin nhắn kiểm thử (đưa về chữ thường), tính điểm log-xác suất cho từng lớp $c \\in \\{\\text{SPAM}, \\text{HAM}\\}$ với làm mượt Laplace ($\\alpha = 1$), chỉ cộng các từ $w \\in V$:
$$\\text{Score}(c) = \\ln \\frac{N_c}{N} + \\sum_{w \\in \\text{doc},\\; w \\in V} \\ln \\frac{\\text{count}(w, c) + 1}{\\text{total\\_words}(c) + |V|}$$
* Chọn lớp có điểm cao hơn (nếu bằng nhau chọn \`HAM\`).

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên dương $N$ (số mẫu train) và $Q$ (số tin nhắn cần phân loại).
* $N$ dòng tiếp theo: \`<SPAM|HAM> <noi dung tin nhan>\`.
* $Q$ dòng tiếp theo: Nội dung tin nhắn cần dự đoán.

**Đầu ra (Output):**
* $Q$ dòng: \`SPAM\` hoặc \`HAM\`.

**Ràng buộc (Constraints):**
* $2 \\le N \\le 500$, $1 \\le Q \\le 200$ (tập train có ít nhất $1$ \`SPAM\` và $1$ \`HAM\`).

**Sample Test Case:**
* **Input:**
\`\`\`text
4 2
SPAM trung thuong qua tang
SPAM qua tang mien phi
HAM hop nhom chieu nay
HAM bao cao du an
trung thuong mien phi
bao cao hop nhom
\`\`\`
* **Output:**
\`\`\`text
SPAM
HAM
\`\`\`
* **Giải thích:** Các từ \`trung, thuong, mien, phi\` nghiêng hẳn về \`SPAM\`, còn \`bao, cao, hop, nhom\` thuộc \`HAM\`.`,
    starterCode: `# Cài đặt bộ lọc thư rác Multinomial Naive Bayes dùng log-xác suất & Laplace Smoothing
import math
`,
    solutionCode: `import math

n, q = [int(x) for x in input().split()]
doc_count = {"SPAM": 0, "HAM": 0}
word_count = {"SPAM": {}, "HAM": {}}
total_words = {"SPAM": 0, "HAM": 0}
vocab = set()

for _ in range(n):
    label, text = input().split(maxsplit=1)
    doc_count[label] += 1
    for w in text.lower().split():
        vocab.add(w)
        word_count[label][w] = word_count[label].get(w, 0) + 1
        total_words[label] += 1

vocab_size = len(vocab)

for _ in range(q):
    words = input().lower().split()
    scores = {}
    for label in ("SPAM", "HAM"):
        score = math.log(doc_count[label] / n)
        denom = total_words[label] + vocab_size
        for w in words:
            if w in vocab:
                score += math.log((word_count[label].get(w, 0) + 1) / denom)
        scores[label] = score
    print("SPAM" if scores["SPAM"] > scores["HAM"] else "HAM")
`,
    hints: [
      'Dùng tổng các logarit (math.log) thay vì nhân trực tiếp nhiều xác suất nhỏ để tránh tràn dưới (underflow) về 0.',
      'Laplace Smoothing (+1 ở tử số và +|V| ở mẫu số) đảm bảo một từ chưa từng xuất hiện trong lớp SPAM vẫn có xác suất khác 0.',
      'Nếu điểm hai lớp bằng nhau thì dùng điều kiện scores["SPAM"] > scores["HAM"] để mặc định trả về HAM.',
    ],
    testCases: [
      {
        id: 't1',
        input: '4 2\nSPAM trung thuong qua tang\nSPAM qua tang mien phi\nHAM hop nhom chieu nay\nHAM bao cao du an\ntrung thuong mien phi\nbao cao hop nhom',
        expectedOutput: 'SPAM\nHAM',
        isHidden: false,
      },
      {
        id: 't2',
        input: '2 2\nSPAM giam gia soc\nHAM lich hoc tuan nay\ngiam gia\ntu la chua gap',
        expectedOutput: 'SPAM\nHAM',
        isHidden: true,
        explanation: 'Từ ngoài từ vựng + ưu tiên HAM khi hòa',
      },
    ],
    astRules: { mustUseNodes: ['Import', 'For'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c10-10',
    stageId: 10,
    moduleIds: ['m15-ai'],
    order: 10,
    title: 'Lan truyền xuôi (Forward Pass) của Mạng Nơ-ron 2 lớp',
    category: 'leetcode',
    difficulty: 7,
    estimatedMinutes: 10,
    tags: ['neural-network', 'forward-pass', 'relu', 'softmax'],
    statementMarkdown: `**Mô tả bài toán:**
Cài đặt pha **Lan truyền xuôi (Forward Pass)** cho mạng Nơ-ron truyền thẳng $2$ lớp có kiến trúc \`2 -> 2 (ReLU) -> 2 (Softmax)\`:
1. Lớp ẩn: $h_i = \\max\\left(0,\\; \\sum_{j=0}^{1} W^{(1)}_{i,j} x_j + b^{(1)}_i\\right)$
2. Lớp ra: $z_i = \\sum_{j=0}^{1} W^{(2)}_{i,j} h_j + b^{(2)}_i$, sau đó $p = \\text{Softmax}(z)$ (ổn định số học).
3. Lớp dự đoán là chỉ số có xác suất lớn nhất (hòa chọn \`0\`).

**Đầu vào (Input):**
* Dòng 1: Vector đầu vào $x_0, x_1$.
* Dòng 2–3: Ma trận $W^{(1)}$ ($2 \\times 2$).
* Dòng 4: Vector bias $b^{(1)}_0, b^{(1)}_1$.
* Dòng 5–6: Ma trận $W^{(2)}$ ($2 \\times 2$).
* Dòng 7: Vector bias $b^{(2)}_0, b^{(2)}_1$.

**Đầu ra (Output):**
* Dòng 1: \`PROBS: <p0:.4f> <p1:.4f>\`.
* Dòng 2: \`PRED: <0 hoặc 1>\`.

**Ràng buộc (Constraints):**
* Tất cả đầu vào là số thực.

**Sample Test Case:**
* **Input:**
\`\`\`text
1 -2
1 0
0 1
0 0
2 1
2 -5
0 0
\`\`\`
* **Output:**
\`\`\`text
PROBS: 0.5000 0.5000
PRED: 0
\`\`\`
* **Giải thích:** $W^{(1)}x + b^{(1)} = [1, -2] \\xrightarrow{\\text{ReLU}} h = [1, 0] \\Rightarrow z = [2, 2] \\xrightarrow{\\text{Softmax}} [0.5, 0.5]$.`,
    starterCode: `# Cài đặt lan truyền xuôi (Forward Pass) mạng nơ-ron 2 lớp: Linear -> ReLU -> Linear -> Softmax
import math
`,
    solutionCode: `import math

def linear(W, x, b):
    return [sum(w * xi for w, xi in zip(row, x)) + bi for row, bi in zip(W, b)]

def relu(vec):
    return [v if v > 0 else 0.0 for v in vec]

def softmax(vec):
    m = max(vec)
    exps = [math.exp(v - m) for v in vec]
    s = sum(exps)
    return [e / s for e in exps]

x = [float(v) for v in input().split()]
W1 = [[float(v) for v in input().split()] for _ in range(2)]
b1 = [float(v) for v in input().split()]
W2 = [[float(v) for v in input().split()] for _ in range(2)]
b2 = [float(v) for v in input().split()]

h = relu(linear(W1, x, b1))
z = linear(W2, h, b2)
probs = softmax(z)
pred = 0 if probs[0] >= probs[1] else 1

print(f"PROBS: {probs[0]:.4f} {probs[1]:.4f}")
print(f"PRED: {pred}")
`,
    hints: [
      'Tách thành 3 hàm sạch linear(W, x, b), relu(vec) và softmax(vec) giống hệt cấu trúc các layer của PyTorch.',
      'ReLU đơn giản chỉ là max(0.0, v) — nó dập các giá trị âm thành 0 để tạo tính phi tuyến cho mạng.',
      'Dùng probs[0] >= probs[1] để khi xác suất bằng nhau thì ưu tiên lớp 0.',
    ],
    testCases: [
      { id: 't1', input: '1 -2\n1 0\n0 1\n0 0\n2 1\n2 -5\n0 0', expectedOutput: 'PROBS: 0.5000 0.5000\nPRED: 0', isHidden: false },
      { id: 't2', input: '2 3\n1 -1\n1 1\n0 0\n0 1\n0 0\n0 0', expectedOutput: 'PROBS: 0.9933 0.0067\nPRED: 0', isHidden: false },
      { id: 't3', input: '2 3\n1 -1\n1 1\n0 0\n0 0\n0 1\n0 -5', expectedOutput: 'PROBS: 0.5000 0.5000\nPRED: 0', isHidden: true },
    ],
    astRules: { mustUseNodes: ['FunctionDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c10-11',
    stageId: 10,
    moduleIds: ['m15-ai'],
    order: 11,
    title: 'Lan truyền ngược (Backpropagation) theo Quy tắc dây chuyền',
    category: 'leetcode',
    difficulty: 8,
    estimatedMinutes: 12,
    tags: ['backpropagation', 'chain-rule', 'deep-learning', 'sigmoid'],
    statementMarkdown: `**Mô tả bài toán:**
Hiểu tận gốc cách mạng Nơ-ron tự học bằng cách cài đặt chính xác $1$ bước **Forward + Backpropagation + Cập nhật trọng số** cho mạng 2 lớp \`1 -> 1 (Sigmoid) -> 1 (Sigmoid)\` với hàm mất mát $L = \\frac{1}{2}(\\hat{y} - y)^2$:
* **Forward:** $z_1 = w_1 x + b_1$, $a_1 = \\sigma(z_1)$, $z_2 = w_2 a_1 + b_2$, $\\hat{y} = \\sigma(z_2)$.
* **Backward (Chain Rule):**
  * $\\delta_2 = (\\hat{y} - y) \\cdot \\hat{y}(1 - \\hat{y})$, $\\quad dw_2 = \\delta_2 a_1$, $\\quad db_2 = \\delta_2$
  * $\\delta_1 = \\delta_2 w_2 \\cdot a_1(1 - a_1)$, $\\quad dw_1 = \\delta_1 x$, $\\quad db_1 = \\delta_1$
* **Update:** $w_1' = w_1 - \\text{lr}\\cdot dw_1$, $b_1' = b_1 - \\text{lr}\\cdot db_1$, $w_2' = w_2 - \\text{lr}\\cdot dw_2$, $b_2' = b_2 - \\text{lr}\\cdot db_2$.

**Đầu vào (Input):**
* Dòng 1: Ba số thực \`x y lr\`.
* Dòng 2: Bốn số thực \`w1 b1 w2 b2\`.

**Đầu ra (Output):**
* Dòng 1: \`LOSS: <L:.4f>\`.
* Dòng 2: \`NEW: <w1':.4f> <b1':.4f> <w2':.4f> <b2':.4f>\`.

**Ràng buộc (Constraints):**
* Các tham số đều là số thực hữu hạn.

**Sample Test Case:**
* **Input:**
\`\`\`text
2 1 1.0
0 0 2 -1
\`\`\`
* **Output:**
\`\`\`text
LOSS: 0.1250
NEW: 0.1250 0.0625 2.0625 -0.8750
\`\`\`
* **Giải thích:** $a_1 = 0.5, \\hat{y} = 0.5, L = 0.125$; đạo hàm lan ngược từ lớp 2 ($\\delta_2 = -0.125$) về lớp 1 ($\\delta_1 = -0.0625$) giúp cập nhật đồng bộ cả 4 tham số.`,
    starterCode: `# Cài đặt 1 bước Forward + Backpropagation (Chain Rule) cho mạng Sigmoid 2 lớp
import math
`,
    solutionCode: `import math

def sigmoid(z):
    if z >= 0:
        return 1.0 / (1.0 + math.exp(-z))
    ez = math.exp(z)
    return ez / (1.0 + ez)

x, y, lr = [float(v) for v in input().split()]
w1, b1, w2, b2 = [float(v) for v in input().split()]

# Forward pass
z1 = w1 * x + b1
a1 = sigmoid(z1)
z2 = w2 * a1 + b2
y_hat = sigmoid(z2)
loss = 0.5 * (y_hat - y) ** 2

# Backward pass (Chain Rule)
delta2 = (y_hat - y) * y_hat * (1.0 - y_hat)
dw2 = delta2 * a1
db2 = delta2

delta1 = delta2 * w2 * a1 * (1.0 - a1)
dw1 = delta1 * x
db1 = delta1

# Gradient Descent update
w1_new = w1 - lr * dw1
b1_new = b1 - lr * db1
w2_new = w2 - lr * dw2
b2_new = b2 - lr * db2

print(f"LOSS: {loss:.4f}")
print(f"NEW: {w1_new:.4f} {b1_new:.4f} {w2_new:.4f} {b2_new:.4f}")
`,
    hints: [
      'Đạo hàm của hàm Sigmoid rất gọn đẹp: sigma\'(z) = a * (1 - a) với a = sigma(z).',
      'QUAN TRỌNG: Tính delta1 phải dùng giá trị w2 CŨ (trước khi cập nhật sang w2_new)!',
      'Kiểm tra thứ tự in 4 tham số mới: w1_new, b1_new, w2_new, b2_new.',
    ],
    testCases: [
      { id: 't1', input: '2 1 1.0\n0 0 2 -1', expectedOutput: 'LOSS: 0.1250\nNEW: 0.1250 0.0625 2.0625 -0.8750', isHidden: false },
      { id: 't2', input: '2 1 1.0\n0 0 0 0', expectedOutput: 'LOSS: 0.1250\nNEW: 0.0000 0.0000 0.0625 0.1250', isHidden: false, explanation: 'Bẫy dead gradient khi w2 = 0 làm delta1 = 0' },
      { id: 't3', input: '1 0 0.5\n0 0 0 0', expectedOutput: 'LOSS: 0.1250\nNEW: 0.0000 0.0000 -0.0312 -0.0625', isHidden: true },
    ],
    astRules: { mustUseNodes: ['FunctionDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c10-12',
    stageId: 10,
    moduleIds: ['m15-ai'],
    order: 12,
    title: 'Cơ chế Self-Attention cốt lõi của kiến trúc Transformer',
    category: 'leetcode',
    difficulty: 8,
    estimatedMinutes: 12,
    tags: ['transformer', 'self-attention', 'llm-core', 'softmax'],
    statementMarkdown: `**Mô tả bài toán:**
Trái tim của mọi mô hình ngôn ngữ lớn (GPT, Gemini, Claude) là cơ chế **Scaled Dot-Product Self-Attention**:
$$\\text{Attention}(Q, K, V) = \\text{softmax}\\left(\\frac{Q K^T}{\\sqrt{d_k}}\\right) V$$
Cho $N$ token và chiều vector $D = d_k$ với 3 ma trận $Q, K, V$ (mỗi ma trận kích thước $N \\times D$). Hãy tính ma trận đầu ra kích thước $N \\times D$ (dùng Softmax ổn định số học trên từng hàng).

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên dương $N, D$.
* $N$ dòng tiếp theo: Ma trận $Q$ ($N \\times D$).
* $N$ dòng tiếp theo: Ma trận $K$ ($N \\times D$).
* $N$ dòng tiếp theo: Ma trận $V$ ($N \\times D$).

**Đầu ra (Output):**
* $N$ dòng, mỗi dòng gồm $D$ số thực làm tròn $2$ chữ số thập phân cách nhau bởi dấu cách.

**Ràng buộc (Constraints):**
* $1 \\le N, D \\le 50$

**Sample Test Case:**
* **Input:**
\`\`\`text
2 1
1
0
100
-100
10
20
\`\`\`
* **Output:**
\`\`\`text
10.00
15.00
\`\`\`
* **Giải thích:** Token 0 chú ý $100\\%$ vào $V_0 = 10$ (trọng số \`[1, 0]\`), còn Token 1 chú ý đều $50\\%/50\\%$ vào cả $V_0$ và $V_1$ ($\\frac{10 + 20}{2} = 15.00$).`,
    starterCode: `# Cài đặt công thức Scaled Dot-Product Self-Attention: softmax(Q @ K^T / sqrt(D)) @ V
import math
`,
    solutionCode: `import math

def softmax(row):
    m = max(row)
    exps = [math.exp(x - m) for x in row]
    s = sum(exps)
    return [e / s for e in exps]

n, d = [int(x) for x in input().split()]
Q = [[float(x) for x in input().split()] for _ in range(n)]
K = [[float(x) for x in input().split()] for _ in range(n)]
V = [[float(x) for x in input().split()] for _ in range(n)]

scale = math.sqrt(d)

for i in range(n):
    scores = [
        sum(Q[i][t] * K[j][t] for t in range(d)) / scale
        for j in range(n)
    ]
    weights = softmax(scores)
    out_vec = [
        sum(weights[j] * V[j][t] for j in range(n))
        for t in range(d)
    ]
    print(" ".join(f"{val:.2f}" for val in out_vec))
`,
    hints: [
      'Với mỗi token i, tính điểm tương đồng với mọi token j bằng tích vô hướng Q[i] · K[j] rồi chia cho math.sqrt(d).',
      'Áp dụng hàm softmax ổn định số học lên hàng điểm dài N đó để thu được các trọng số chú ý weights[0..N-1] có tổng bằng 1.',
      'Vector đầu ra của token i là tổ hợp tuyến tính của tất cả vector V[j] theo trọng số weights[j].',
    ],
    testCases: [
      { id: 't1', input: '2 1\n1\n0\n100\n-100\n10\n20', expectedOutput: '10.00\n15.00', isHidden: false },
      {
        id: 't2',
        input: '2 4\n1 0 0 0\n0 0 0 0\n0 0 0 0\n0 0 0 0\n2 4 6 8\n6 8 10 12',
        expectedOutput: '4.00 6.00 8.00 10.00\n4.00 6.00 8.00 10.00',
        isHidden: false,
      },
      { id: 't3', input: '2 1\n0\n0\n10\n10\n1\n3', expectedOutput: '2.00\n2.00', isHidden: true },
    ],
    astRules: { mustUseNodes: ['FunctionDef'], forbidHardcodedOutput: true },
  },

  // =========================================================================
  // NHÓM 3: TỔNG HỢP ỨNG DỤNG AI & AGENT THỰC CHIẾN (4 BÀI)
  // =========================================================================
  {
    id: 'ar-c10-13',
    stageId: 10,
    moduleIds: ['m15-ai'],
    order: 13,
    title: 'Xây dựng công cụ Tìm kiếm Ngữ nghĩa (Mini RAG)',
    category: 'synthesis',
    difficulty: 7,
    estimatedMinutes: 12,
    tags: ['rag', 'chunking', 'retrieval', 'jaccard'],
    statementMarkdown: `**Mô tả bài toán:**
Cài đặt hai bước nền tảng của kiến trúc **RAG (Retrieval-Augmented Generation)**:
1. **Cắt đoạn có gối đầu (Overlapping Chunking):** Cho văn bản gồm các từ, kích thước đoạn \`chunk_size\` và độ gối đầu \`overlap\` (bước nhảy \`step = chunk_size - overlap\`). Tạo các đoạn bắt đầu tại vị trí \`0, step, 2*step, ...\`, mỗi đoạn lấy tối đa \`chunk_size\` từ, và **dừng ngay sau đoạn đã chạm tới cuối văn bản**.
2. **Truy xuất Top-K (Retrieval):** Với câu hỏi \`query\`, tính điểm tương đồng **Jaccard** (không phân biệt hoa/thường) giữa tập từ của \`query\` ($A$) và tập từ của từng chunk ($B$):
$$J(A, B) = \\frac{|A \\cap B|}{|A \\cup B|}$$
Xếp hạng theo điểm giảm dần (hòa ưu tiên chỉ số chunk nhỏ hơn) và in Top $K$.

**Đầu vào (Input):**
* Dòng 1: Ba số nguyên \`chunk_size overlap K\`.
* Dòng 2: Văn bản nguồn.
* Dòng 3: Câu hỏi \`query\`.

**Đầu ra (Output):**
* Dòng 1: \`CHUNKS: <tong_so_chunk>\`.
* Tối đa $K$ dòng tiếp theo: \`#<idx> (<score:.4f>): <noi_dung_chunk>\`.

**Ràng buộc (Constraints):**
* $0 \\le \\text{overlap} < \\text{chunk\\_size} \\le 100$, $K \\ge 1$

**Sample Test Case:**
* **Input:**
\`\`\`text
4 1 2
python la ngon ngu lap trinh ai rat manh
lap trinh ai
\`\`\`
* **Output:**
\`\`\`text
CHUNKS: 3
#1 (0.7500): ngu lap trinh ai
#2 (0.2000): ai rat manh
\`\`\`
* **Giải thích:** Văn bản $9$ từ cắt thành $3$ chunk bước nhảy $3$; chunk \`#1\` trùng $3/4 = 0.7500$, chunk \`#2\` (\`ai rat manh\`) trùng $1/5 = 0.2000$.`,
    starterCode: `# Xây dựng Mini RAG: cắt đoạn có gối đầu (overlap) và truy xuất Top K theo điểm Jaccard
`,
    solutionCode: `chunk_size, overlap, k = [int(x) for x in input().split()]
words = input().split()
query_set = set(input().lower().split())

step = chunk_size - overlap
chunks = []
pos = 0
while pos < len(words):
    part = words[pos:pos + chunk_size]
    chunks.append(" ".join(part))
    if pos + chunk_size >= len(words):
        break
    pos += step

scored = []
for idx, text in enumerate(chunks):
    c_set = set(text.lower().split())
    union_len = len(query_set | c_set)
    score = len(query_set & c_set) / union_len if union_len > 0 else 0.0
    scored.append((idx, score, text))

scored.sort(key=lambda item: (-item[1], item[0]))

print(f"CHUNKS: {len(chunks)}")
for idx, score, text in scored[:k]:
    print(f"#{idx} ({score:.4f}): {text}")
`,
    hints: [
      'Điều kiện dừng khi chunking: ngay khi pos + chunk_size >= len(words) thì break để tránh tạo thêm các đoạn đuôi thừa bị bao trọn trong đoạn trước.',
      'Dùng phép giao (&) và hợp (|) trên set để tính nhanh hệ số Jaccard.',
      'Sắp xếp với key=lambda item: (-item[1], item[0]) rồi in tối đa K dòng.',
    ],
    testCases: [
      {
        id: 't1',
        input: '4 1 2\npython la ngon ngu lap trinh ai rat manh\nlap trinh ai',
        expectedOutput: 'CHUNKS: 3\n#1 (0.7500): ngu lap trinh ai\n#2 (0.2000): ai rat manh',
        isHidden: false,
      },
      {
        id: 't2',
        input: '5 2 1\nhoc python 314\npython',
        expectedOutput: 'CHUNKS: 1\n#0 (0.3333): hoc python 314',
        isHidden: true,
        explanation: 'Văn bản ngắn hơn chunk_size tạo đúng 1 chunk',
      },
    ],
    astRules: { mustUseNodes: ['While'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c10-14',
    stageId: 10,
    moduleIds: ['m15-ai'],
    order: 14,
    title: 'Bộ định tuyến Ý định & Kiểm định Schema JSON (Structured Output)',
    category: 'synthesis',
    difficulty: 7,
    estimatedMinutes: 10,
    tags: ['structured-output', 'llm-router', 'json-schema', 'validation'],
    statementMarkdown: `**Mô tả bài toán:**
Trong hệ thống AI Production, kết quả JSON trả về từ LLM bắt buộc phải qua tầng kiểm định Schema (tương tự Pydantic) trước khi định tuyến. Cho $Q$ dòng chuỗi phản hồi, hãy kiểm định từng dòng theo đúng $4$ luật:
1. Parse được thành \`dict\` JSON hợp lệ.
2. \`"intent"\` là chuỗi thuộc \`{"SEARCH", "CALC", "CHAT"}\`.
3. \`"confidence"\` là số (\`int\` hoặc \`float\`, **không phải \`bool\`**) nằm trong $[0.0, 1.0]$.
4. Nếu \`intent == "CALC"\` phải có khóa \`"expression"\` là chuỗi khác rỗng; nếu \`intent == "SEARCH"\` phải có khóa \`"query"\` là chuỗi khác rỗng.

Quyết định định tuyến:
* Vi phạm bất kỳ luật nào $\\rightarrow$ \`INVALID\`.
* Hợp lệ nhưng \`confidence < 0.7\` $\\rightarrow$ \`FALLBACK_CHAT\`.
* Hợp lệ và \`confidence >= 0.7\` $\\rightarrow$ \`ROUTE <intent>\`.

**Đầu vào (Input):**
* Dòng 1: Số nguyên dương $Q$.
* $Q$ dòng tiếp theo: Mỗi dòng là một chuỗi phản hồi cần kiểm định.

**Đầu ra (Output):**
* $Q$ dòng kết quả định tuyến.

**Ràng buộc (Constraints):**
* $1 \\le Q \\le 200$

**Sample Test Case:**
* **Input:**
\`\`\`text
4
{"intent": "CALC", "confidence": 0.9, "expression": "2+2"}
{"intent": "SEARCH", "confidence": 0.5, "query": "python"}
{"intent": "CALC", "confidence": 0.95}
{broken
\`\`\`
* **Output:**
\`\`\`text
ROUTE CALC
FALLBACK_CHAT
INVALID
INVALID
\`\`\`
* **Giải thích:** Dòng 2 độ tin cậy thấp nên chuyển về chat dự phòng; dòng 3 thiếu \`expression\`; dòng 4 lỗi cú pháp JSON.`,
    starterCode: `# Xây dựng bộ kiểm định Schema JSON đầu ra LLM và định tuyến ý định an toàn
import json
`,
    solutionCode: `import json

def route_response(raw):
    try:
        data = json.loads(raw)
    except json.JSONDecodeError:
        return "INVALID"

    if not isinstance(data, dict):
        return "INVALID"

    intent = data.get("intent")
    conf = data.get("confidence")

    if intent not in ("SEARCH", "CALC", "CHAT"):
        return "INVALID"

    if isinstance(conf, bool) or not isinstance(conf, (int, float)) or not (0.0 <= conf <= 1.0):
        return "INVALID"

    if intent == "CALC":
        expr = data.get("expression")
        if not isinstance(expr, str) or not expr.strip():
            return "INVALID"
    elif intent == "SEARCH":
        qry = data.get("query")
        if not isinstance(qry, str) or not qry.strip():
            return "INVALID"

    if conf < 0.7:
        return "FALLBACK_CHAT"
    return f"ROUTE {intent}"

q = int(input())
for _ in range(q):
    print(route_response(input()))
`,
    hints: [
      'Bẫy tinh vi của Python: bool là lớp con của int (isinstance(True, int) == True!), nên BẮT BUỘC phải chặn isinstance(conf, bool) trước.',
      'Kiểm tra isinstance(data, dict) để chặn JSON dạng mảng [] hoặc số trần.',
      'Với expression và query, nhớ kiểm tra đồng thời isinstance(..., str) và .strip() khác rỗng.',
    ],
    testCases: [
      {
        id: 't1',
        input: '4\n{"intent": "CALC", "confidence": 0.9, "expression": "2+2"}\n{"intent": "SEARCH", "confidence": 0.5, "query": "python"}\n{"intent": "CALC", "confidence": 0.95}\n{broken',
        expectedOutput: 'ROUTE CALC\nFALLBACK_CHAT\nINVALID\nINVALID',
        isHidden: false,
      },
      {
        id: 't2',
        input: '3\n{"intent": "CHAT", "confidence": true}\n{"intent": "CHAT", "confidence": 0.7}\n{"intent": "SEARCH", "confidence": 0.9, "query": "   "}',
        expectedOutput: 'INVALID\nROUTE CHAT\nINVALID',
        isHidden: true,
        explanation: 'Bẫy confidence là bool True và query toàn khoảng trắng',
      },
    ],
    astRules: { mustUseNodes: ['FunctionDef', 'Try'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c10-15',
    stageId: 10,
    moduleIds: ['m15-ai'],
    order: 15,
    title: 'Dự án: Tự xây dựng Vòng lặp AI Agent có Công cụ (ReAct Loop)',
    category: 'synthesis',
    difficulty: 8,
    estimatedMinutes: 14,
    tags: ['ai-agent', 'react-loop', 'tool-calling', 'oop'],
    statementMarkdown: `**Mô tả bài toán:**
Xây dựng lõi thực thi **ReAct AI Agent** có khả năng gọi công cụ (Tool Calling) và giới hạn số bước tối đa \`max_steps\` chống lặp vô hạn. Agent sở hữu $3$ công cụ:
* \`ADD <a> <b>\`: Cộng hai số nguyên $a + b$.
* \`MUL <a> <b>\`: Nhân hai số nguyên $a \\times b$.
* \`LOOKUP <key>\`: Tra cứu trong kho kiến thức cục bộ (không thấy trả về \`NOT_FOUND\`).

Agent đọc kịch bản phản hồi của LLM từng bước (tối đa \`max_steps\` bước):
* \`ACTION <TOOL> <args...>\`: Thực thi công cụ tương ứng (nếu tên công cụ lạ thì kết quả là \`UNKNOWN_TOOL\`), in \`STEP <k> OBS: <ket_qua>\`.
* \`FINAL <noi_dung>\`: Dừng vòng lặp ngay và in \`ANSWER: <noi_dung>\`.
* Nếu chạy hết \`max_steps\` bước mà chưa gặp \`FINAL\`: dừng cưỡng bức và in \`STOP: MAX_STEPS_REACHED\`.

**Đầu vào (Input):**
* Dòng 1: Ba số nguyên \`max_steps K M\` ($K$: số mục kho kiến thức, $M$: số dòng kịch bản LLM).
* $K$ dòng tiếp theo: \`<key> <value>\`.
* $M$ dòng tiếp theo: Các bước \`ACTION ...\` hoặc \`FINAL ...\`.

**Đầu ra (Output):**
* Nhật ký \`STEP <k> OBS: ...\` và dòng kết luận \`ANSWER: ...\` hoặc \`STOP: MAX_STEPS_REACHED\`.

**Ràng buộc (Constraints):**
* $1 \\le \\text{max\\_steps} \\le 20$, $0 \\le K \\le 50$, $1 \\le M \\le 50$

**Sample Test Case:**
* **Input:**
\`\`\`text
3 1 3
vat 8
ACTION LOOKUP vat
ACTION MUL 100 8
FINAL Thue la 800
\`\`\`
* **Output:**
\`\`\`text
STEP 1 OBS: 8
STEP 2 OBS: 800
ANSWER: Thue la 800
\`\`\`
* **Giải thích:** Agent gọi công cụ \`LOOKUP\` rồi \`MUL\` qua $2$ bước và chốt câu trả lời ở bước $3 \\le 3$.`,
    starterCode: `# Xây dựng lớp ReActAgent quản lý công cụ (ADD, MUL, LOOKUP) và vòng lặp giới hạn max_steps
`,
    solutionCode: `class ReActAgent:
    def __init__(self, knowledge_base, max_steps):
        self.kb = knowledge_base
        self.max_steps = max_steps
        self.tools = {
            "ADD": lambda args: str(int(args[0]) + int(args[1])),
            "MUL": lambda args: str(int(args[0]) * int(args[1])),
            "LOOKUP": lambda args: self.kb.get(args[0], "NOT_FOUND"),
        }

    def run(self, script):
        logs = []
        finished = False
        for step_idx in range(1, self.max_steps + 1):
            if step_idx - 1 >= len(script):
                break
            line = script[step_idx - 1].strip()
            if line.startswith("FINAL "):
                logs.append(f"ANSWER: {line[6:]}")
                finished = True
                break
            if line.startswith("ACTION "):
                parts = line.split()
                tool_name = parts[1]
                tool_args = parts[2:]
                if tool_name in self.tools:
                    obs = self.tools[tool_name](tool_args)
                else:
                    obs = "UNKNOWN_TOOL"
                logs.append(f"STEP {step_idx} OBS: {obs}")
        if not finished:
            logs.append("STOP: MAX_STEPS_REACHED")
        return logs

max_steps, k_cnt, m_cnt = [int(x) for x in input().split()]
kb = {}
for _ in range(k_cnt):
    key, val = input().split(maxsplit=1)
    kb[key] = val

script = [input() for _ in range(m_cnt)]
agent = ReActAgent(kb, max_steps)
for out_line in agent.run(script):
    print(out_line)
`,
    hints: [
      'Đăng ký các công cụ vào một dict self.tools ánh xạ tên công cụ -> hàm xử lý để dễ mở rộng mà không viết chuỗi if-elif dài.',
      'Chú ý bước FINAL vẫn nằm trong giới hạn max_steps (hoặc chạy đúng tới bước thứ max_steps).',
      'Nếu kết thúc vòng lặp mà cờ finished vẫn là False, luôn in "STOP: MAX_STEPS_REACHED".',
    ],
    testCases: [
      {
        id: 't1',
        input: '3 1 3\nvat 8\nACTION LOOKUP vat\nACTION MUL 100 8\nFINAL Thue la 800',
        expectedOutput: 'STEP 1 OBS: 8\nSTEP 2 OBS: 800\nANSWER: Thue la 800',
        isHidden: false,
      },
      {
        id: 't2',
        input: '2 0 3\nACTION ADD 1 2\nACTION ADD 3 4\nFINAL Xong',
        expectedOutput: 'STEP 1 OBS: 3\nSTEP 2 OBS: 7\nSTOP: MAX_STEPS_REACHED',
        isHidden: false,
        explanation: 'Chặn lặp vượt max_steps',
      },
      {
        id: 't3',
        input: '3 0 3\nACTION LOOKUP abc\nACTION HACK 1\nFINAL Done',
        expectedOutput: 'STEP 1 OBS: NOT_FOUND\nSTEP 2 OBS: UNKNOWN_TOOL\nANSWER: Done',
        isHidden: true,
      },
    ],
    astRules: { mustUseNodes: ['ClassDef'], forbidHardcodedOutput: true },
  },

  {
    id: 'ar-c10-16',
    stageId: 10,
    moduleIds: ['m14-data', 'm15-ai'],
    order: 16,
    title: 'Dự án chốt: Hệ thống Chấm điểm & Giải thích Rủi ro Toàn diện',
    category: 'synthesis',
    difficulty: 8,
    estimatedMinutes: 15,
    tags: ['ml-pipeline', 'explainability', 'imputation', 'logistic-regression'],
    statementMarkdown: `**Mô tả bài toán:**
Dự án tổng hợp trọn vẹn Chặng 9 & Chặng 10 — xây dựng đường ống suy luận có **Giải thích quyết định AI (Explainable AI)** cho $N$ hồ sơ khách hàng trên $D$ đặc trưng:
1. **Điền khuyết:** Nếu đặc trưng thứ $j$ của hồ sơ ghi là \`NA\`, tự động thay bằng trung bình $\\mu_j$ đã học từ tập Train.
2. **Chuẩn hóa Z-Score:** $z_j = \\frac{x_j - \\mu_j}{\\sigma_j}$.
3. **Suy luận & Giải thích:** Tính đóng góp của từng đặc trưng $c_j = w_j \\cdot z_j$, tổng logit $s = b + \\sum c_j$, và xác suất rủi ro $p = \\sigma(s) = \\frac{1}{1 + e^{-s}}$.
   * Mức rủi ro: \`HIGH\` nếu $p \\ge 0.5$, ngược lại \`LOW\`.
   * **Yếu tố ảnh hưởng lớn nhất (\`top_factor\`):** Tên đặc trưng có độ lớn đóng góp $|c_j|$ lớn nhất (hòa chọn đặc trưng đứng trước).

**Đầu vào (Input):**
* Dòng 1: Hai số nguyên dương $D, N$.
* Dòng 2: $D$ tên đặc trưng.
* Dòng 3: $D$ số thực $\\mu_0, \\dots, \\mu_{D-1}$.
* Dòng 4: $D$ số thực dương $\\sigma_0, \\dots, \\sigma_{D-1}$.
* Dòng 5: $D$ trọng số $w_0, \\dots, w_{D-1}$ theo sau là bias $b$ (tổng $D + 1$ số).
* $N$ dòng tiếp theo: \`<id> <v_0> ... <v_{D-1}>\` (mỗi $v_j$ là số thực hoặc \`NA\`).

**Đầu ra (Output):**
* $N$ dòng: \`<id> | risk=<p:.4f> | <HIGH/LOW> | top_factor=<ten_dac_trung>\`.

**Ràng buộc (Constraints):**
* $1 \\le D \\le 50$, $1 \\le N \\le 500$, $\\sigma_j > 0$

**Sample Test Case:**
* **Input:**
\`\`\`text
2 2
income debt
50 20
10 10
-1 2 0
KH1 NA 30
KH2 50 20
\`\`\`
* **Output:**
\`\`\`text
KH1 | risk=0.8808 | HIGH | top_factor=debt
KH2 | risk=0.5000 | HIGH | top_factor=income
\`\`\`
* **Giải thích:** Ở \`KH1\`, \`income\` khuyết nên điền $50$ ($z_0 = 0$), còn \`debt = 30\` ($z_1 = 1 \\Rightarrow c_1 = 2.0$), xác suất $\\sigma(2.0) \\approx 0.8808$ và yếu tố chính là \`debt\`.`,
    starterCode: `# Xây dựng Pipeline AI đầy đủ: Điền khuyết -> Chuẩn hóa Z-Score -> Logistic -> Giải thích top_factor
import math
`,
    solutionCode: `import math

def sigmoid(s):
    if s >= 0:
        return 1.0 / (1.0 + math.exp(-s))
    es = math.exp(s)
    return es / (1.0 + es)

d, n = [int(x) for x in input().split()]
feature_names = input().split()
means = [float(x) for x in input().split()]
stds = [float(x) for x in input().split()]
params = [float(x) for x in input().split()]
weights = params[:d]
bias = params[d]

for _ in range(n):
    parts = input().split()
    cid = parts[0]
    raw_vals = parts[1:]

    contribs = []
    for j in range(d):
        val = means[j] if raw_vals[j] == "NA" else float(raw_vals[j])
        z = (val - means[j]) / stds[j]
        contribs.append(weights[j] * z)

    logit = bias + sum(contribs)
    risk = sigmoid(logit)
    level = "HIGH" if risk >= 0.5 else "LOW"

    best_idx = 0
    best_abs = abs(contribs[0])
    for j in range(1, d):
        if abs(contribs[j]) > best_abs:
            best_abs = abs(contribs[j])
            best_idx = j

    print(f"{cid} | risk={risk:.4f} | {level} | top_factor={feature_names[best_idx]}")
`,
    hints: [
      'Điền khuyết NA bằng means[j] có nghĩa là giá trị chuẩn hóa Z-Score của đặc trưng khuyết đó tự động bằng 0 (không kéo lệch dự đoán).',
      'Độ lớn đóng góp dùng giá trị tuyệt đối abs(contribs[j]) vì một đặc trưng có trọng số âm mạnh (như thu nhập cao làm giảm rủi ro) vẫn là yếu tố ảnh hưởng lớn nhất.',
      'Dùng dấu > ngặt khi tìm best_abs để hòa thì giữ đặc trưng đứng trước.',
    ],
    testCases: [
      {
        id: 't1',
        input: '2 2\nincome debt\n50 20\n10 10\n-1 2 0\nKH1 NA 30\nKH2 50 20',
        expectedOutput: 'KH1 | risk=0.8808 | HIGH | top_factor=debt\nKH2 | risk=0.5000 | HIGH | top_factor=income',
        isHidden: false,
      },
      {
        id: 't2',
        input: '2 1\nincome debt\n50 20\n10 10\n-2 1 0\nKH3 70 20',
        expectedOutput: 'KH3 | risk=0.0180 | LOW | top_factor=income',
        isHidden: true,
      },
    ],
    astRules: { mustUseNodes: ['FunctionDef'], forbidHardcodedOutput: true },
  },
];