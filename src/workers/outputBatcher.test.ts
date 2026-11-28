import { describe, expect, it } from 'vitest';
import { OutputBatcher } from './outputBatcher';
import type { OutputEntry } from './protocol';

describe('OutputBatcher', () => {
  it('gom batch stdout và chỉ xả sau khi đủ khoảng thời gian 40ms hoặc gọi flush()', () => {
    let clock = 0;
    const flushedBatches: OutputEntry[][] = [];

    const batcher = new OutputBatcher({
      flushIntervalMs: 40,
      maxLines: 2000,
      now: () => clock,
      onFlush: (entries) => {
        flushedBatches.push(entries);
      },
    });

    batcher.push('stdout', 'Dòng 1\n');
    clock = 20;
    batcher.push('stdout', 'Dòng 2\n');
    expect(flushedBatches).toHaveLength(0);

    clock = 45;
    batcher.push('stdout', 'Dòng 3\n');
    expect(flushedBatches).toHaveLength(1);
    expect(flushedBatches[0]).toEqual([
      { stream: 'stdout', text: 'Dòng 1\nDòng 2\nDòng 3\n' },
    ]);

    clock = 50;
    batcher.push('stdout', 'Dòng 4\n');
    expect(flushedBatches).toHaveLength(1);
    batcher.flush();
    expect(flushedBatches).toHaveLength(2);
    expect(flushedBatches[1]).toEqual([{ stream: 'stdout', text: 'Dòng 4\n' }]);
  });

  it('giới hạn cứng 2.000 dòng và bỏ qua các dòng vượt ngưỡng', () => {
    let clock = 0;
    const allEntries: OutputEntry[] = [];
    let sawTruncated = false;

    const batcher = new OutputBatcher({
      flushIntervalMs: 40,
      maxLines: 2000,
      now: () => clock,
      onFlush: (entries, truncated) => {
        allEntries.push(...entries);
        if (truncated) sawTruncated = true;
      },
    });

    for (let i = 0; i < 2500; i += 1) {
      clock += 1;
      batcher.push('stdout', `spam ${i}\n`);
    }
    batcher.flush();

    expect(batcher.isTruncated()).toBe(true);
    expect(batcher.getLineCount()).toBe(2000);
    expect(sawTruncated).toBe(true);

    const stdoutText = allEntries
      .filter((e) => e.stream === 'stdout')
      .map((e) => e.text)
      .join('');
    const lineCount = stdoutText.match(/\n/g)?.length ?? 0;
    expect(lineCount).toBe(2000);

    const systemText = allEntries
      .filter((e) => e.stream === 'system')
      .map((e) => e.text)
      .join('');
    expect(systemText).toContain('2.000 dòng');
  });
});
