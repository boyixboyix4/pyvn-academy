export interface WebAudioPlayResult {
  played: boolean;
  frequencyHz: number;
  messageVi: string;
}

type AudioContextCtor = typeof AudioContext;

function getAudioContextCtor(): AudioContextCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    AudioContext?: AudioContextCtor;
    webkitAudioContext?: AudioContextCtor;
  };
  return win.AudioContext ?? win.webkitAudioContext ?? null;
}

/**
 * Trích xuất tần số âm thanh (Hz) từ chuỗi stdout dạng "[WEB AUDIO 880Hz] ...".
 */
export function extractWebAudioFrequency(text: string): number | null {
  const match = /\[WEB AUDIO\s+(\d+)\s*Hz\]/i.exec(text);
  if (!match?.[1]) return null;
  const freq = Number(match[1]);
  return Number.isFinite(freq) && freq >= 100 && freq <= 4000 ? freq : 880;
}

/**
 * Phát chuông báo thức 2 nhịp bằng Web Audio API (OscillatorNode + GainNode)
 * trực tiếp trên trình duyệt — thay thế hoàn toàn pygame.mixer.
 */
export function playAlarmTone(frequencyHz = 880): WebAudioPlayResult {
  const Ctor = getAudioContextCtor();
  if (!Ctor) {
    return {
      played: false,
      frequencyHz,
      messageVi: 'Trình duyệt hiện tại không hỗ trợ Web Audio API.',
    };
  }

  try {
    const ctx = new Ctor();
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const now = ctx.currentTime;
    const scheduleBeep = (startOffset: number, duration: number, freq: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + startOffset);

      gain.gain.setValueAtTime(0.001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(0.22, now + startOffset + 0.03);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        now + startOffset + duration,
      );

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    // Nhịp báo thức kép (2 tiếng bíp rõ ràng, dễ chịu)
    scheduleBeep(0, 0.22, frequencyHz);
    scheduleBeep(0.28, 0.28, Math.min(2000, Math.round(frequencyHz * 1.25)));

    setTimeout(() => {
      void ctx.close().catch(() => undefined);
    }, 900);

    return {
      played: true,
      frequencyHz,
      messageVi: `Đã phát chuông Web Audio API (${frequencyHz}Hz).`,
    };
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    return {
      played: false,
      frequencyHz,
      messageVi: `Không thể phát Web Audio (${detail}).`,
    };
  }
}
