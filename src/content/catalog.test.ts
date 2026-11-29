import { describe, expect, it } from 'vitest';
import { ALL_LESSONS, CURRICULUM_MODULES } from './index';
import {
  ALL_LESSON_METAS,
  CURRICULUM_META_MODULES,
  LESSON_META_BY_ID,
} from './catalog';

describe('catalog — Tách metadata nhẹ khớp 100% với 76 bài học gốc', () => {
  it('có đủ 11 học phần và 76 bài học khớp chính xác id, moduleId, order, titleVi', () => {
    expect(CURRICULUM_META_MODULES).toHaveLength(CURRICULUM_MODULES.length);
    expect(ALL_LESSON_METAS).toHaveLength(ALL_LESSONS.length);
    expect(ALL_LESSON_METAS).toHaveLength(76);

    for (let i = 0; i < ALL_LESSONS.length; i += 1) {
      const full = ALL_LESSONS[i]!;
      const meta = ALL_LESSON_METAS[i]!;
      expect(meta.id).toBe(full.id);
      expect(meta.moduleId).toBe(full.moduleId);
      expect(meta.order).toBe(full.order);
      expect(meta.titleVi).toBe(full.titleVi);
      expect(LESSON_META_BY_ID[full.id]).toEqual(meta);
    }
  });
});
