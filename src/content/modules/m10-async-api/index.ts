import type { LessonSpec } from '../../../types/lesson';
import { m10L01AsyncioConcurrency } from './m10-l01-asyncio-concurrency';
import { m10L02RestApiJson } from './m10-l02-rest-api-json';
import { m10L03LocalPythonVenv } from './m10-l03-local-python-venv';
import { m10L04CodeQualityRuff } from './m10-l04-code-quality-ruff';
import { m10P20PokedexApi } from './m10-p20-pokedex-api';
import { m10P21WeatherApiCard } from './m10-p21-weather-api-card';

export const m10AsyncApiLessons: LessonSpec[] = [
  m10L01AsyncioConcurrency,
  m10L02RestApiJson,
  m10L03LocalPythonVenv,
  m10L04CodeQualityRuff,
  m10P20PokedexApi,
  m10P21WeatherApiCard,
];

export {
  m10L01AsyncioConcurrency,
  m10L02RestApiJson,
  m10L03LocalPythonVenv,
  m10L04CodeQualityRuff,
  m10P20PokedexApi,
  m10P21WeatherApiCard,
};
