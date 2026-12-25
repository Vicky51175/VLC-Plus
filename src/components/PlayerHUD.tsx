import { useRef, useState } from 'react';
import {
  BookmarkPlus,
  Maximize2,
  Minimize2,
  PanelRight,
  Pause,
  PictureInPicture2,
  Play,
  RotateCcw,
  RotateCw,
  SkipBack,
  SkipForward,
  Subtitles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { Bookmark, Chapter } from '../types';
import { formatTime } from '../utils/format';

interface PlayerHUDProps {
  visible: boolean;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  buffered: number;
  volume: number;
  muted: boolean;
  playbackRate: number;
  subtitlesEnabled: boolean;
  hasSubtitles: boolean;
  drawerOpen: boolean;
  isFullscreen: boolean;
  miniMode: boolean;
  chapters: Chapter[];
  bookmarks: Bookmark[];
  onTogglePlay: () => void;
  onSeek: (time: number) => void;
  onSkip: (delta: number) => void;
  onPrev: () => void;
  onNext: () => void;
  onVolumeChange: (val: number) => void;
  onToggleMute: () => void;
  onRateChange: (rate: number) => void;
  onToggleSubtitles: () => void;
  onAddBookmark: () => void;
  onToggleDrawer: () => void;
  onTogglePip: () => void;
  onToggleFullscreen: () => void;
}

const RATES = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.5, 3];

