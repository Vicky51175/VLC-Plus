import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FolderOpen, Play, RotateCcw, Upload } from 'lucide-react';
import type {
  AppView,
  BackendInfo,
  Bookmark,
  DrawerTab,
  MediaItem,
  RepeatMode,
  ResumeEntry,
  SubtitleCue,
  SubtitleStyle,
} from './types';
import { SAMPLE_LIBRARY } from './data/sampleLibrary';
import { TitleBar } from './components/TitleBar';
import { PlayerHUD } from './components/PlayerHUD';
import { SideDrawer } from './components/SideDrawer';
import { LibraryView } from './components/LibraryView';
import { ShortcutsModal } from './components/ShortcutsModal';
import { formatOffset, formatTime, isMediaFile, isSubtitleFile, stripExtension, uid } from './utils/format';
import { findActiveCue, parseSubtitles } from './utils/subtitles';
import {
  loadBookmarksMap,
  loadResumeMap,
  loadSubtitleStyle,
  loadVolume,
  saveBookmarksMap,
  saveResumeMap,
  saveSubtitleStyle,
  saveVolume,
} from './utils/storage';
import { getBackendInfo, isTauriEnv, setNativeMiniPlayer } from './utils/tauriBridge';

export default function App() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const subInputRef = useRef<HTMLInputElement>(null);
  const subtitleSearchRef = useRef<HTMLInputElement>(null);
  const hideHudTimer = useRef<number | null>(null);
  const toastTimer = useRef<number | null>(null);

  const [view, setView] = useState<AppView>('player');
  const [playlist, setPlaylist] = useState<MediaItem[]>(SAMPLE_LIBRARY);
  const [currentId, setCurrentId] = useState<string>(SAMPLE_LIBRARY[0].id);

  // Playback state
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(SAMPLE_LIBRARY[0].duration);
  const [buffered, setBuffered] = useState(0);
  const [volume, setVolume] = useState<number>(() => loadVolume());
  const [muted, setMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('off');
  const [shuffle, setShuffle] = useState(false);

  // Subtitles state
  const [cuesByMedia, setCuesByMedia] = useState<Record<string, SubtitleCue[]>>(() => {
    const initial: Record<string, SubtitleCue[]> = {};
    for (const item of SAMPLE_LIBRARY) {
      if (item.sampleCues?.length) initial[item.id] = item.sampleCues;
    }
    return initial;
  });
  const [subtitlesEnabled, setSubtitlesEnabled] = useState(true);
  const [subtitleOffset, setSubtitleOffset] = useState(0);
  const [subtitleStyle, setSubtitleStyle] = useState<SubtitleStyle>(() => loadSubtitleStyle());

  // Persistence: resume & bookmarks
  const [resumeMap, setResumeMap] = useState<Record<string, ResumeEntry>>(() => loadResumeMap());
  const [bookmarksMap, setBookmarksMap] = useState<Record<string, Bookmark[]>>(() => loadBookmarksMap());
  const [resumePrompt, setResumePrompt] = useState<{ mediaId: string; position: number } | null>(null);

  // UI chrome state
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [drawerTab, setDrawerTab] = useState<DrawerTab>('playlist');
  const [hudVisible, setHudVisible] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [miniMode, setMiniMode] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [backendInfo, setBackendInfo] = useState<BackendInfo>({
    engine: 'web-html5',
    libvlcDetected: false,
    libvlcPath: null,
    platform: 'browser',
  });

  const currentMedia = useMemo(
    () => playlist.find((m) => m.id === currentId) ?? null,
    [playlist, currentId]
  );

  const currentCues = useMemo(
    () => (currentMedia ? cuesByMedia[currentMedia.id] ?? [] : []),
    [cuesByMedia, currentMedia]
  );

  const currentBookmarks = useMemo(
    () => (currentMedia ? bookmarksMap[currentMedia.id] ?? [] : []),
    [bookmarksMap, currentMedia]
  );

  const activeCue = useMemo(
    () =>
      subtitlesEnabled ? findActiveCue(currentCues, currentTime, subtitleOffset) : null,
    [subtitlesEnabled, currentCues, currentTime, subtitleOffset]
  );

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2000);
  }, []);

  const revealHud = useCallback(() => {
    setHudVisible(true);
    if (hideHudTimer.current) window.clearTimeout(hideHudTimer.current);
    if (isPlaying) {
      hideHudTimer.current = window.setTimeout(() => setHudVisible(false), 2600);
    }
  }, [isPlaying]);

  useEffect(() => {
    void getBackendInfo().then(setBackendInfo);
  }, []);

  useEffect(() => {
    saveSubtitleStyle(subtitleStyle);
  }, [subtitleStyle]);

  useEffect(() => {
    saveVolume(volume);
    if (videoRef.current) videoRef.current.volume = muted ? 0 : volume;
  }, [volume, muted]);

  useEffect(() => {
    if (videoRef.current) videoRef.current.playbackRate = playbackRate;
  }, [playbackRate]);

  useEffect(() => {
    saveBookmarksMap(bookmarksMap);
  }, [bookmarksMap]);

  useEffect(() => {
    saveResumeMap(resumeMap);
  }, [resumeMap]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Show resume prompt when switching media that has saved progress
  useEffect(() => {
    if (!currentMedia) {
      setResumePrompt(null);
      return;
    }
    const saved = resumeMap[currentMedia.id];
    if (saved && saved.position > 5 && saved.duration > 0 && saved.position < saved.duration - 10) {
      setResumePrompt({ mediaId: currentMedia.id, position: saved.position });
    } else {
      setResumePrompt(null);
    }
    setSubtitleOffset(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentId]);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video || !currentMedia) return;
    if (video.paused) {
      void video.play().catch(() => {
        showToast('Press play again or open a local file');
      });
    } else {
      video.pause();
    }
    revealHud();
  }, [currentMedia, revealHud, showToast]);

  const seekTo = useCallback(
    (time: number) => {
      const video = videoRef.current;
      if (!video) return;
      const clamped = Math.max(0, Number.isFinite(video.duration) && video.duration > 0 ? Math.min(video.duration, time) : time);
      video.currentTime = clamped;
      setCurrentTime(clamped);
      revealHud();
    },
    [revealHud]
  );

  const skipBy = useCallback(
    (delta: number) => {
      const video = videoRef.current;
      if (!video) return;
      seekTo(video.currentTime + delta);
      showToast(`${delta > 0 ? '+' : '−'}${Math.abs(delta)}s`);
    },
    [seekTo, showToast]
  );

  const selectMedia = useCallback(
    (id: string, autoPlay = true) => {
      setCurrentId(id);
      setView('player');
      setCurrentTime(0);
      setBuffered(0);
      if (autoPlay) {
        window.setTimeout(() => {
          void videoRef.current?.play().catch(() => {});
        }, 60);
      }
    },
    []
  );

  const playNext = useCallback(() => {
    if (playlist.length === 0) return;
    if (shuffle && playlist.length > 1) {
      const candidates = playlist.filter((m) => m.id !== currentId);
      const next = candidates[Math.floor(Math.random() * candidates.length)];
      selectMedia(next.id, true);
      return;
    }
    const idx = playlist.findIndex((m) => m.id === currentId);
    const nextIdx = (idx + 1) % playlist.length;
    selectMedia(playlist[nextIdx].id, true);
  }, [playlist, currentId, shuffle, selectMedia]);

  const playPrev = useCallback(() => {
    if (playlist.length === 0) return;
    if (currentTime > 4) {
      seekTo(0);
      return;
    }
    const idx = playlist.findIndex((m) => m.id === currentId);
    const prevIdx = (idx - 1 + playlist.length) % playlist.length;
    selectMedia(playlist[prevIdx].id, true);
  }, [playlist, currentId, currentTime, seekTo, selectMedia]);

  const removeMedia = useCallback(
    (id: string) => {
      setPlaylist((prev) => {
        const next = prev.filter((item) => item.id !== id);
        if (id === currentId && next.length > 0) {
          setCurrentId(next[0].id);
        }
        return next;
      });
    },
    [currentId]
  );

  const addBookmark = useCallback(
    (label?: string) => {
      if (!currentMedia) return;
      const bm: Bookmark = {
        id: uid('bm'),
        label: label || `Bookmark at ${formatTime(currentTime)}`,
        time: currentTime,
        createdAt: Date.now(),
      };
      setBookmarksMap((prev) => {
        const list = [...(prev[currentMedia.id] ?? []), bm].sort((a, b) => a.time - b.time);
        return { ...prev, [currentMedia.id]: list };
      });
      showToast(`Bookmarked ${formatTime(currentTime)}`);
    },
    [currentMedia, currentTime, showToast]
  );

  const deleteBookmark = useCallback(
    (bmId: string) => {
      if (!currentMedia) return;
      setBookmarksMap((prev) => ({
        ...prev,
        [currentMedia.id]: (prev[currentMedia.id] ?? []).filter((b) => b.id !== bmId),
      }));
    },
    [currentMedia]
  );

  const handleSubtitleFiles = useCallback(
    async (files: File[]) => {
      if (!currentMedia || files.length === 0) return;
      const file = files[0];
      const text = await file.text();
      const parsed = parseSubtitles(text);
      if (parsed.length === 0) {
        showToast('Could not parse subtitle cues');
        return;
      }
      setCuesByMedia((prev) => ({ ...prev, [currentMedia.id]: parsed }));
      setSubtitlesEnabled(true);
      setDrawerOpen(true);
      setDrawerTab('subtitles');
      showToast(`Loaded ${parsed.length} cues from ${file.name}`);
    },
    [currentMedia, showToast]
  );

  const handleIncomingFiles = useCallback(
    async (fileList: FileList | File[]) => {
      const files = Array.from(fileList);
      if (files.length === 0) return;

      const mediaFiles = files.filter(isMediaFile);
      const subFiles = files.filter(isSubtitleFile);

      if (mediaFiles.length > 0) {
        const added: MediaItem[] = mediaFiles.map((file, idx) => ({
          id: `local_${file.name}_${file.size}`,
          title: stripExtension(file.name),
          subtitle: 'Local File',
          src: URL.createObjectURL(file),
          kind: file.type.startsWith('audio/') ? 'audio' : 'video',
          duration: 0,
          addedAt: Date.now(),
          isLocalFile: true,
          fileName: file.name,
          chapters: [],
          accentHue: (26 + idx * 44) % 360,
        }));

        setPlaylist((prev) => {
          const existingIds = new Set(prev.map((m) => m.id));
          const uniqueNew = added.filter((m) => !existingIds.has(m.id));
          return [...uniqueNew, ...prev];
        });

        const targetId = added[0].id;
        setCurrentId(targetId);
        setView('player');

        if (subFiles.length > 0) {
          const text = await subFiles[0].text();
          const parsed = parseSubtitles(text);
          if (parsed.length > 0) {
            setCuesByMedia((prev) => ({ ...prev, [targetId]: parsed }));
            setSubtitlesEnabled(true);
          }
        }

        showToast(`Opened ${added[0].title}`);
        window.setTimeout(() => {
          void videoRef.current?.play().catch(() => {});
        }, 80);
      } else if (subFiles.length > 0) {
        await handleSubtitleFiles(subFiles);
      } else {
        showToast('Unsupported file type');
      }
    },
    [handleSubtitleFiles, showToast]
  );

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      void stageRef.current?.requestFullscreen().catch(() => {});
    } else {
      void document.exitFullscreen().catch(() => {});
    }
  }, []);

  const toggleMiniMode = useCallback(async () => {
    const video = videoRef.current;
    // If running in Tauri, toggle native always-on-top mini window
    if (isTauriEnv()) {
      const next = !miniMode;
      setMiniMode(next);
      await setNativeMiniPlayer(next);
      showToast(next ? 'Mini-Player pinned on top' : 'Exited Mini-Player');
      return;
    }

    // In browser, try native Picture-in-Picture first, falling back to compact in-app mode
    if (video && document.pictureInPictureEnabled && !document.pictureInPictureElement && !miniMode) {
      try {
        await video.requestPictureInPicture();
        showToast('Picture-in-Picture active');
        return;
      } catch {
        // fallback below
      }
    } else if (document.pictureInPictureElement) {
      await document.exitPictureInPicture().catch(() => {});
      return;
    }

    const next = !miniMode;
    setMiniMode(next);
    showToast(next ? 'Mini-Player mode' : 'Standard mode');
  }, [miniMode, showToast]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT');

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'o') {
        e.preventDefault();
        fileInputRef.current?.click();
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setView('player');
        setDrawerOpen(true);
        setDrawerTab('subtitles');
        window.setTimeout(() => subtitleSearchRef.current?.focus(), 60);
        return;
      }

      if (e.key === 'Escape') {
        if (shortcutsOpen) setShortcutsOpen(false);
        else if (miniMode) void toggleMiniMode();
        return;
      }

      if (inInput) return;

      switch (e.key) {
        case ' ':
          e.preventDefault();
          togglePlay();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          skipBy(-5);
          break;
        case 'ArrowRight':
          e.preventDefault();
          skipBy(5);
          break;
        case 'j':
        case 'J':
          skipBy(-10);
          break;
        case 'l':
        case 'L':
          skipBy(10);
          break;
        case 'ArrowUp':
          e.preventDefault();
          setMuted(false);
          setVolume((v) => Math.min(1, Number((v + 0.05).toFixed(2))));
          break;
        case 'ArrowDown':
          e.preventDefault();
          setVolume((v) => Math.max(0, Number((v - 0.05).toFixed(2))));
          break;
        case 'm':
        case 'M':
          setMuted((m) => !m);
          showToast(!muted ? 'Muted' : 'Unmuted');
          break;
        case 'f':
        case 'F':
          toggleFullscreen();
          break;
        case 'p':
        case 'P':
          void toggleMiniMode();
          break;
        case 'b':
        case 'B':
          addBookmark();
          break;
        case 'c':
        case 'C':
          setSubtitlesEnabled((s) => {
            showToast(!s ? 'Subtitles on' : 'Subtitles off');
            return !s;
          });
          break;
        case 'g':
        case 'G':
          setSubtitleOffset((o) => {
            const next = Number((o - 0.25).toFixed(2));
            showToast(`Subtitle offset ${formatOffset(next)}`);
            return next;
          });
          break;
        case 'h':
        case 'H':
          setSubtitleOffset((o) => {
            const next = Number((o + 0.25).toFixed(2));
            showToast(`Subtitle offset ${formatOffset(next)}`);
            return next;
          });
          break;
        case '[':
          setPlaybackRate((r) => {
            const next = Math.max(0.25, Number((r - 0.25).toFixed(2)));
            showToast(`Speed ${next}×`);
            return next;
          });
          break;
        case ']':
          setPlaybackRate((r) => {
            const next = Math.min(3, Number((r + 0.25).toFixed(2)));
            showToast(`Speed ${next}×`);
            return next;
          });
          break;
        case '?':
          setShortcutsOpen((o) => !o);
          break;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    addBookmark,
    miniMode,
    muted,
    shortcutsOpen,
    showToast,
    skipBy,
    toggleFullscreen,
    toggleMiniMode,
    togglePlay,
  ]);

  // Drag and drop anywhere on the app
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);
    if (e.dataTransfer.files?.length) {
      void handleIncomingFiles(e.dataTransfer.files);
    }
  };

  return (
    <div
      className={`app-shell ${miniMode ? 'mini-mode' : ''}`}
      onDragOver={(e) => {
        e.preventDefault();
        if (!isDraggingOver) setIsDraggingOver(true);
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setIsDraggingOver(false);
      }}
      onDrop={handleDrop}
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="video/*,audio/*,.mkv,.avi,.srt,.vtt"
        style={{ display: 'none' }}
        onChange={(e) => {
          if (e.target.files) void handleIncomingFiles(e.target.files);
          e.target.value = '';
        }}
      />
      <input
        ref={subInputRef}
        type="file"
        accept=".srt,.vtt"
        style={{ display: 'none' }}
        onChange={(e) => {
          if (e.target.files) void handleSubtitleFiles(Array.from(e.target.files));
          e.target.value = '';
        }}
      />

      <TitleBar
        view={view}
        onViewChange={setView}
        currentTitle={currentMedia?.title ?? ''}
        miniMode={miniMode}
        onToggleMiniMode={() => void toggleMiniMode()}
        onOpenFile={() => fileInputRef.current?.click()}
        onOpenShortcuts={() => setShortcutsOpen(true)}
        backendInfo={backendInfo}
      />

      <div className="main-workspace">
        {view === 'library' ? (
          <LibraryView
            items={playlist}
            resumeMap={resumeMap}
            onPlayItem={(id) => selectMedia(id, true)}
            onOpenFile={() => fileInputRef.current?.click()}
          />
        ) : (
          <>
            <div
              ref={stageRef}
              className={`player-stage ${!hudVisible && isPlaying ? 'controls-hidden' : ''}`}
              onMouseMove={revealHud}
              onDoubleClick={toggleFullscreen}
            >
              {currentMedia ? (
                <video
                  ref={videoRef}
                  key={currentMedia.src}
                  src={currentMedia.src}
                  className="video-element"
                  playsInline
                  onClick={togglePlay}
                  onPlay={() => {
                    setIsPlaying(true);
                    revealHud();
                  }}
                  onPause={() => {
                    setIsPlaying(false);
                    setHudVisible(true);
                  }}
                  onLoadedMetadata={(e) => {
                    const dur = e.currentTarget.duration;
                    if (Number.isFinite(dur) && dur > 0) {
                      setDuration(dur);
                      setPlaylist((prev) =>
                        prev.map((m) => (m.id === currentMedia.id ? { ...m, duration: dur } : m))
                      );
                    }
                    e.currentTarget.volume = muted ? 0 : volume;
                    e.currentTarget.playbackRate = playbackRate;
                  }}
                  onTimeUpdate={(e) => {
                    const t = e.currentTarget.currentTime;
                    const dur = e.currentTarget.duration;
                    setCurrentTime(t);
                    if (e.currentTarget.buffered.length > 0) {
                      setBuffered(
                        e.currentTarget.buffered.end(e.currentTarget.buffered.length - 1)
                      );
                    }
                    if (Number.isFinite(dur) && dur > 0 && Math.floor(t) % 3 === 0) {
                      setResumeMap((prev) => ({
                        ...prev,
                        [currentMedia.id]: {
                          position: t,
                          duration: dur,
                          updatedAt: Date.now(),
                        },
                      }));
                    }
                  }}
                  onEnded={() => {
                    if (repeatMode === 'one') {
                      seekTo(0);
                      void videoRef.current?.play();
                    } else if (repeatMode === 'all' || playlist.length > 1) {
                      playNext();
                    } else {
                      setIsPlaying(false);
                    }
                  }}
                />
              ) : (
                <div className="stage-backdrop">
                  <div className="empty-drop-card">
                    <div className="empty-drop-icon">
                      <Upload size={26} />
                    </div>
                    <h1>Welcome to VLC Plus</h1>
                    <p>Drop any local video, audio, or `.srt`/`.vtt` subtitle file here to start watching.</p>
                    <button className="btn-primary" onClick={() => fileInputRef.current?.click()}>
                      <FolderOpen size={15} />
                      <span>Open Media File</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Subtle center play button when paused */}
              {currentMedia && !isPlaying && !miniMode && (
                <button
                  className="center-status-btn"
                  onClick={togglePlay}
                  aria-label="Play media"
                >
                  <Play size={28} fill="currentColor" style={{ marginLeft: 3 }} />
                </button>
              )}

              {/* Live Subtitle Overlay */}
              {activeCue && (
                <div
                  className="subtitle-layer"
                  style={{ bottom: hudVisible ? subtitleStyle.bottomOffset : 32 }}
                >
                  <span
                    className="subtitle-pill"
                    style={{
                      fontSize: miniMode ? Math.max(13, subtitleStyle.fontSize * 0.65) : subtitleStyle.fontSize,
                      color: subtitleStyle.textColor,
                      background: `rgba(0, 0, 0, ${subtitleStyle.bgOpacity})`,
                      fontWeight: subtitleStyle.bold ? 700 : 500,
                    }}
                  >
                    {activeCue.text}
                  </span>
                </div>
              )}

              {/* Auto-resume Prompt */}
              {resumePrompt && resumePrompt.mediaId === currentMedia?.id && !miniMode && (
                <div className="resume-banner">
                  <span>
                    Resume from <strong className="mono">{formatTime(resumePrompt.position)}</strong>?
                  </span>
                  <button
                    className="btn-primary"
                    style={{ padding: '4px 10px', fontSize: 12 }}
                    onClick={() => {
                      seekTo(resumePrompt.position);
                      setResumePrompt(null);
                      void videoRef.current?.play().catch(() => {});
                    }}
                  >
                    <RotateCcw size={12} />
                    <span>Resume</span>
                  </button>
                  <button
                    className="pill-btn"
                    style={{ padding: '4px 8px' }}
                    onClick={() => setResumePrompt(null)}
                  >
                    Dismiss
                  </button>
                </div>
              )}

              {/* Transient feedback toast */}
              {toast && <div className="hud-toast">{toast}</div>}

              {/* Floating Controls HUD */}
              {currentMedia && (
                <PlayerHUD
                  visible={hudVisible || !isPlaying}
                  isPlaying={isPlaying}
                  currentTime={currentTime}
                  duration={duration}
                  buffered={buffered}
                  volume={volume}
                  muted={muted}
                  playbackRate={playbackRate}
                  subtitlesEnabled={subtitlesEnabled}
                  hasSubtitles={currentCues.length > 0}
                  drawerOpen={drawerOpen}
                  isFullscreen={isFullscreen}
                  miniMode={miniMode}
                  chapters={currentMedia.chapters}
                  bookmarks={currentBookmarks}
                  onTogglePlay={togglePlay}
                  onSeek={seekTo}
                  onSkip={skipBy}
                  onPrev={playPrev}
                  onNext={playNext}
                  onVolumeChange={(val) => {
                    setMuted(false);
                    setVolume(val);
                  }}
                  onToggleMute={() => setMuted((m) => !m)}
                  onRateChange={setPlaybackRate}
                  onToggleSubtitles={() => {
                    setSubtitlesEnabled((s) => !s);
                    showToast(!subtitlesEnabled ? 'Subtitles on' : 'Subtitles off');
                  }}
                  onAddBookmark={() => addBookmark()}
                  onToggleDrawer={() => setDrawerOpen((o) => !o)}
                  onTogglePip={() => void toggleMiniMode()}
                  onToggleFullscreen={toggleFullscreen}
                />
              )}
            </div>

            {drawerOpen && !miniMode && (
              <SideDrawer
                activeTab={drawerTab}
                onTabChange={setDrawerTab}
                playlist={playlist}
                currentMediaId={currentId}
                onSelectMedia={(id) => selectMedia(id, true)}
                onRemoveMedia={removeMedia}
                onOpenFile={() => fileInputRef.current?.click()}
                repeatMode={repeatMode}
                onCycleRepeat={() =>
                  setRepeatMode((m) => (m === 'off' ? 'all' : m === 'all' ? 'one' : 'off'))
                }
                shuffle={shuffle}
                onToggleShuffle={() => setShuffle((s) => !s)}
                cues={currentCues}
                activeCueId={activeCue?.id ?? null}
                subtitleOffset={subtitleOffset}
                onSubtitleOffsetChange={setSubtitleOffset}
                subtitleStyle={subtitleStyle}
                onSubtitleStyleChange={setSubtitleStyle}
                onLoadSubtitleFile={() => subInputRef.current?.click()}
                subtitleSearchRef={subtitleSearchRef}
                chapters={currentMedia?.chapters ?? []}
                bookmarks={currentBookmarks}
                currentTime={currentTime}
                onSeek={seekTo}
                onAddBookmark={addBookmark}
                onDeleteBookmark={deleteBookmark}
              />
            )}
          </>
        )}
      </div>

      {isDraggingOver && (
        <div className="drop-overlay">
          <Upload size={38} color="var(--accent)" />
          <h2>Drop to Play or Load Subtitles</h2>
          <p>Supports MP4, MKV, WebM, MP3, FLAC, SRT, and VTT files</p>
        </div>
      )}

      <ShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
    </div>
  );
}
