import { describe, expect, it } from 'vitest';
import { ALL_LESSONS } from '../content';
import { parseChallengeDocument } from './challengeDocParser';

describe('parseChallengeDocument — Chuẩn hóa 5 mục LeetCode cho 76 bài', () => {
  it('chuyển đổi sạch toàn bộ 76 bài học sang Mô tả, Input, Output và Sample Test Case', () => {
    expect(ALL_LESSONS).toHaveLength(76);

    for (const lesson of ALL_LESSONS) {
      const doc = parseChallengeDocument(lesson);
      expect(doc.titleVi.length, `${lesson.id}: titleVi`).toBeGreaterThan(0);
      expect(doc.descriptionMd.length, `${lesson.id}: descriptionMd`).toBeGreaterThan(10);
      expect(doc.inputItems.length, `${lesson.id}: inputItems`).toBeGreaterThanOrEqual(1);
      expect(doc.outputItems.length, `${lesson.id}: outputItems`).toBeGreaterThanOrEqual(1);
      // Description should never end with a dangling colon after item extraction
      expect(doc.descriptionMd.trim().endsWith(':')).toBe(false);
    }
  });

  it('tách chuẩn xác Đầu vào, Đầu ra, Ràng buộc và Giải thích cho bài nhập xuất m01-l04', () => {
    const lesson = ALL_LESSONS.find((l) => l.id === 'm01-l04-input-fstrings');
    expect(lesson).toBeDefined();
    const doc = parseChallengeDocument(lesson!);

    expect(doc.isProject).toBe(false);
    expect(doc.inputItems.length).toBe(3);
    expect(doc.inputItems[0]).toContain('ten_mon');
    expect(doc.outputItems.length).toBeGreaterThanOrEqual(2);
    expect(doc.constraints.some((c) => c.includes('f-string'))).toBe(true);
    expect(doc.constraints.some((c) => c.includes('Không gõ cứng'))).toBe(true);
    expect(doc.samples.length).toBeGreaterThanOrEqual(1);
    expect(doc.samples[0]?.inputLines).toEqual(['Bánh mì thịt nướng', '3', '25000']);
    expect(doc.samples[0]?.outputLines.length).toBeGreaterThanOrEqual(2);
    expect(doc.samples[0]?.explanationVi.length).toBeGreaterThan(10);
  });

  it('giữ nguyên toàn bộ Milestones và công thức cho Dự án OOP m08-p16', () => {
    const lesson = ALL_LESSONS.find((l) => l.id === 'm08-p16-budget-app');
    expect(lesson).toBeDefined();
    const doc = parseChallengeDocument(lesson!);

    expect(doc.isProject).toBe(true);
    expect(doc.descriptionMd).toContain('Milestone 1:');
    expect(doc.descriptionMd).toContain('Milestone 4:');
    expect(doc.constraints.some((c) => c.includes('class'))).toBe(true);
    expect(doc.samples.length).toBeGreaterThanOrEqual(1);
    expect(doc.samples[0]?.explanationVi).not.toContain('Milestone 1:');
  });
});