export function PlayerHUD({
  visible,
  isPlaying,
  currentTime,
  duration,
  buffered,
  volume,
  muted,
  playbackRate,
  subtitlesEnabled,
  hasSubtitles,
  drawerOpen,
  isFullscreen,
  miniMode,
  chapters,
  bookmarks,
  onTogglePlay,
  onSeek,
  onSkip,
  onPrev,
  onNext,
  onVolumeChange,
  onToggleMute,
  onRateChange,
  onToggleSubtitles,
  onAddBookmark,
  onToggleDrawer,
  onTogglePip,
  onToggleFullscreen,
}: PlayerHUDProps) {
  const scrubRef = useRef<HTMLDivElement>(null);
  const [hoverInfo, setHoverInfo] = useState<{ pct: number; time: number; label?: string } | null>(
    null
  );

  const safeDuration = duration > 0 ? duration : 0;
  const progressPct = safeDuration > 0 ? Math.min(100, (currentTime / safeDuration) * 100) : 0;
  const bufferedPct = safeDuration > 0 ? Math.min(100, (buffered / safeDuration) * 100) : 0;

  const getScrubTime = (clientX: number) => {
    const rect = scrubRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || safeDuration <= 0) return { pct: 0, time: 0 };
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    return { pct: ratio * 100, time: ratio * safeDuration };
  };

  const handleScrubMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (safeDuration <= 0) return;
    const { pct, time } = getScrubTime(e.clientX);
    const activeChapter = [...chapters].reverse().find((c) => c.time <= time);
    setHoverInfo({ pct, time, label: activeChapter?.title });
  };

  const handleScrubClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const { time } = getScrubTime(e.clientX);
    onSeek(time);
  };

  return (
    <div className={`player-hud ${visible ? '' : 'hidden'}`}>
      {/* Interactive Scrub Bar with Chapter & Bookmark markers */}
      <div
        ref={scrubRef}
        id="scrub-bar"
        className="scrub-container"
        onMouseMove={handleScrubMove}
        onMouseLeave={() => setHoverInfo(null)}
        onClick={handleScrubClick}
        role="slider"
        aria-label="Seek timeline"
        aria-valuemin={0}
        aria-valuemax={Math.round(safeDuration)}
        aria-valuenow={Math.round(currentTime)}
      >
        <div className="scrub-track">
          <div className="scrub-buffered" style={{ width: `${bufferedPct}%` }} />
          <div className="scrub-progress" style={{ width: `${progressPct}%` }} />

          {safeDuration > 0 &&
            chapters.map((ch) => (
              <span
                key={ch.id}
                className="scrub-marker chapter"
                style={{ left: `${(ch.time / safeDuration) * 100}%` }}
                title={`Chapter: ${ch.title}`}
              />
            ))}

          {safeDuration > 0 &&
            bookmarks.map((bm) => (
              <span
                key={bm.id}
                className="scrub-marker bookmark"
                style={{ left: `${(bm.time / safeDuration) * 100}%` }}
                title={`Bookmark: ${bm.label} (${formatTime(bm.time)})`}
              />
            ))}

          <div className="scrub-thumb" style={{ left: `${progressPct}%` }} />
        </div>

        {hoverInfo && (
          <div className="scrub-tooltip mono" style={{ left: `${Math.min(94, Math.max(6, hoverInfo.pct))}%` }}>
            {formatTime(hoverInfo.time)}
            {hoverInfo.label ? ` · ${hoverInfo.label}` : ''}
          </div>
        )}
      </div>

      {/* Transport Controls */}
      <div className="controls-row">
        <div className="controls-group">
          <button
            id="play-pause-btn"
            className="play-btn"
            onClick={onTogglePlay}
            title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
          >
            {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
          </button>

          <button className="icon-btn sm" onClick={onPrev} title="Previous track">
            <SkipBack size={16} />
          </button>

          <button className="icon-btn sm" onClick={() => onSkip(-10)} title="Back 10s (J)">
            <RotateCcw size={15} />
          </button>

          <button className="icon-btn sm" onClick={() => onSkip(10)} title="Forward 10s (L)">
            <RotateCw size={15} />
          </button>

          <button className="icon-btn sm" onClick={onNext} title="Next track">
            <SkipForward size={16} />
          </button>

          <div className="volume-wrap">
            <button
              id="mute-btn"
              className="icon-btn sm"
              onClick={onToggleMute}
              title="Mute (M)"
            >
              {muted || volume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={muted ? 0 : volume}
              onChange={(e) => onVolumeChange(Number(e.target.value))}
              className="range-slider"
              aria-label="Volume"
            />
          </div>

          <span className="time-display mono">
            <strong>{formatTime(currentTime)}</strong> / {formatTime(safeDuration)}
          </span>
        </div>

        <div className="controls-group">
          <select
            className="rate-select mono"
            value={playbackRate}
            onChange={(e) => onRateChange(Number(e.target.value))}
            title="Playback speed ([ / ])"
            aria-label="Playback speed"
          >
            {RATES.map((rate) => (
              <option key={rate} value={rate}>
                {rate}×
              </option>
            ))}
          </select>

          <button
            id="toggle-subtitles-btn"
            className={`icon-btn sm ${subtitlesEnabled && hasSubtitles ? 'active' : ''}`}
            onClick={onToggleSubtitles}
            title="Toggle subtitles (C)"
          >
            <Subtitles size={16} />
          </button>

          <button
            id="add-bookmark-btn"
            className="icon-btn sm"
            onClick={onAddBookmark}
            title="Add bookmark at current time (B)"
          >
            <BookmarkPlus size={16} />
          </button>

          <button
            id="hud-pip-btn"
            className={`icon-btn sm ${miniMode ? 'active' : ''}`}
            onClick={onTogglePip}
            title="Mini-Player / Picture-in-Picture (P)"
          >
            <PictureInPicture2 size={16} />
          </button>

          {!miniMode && (
            <button
              id="toggle-drawer-btn"
              className={`icon-btn sm ${drawerOpen ? 'active' : ''}`}
              onClick={onToggleDrawer}
              title="Toggle Playlist, Subtitles & Chapters drawer"
            >
              <PanelRight size={16} />
            </button>
          )}

          <button
            id="fullscreen-btn"
            className="icon-btn sm"
            onClick={onToggleFullscreen}
            title="Fullscreen (F)"
          >
            {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
        </div>
      </div>
    </div>
  );
}
