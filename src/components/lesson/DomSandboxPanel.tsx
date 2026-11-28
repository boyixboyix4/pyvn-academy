import type { OutputEntry } from '../../workers/protocol';

export interface DomSandboxPanelProps {
  outputs: OutputEntry[];
}

/**
 * Trích xuất các đoạn thẻ HTML hợp lệ được Python kết xuất ra stdout
 * (ví dụ <div class="digital-clock">...</div>, <button ...>...</button>).
 */
export function extractHtmlWidgetsFromOutputs(outputs: OutputEntry[]): string[] {
  const stdoutText = outputs
    .filter((entry) => entry.stream === 'stdout')
    .map((entry) => entry.text)
    .join('');

  const matches = stdoutText.match(
    /<(div|button|span|p|h[1-6]|section|article|ul|ol|li)\b[^>]*>[\s\S]*?<\/\1>/gi,
  );
  return matches ?? [];
}

function buildSandboxSrcDoc(widgets: string[]): string {
  const bodyContent =
    widgets.length > 0
      ? widgets.join('\n')
      : '<p class="empty-note">Chạy mã Python để xem các thẻ HTML/CSS được kết xuất trực tiếp tại đây.</p>';

  return `<!doctype html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 16px;
      background: #020617;
      color: #e2e8f0;
      font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .empty-note {
      color: #94a3b8;
      font-size: 13px;
      margin: 0;
    }
    .digital-clock {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 24px;
      font-weight: 700;
      letter-spacing: 0.06em;
      color: #34d399;
      background: linear-gradient(135deg, #0f172a, #064e3b55);
      border: 1px solid #10b98166;
      border-radius: 12px;
      padding: 14px 18px;
      text-align: center;
      box-shadow: 0 4px 16px rgba(16, 185, 129, 0.15);
    }
    .stopwatch {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 22px;
      font-weight: 700;
      color: #38bdf8;
      background: #0f172a;
      border: 1px solid #0284c766;
      border-radius: 12px;
      padding: 12px 18px;
      text-align: center;
    }
    .weather-card {
      font-size: 17px;
      font-weight: 600;
      color: #fef3c7;
      background: linear-gradient(135deg, #1e293b, #0f172a);
      border: 1px solid #f59e0b66;
      border-radius: 12px;
      padding: 14px 18px;
    }
    button, .pyvn-btn, [class*="btn-"] {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border: 1px solid #38bdf880;
      background: #0284c7;
      color: #ffffff;
      font-size: 14px;
      font-weight: 600;
      padding: 10px 16px;
      border-radius: 10px;
      cursor: pointer;
    }
    .btn-cgv-red { background: #dc2626; border-color: #f87171; }
    .btn-combo-gold { background: #d97706; border-color: #fbbf24; }
    .btn-pay { background: #059669; border-color: #34d399; }
    span {
      display: inline-block;
      padding: 6px 12px;
      border-radius: 8px;
      background: #1e293b;
      border: 1px solid #334155;
      font-size: 14px;
    }
  </style>
</head>
<body>
  ${bodyContent}
</body>
</html>`;
}

export function DomSandboxPanel({ outputs }: DomSandboxPanelProps) {
  const widgets = extractHtmlWidgetsFromOutputs(outputs);
  const srcDoc = buildSandboxSrcDoc(widgets);

  return (
    <div
      data-testid="dom-sandbox-panel"
      className="overflow-hidden rounded-xl border border-sky-500/30 bg-slate-900/90"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-950/70 px-3 py-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="inline-block h-2 w-2 rounded-full bg-sky-400" />
          <span className="font-semibold text-sky-200">
            DOM Sandbox Preview (HTML/CSS cô lập an toàn)
          </span>
        </div>
        <span className="font-mono text-[11px] text-slate-400">
          {widgets.length} phần tử HTML đã kết xuất
        </span>
      </div>

      <iframe
        data-testid="dom-sandbox-iframe"
        title="Khung xem trước HTML/CSS DOM Sandbox"
        sandbox=""
        srcDoc={srcDoc}
        className="h-[240px] w-full bg-slate-950"
      />
    </div>
  );
}
