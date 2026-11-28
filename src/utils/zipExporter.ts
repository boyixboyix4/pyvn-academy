import type { ModuleDefinition } from '../content';
import type { LessonProgress } from './progressStore';

export interface ZipEntryInput {
  path: string;
  content: string;
}

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

export function computeCrc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) {
    const byte = bytes[i] ?? 0;
    const tableVal = CRC32_TABLE[(crc ^ byte) & 0xff] ?? 0;
    crc = tableVal ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function getDosDateTime(date: Date): { dosTime: number; dosDate: number } {
  const year = Math.max(1980, date.getFullYear());
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const seconds = Math.floor(date.getSeconds() / 2);

  const dosTime = (hours << 11) | (minutes << 5) | seconds;
  const dosDate = ((year - 1980) << 9) | (month << 5) | day;
  return { dosTime, dosDate };
}

/**
 * Tạo gói tệp ZIP chuẩn PKZIP 2.0 (STORE, cờ UTF-8 bit 11, CRC32 chuẩn IEEE 802.3)
 * không cần thư viện ngoài.
 */
export function createZipBytes(
  entries: ZipEntryInput[],
  timestamp: Date = new Date(),
): Uint8Array {
  const encoder = new TextEncoder();
  const { dosTime, dosDate } = getDosDateTime(timestamp);

  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const cleanPath = entry.path.replace(/^\/+/, '');
    const nameBytes = encoder.encode(cleanPath);
    const dataBytes = encoder.encode(entry.content);
    const crc = computeCrc32(dataBytes);
    const size = dataBytes.length;

    // Local File Header (30 bytes + filename + data)
    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true); // PK\x03\x04
    lv.setUint16(4, 20, true); // version needed to extract (2.0)
    lv.setUint16(6, 0x0800, true); // general purpose bit flag: UTF-8 filename
    lv.setUint16(8, 0, true); // compression method: 0 (STORE)
    lv.setUint16(10, dosTime, true);
    lv.setUint16(12, dosDate, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true); // extra field length
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, dataBytes);

    // Central Directory Header (46 bytes + filename)
    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true); // PK\x01\x02
    cv.setUint16(4, 20, true); // version made by
    cv.setUint16(6, 20, true); // version needed
    cv.setUint16(8, 0x0800, true); // UTF-8 flag
    cv.setUint16(10, 0, true); // STORE
    cv.setUint16(12, dosTime, true);
    cv.setUint16(14, dosDate, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true); // extra len
    cv.setUint16(32, 0, true); // comment len
    cv.setUint16(34, 0, true); // disk number start
    cv.setUint16(36, 0, true); // internal file attrs
    cv.setUint32(38, 0, true); // external file attrs
    cv.setUint32(42, offset, true); // relative offset of local header
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + dataBytes.length;
  }

  const centralDirSize = centralParts.reduce((acc, part) => acc + part.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true); // PK\x05\x06
  ev.setUint16(4, 0, true); // disk number
  ev.setUint16(6, 0, true); // central dir start disk
  ev.setUint16(8, entries.length, true); // entries on this disk
  ev.setUint16(10, entries.length, true); // total entries
  ev.setUint32(12, centralDirSize, true);
  ev.setUint32(16, offset, true); // offset of start of central dir
  ev.setUint16(20, 0, true); // comment length

  const totalLength = offset + centralDirSize + eocd.length;
  const output = new Uint8Array(totalLength);
  let cursor = 0;

  for (const part of localParts) {
    output.set(part, cursor);
    cursor += part.length;
  }
  for (const part of centralParts) {
    output.set(part, cursor);
    cursor += part.length;
  }
  output.set(eocd, cursor);

  return output;
}

export function isProjectLesson(lessonId: string): boolean {
  return /-p\d{2}-/.test(lessonId);
}

