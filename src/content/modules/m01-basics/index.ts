import type { LessonSpec } from '../../../types/lesson';
import { m01L01IntroPrint } from './m01-l01-intro-print';
import { m01L02VariablesTypes } from './m01-l02-variables-types';
import { m01L03TypeCasting } from './m01-l03-type-casting';
import { m01L04InputFstrings } from './m01-l04-input-fstrings';
import { m01L05MathArithmetic } from './m01-l05-math-arithmetic';
import { m01P01Madlibs } from './m01-p01-madlibs';
import { m01P02BillSplitter } from './m01-p02-bill-splitter';

export const m01BasicsLessons: LessonSpec[] = [
  m01L01IntroPrint,
  m01L02VariablesTypes,
  m01L03TypeCasting,
  m01L04InputFstrings,
  m01L05MathArithmetic,
  m01P01Madlibs,
  m01P02BillSplitter,
];

export {
  m01L01IntroPrint,
  m01L02VariablesTypes,
  m01L03TypeCasting,
  m01L04InputFstrings,
  m01L05MathArithmetic,
  m01P01Madlibs,
  m01P02BillSplitter,
};
