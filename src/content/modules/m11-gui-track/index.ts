import type { LessonSpec } from '../../../types/lesson';
import { m11L01WebUiDomBasics } from './m11-l01-web-ui-dom-basics';
import { m11L02LocalPyqt5Guide } from './m11-l02-local-pyqt5-guide';
import { m11P22GuiAppsSuite } from './m11-p22-gui-apps-suite';

export const m11GuiTrackLessons: LessonSpec[] = [
  m11L01WebUiDomBasics,
  m11L02LocalPyqt5Guide,
  m11P22GuiAppsSuite,
];

export {
  m11L01WebUiDomBasics,
  m11L02LocalPyqt5Guide,
  m11P22GuiAppsSuite,
};
