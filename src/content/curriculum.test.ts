import { describe, expect, it } from 'vitest';
import { ALL_LESSONS } from './index';
import { LessonSpecSchema } from '../types/lesson';

describe('Kiểm định giáo trình (LessonSpecSchema)', () => {
  it('có ít nhất 1 bài học mẫu đã đăng ký', () => {
    expect(ALL_LESSONS.length).toBeGreaterThanOrEqual(1);
  });

  it('tất cả bài học đều hợp lệ theo LessonSpecSchema', () => {
    for (const lesson of ALL_LESSONS) {
      const result = LessonSpecSchema.safeParse(lesson);
      expect(result.success, `Bài ${lesson.id} không khớp schema`).toBe(true);
    }
  });

  it('bài mẫu m01-l01-intro-print đáp ứng quy tắc sư phạm cơ bản', () => {
    const sample = ALL_LESSONS.find((l) => l.id === 'm01-l01-intro-print');
    expect(sample).toBeDefined();
    if (!sample) return;

    expect(sample.predictQuiz.correctIndex).toBeLessThan(
      sample.predictQuiz.options.length,
    );
    expect(sample.parsonsTask?.distractors ?? []).toHaveLength(0);

    const publicCount = sample.codingChallenge.testCases.filter(
      (tc) => !tc.isHidden,
    ).length;
    expect(publicCount / sample.codingChallenge.testCases.length).toBeGreaterThanOrEqual(
      0.7,
    );
  });
});
