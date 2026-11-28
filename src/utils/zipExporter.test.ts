import { describe, expect, it } from 'vitest';
import { CURRICULUM_MODULES } from '../content';
import {
  buildLearnerProjectsZip,
  computeCrc32,
  createZipBytes,
} from './zipExporter';
import type { LessonProgress } from './progressStore';

describe('zipExporter — Trình xuất gói dự án .zip chuẩn UTF-8', () => {
  it('tính chính xác mã kiểm tra CRC32 IEEE 802.3 cho chuỗi "123456789"', () => {
    const bytes = new TextEncoder().encode('123456789');
    expect(computeCrc32(bytes)).toBe(0xcbf43926);
  });

  it('tạo tệp ZIP hợp lệ có đủ chữ ký Local Header, Central Directory, EOCD và giữ nguyên UTF-8 tiếng Việt', () => {
    const zip = createZipBytes([
      {
        path: 'm01-basics/m01-p01-madlibs/main.py',
        content: 'print("Xin chào Việt Nam!")\n',
      },
      {
        path: 'README.txt',
        content: 'Báo cáo tiến độ PyVN Academy\n',
      },
    ]);

    const view = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
    // Local file header signature: PK\x03\x04
    expect(view.getUint32(0, true)).toBe(0x04034b50);
    // UTF-8 general purpose bit flag (bit 11 = 0x0800)
    expect(view.getUint16(6, true) & 0x0800).toBe(0x0800);
    // EOCD signature at end - 22 bytes: PK\x05\x06
    const eocdOffset = zip.length - 22;
    expect(view.getUint32(eocdOffset, true)).toBe(0x06054b50);
    // Total entry count in EOCD = 2
    expect(view.getUint16(eocdOffset + 10, true)).toBe(2);

    const decoded = new TextDecoder('utf-8').decode(zip);
    expect(decoded).toContain('Xin chào Việt Nam!');
    expect(decoded).toContain('m01-basics/m01-p01-madlibs/main.py');
  });

  it('đóng gói đúng các dự án học viên đã làm từ progressMap', () => {
    const mockProgress: Record<string, LessonProgress> = {
      'm01-p01-madlibs': {
        lessonId: 'm01-p01-madlibs',
        predictPassed: true,
        parsonsPassed: true,
        codingPassed: true,
        unlockedHintLevel: 0,
        savedFiles: {
          'main.py': 'print("Madlibs hoàn thành!")\n',
        },
        updatedAt: new Date().toISOString(),
      },
    };

    const result = buildLearnerProjectsZip(CURRICULUM_MODULES, mockProgress);
    expect(result.exportedProjectCount).toBe(1);
    expect(result.exportedFileCount).toBe(2); // README.txt + main.py
    expect(result.fileName).toBe('pyvn-academy-du-an.zip');
    const text = new TextDecoder('utf-8').decode(result.zipBytes);
    expect(text).toContain('Madlibs hoàn thành!');
    expect(text).toContain('ĐẠT HUY HIỆU');
  });
});
