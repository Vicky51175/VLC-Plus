# VLC Plus

A modern, lightweight **Windows desktop media player** built with **Tauri 2 + React + TypeScript + Rust**, designed around a sleek cinema UI and a native **libVLC** backend layer.

## Features (v1)

- **Cinema Playback UI** — Frameless obsidian dark window, floating auto-hiding HUD, warm tangerine accent, hover-preview scrub bar with chapter & bookmark markers.
- **Library & Queue Manager** — Continue Watching shelf with progress bars, searchable queue, shuffle & repeat modes, drag-and-drop file loading.
- **Advanced Subtitles** — Drag-and-drop `.srt` / `.vtt` parsing, real-time sync offset slider (`−10s` to `+10s`, or `G`/`H`), custom font size / color / background opacity, and full-text cue search (`Ctrl+F`) with click-to-seek.
- **Auto-Resume, Bookmarks & Chapters** — Automatically saves playback progress per file with a resume prompt; drop named bookmarks directly onto the timeline (`B`).
- **Mini-Player / Picture-in-Picture** — Always-on-top compact mode in Tauri 2 (`P`), with native browser PiP fallback in web preview mode.
- **Full Keyboard Shortcuts** — Press `?` inside the app for the complete shortcut map.

## Architecture

```
src/
  components/
    TitleBar.tsx        # Frameless titlebar, view switcher, engine status
    PlayerHUD.tsx       # Auto-hiding controls & chapter/bookmark scrub bar
    SideDrawer.tsx      # Queue, Subtitles (offset/style/search), Marks
    LibraryView.tsx     # Continue Watching & Media Library grid
    ShortcutsModal.tsx  # Keyboard shortcut overlay
  utils/
    subtitles.ts        # SRT & WebVTT parser, offset lookup, cue search
    storage.ts          # Persistent resume positions, bookmarks, prefs
    tauriBridge.ts      # Tauri 2 IPC wrapper with browser fallback
src-tauri/
  src/
    lib.rs              # Tauri commands (player, storage, mini-player)
    player.rs           # Windows libvlc.dll discovery & playback bridge
    storage.rs          # AppData JSON persistence
```

## Development

### Web UI preview

```bash
npm install
npm run dev
```

### Windows desktop build (Tauri 2)

Prerequisites: [Node.js 22](https://nodejs.org/), [Rust](https://rustup.rs/), and WebView2 / Visual Studio C++ Build Tools (plus optional [VLC for Windows](https://www.videolan.org/vlc/) for `libvlc.dll`).

```bash
npm install
npx tauri dev
# Build NSIS & MSI installers:
npx tauri build
```

A GitHub Actions workflow (`.github/workflows/windows-build.yml`) is also included to build Windows installers automatically on tag pushes or manual dispatch.

## License

Please note that **VLC** is a trademark of VideoLAN. If you distribute public builds or link against GPLv2+ libVLC modules, ensure compliance with the applicable open-source licenses and consider distinct public branding.
