import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HintTextBlock, RichMarkdown, RichTextInline } from './RichMarkdown';

describe('RichMarkdown & HintTextBlock', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('render in đậm, in nghiêng, inline code, danh sách đánh số, bảng, công thức và nút Sao chép mà không rò rỉ ký tự thô', () => {
    const sample = `### Tiêu đề kiểm thử

Đoạn văn có **in đậm**, *in nghiêng*, phép nhân 2 * 3 và thẻ \`print("VN")\`.

1. Yêu cầu một có \`sep=" - "\`
2. Yêu cầu hai với công thức:
   $$\\text{tien\\_tip} = \\text{round}(\\text{tien\\_mon} \\times \\frac{\\text{pt}}{100})$$

| Cột A | Cột B |
| --- | --- |
| \`x\` | Giá trị **10** |

\`\`\`python
print("Xin chào PyVN")
\`\`\`
`;

    const { container } = render(<RichMarkdown content={sample} />);
    const fullText = container.textContent ?? '';

    expect(fullText).not.toContain('**');
    expect(fullText).not.toContain('###');
    expect(fullText).not.toContain('$$');
    expect(fullText).not.toContain('`');
    expect(screen.getByText('in đậm').tagName).toBe('STRONG');
    expect(screen.getByText('in nghiêng').tagName).toBe('EM');
    expect(screen.getByText('2 * 3', { exact: false })).toBeInTheDocument();
    expect(screen.getByText('print("VN")').tagName).toBe('CODE');
    expect(screen.getByText('Cột A').tagName).toBe('TH');

    const copyBtn = screen.getByTestId('copy-code-block-btn');
    fireEvent.click(copyBtn);
    expect(copyBtn).toHaveTextContent('Đã sao chép');
  });

  it('hiển thị HintTextBlock khung điền khuyết dưới dạng khối mã sao chép được', () => {
    const hint3 = `Khung điền khuyết tham khảo:\nprint("=== ... ===")\nprint("Tổng:", 2 * ...)`;
    render(<HintTextBlock text={hint3} />);
    expect(screen.getByText('Khung điền khuyết tham khảo:')).toBeInTheDocument();
    expect(screen.getByTestId('copy-code-block-btn')).toBeInTheDocument();
  });

  it('RichTextInline giữ an toàn chuỗi snake_case khi không có dấu sao', () => {
    const { container } = render(
      <RichTextInline text="Dùng biến `tien_mon` và `phan_tram_tip` cho đúng." />,
    );
    expect(container.textContent).not.toContain('`');
    expect(screen.getByText('tien_mon').tagName).toBe('CODE');
  });

  it('render sạch blockquote Quy tắc vàng, inline code trung tính trong in đậm, italic chứa * và công thức KaTeX sắc nét', () => {
    const md = `> **Quy tắc vàng:** Kết quả trả về từ \`input()\` **luôn luôn là chuỗi (\`str\`)**, ngay cả khi người dùng gõ chữ số.

\`int(float("15.8"))\` $\\rightarrow$ \`15\` với $1 \\le |S| \\le 100$, $N^2$, $-\\frac{b}{a}$, $2^3 = 8$, $\\pi \\approx 3.14$, $\\sqrt{x}$.

1. Đọc 3 dòng:
   - Dòng 1: \`ten_mon\`
2. Tính tích *(ví dụ: \`so_luong * don_gia\`)* trong **f-string (\`f"..."\`)**.
`;
    const { container } = render(<RichMarkdown content={md} />);
    const fullText = container.textContent ?? '';

    expect(container.querySelector('blockquote')).toBeInTheDocument();
    expect(fullText).not.toContain('**');
    expect(fullText).not.toContain('`');
    expect(fullText).not.toContain('$');
    expect(container.querySelectorAll('.katex').length).toBeGreaterThanOrEqual(6);

    const strCode = screen.getByText('str');
    expect(strCode.tagName).toBe('CODE');
    expect(strCode.className).toContain('bg-[var(--inline-code-bg)]');
    expect(strCode.className).not.toContain('accent-colab');
    expect(screen.getByText('so_luong * don_gia').tagName).toBe('CODE');
  });
});
