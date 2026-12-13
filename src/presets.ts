export type TreeKey =
  | 'classic'
  | 'dots'
  | 'blush'
  | 'snow'
  | 'blue'
  | 'fairy'
  | 'neon'
  | 'lace'
  | 'glitch'
  | 'ribbon';

export type PresetId = TreeKey | 'plain';

export interface TreePreset {
  key: PresetId;
  label: string;
  dotColor: string;
  finder: string;
  leaf: [string, string, string];
  garland: string;
  baubles: string[];
  lights: string[];
  trunk: string;
  snowCap: string;
  laceColor: string;
  caps: number;
  laceBand: number;
  hearts: boolean;
  dotMode: boolean;
  glitchMode: boolean;
  bauEven: boolean;
  baubleCount: number;
  snowCount: number;
  bloom: number;
}

export const UI_TREES: TreePreset[] = [
  {
    key: 'classic',
    label: 'Classic',
    dotColor: '#E8322E',
    finder: '#C8302F',
    leaf: ['#1F6A3E', '#2F9150', '#5DBE62'],
    garland: '#F4C94D',
    baubles: ['#E8322E', '#F4C94D', '#D8DCE6', '#4D8CFF'],
    lights: ['#FFE680', '#FF6E6B', '#8BE9FD', '#FFD6A5'],
    trunk: '#7C4B32',
    snowCap: '#E8F2EC',
    laceColor: '#E8F2EC',
    caps: 0.14,
    laceBand: 0,
    hearts: true,
    dotMode: false,
    glitchMode: false,
    bauEven: false,
    baubleCount: 68,
    snowCount: 150,
    bloom: 0.28,
  },
  {
    key: 'dots',
    label: 'Silver',
    dotColor: '#C9CCD8',
    finder: '#E8203C',
    leaf: ['#8A8A92', '#C4C4CC', '#FFFFFF'],
    garland: '#E6E8F0',
    baubles: ['#B81D3A', '#E8203C', '#E4E6EE', '#9BA3B8'],
    lights: ['#FFFFFF', '#FF6B81', '#D0D5E4'],
    trunk: '#6C6E78',
    snowCap: '#FFFFFF',
    laceColor: '#FFFFFF',
    caps: 0.2,
    laceBand: 0,
    hearts: false,
    dotMode: true,
    glitchMode: false,
    bauEven: false,
    baubleCount: 62,
    snowCount: 150,
    bloom: 0.24,
  },
  {
    key: 'blush',
    label: 'Blush',
    dotColor: '#F7A8C4',
    finder: '#E86A96',
    leaf: ['#1E5A34', '#2F7A46', '#5FA86A'],
    garland: '#F7A8C4',
    baubles: ['#F7A8C4', '#FFEBF2', '#F472B6', '#FCD34D'],
    lights: ['#FFD1E3', '#FFF5F8', '#FDE68A'],
    trunk: '#734B45',
    snowCap: '#FFEBF2',
    laceColor: '#FFEBF2',
    caps: 0.16,
    laceBand: 0.42,
    hearts: false,
    dotMode: false,
    glitchMode: false,
    bauEven: false,
    baubleCount: 72,
    snowCount: 150,
    bloom: 0.28,
  },
  {
    key: 'snow',
    label: 'Snowy',
    dotColor: '#A9C8FF',
    finder: '#4F8FE0',
    leaf: ['#0F3626', '#1A5038', '#2A6E50'],
    garland: '#D8E8FF',
    baubles: ['#A9C8FF', '#FFFFFF', '#6FA8FF', '#E2EEFF'],
    lights: ['#FFFFFF', '#BAE6FD', '#93C5FD'],
    trunk: '#5B4E4A',
    snowCap: '#FFFFFF',
    laceColor: '#FFFFFF',
    caps: 0.95,
    laceBand: 0.35,
    hearts: false,
    dotMode: false,
    glitchMode: false,
    bauEven: false,
    baubleCount: 54,
    snowCount: 240,
    bloom: 0.3,
  },
  {
    key: 'blue',
    label: 'Midnight',
    dotColor: '#3A5CC8',
    finder: '#3D6BFF',
    leaf: ['#1F3566', '#3456A0', '#5A80D0'],
    garland: '#F4C94D',
    baubles: ['#60A5FA', '#F472B6', '#E0E7FF', '#FBBF24'],
    lights: ['#93C5FD', '#F9A8D4', '#FDE68A'],
    trunk: '#4D4B63',
    snowCap: '#B9BCEA',
    laceColor: '#B9BCEA',
    caps: 0.45,
    laceBand: 0.2,
    hearts: false,
    dotMode: false,
    glitchMode: false,
    bauEven: false,
    baubleCount: 66,
    snowCount: 160,
    bloom: 0.34,
  },
  {
    key: 'fairy',
    label: 'Fairy',
    dotColor: '#F2C14E',
    finder: '#D8A84E',
    leaf: ['#141A15', '#26302A', '#5E6A5C'],
    garland: '#F7D070',
    baubles: ['#F2C14E', '#FFF3D1', '#D9A74A', '#FDE68A'],
    lights: ['#FFF3B0', '#FDE68A', '#FCD34D', '#FFFFFF'],
    trunk: '#4F4337',
    snowCap: '#F7EFE0',
    laceColor: '#F7EFE0',
    caps: 0.24,
    laceBand: 0,
    hearts: false,
    dotMode: false,
    glitchMode: false,
    bauEven: false,
    baubleCount: 64,
    snowCount: 140,
    bloom: 0.38,
  },
  {
    key: 'neon',
    label: 'Neon',
    dotColor: '#B6FF3B',
    finder: '#2D7FF0',
    leaf: ['#1FA34A', '#36C45A', '#7CE07A'],
    garland: '#FFE600',
    baubles: ['#FF2E93', '#00E5FF', '#B6FF3B', '#FFE600'],
    lights: ['#B6FF3B', '#00E5FF', '#FF2E93', '#FFE600'],
    trunk: '#B8333A',
    snowCap: '#D8FFD6',
    laceColor: '#B6FF3B',
    caps: 0.1,
    laceBand: 0,
    hearts: true,
    dotMode: false,
    glitchMode: false,
    bauEven: false,
    baubleCount: 74,
    snowCount: 150,
    bloom: 0.36,
  },
  {
    key: 'lace',
    label: 'Lace',
    dotColor: '#3FCB74',
    finder: '#C8302F',
    leaf: ['#1C7A3E', '#2FA04E', '#5CC468'],
    garland: '#F4F8F5',
    baubles: ['#E8322E', '#FFFFFF', '#F7C23E', '#7BE39F'],
    lights: ['#FFF7D6', '#FFFFFF', '#A7F3D0'],
    trunk: '#6C4B38',
    snowCap: '#FFFFFF',
    laceColor: '#FFFFFF',
    caps: 0.18,
    laceBand: 0.66,
    hearts: false,
    dotMode: false,
    glitchMode: false,
    bauEven: false,
    baubleCount: 60,
    snowCount: 160,
    bloom: 0.28,
  },
  {
    key: 'glitch',
    label: 'Glitch',
    dotColor: '#1FA8FF',
    finder: '#E0207F',
    leaf: ['#1546E8', '#19A8FF', '#7FD8FF'],
    garland: '#FF2A9D',
    baubles: ['#FF2A9D', '#FFE600', '#00FF85', '#1FA8FF'],
    lights: ['#1FA8FF', '#FF2A9D', '#FFE600', '#00FF85'],
    trunk: '#3B365E',
    snowCap: '#AEE8FF',
    laceColor: '#00FF85',
    caps: 0.1,
    laceBand: 0,
    hearts: false,
    dotMode: false,
    glitchMode: true,
    bauEven: false,
    baubleCount: 74,
    snowCount: 150,
    bloom: 0.38,
  },
  {
    key: 'ribbon',
    label: 'Pink',
    dotColor: '#FF4F8E',
    finder: '#E8407A',
    leaf: ['#C2386A', '#E85F94', '#FF9CC0'],
    garland: '#FF4F8E',
    baubles: ['#FFFFFF', '#FFD1E6', '#FF4F8E', '#FDE68A'],
    lights: ['#FFFFFF', '#FFC2DC', '#FDE68A'],
    trunk: '#754155',
    snowCap: '#FFF0F6',
    laceColor: '#FFFFFF',
    caps: 0.16,
    laceBand: 0.45,
    hearts: false,
    dotMode: false,
    glitchMode: false,
    bauEven: true,
    baubleCount: 120,
    snowCount: 165,
    bloom: 0.34,
  },
];

export const PLAIN_PRESET: TreePreset = {
  key: 'plain',
  label: 'Plain',
  dotColor: '#5A66D9',
  finder: '#5A66D9',
  leaf: ['#5A5D72', '#6C7088', '#8387A1'],
  garland: '#5A66D9',
  baubles: ['#5A66D9', '#8A93F2'],
  lights: ['#8A93F2'],
  trunk: '#4A4D5E',
  snowCap: '#9DA2B8',
  laceColor: '#8A93F2',
  caps: 0,
  laceBand: 0,
  hearts: false,
  dotMode: false,
  glitchMode: false,
  bauEven: false,
  baubleCount: 0,
  snowCount: 0,
  bloom: 0,
};

export function resolvePreset(key: string | null): TreePreset | null {
  if (!key) return null;
  const norm = key.toLowerCase() === 'pink' ? 'ribbon' : key.toLowerCase();
  return UI_TREES.find((t) => t.key === norm) ?? null;
}
