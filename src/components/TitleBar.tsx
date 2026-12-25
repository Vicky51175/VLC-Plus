import {
  FolderOpen,
  Keyboard,
  Library,
  Minus,
  PictureInPicture2,
  PlayCircle,
  Square,
  X,
} from 'lucide-react';
import type { AppView, BackendInfo } from '../types';
import {
  isTauriEnv,
  windowClose,
  windowMinimize,
  windowStartDragging,
  windowToggleMaximize,
} from '../utils/tauriBridge';

interface TitleBarProps {
  view: AppView;
  onViewChange: (view: AppView) => void;
  currentTitle: string;
  miniMode: boolean;
  onToggleMiniMode: () => void;
  onOpenFile: () => void;
  onOpenShortcuts: () => void;
  backendInfo: BackendInfo;
}

export function TitleBar({
  view,
  onViewChange,
  currentTitle,
  miniMode,
  onToggleMiniMode,
  onOpenFile,
  onOpenShortcuts,
  backendInfo,
}: TitleBarProps) {
  const showWindowControls = isTauriEnv();

  const handleMouseDown = (e: React.MouseEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    if (e.button === 0 && showWindowControls) {
      void windowStartDragging();
    }
  };

  return (
    <header className="titlebar" onMouseDown={handleMouseDown}>
      <div className="titlebar-left">
        <div className="brand-mark">
          <img
            src="/icon.png"
            alt="VLC Plus"
            style={{ width: 22, height: 22, borderRadius: 6, objectFit: 'cover' }}
          />
          <span>VLC Plus</span>
        </div>

        <nav className="nav-pills" aria-label="Main views">
          <button
            id="nav-player-btn"
            className={`nav-pill ${view === 'player' ? 'active' : ''}`}
            onClick={() => onViewChange('player')}
          >
            <PlayCircle size={14} />
            <span>Player</span>
          </button>
          <button
            id="nav-library-btn"
            className={`nav-pill ${view === 'library' ? 'active' : ''}`}
            onClick={() => onViewChange('library')}
          >
            <Library size={14} />
            <span>Library</span>
          </button>
        </nav>
      </div>

      <div className="titlebar-center" title={currentTitle}>
        {currentTitle || 'Drop a video, audio, or subtitle file to begin'}
      </div>

      <div className="titlebar-right">
        <div
          className="engine-chip"
          title={
            backendInfo.libvlcDetected
              ? `Native libVLC loaded from ${backendInfo.libvlcPath ?? 'system'}`
              : 'Running on WebView / HTML5 playback engine (Windows builds auto-detect libvlc.dll)'
          }
        >
          <span
            className="engine-dot"
            style={{
              background: backendInfo.libvlcDetected ? '#22c55e' : '#f47b20',
            }}
          />
          <span>{backendInfo.libvlcDetected ? 'libVLC' : 'HTML5 Preview'}</span>
        </div>

        <button
          id="open-file-btn"
          className="icon-btn sm"
          onClick={onOpenFile}
          title="Open media or subtitle file (Ctrl+O)"
        >
          <FolderOpen size={16} />
        </button>

        <button
          id="shortcuts-btn"
          className="icon-btn sm"
          onClick={onOpenShortcuts}
          title="Keyboard shortcuts (?)"
        >
          <Keyboard size={16} />
        </button>

        <button
          id="mini-player-top-btn"
          className={`icon-btn sm ${miniMode ? 'active' : ''}`}
          onClick={onToggleMiniMode}
          title="Toggle Mini-Player / Picture-in-Picture (P)"
        >
          <PictureInPicture2 size={16} />
        </button>

        {showWindowControls && (
          <div className="win-controls">
            <button
              className="win-btn"
              onClick={() => void windowMinimize()}
              title="Minimize"
            >
              <Minus size={13} />
            </button>
            <button
              className="win-btn"
              onClick={() => void windowToggleMaximize()}
              title="Maximize"
            >
              <Square size={11} />
            </button>
            <button
              className="win-btn close"
              onClick={() => void windowClose()}
              title="Close"
            >
              <X size={13} />
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
