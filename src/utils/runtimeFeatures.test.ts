import { describe, expect, it } from 'vitest';
import { extractHtmlWidgetsFromOutputs } from '../components/lesson/DomSandboxPanel';
import { extractWebAudioFrequency } from './webAudio';

describe('Tính năng runtime đặc thù (M9 Web Audio & M11 DOM Sandbox)', () => {
  it('trích xuất đúng tần số Hz từ tín hiệu stdout của M9 P19 Web Audio', () => {
    expect(
      extractWebAudioFrequency(
        '[WEB AUDIO 880Hz] ⏰ RENG RENG (07:00:00): Dậy tập thể dục!',
      ),
    ).toBe(880);
    expect(
      extractWebAudioFrequency('[WEB AUDIO 440Hz] ⏰ RENG RENG (12:00:00): Nghỉ!'),
    ).toBe(440);
    expect(extractWebAudioFrequency('Đang chờ báo thức... còn 3 giây')).toBeNull();
  });

  it('trích xuất đúng các thẻ HTML widget từ stdout của M11 để dựng trong DOM Sandbox', () => {
    const widgets = extractHtmlWidgetsFromOutputs([
      {
        stream: 'stdout',
        text: '<div class="digital-clock">07:05:09 (SÁNG)</div>\n<div class="stopwatch">01:15.80</div>\n<div class="weather-card">❄️ Sa Pa: 12.5°C</div>\n',
      },
    ]);
    expect(widgets).toHaveLength(3);
    expect(widgets[0]).toContain('digital-clock');
    expect(widgets[1]).toContain('stopwatch');
    expect(widgets[2]).toContain('weather-card');
  });
});
