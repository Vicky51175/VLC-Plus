import { useMemo, useState } from 'react';
import {
  Bookmark as BookmarkIcon,
  BookmarkPlus,
  Flag,
  ListVideo,
  Plus,
  Repeat,
  Repeat1,
  Search,
  Shuffle,
  Subtitles,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  Bookmark,
  Chapter,
  DrawerTab,
  MediaItem,
  RepeatMode,
  SubtitleCue,
  SubtitleStyle,
} from '../types';
import { formatOffset, formatTime } from '../utils/format';
import { searchCues } from '../utils/subtitles';

interface SideDrawerProps {
  activeTab: DrawerTab;
  onTabChange: (tab: DrawerTab) => void;
  playlist: MediaItem[];
  currentMediaId: string | null;
  onSelectMedia: (id: string) => void;
  onRemoveMedia: (id: string) => void;
  onOpenFile: () => void;
  repeatMode: RepeatMode;
  onCycleRepeat: () => void;
  shuffle: boolean;
  onToggleShuffle: () => void;

  // Subtitles
  cues: SubtitleCue[];
  activeCueId: number | null;
  subtitleOffset: number;
  onSubtitleOffsetChange: (offset: number) => void;
  subtitleStyle: SubtitleStyle;
  onSubtitleStyleChange: (style: SubtitleStyle) => void;
  onLoadSubtitleFile: () => void;
  subtitleSearchRef?: React.RefObject<HTMLInputElement | null>;

  // Chapters & Bookmarks
  chapters: Chapter[];
  bookmarks: Bookmark[];
  currentTime: number;
  onSeek: (time: number) => void;
  onAddBookmark: (label?: string) => void;
  onDeleteBookmark: (id: string) => void;
}

