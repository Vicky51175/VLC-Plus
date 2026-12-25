import type { SubtitleCue } from '../types';

function parseTimestamp(raw: string): number {
  const cleaned = raw.trim().replace(',', '.');
  const parts = cleaned.split(':').map(Number);
  if (parts.some(Number.isNaN)) return 0;
  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  }
  return parts[0] ?? 0;
}

/**
 * Parses both SRT and WebVTT subtitle files into normalized cues.
 */
export function parseSubtitles(content: string): SubtitleCue[] {
  const normalized = content
    .replace(/^\uFEFF/, '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n');

  const blocks = normalized.split(/\n{2,}/);
  const cues: SubtitleCue[] = [];
  let nextId = 1;

  for (const block of blocks) {
    const lines = block
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length === 0) continue;
    if (lines[0].startsWith('WEBVTT') || lines[0].startsWith('NOTE') || lines[0].startsWith('STYLE')) {
      continue;
    }

    const timeLineIndex = lines.findIndex((line) => line.includes('-->'));
    if (timeLineIndex === -1) continue;

    const timeLine = lines[timeLineIndex];
    const [startRaw, endAndSettings] = timeLine.split('-->');
    if (!startRaw || !endAndSettings) continue;

    const endRaw = endAndSettings.trim().split(/\s+/)[0];
    const start = parseTimestamp(startRaw);
    const end = parseTimestamp(endRaw);
    const text = lines
      .slice(timeLineIndex + 1)
      .join('\n')
      .replace(/<[^>]+>/g, '')
      .trim();

    if (!text || end <= start) continue;

    cues.push({
      id: nextId++,
      start,
      end,
      text,
    });
  }

  return cues.sort((a, b) => a.start - b.start);
}

/**
 * Returns the active cue at `currentTime` adjusted by `offsetSecs`.
 * A positive offset delays subtitles (they appear later).
 */
export function findActiveCue(
  cues: SubtitleCue[],
  currentTime: number,
  offsetSecs: number
): SubtitleCue | null {
  const adjusted = currentTime - offsetSecs;
  for (let i = 0; i < cues.length; i++) {
    const cue = cues[i];
    if (adjusted >= cue.start && adjusted <= cue.end) {
      return cue;
    }
    if (cue.start > adjusted) break;
  }
  return null;
}

export function searchCues(cues: SubtitleCue[], query: string): SubtitleCue[] {
  const q = query.trim().toLowerCase();
  if (!q) return cues;
  return cues.filter((cue) => cue.text.toLowerCase().includes(q));
}
