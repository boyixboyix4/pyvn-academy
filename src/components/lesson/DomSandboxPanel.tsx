import type { ThemeMode } from '../../hooks/useTheme';
import type { OutputEntry } from '../../workers/protocol';

export interface DomSandboxPanelProps {
  outputs: OutputEntry[];
  theme?: ThemeMode;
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

function buildSandboxSrcDoc(widgets: string[], theme: ThemeMode): string {
  const isLight = theme === 'light';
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
      background: ${isLight ? '#ffffff' : '#181818'};
      color: ${isLight ? '#202124' : '#e8eaed'};
      font-family: "Be Vietnam Pro", ui-sans-serif, system-ui, -apple-system, sans-serif;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .empty-note {
      color: ${isLight ? '#5f6368' : '#9aa0a6'};
      font-size: 13px;
      margin: 0;
    }
    .digital-clock {
      font-family: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 24px;
      font-weight: 700;
      letter-spacing: 0.06em;
      color: ${isLight ? '#188038' : '#81c995'};
      background: ${isLight ? '#f7f8fa' : '#1f1f1f'};
      border: 1px solid ${isLight ? '#dadce0' : 'rgba(129, 201, 149, 0.35)'};
      border-radius: 12px;
      padding: 14px 18px;
      text-align: center;
    }
    .stopwatch {
      font-family: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 22px;
      font-weight: 700;
      color: ${isLight ? '#1a73e8' : '#8ab4f8'};
      background: ${isLight ? '#f7f8fa' : '#1f1f1f'};
      border: 1px solid ${isLight ? '#dadce0' : 'rgba(138, 180, 248, 0.35)'};
      border-radius: 12px;
      padding: 12px 18px;
      text-align: center;
    }
    .weather-card {
      font-size: 17px;
      font-weight: 600;
      color: ${isLight ? '#202124' : '#fef3c7'};
      background: ${isLight ? '#f7f8fa' : '#1f1f1f'};
      border: 1px solid ${isLight ? '#dadce0' : 'rgba(249, 171, 0, 0.4)'};
      border-radius: 12px;
      padding: 14px 18px;
    }
    button, .pyvn-btn, [class*="btn-"] {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border: 1px solid #1a73e8;
      background: #1a73e8;
      color: #ffffff;
      font-size: 14px;
      font-weight: 600;
      padding: 10px 16px;
      border-radius: 10px;
      cursor: pointer;
    }
    .btn-cgv-red { background: #dc2626; border-color: #f87171; }
    .btn-combo-gold { background: #d97706; border-color: #fbbf24; }
    .btn-pay { background: #1e8e3e; border-color: #34d399; }
    span {
      display: inline-block;
      padding: 6px 12px;
      border-radius: 8px;
      background: ${isLight ? '#f1f3f4' : '#252526'};
      border: 1px solid ${isLight ? '#dadce0' : 'rgba(255, 255, 255, 0.14)'};
      font-size: 14px;
    }
  </style>
</head>
<body>
  ${bodyContent}
</body>
</html>`;
}

export function DomSandboxPanel({
  outputs,
  theme = 'dark',
}: DomSandboxPanelProps) {
  const widgets = extractHtmlWidgetsFromOutputs(outputs);
  const srcDoc = buildSandboxSrcDoc(widgets, theme);

  return (
    <div
      data-testid="dom-sandbox-panel"
      className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="inline-block h-2 w-2 rounded-full bg-[var(--accent-primary)]" />
          <span className="font-semibold text-[var(--text-primary)]">
            DOM Sandbox Preview (HTML/CSS cô lập an toàn)
          </span>
        </div>
        <span className="font-mono text-[11px] text-[var(--text-secondary)]">
          {widgets.length} phần tử HTML đã kết xuất
        </span>
      </div>

      <iframe
        data-testid="dom-sandbox-iframe"
        title="Khung xem trước HTML/CSS DOM Sandbox"
        sandbox=""
        srcDoc={srcDoc}
        className="h-[240px] w-full bg-[var(--bg-canvas)]"
      />
    </div>
  );
}
