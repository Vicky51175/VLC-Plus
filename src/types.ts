export interface SubtitleCue {
  id: number;
  start: number;
  end: number;
  text: string;
}

export interface SubtitleStyle {
  fontSize: number;
  textColor: string;
  bgOpacity: number;
  bottomOffset: number;
  bold: boolean;
}

export interface Chapter {
  id: string;
  title: string;
  time: number;
}

export interface Bookmark {
  id: string;
  label: string;
  time: number;
  note?: string;
  createdAt: number;
}

export interface MediaItem {
  id: string;
  title: string;
  subtitle?: string;
  src: string;
  kind: 'video' | 'audio';
  duration: number;
  addedAt: number;
  isLocalFile?: boolean;
  fileName?: string;
  chapters: Chapter[];
  sampleCues?: SubtitleCue[];
  accentHue?: number;
}

export interface ResumeEntry {
  position: number;
  duration: number;
  updatedAt: number;
}

export type DrawerTab = 'playlist' | 'subtitles' | 'chapters';
export type AppView = 'player' | 'library';
export type RepeatMode = 'off' | 'all' | 'one';

export interface BackendInfo {
  engine: string;
  libvlcDetected: boolean;
  libvlcPath: string | null;
  platform: string;
}
