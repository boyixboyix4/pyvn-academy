import type { LessonSpec } from '../../../types/lesson';
import { m07L01ListComprehensions } from './m07-l01-list-comprehensions';
import { m07L02DictSetComprehensions } from './m07-l02-dict-set-comprehensions';
import { m07L03LambdaSorted } from './m07-l03-lambda-sorted';
import { m07L04DataclassesIntro } from './m07-l04-dataclasses-intro';
import { m07P15StudentAnalytics } from './m07-p15-student-analytics';

export const m07PythonicLessons: LessonSpec[] = [
  m07L01ListComprehensions,
  m07L02DictSetComprehensions,
  m07L03LambdaSorted,
  m07L04DataclassesIntro,
  m07P15StudentAnalytics,
];

export {
  m07L01ListComprehensions,
  m07L02DictSetComprehensions,
  m07L03LambdaSorted,
  m07L04DataclassesIntro,
  m07P15StudentAnalytics,
};
