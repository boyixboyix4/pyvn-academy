import { beforeEach, describe, expect, it } from 'vitest';
import {
  loadAllLessonProgress,
  saveLessonProgress,
  type LessonProgress,
} from './progressStore';
import {
  applyFastTrackForLessons,
  evaluateFastTrackEligibility,
} from './fastTrack';

function makePassProgress(
  lessonId: string,
  firstTryCleanPass: boolean,
): LessonProgress {
  return {
    lessonId,
    predictPassed: true,
    parsonsPassed: true,
    codingPassed: true,
    unlockedHintLevel: firstTryCleanPass ? 0 : 1,
    savedFiles: { 'main.py': 'print("ok")' },
    firstTryCleanPass,
    fastTracked: false,
    updatedAt: new Date().toISOString(),
  };
}

describe('Fast-Track — Cơ chế Thoát nhanh chống bận rộn ảo', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('kích hoạt gợi ý Nhảy cấp khi đạt 2 bài liên tiếp không mở gợi ý ở học phần ngắn (m03-strings)', () => {
    const map: Record<string, LessonProgress> = {
      'm03-l01-string-methods': makePassProgress('m03-l01-string-methods', true),
      'm03-l02-indexing-slicing': makePassProgress('m03-l02-indexing-slicing', true),
    };

    const offer = evaluateFastTrackEligibility('m03-l02-indexing-slicing', map);
    expect(offer.eligible).toBe(true);
    expect(offer.threshold).toBe(2);
    expect(offer.streak).toBe(2);
    expect(offer.skippedLessons.map((l) => l.id)).toEqual([
      'm03-l03-format-specifiers',
    ]);
    expect(offer.targetLesson?.id).toBe('m03-p05-email-validator');
  });

  it('yêu cầu 3 bài liên tiếp ở học phần lớn (m01-basics) và bỏ qua nếu đã mở gợi ý', () => {
    const map2Clean: Record<string, LessonProgress> = {
      'm01-l01-intro-print': makePassProgress('m01-l01-intro-print', true),
      'm01-l02-variables-types': makePassProgress('m01-l02-variables-types', true),
    };
    const notYet = evaluateFastTrackEligibility('m01-l02-variables-types', map2Clean);
    expect(notYet.eligible).toBe(false);
    expect(notYet.threshold).toBe(3);

    const mapHintBreak: Record<string, LessonProgress> = {
      ...map2Clean,
      'm01-l02-variables-types': makePassProgress('m01-l02-variables-types', false),
      'm01-l03-type-casting': makePassProgress('m01-l03-type-casting', true),
    };
    expect(
      evaluateFastTrackEligibility('m01-l03-type-casting', mapHintBreak).eligible,
    ).toBe(false);

    const map3Clean: Record<string, LessonProgress> = {
      ...map2Clean,
      'm01-l03-type-casting': makePassProgress('m01-l03-type-casting', true),
    };
    const offer3 = evaluateFastTrackEligibility('m01-l03-type-casting', map3Clean);
    expect(offer3.eligible).toBe(true);
    expect(offer3.skippedLessons.map((l) => l.id)).toEqual([
      'm01-l04-input-fstrings',
      'm01-l05-math-arithmetic',
    ]);
    expect(offer3.targetLesson?.id).toBe('m01-p01-madlibs');
  });

  it('applyFastTrackForLessons đánh dấu fastTracked riêng biệt với codingPassed và cho phép làm bù sau', () => {
    applyFastTrackForLessons(['m03-l03-format-specifiers']);
    const afterSkip = loadAllLessonProgress()['m03-l03-format-specifiers'];
    expect(afterSkip?.fastTracked).toBe(true);
    expect(afterSkip?.codingPassed).toBe(false);

    saveLessonProgress(makePassProgress('m03-l03-format-specifiers', true));
    const afterDone = loadAllLessonProgress()['m03-l03-format-specifiers'];
    expect(afterDone?.codingPassed).toBe(true);
    expect(afterDone?.fastTracked).toBe(false);
  });
});
