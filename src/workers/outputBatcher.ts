import {
  MAX_STDOUT_LINES,
  STDOUT_FLUSH_INTERVAL_MS,
  type OutputEntry,
  type OutputStreamType,
} from './protocol';

export interface OutputBatcherOptions {
  flushIntervalMs?: number;
  maxLines?: number;
  now?: () => number;
  onFlush: (entries: OutputEntry[], truncated: boolean) => void;
}

const TRUNCATION_NOTICE_VI =
  '\n[Đã đạt giới hạn 2.000 dòng đầu ra cho một lượt chạy. Các dòng tiếp theo đã được ẩn để bảo vệ trình duyệt.]\n';

export class OutputBatcher {
  private readonly flushIntervalMs: number;
  private readonly maxLines: number;
  private readonly now: () => number;
  private readonly onFlush: (entries: OutputEntry[], truncated: boolean) => void;

  private pending: OutputEntry[] = [];
  private lineCount = 0;
  private truncated = false;
  private lastFlushAt = 0;

  constructor(options: OutputBatcherOptions) {
    this.flushIntervalMs = options.flushIntervalMs ?? STDOUT_FLUSH_INTERVAL_MS;
    this.maxLines = options.maxLines ?? MAX_STDOUT_LINES;
    this.now = options.now ?? (() => performance.now());
    this.onFlush = options.onFlush;
    this.lastFlushAt = this.now();
  }

  reset(): void {
    this.pending = [];
    this.lineCount = 0;
    this.truncated = false;
    this.lastFlushAt = this.now();
  }

  isTruncated(): boolean {
    return this.truncated;
  }

  getLineCount(): number {
    return this.lineCount;
  }

  push(stream: OutputStreamType, text: string): void {
    if (text.length === 0) return;

    if (stream === 'stdout' || stream === 'stderr') {
      if (this.truncated) {
        return;
      }

      const newlineMatches = text.match(/\n/g);
      const addedLines = newlineMatches ? newlineMatches.length : 0;

      if (this.lineCount + addedLines > this.maxLines) {
        const remainingLines = Math.max(0, this.maxLines - this.lineCount);
        if (remainingLines > 0) {
          const parts = text.split('\n');
          const allowedText = `${parts.slice(0, remainingLines).join('\n')}\n`;
          this.appendEntry(stream, allowedText);
        }
        this.lineCount = this.maxLines;
        this.truncated = true;
        this.appendEntry('system', TRUNCATION_NOTICE_VI);
        this.flush();
        return;
      }

      this.lineCount += addedLines;
      this.appendEntry(stream, text);

      if (this.lineCount >= this.maxLines) {
        this.truncated = true;
        this.appendEntry('system', TRUNCATION_NOTICE_VI);
        this.flush();
        return;
      }
    } else {
      this.appendEntry(stream, text);
    }

    if (this.now() - this.lastFlushAt >= this.flushIntervalMs) {
      this.flush();
    }
  }

  flush(): void {
    if (this.pending.length === 0) {
      this.lastFlushAt = this.now();
      return;
    }
    const batch = this.pending;
    this.pending = [];
    this.lastFlushAt = this.now();
    this.onFlush(batch, this.truncated);
  }

  private appendEntry(stream: OutputStreamType, text: string): void {
    const last = this.pending[this.pending.length - 1];
    if (last && last.stream === stream) {
      last.text += text;
    } else {
      this.pending.push({ stream, text });
    }
  }
}
