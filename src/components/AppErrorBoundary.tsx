import { Component, type ErrorInfo, type ReactNode } from 'react';

interface AppErrorBoundaryProps {
  children: ReactNode;
}

interface AppErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
  errorStack: string;
}

export class AppErrorBoundary extends Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  constructor(props: AppErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
      errorStack: '',
    };
  }

  static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || String(error) || 'Lỗi không xác định.',
      errorStack: error?.stack || '',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[PyVN Academy] React ErrorBoundary caught:', error, info);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const stackSnippet = this.state.errorStack
      .split('\n')
      .slice(0, 8)
      .join('\n');

    return (
      <div
        data-testid="app-error-boundary"
        className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] p-6 text-[var(--text-primary)]"
      >
        <div className="w-full max-w-xl space-y-4 rounded-2xl border border-[var(--accent-danger)]/45 bg-[var(--bg-surface)] p-6 shadow-2xl">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[var(--accent-danger-soft)] font-mono text-xs font-bold text-[var(--accent-danger)]">
              !
            </span>
            <div>
              <h1 className="text-base font-bold text-[var(--text-primary)]">
                Đã xảy ra sự cố hiển thị giao diện
              </h1>
              <p className="text-xs text-[var(--text-secondary)]">
                Dữ liệu học tập trong trình duyệt vẫn được giữ nguyên. Hãy tải lại trang để khôi phục.
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 font-mono text-xs text-[var(--accent-danger)]">
            {this.state.errorMessage}
          </div>

          {stackSnippet && (
            <pre className="max-h-40 overflow-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 font-mono text-[11px] leading-relaxed text-[var(--text-secondary)]">
              {stackSnippet}
            </pre>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-lg bg-[var(--accent-colab-solid)] px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90"
            >
              Tải lại trang
            </button>
          </div>
        </div>
      </div>
    );
  }
}
