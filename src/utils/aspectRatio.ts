import type { StageAspectRatio } from '../types/presentation';

export interface RatioPreset {
  id: StageAspectRatio;
  label: string;
  sublabel: string;
  w?: number;
  h?: number;
}

export const RATIO_PRESETS: RatioPreset[] = [
  { id: 'full', label: 'ഫുൾ', sublabel: 'മുഴുവൻ സ്ക്രീൻ' },
  { id: '16:9', label: '16:9', sublabel: 'വൈഡ് ടിവി', w: 16, h: 9 },
  { id: '4:3', label: '4:3', sublabel: 'പ്രൊജക്ടർ', w: 4, h: 3 },
  { id: '3:4', label: '3:4', sublabel: 'വെർട്ടിക്കൽ', w: 3, h: 4 },
  { id: '1:1', label: '1:1', sublabel: 'ചതുരം', w: 1, h: 1 },
  { id: '9:16', label: '9:16', sublabel: 'മൊബൈൽ', w: 9, h: 16 },
  { id: 'custom', label: 'മറ്റുള്ളവ', sublabel: 'ഇഷ്ടാനുസൃതം' },
];

export const RATIO_STORAGE_KEY = 'qibla_stage_ratio_v1';

export function clampRatioDim(val: number, fallback: number): number {
  if (!Number.isFinite(val)) return fallback;
  return Math.max(1, Math.min(40, Math.round(val)));
}

export function getNumericAspectRatio(
  ratio: StageAspectRatio,
  customW: number,
  customH: number
): number | null {
  switch (ratio) {
    case 'full':
      return null;
    case '16:9':
      return 16 / 9;
    case '4:3':
      return 4 / 3;
    case '3:4':
      return 3 / 4;
    case '1:1':
      return 1;
    case '9:16':
      return 9 / 16;
    case 'custom': {
      const w = clampRatioDim(customW, 16);
      const h = clampRatioDim(customH, 9);
      return w / h;
    }
    default:
      return null;
  }
}

export function getRatioDisplayLabel(
  ratio: StageAspectRatio,
  customW: number,
  customH: number
): string {
  if (ratio === 'full') return 'ഫുൾ സ്ക്രീൻ';
  if (ratio === 'custom') return `${clampRatioDim(customW, 16)}:${clampRatioDim(customH, 9)}`;
  return ratio;
}

export function loadSavedRatio(): {
  aspectRatio: StageAspectRatio;
  customRatioW: number;
  customRatioH: number;
} {
  try {
    const raw = window.localStorage.getItem(RATIO_STORAGE_KEY);
    if (!raw) return { aspectRatio: 'full', customRatioW: 16, customRatioH: 9 };
    const parsed = JSON.parse(raw) as Partial<{
      aspectRatio: StageAspectRatio;
      customRatioW: number;
      customRatioH: number;
    }>;
    const valid = new Set<StageAspectRatio>([
      'full',
      '16:9',
      '4:3',
      '3:4',
      '1:1',
      '9:16',
      'custom',
    ]);
    const aspectRatio =
      parsed.aspectRatio && valid.has(parsed.aspectRatio) ? parsed.aspectRatio : 'full';
    return {
      aspectRatio,
      customRatioW: clampRatioDim(Number(parsed.customRatioW), 16),
      customRatioH: clampRatioDim(Number(parsed.customRatioH), 9),
    };
  } catch {
    return { aspectRatio: 'full', customRatioW: 16, customRatioH: 9 };
  }
}

export function saveRatio(
  aspectRatio: StageAspectRatio,
  customRatioW: number,
  customRatioH: number
) {
  try {
    window.localStorage.setItem(
      RATIO_STORAGE_KEY,
      JSON.stringify({
        aspectRatio,
        customRatioW: clampRatioDim(customRatioW, 16),
        customRatioH: clampRatioDim(customRatioH, 9),
      })
    );
  } catch {
    // Ignore storage quota or private mode failures
  }
}
