export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function formatOffset(seconds: number): string {
  if (Math.abs(seconds) < 0.01) return '0.00s';
  const sign = seconds > 0 ? '+' : '−';
  return `${sign}${Math.abs(seconds).toFixed(2)}s`;
}

export function uid(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function isSubtitleFile(file: File): boolean {
  const lower = file.name.toLowerCase();
  return lower.endsWith('.srt') || lower.endsWith('.vtt');
}

export function isMediaFile(file: File): boolean {
  if (file.type.startsWith('video/') || file.type.startsWith('audio/')) return true;
  const lower = file.name.toLowerCase();
  return /\.(mp4|mkv|webm|mov|avi|m4v|mp3|flac|wav|ogg|m4a|aac)$/.test(lower);
}

export function stripExtension(filename: string): string {
  return filename.replace(/\.[^.]+$/, '');
}
