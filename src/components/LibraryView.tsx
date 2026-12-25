import { useMemo, useState } from 'react';
import { Clock, FolderOpen, Play, Search } from 'lucide-react';
import type { MediaItem, ResumeEntry } from '../types';
import { formatTime } from '../utils/format';

interface LibraryViewProps {
  items: MediaItem[];
  resumeMap: Record<string, ResumeEntry>;
  onPlayItem: (id: string) => void;
  onOpenFile: () => void;
}

export function LibraryView({ items, resumeMap, onPlayItem, onOpenFile }: LibraryViewProps) {
  const [query, setQuery] = useState('');

  const continueWatching = useMemo(() => {
    return items
      .map((item) => ({ item, resume: resumeMap[item.id] }))
      .filter(
        ({ resume }) =>
          resume && resume.duration > 0 && resume.position > 5 && resume.position < resume.duration - 10
      )
      .sort((a, b) => (b.resume?.updatedAt ?? 0) - (a.resume?.updatedAt ?? 0));
  }, [items, resumeMap]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        (item.subtitle ?? '').toLowerCase().includes(q)
    );
  }, [items, query]);

  return (
    <main className="library-view">
      <div className="library-header">
        <div>
          <h1>Media Library</h1>
          <p>Drop local videos, audio, or subtitles anywhere—or pick up right where you left off.</p>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <div className="search-input-wrap" style={{ width: 220 }}>
            <Search size={14} />
            <input
              type="text"
              className="text-input with-icon"
              placeholder="Search library..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <button className="btn-primary" onClick={onOpenFile}>
            <FolderOpen size={15} />
            <span>Open File</span>
          </button>
        </div>
      </div>

      {continueWatching.length > 0 && (
        <section className="library-section">
          <h2 className="library-section-title">
            <Clock size={15} color="var(--accent)" />
            <span>Continue Watching</span>
          </h2>
          <div className="media-grid">
            {continueWatching.map(({ item, resume }, idx) => {
              const hue = item.accentHue ?? (24 + idx * 42) % 360;
              const pct = Math.min(100, (resume.position / resume.duration) * 100);
              return (
                <button key={item.id} className="media-card" onClick={() => onPlayItem(item.id)}>
                  <div
                    className="media-card-art"
                    style={{
                      background: `radial-gradient(circle at 30% 25%, hsl(${hue} 70% 34%), hsl(${(hue + 24) % 360} 50% 11%))`,
                    }}
                  >
                    <div className="media-card-play">
                      <Play size={18} fill="currentColor" />
                    </div>
                    <span className="media-card-duration mono">
                      {formatTime(resume.position)} / {formatTime(resume.duration)}
                    </span>
                    <div className="media-card-progress">
                      <div style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                  <div className="media-card-info">
                    <div className="media-card-title">{item.title}</div>
                    <div className="media-card-meta">
                      {Math.round(pct)}% watched · Resume available
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      <section className="library-section">
        <h2 className="library-section-title">All Media ({filteredItems.length})</h2>
        <div className="media-grid">
          {filteredItems.map((item, idx) => {
            const hue = item.accentHue ?? (24 + idx * 42) % 360;
            const resume = resumeMap[item.id];
            const pct =
              resume && resume.duration > 0 ? Math.min(100, (resume.position / resume.duration) * 100) : 0;

            return (
              <button key={item.id} className="media-card" onClick={() => onPlayItem(item.id)}>
                <div
                  className="media-card-art"
                  style={{
                    background: `radial-gradient(circle at 30% 25%, hsl(${hue} 68% 30%), hsl(${(hue + 30) % 360} 48% 10%))`,
                  }}
                >
                  <div className="media-card-play">
                    <Play size={18} fill="currentColor" />
                  </div>
                  <span className="media-card-duration mono">{formatTime(item.duration)}</span>
                  {pct > 2 && (
                    <div className="media-card-progress">
                      <div style={{ width: `${pct}%` }} />
                    </div>
                  )}
                </div>
                <div className="media-card-info">
                  <div className="media-card-title">{item.title}</div>
                  <div className="media-card-meta">
                    {item.subtitle || (item.isLocalFile ? 'Local File' : 'Media')}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
}
