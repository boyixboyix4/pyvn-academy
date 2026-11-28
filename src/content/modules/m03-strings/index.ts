import type { LessonSpec } from '../../../types/lesson';
import { m03L01StringMethods } from './m03-l01-string-methods';
import { m03L02IndexingSlicing } from './m03-l02-indexing-slicing';
import { m03L03FormatSpecifiers } from './m03-l03-format-specifiers';
import { m03P05EmailValidator } from './m03-p05-email-validator';

export const m03StringsLessons: LessonSpec[] = [
  m03L01StringMethods,
  m03L02IndexingSlicing,
  m03L03FormatSpecifiers,
  m03P05EmailValidator,
];

export {
  m03L01StringMethods,
  m03L02IndexingSlicing,
  m03L03FormatSpecifiers,
  m03P05EmailValidator,
};