export function SideDrawer({
  activeTab,
  onTabChange,
  playlist,
  currentMediaId,
  onSelectMedia,
  onRemoveMedia,
  onOpenFile,
  repeatMode,
  onCycleRepeat,
  shuffle,
  onToggleShuffle,
  cues,
  activeCueId,
  subtitleOffset,
  onSubtitleOffsetChange,
  subtitleStyle,
  onSubtitleStyleChange,
  onLoadSubtitleFile,
  subtitleSearchRef,
  chapters,
  bookmarks,
  currentTime,
  onSeek,
  onAddBookmark,
  onDeleteBookmark,
}: SideDrawerProps) {
  const [playlistQuery, setPlaylistQuery] = useState('');
  const [cueQuery, setCueQuery] = useState('');
  const [bookmarkLabel, setBookmarkLabel] = useState('');

  const filteredPlaylist = useMemo(() => {
    const q = playlistQuery.trim().toLowerCase();
    if (!q) return playlist;
    return playlist.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        (item.subtitle ?? '').toLowerCase().includes(q)
    );
  }, [playlist, playlistQuery]);

  const filteredCues = useMemo(() => searchCues(cues, cueQuery), [cues, cueQuery]);

  const handleBookmarkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddBookmark(bookmarkLabel.trim() || undefined);
    setBookmarkLabel('');
  };

  return (
    <aside className="side-drawer" aria-label="Media inspector drawer">
      <div className="drawer-tabs">
        <button
          id="tab-playlist"
          className={`drawer-tab ${activeTab === 'playlist' ? 'active' : ''}`}
          onClick={() => onTabChange('playlist')}
        >
          <ListVideo size={14} />
          <span>Queue</span>
        </button>
        <button
          id="tab-subtitles"
          className={`drawer-tab ${activeTab === 'subtitles' ? 'active' : ''}`}
          onClick={() => onTabChange('subtitles')}
        >
          <Subtitles size={14} />
          <span>Subtitles</span>
        </button>
        <button
          id="tab-chapters"
          className={`drawer-tab ${activeTab === 'chapters' ? 'active' : ''}`}
          onClick={() => onTabChange('chapters')}
        >
          <BookmarkIcon size={14} />
          <span>Marks</span>
        </button>
      </div>

      <div className="drawer-body">
        {activeTab === 'playlist' && (
          <>
            <div className="row-between">
              <div className="controls-group">
                <button
                  className={`pill-btn ${shuffle ? 'active' : ''}`}
                  onClick={onToggleShuffle}
                  title="Toggle shuffle"
                >
                  <Shuffle size={13} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 4 }} />
                  Shuffle
                </button>
                <button
                  className={`pill-btn ${repeatMode !== 'off' ? 'active' : ''}`}
                  onClick={onCycleRepeat}
                  title="Cycle repeat mode"
                >
                  {repeatMode === 'one' ? (
                    <Repeat1 size={13} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 4 }} />
                  ) : (
                    <Repeat size={13} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 4 }} />
                  )}
                  {repeatMode === 'off' ? 'Repeat' : repeatMode === 'all' ? 'All' : 'One'}
                </button>
              </div>
              <button className="pill-btn" onClick={onOpenFile}>
                <Plus size={13} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 3 }} />
                Add
              </button>
            </div>

            <div className="search-input-wrap">
              <Search size={14} />
              <input
                type="text"
                className="text-input with-icon"
                placeholder="Filter queue..."
                value={playlistQuery}
                onChange={(e) => setPlaylistQuery(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {filteredPlaylist.length === 0 ? (
                <div style={{ fontSize: 12.5, color: 'var(--text-muted)', padding: '18px 8px', textAlign: 'center' }}>
                  No items match your filter.
                </div>
              ) : (
                filteredPlaylist.map((item, idx) => {
                  const isActive = item.id === currentMediaId;
                  const hue = item.accentHue ?? (24 + idx * 37) % 360;
                  return (
                    <div
                      key={item.id}
                      className={`list-item ${isActive ? 'active' : ''}`}
                      role="button"
                      tabIndex={0}
                      onClick={() => onSelectMedia(item.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') onSelectMedia(item.id);
                      }}
                    >
                      <div
                        className="list-item-thumb mono"
                        style={{
                          background: `linear-gradient(135deg, hsl(${hue} 65% 32%), hsl(${(hue + 28) % 360} 55% 18%))`,
                        }}
                      >
                        {item.kind === 'audio' ? 'AUD' : 'VID'}
                      </div>
                      <div className="list-item-meta">
                        <div className="list-item-title">{item.title}</div>
                        <div className="list-item-sub mono">
                          {item.subtitle ? `${item.subtitle} · ` : ''}
                          {formatTime(item.duration)}
                        </div>
                      </div>
                      {playlist.length > 1 && (
                        <button
                          className="icon-btn sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            onRemoveMedia(item.id);
                          }}
                          title="Remove from queue"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}

        {activeTab === 'subtitles' && (
          <>
            <button className="btn-secondary" onClick={onLoadSubtitleFile} style={{ width: '100%', justifyContent: 'center' }}>
              <Upload size={14} />
              <span>Load .SRT / .VTT Subtitle File</span>
            </button>

            <div className="panel-section">
              <div className="panel-section-header">
                <span>Sync Offset</span>
                <span className="mono" style={{ color: 'var(--accent)' }}>
                  {formatOffset(subtitleOffset)}
                </span>
              </div>
              <input
                type="range"
                min={-10}
                max={10}
                step={0.1}
                value={subtitleOffset}
                onChange={(e) => onSubtitleOffsetChange(Number(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--accent)' }}
              />
              <div className="offset-controls">
                <button className="pill-btn mono" onClick={() => onSubtitleOffsetChange(Number((subtitleOffset - 0.5).toFixed(2)))}>
                  −0.5s
                </button>
                <button className="pill-btn mono" onClick={() => onSubtitleOffsetChange(Number((subtitleOffset - 0.1).toFixed(2)))}>
                  −0.1s
                </button>
                <button className="pill-btn" onClick={() => onSubtitleOffsetChange(0)}>
                  Reset
                </button>
                <button className="pill-btn mono" onClick={() => onSubtitleOffsetChange(Number((subtitleOffset + 0.1).toFixed(2)))}>
                  +0.1s
                </button>
                <button className="pill-btn mono" onClick={() => onSubtitleOffsetChange(Number((subtitleOffset + 0.5).toFixed(2)))}>
                  +0.5s
                </button>
              </div>
            </div>

            <div className="panel-section">
              <div className="panel-section-header">
                <span>Appearance</span>
              </div>

              <div className="row-between">
                <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Font Size</span>
                <span className="mono" style={{ fontSize: 11.5 }}>{subtitleStyle.fontSize}px</span>
              </div>
              <input
                type="range"
                min={14}
                max={40}
                value={subtitleStyle.fontSize}
                onChange={(e) =>
                  onSubtitleStyleChange({ ...subtitleStyle, fontSize: Number(e.target.value) })
                }
                style={{ width: '100%', accentColor: 'var(--accent)' }}
              />

              <div className="row-between">
                <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Background Opacity</span>
                <span className="mono" style={{ fontSize: 11.5 }}>
                  {Math.round(subtitleStyle.bgOpacity * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={subtitleStyle.bgOpacity}
                onChange={(e) =>
                  onSubtitleStyleChange({ ...subtitleStyle, bgOpacity: Number(e.target.value) })
                }
                style={{ width: '100%', accentColor: 'var(--accent)' }}
              />

              <div className="row-between">
                <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Text Color</span>
                <div style={{ display: 'flex', gap: 6 }}>
                  {['#FFFFFF', '#FDE047', '#38BDF8', '#FDBA74'].map((color) => (
                    <button
                      key={color}
                      onClick={() => onSubtitleStyleChange({ ...subtitleStyle, textColor: color })}
                      style={{
                        width: 20,
                        height: 20,
                        borderRadius: '50%',
                        background: color,
                        border:
                          subtitleStyle.textColor === color
                            ? '2px solid var(--accent)'
                            : '1px solid rgba(255,255,255,0.25)',
                      }}
                      aria-label={`Subtitle color ${color}`}
                    />
                  ))}
                  <button
                    className={`pill-btn ${subtitleStyle.bold ? 'active' : ''}`}
                    onClick={() =>
                      onSubtitleStyleChange({ ...subtitleStyle, bold: !subtitleStyle.bold })
                    }
                    style={{ padding: '2px 7px', fontWeight: 700 }}
                  >
                    B
                  </button>
                </div>
              </div>
            </div>

            <div className="search-input-wrap">
              <Search size={14} />
              <input
                ref={subtitleSearchRef}
                id="subtitle-search-input"
                type="text"
                className="text-input with-icon"
                placeholder="Search subtitle cues (Ctrl+F)..."
                value={cueQuery}
                onChange={(e) => setCueQuery(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {cues.length === 0 ? (
                <div style={{ fontSize: 12.5, color: 'var(--text-muted)', textAlign: 'center', padding: '16px 8px' }}>
                  No subtitles loaded. Drop an `.srt` or `.vtt` file onto the player.
                </div>
              ) : filteredCues.length === 0 ? (
                <div style={{ fontSize: 12.5, color: 'var(--text-muted)', textAlign: 'center', padding: '16px 8px' }}>
                  No cues match “{cueQuery}”.
                </div>
              ) : (
                filteredCues.map((cue) => (
                  <button
                    key={cue.id}
                    className={`cue-item ${cue.id === activeCueId ? 'active' : ''}`}
                    onClick={() => onSeek(Math.max(0, cue.start + subtitleOffset))}
                  >
                    <span className="cue-time mono">
                      {formatTime(cue.start)} → {formatTime(cue.end)}
                    </span>
                    <span className="cue-text">{cue.text}</span>
                  </button>
                ))
              )}
            </div>
          </>
        )}

        {activeTab === 'chapters' && (
          <>
            <form className="panel-section" onSubmit={handleBookmarkSubmit}>
              <div className="panel-section-header">
                <span>Add Bookmark</span>
                <span className="mono" style={{ color: 'var(--bookmark)' }}>
                  {formatTime(currentTime)}
                </span>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <input
                  type="text"
                  className="text-input"
                  placeholder="Optional label (e.g. Great scene)..."
                  value={bookmarkLabel}
                  onChange={(e) => setBookmarkLabel(e.target.value)}
                />
                <button type="submit" className="btn-primary" style={{ padding: '7px 12px', flexShrink: 0 }}>
                  <BookmarkPlus size={14} />
                </button>
              </div>
            </form>

            <div className="panel-section">
              <div className="panel-section-header">
                <span>Bookmarks ({bookmarks.length})</span>
              </div>
              {bookmarks.length === 0 ? (
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Press <span className="kbd">B</span> during playback to save a timestamped bookmark.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {bookmarks.map((bm) => (
                    <div
                      key={bm.id}
                      className="list-item"
                      role="button"
                      tabIndex={0}
                      onClick={() => onSeek(bm.time)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') onSeek(bm.time);
                      }}
                    >
                      <BookmarkIcon size={14} color="var(--bookmark)" />
                      <div className="list-item-meta">
                        <div className="list-item-title">{bm.label}</div>
                        <div className="list-item-sub mono">{formatTime(bm.time)}</div>
                      </div>
                      <button
                        className="icon-btn sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteBookmark(bm.id);
                        }}
                        title="Delete bookmark"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="panel-section">
              <div className="panel-section-header">
                <span>Chapters ({chapters.length})</span>
              </div>
              {chapters.length === 0 ? (
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  No chapter markers defined for this media item.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {chapters.map((ch) => (
                    <button key={ch.id} className="list-item" onClick={() => onSeek(ch.time)}>
                      <Flag size={14} color="var(--text-secondary)" />
                      <div className="list-item-meta">
                        <div className="list-item-title">{ch.title}</div>
                        <div className="list-item-sub mono">{formatTime(ch.time)}</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </aside>
  );
}
