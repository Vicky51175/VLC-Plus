import type { Bookmark, ResumeEntry, SubtitleStyle } from '../types';

const KEYS = {
  resume: 'vlc_plus_resume_v1',
  bookmarks: 'vlc_plus_bookmarks_v1',
  subtitleStyle: 'vlc_plus_sub_style_v1',
  volume: 'vlc_plus_volume_v1',
};

export const DEFAULT_SUBTITLE_STYLE: SubtitleStyle = {
  fontSize: 22,
  textColor: '#FFFFFF',
  bgOpacity: 0.62,
  bottomOffset: 108,
  bold: false,
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // quota or storage unavailable
  }
}

export function loadResumeMap(): Record<string, ResumeEntry> {
  return readJson<Record<string, ResumeEntry>>(KEYS.resume, {});
}

export function saveResumeMap(map: Record<string, ResumeEntry>): void {
  writeJson(KEYS.resume, map);
}

export function loadBookmarksMap(): Record<string, Bookmark[]> {
  return readJson<Record<string, Bookmark[]>>(KEYS.bookmarks, {});
}

export function saveBookmarksMap(map: Record<string, Bookmark[]>): void {
  writeJson(KEYS.bookmarks, map);
}

export function loadSubtitleStyle(): SubtitleStyle {
  return { ...DEFAULT_SUBTITLE_STYLE, ...readJson<Partial<SubtitleStyle>>(KEYS.subtitleStyle, {}) };
}

export function saveSubtitleStyle(style: SubtitleStyle): void {
  writeJson(KEYS.subtitleStyle, style);
}

export function loadVolume(): number {
  const val = readJson<number>(KEYS.volume, 0.85);
  return Number.isFinite(val) ? Math.min(1, Math.max(0, val)) : 0.85;
}

export function saveVolume(volume: number): void {
  writeJson(KEYS.volume, volume);
}