export function hasEditedFiles(
  savedFiles: Record<string, string> | undefined,
  starterFiles: Record<string, string>,
): boolean {
  if (!savedFiles) return false;
  const savedKeys = Object.keys(savedFiles);
  const starterKeys = Object.keys(starterFiles);
  if (savedKeys.length !== starterKeys.length) return true;
  return savedKeys.some((k) => savedFiles[k] !== starterFiles[k]);
}

export interface ProjectExportSummary {
  zipBytes: Uint8Array;
  exportedProjectCount: number;
  exportedFileCount: number;
  fileName: string;
}

export function buildLearnerProjectsZip(
  modules: ModuleDefinition[],
  progressMap: Record<string, LessonProgress>,
): ProjectExportSummary {
  const entries: ZipEntryInput[] = [];
  const summaryLines: string[] = [
    '============================================================',
    'PyVN Academy — Bộ Mã Nguồn Dự Án Python 3.14 Của Học Viên',
    `Thời điểm xuất: ${new Date().toLocaleString('vi-VN')}`,
    '============================================================',
    '',
  ];

  let exportedProjectCount = 0;
  let exportedFileCount = 0;
  let completedProjects = 0;

  for (const mod of modules) {
    for (const lesson of mod.lessons) {
      if (!isProjectLesson(lesson.id)) continue;
      const prog = progressMap[lesson.id];
      const edited = hasEditedFiles(
        prog?.savedFiles,
        lesson.codingChallenge.starterFiles,
      );
      const passed = prog?.codingPassed === true;
      if (passed) completedProjects += 1;

      if (passed || edited) {
        exportedProjectCount += 1;
        const filesToExport =
          prog?.savedFiles && Object.keys(prog.savedFiles).length > 0
            ? prog.savedFiles
            : lesson.codingChallenge.starterFiles;

        summaryLines.push(
          `- [${passed ? 'ĐẠT HUY HIỆU' : 'ĐANG LÀM'}] ${lesson.id}: ${lesson.titleVi}`,
        );

        for (const [fileName, content] of Object.entries(filesToExport)) {
          entries.push({
            path: `du-an-da-lam/${mod.id}/${lesson.id}/${fileName}`,
            content,
          });
          exportedFileCount += 1;
        }
      }
    }
  }

  // Nếu học viên chưa làm dự án nào, vẫn xuất kèm bộ khung bài mẫu P1 để tệp .zip luôn hữu ích
  if (exportedProjectCount === 0) {
    summaryLines.push(
      '(Bạn chưa chỉnh sửa hoặc hoàn thành dự án nào. Hệ thống đã đính kèm sẵn mã khung của các dự án mẫu để bạn luyện tập ngoại tuyến.)',
      '',
    );
    for (const mod of modules) {
      for (const lesson of mod.lessons) {
        if (!isProjectLesson(lesson.id)) continue;
        for (const [fileName, content] of Object.entries(
          lesson.codingChallenge.starterFiles,
        )) {
          entries.push({
            path: `khung-du-an-mau/${mod.id}/${lesson.id}/${fileName}`,
            content,
          });
          exportedFileCount += 1;
        }
      }
    }
  }

  summaryLines.push(
    '',
    `Tổng số dự án đạt huy hiệu: ${completedProjects}`,
    `Tổng số tệp trong gói nén: ${exportedFileCount + 1}`,
  );

  entries.unshift({
    path: 'README.txt',
    content: `${summaryLines.join('\n')}\n`,
  });

  const zipBytes = createZipBytes(entries);
  return {
    zipBytes,
    exportedProjectCount,
    exportedFileCount: entries.length,
    fileName: 'pyvn-academy-du-an.zip',
  };
}

export function triggerZipDownload(summary: ProjectExportSummary): void {
  const bytesCopy = new Uint8Array(summary.zipBytes.length);
  bytesCopy.set(summary.zipBytes);
  const blob = new Blob([bytesCopy], { type: 'application/zip' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = summary.fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
