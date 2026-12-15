export type PresentationMode = 'bubbles' | 'stage' | 'timeline' | 'focus' | 'poll';
export type LanguageMode = 'dual' | 'ml' | 'en';
export type MapMode = 'compare' | 'flat' | 'globe';
export type AnnotationTool = 'none' | 'pen' | 'circle' | 'underline' | 'rect';
export type CityId = 'kerala' | 'new_york' | 'chennai' | 'london' | 'tokyo' | 'sydney';
export type ReactionKind = 'applause' | 'mindblown' | 'idea' | 'heart';
export type TransitionStyle = 'slide' | 'fade' | 'zoom' | 'flip';
export type StageAspectRatio = 'full' | '16:9' | '4:3' | '3:4' | '1:1' | '9:16' | 'custom';
export type SlideThemeKey =
  | 'oceanAmber'
  | 'sapphireCyan'
  | 'amberSunset'
  | 'emeraldTeal'
  | 'royalViolet'
  | 'skyIndigo';

export interface BilingualText {
  ml: string;
  en: string;
}

export interface CityInfo {
  id: CityId;
  name: BilingualText;
  country: string;
  lat: number;
  lon: number;
  highlightNote: BilingualText;
}

export interface SlideBullet {
  id: string;
  label: BilingualText;
  detail: BilingualText;
  metric?: string;
}

export interface SlideContent {
  id: number;
  themeKey: SlideThemeKey;
  imageUrl: string;
  imageAlt: string;
  shortTitle: BilingualText;
  chapter: string;
  title: BilingualText;
  lead: BilingualText;
  bullets: SlideBullet[];
  speakerNote: BilingualText;
  accent: string;
  visualType:
    | 'cover-start'
    | 'ocean'
    | 'global-rays'
    | 'map-drawings'
    | 'flat-vs-globe'
    | 'compass-working'
    | 'spherical-triangle'
    | 'kerala-compass'
    | 'phone-app'
    | 'cover-end';
  bubblePos: { x: number; y: number };
  bubbleSize: number;
}

export interface TimelineMilestone {
  id: string;
  year: string;
  title: BilingualText;
  location: string;
  summary: BilingualText;
  mathBack: {
    heading: BilingualText;
    formula: string;
    explanation: BilingualText;
    statValue: number;
    statSuffix: string;
    statLabel: string;
  };
}

export interface PollQuestion {
  id: string;
  relatedSlide: number;
  question: BilingualText;
  options: {
    label: BilingualText;
    isCorrect: boolean;
  }[];
  explanation: BilingualText;
}

export interface RoomState {
  mode: PresentationMode;
  slideIndex: number;
  focusStep: number;
  selectedCity: CityId;
  mapMode: MapMode;
  timelineIndex: number;
  timelineFlipped: boolean;
  activePollIndex: number;
  pollRevealed: boolean;
  pollVotes: number[][];
  lang: LanguageMode;
  transition: TransitionStyle;
  blackout: boolean;
  laserEnabled: boolean;
  spotlightEnabled: boolean;
  annotationTool: AnnotationTool;
  aspectRatio: StageAspectRatio;
  customRatioW: number;
  customRatioH: number;
  updatedAt: number;
}

export interface ClientCounts {
  total: number;
  stage: number;
  remote: number;
}

export interface RemoteLaserPoint {
  x: number;
  y: number;
  active: boolean;
  ts: number;
}

export interface ReactionEvent {
  id: string;
  kind: ReactionKind;
}
