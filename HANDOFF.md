# VLC Plus — Project Handoff

> **Last updated:** 2026-12-25  
> **Repository:** https://github.com/Vicky51175/VLC-Plus  
> **Latest Release:** [v0.1.0](https://github.com/Vicky51175/VLC-Plus/releases/tag/v0.1.0) (published `2026-12-25T17:00:26Z`)  
> **Reference Repo (local clone):** `/home/antigravity/vlc` (`videolan/vlc`, shallow clone `--depth=1` at commit `cf15689`)  
> **Stack:** Tauri 2 · React 19 · TypeScript · Vite · Rust · Windows (`nsis` / `msi`)

---

## 1. Project Overview

**VLC Plus** is a modern, lightweight Windows desktop media player inspired by VLC Media Player. It replaces the legacy desktop chrome with a cinema-grade dark UI (warm obsidian surfaces + tangerine accent `#F47B20`) while keeping a clean Rust backend layer designed to integrate native `libvlc.dll` playback on Windows.

> **Licensing & Trademark Note:** "VLC" is a VideoLAN trademark. If distributing broadly, consider distinct public branding. Any future linking against GPLv2+ `libvlc` modules must follow VideoLAN's GPLv2+/LGPLv2.1+ license terms.

---

## 2. Current Architecture

```text
VLC-Plus/
├── .github/workflows/
│   └── windows-build.yml       # Tauri 2 Windows CI (NSIS + MSI + artifact upload + draft release)
├── public/
│   └── icon.png                # 128×128 app icon used in TitleBar & favicon
├── src/
│   ├── App.tsx                 # Main shell: playback state, drag-drop, shortcuts, PiP/mini-player
│   ├── index.css               # Cinema dark design system (CSS custom properties, glass HUD, layout)
│   ├── types.ts                # Core TypeScript interfaces (MediaItem, SubtitleCue, Bookmark, etc.)
│   ├── data/
│   │   └── sampleLibrary.ts    # 3 open-movie demo items (with chapters & sample subtitle cues)
│   ├── components/
│   │   ├── TitleBar.tsx        # Frameless titlebar, Player/Library nav, engine chip, window controls
│   │   ├── PlayerHUD.tsx       # Auto-hiding HUD, scrub bar with chapter/bookmark markers, transport
│   │   ├── SideDrawer.tsx      # Tabbed drawer: Queue, Subtitles (offset/style/search), Marks
│   │   ├── LibraryView.tsx     # Continue Watching shelf + searchable All Media grid
│   │   └── ShortcutsModal.tsx  # Full keyboard shortcut map overlay (`?`)
│   └── utils/
│       ├── format.ts           # Time/offset formatting, UID helper, media/subtitle file detection
│       ├── subtitles.ts        # SRT & WebVTT parser, offset-adjusted cue lookup, full-text search
│       ├── storage.ts          # localStorage persistence (resume positions, bookmarks, style, volume)
│       └── tauriBridge.ts      # Tauri 2 IPC wrapper with graceful browser fallback
├── src-tauri/
│   ├── Cargo.toml              # Tauri 2, serde, serde_json, tokio, Windows-only `libloading`
│   ├── build.rs                # `tauri_build::build()`
│   ├── tauri.conf.json         # Frameless window config, `nsis` & `msi` targets, icons
│   ├── capabilities/
│   │   └── default.json        # Window drag, min/max/close, always-on-top, resize, fullscreen
│   ├── icons/
│   │   ├── icon.png            # 512×512 PNG app icon
│   │   └── icon.ico            # Multi-size Windows ICO (16–256px)
│   └── src/
│       ├── main.rs             # Windows GUI binary entrypoint
│       ├── lib.rs              # Tauri commands (player, resume/bookmark store, mini-player mode)
│       ├── player.rs           # `PlayerState` + Windows `libvlc.dll` path discovery
│       └── storage.rs          # AppData JSON persistence (`vlc-plus-state.json`)
├── index.html                  # App metadata + Inter / JetBrains Mono Google Fonts
├── package.json                # React, TypeScript, Vite, `lucide-react`, `@tauri-apps/api`
└── README.md
```

### Runtime Flow

- **Frontend playback:** Uses an HTML5 `<video>` element in `src/App.tsx` for immediate local/drag-and-drop playback and browser preview compatibility.
- **Tauri IPC bridge (`src/utils/tauriBridge.ts`):** Detects `__TAURI_INTERNALS__`. In Tauri, it queries `get_backend_info`, toggles native always-on-top mini-player resizing (`420×260` ↔ `1280×760`), and drives frameless window controls (`minimize`, `toggleMaximize`, `close`, `startDragging`). In a plain browser, it falls back gracefully (using Document/Video Picture-in-Picture when available).
- **Persistence:** Currently stored in `localStorage` via `src/utils/storage.ts`. The Rust backend (`src-tauri/src/storage.rs`) already exposes `save_resume_position`, `get_all_resume_positions`, `save_bookmarks`, and `get_bookmarks` for native Windows AppData persistence (`vlc-plus-state.json`).

### Keyboard Shortcuts Implemented

| Action | Shortcut |
| --- | --- |
| Play / Pause | `Space` |
| Seek −5s / +5s | `←` / `→` |
| Seek −10s / +10s | `J` / `L` |
| Volume up / down | `↑` / `↓` |
| Mute | `M` |
| Fullscreen | `F` |
| Mini-Player / PiP | `P` |
| Add Bookmark | `B` |
| Toggle Subtitles | `C` |
| Subtitle Delay −0.25s / +0.25s | `G` / `H` |
| Speed Down / Up (`0.25×–3×`) | `[` / `]` |
| Search Subtitles | `Ctrl + F` |
| Open File | `Ctrl + O` |
| Shortcuts Help | `?` |
| Close Modal / Exit Mini-Player | `Esc` |

---

## 3. Completed Tasks

- [x] Cloned upstream reference repository `videolan/vlc` to `/home/antigravity/vlc` (shallow clone, `cf15689`).
- [x] Created project **VLC Plus** and public GitHub repository `Vicky51175/VLC-Plus`.
- [x] Scaffolded Tauri 2 + React + TypeScript + Vite frontend and Rust backend (`c56d6b1`).
- [x] Implemented v1 features:
  - Cinema dark UI, frameless titlebar, floating auto-hiding HUD, custom generated app icon (`icon.png` + `icon.ico`).
  - Library view with Continue Watching progress shelf + searchable queue drawer (shuffle & repeat modes).
  - Advanced subtitle support: drag-and-drop `.srt` / `.vtt` parsing, real-time sync offset slider & nudge buttons, appearance customization (font size, text color, background opacity, bold), and full-text cue search with click-to-seek.
  - Auto-resume playback prompt, chapter tick marks on scrub bar, and named timeline bookmarks.
  - Mini-Player / Picture-in-Picture mode and full keyboard shortcut modal.
- [x] Verified production frontend build (`npm run build` / `tsc -b && vite build` passed in 490ms with 0 errors).
- [x] Configured Windows CI workflow (`.github/workflows/windows-build.yml`) with `icon.ico`, `permissions: contents: write`, and `actions/upload-artifact@v4` (`4b77d74`).
- [x] Ran GitHub Actions Windows build — **passed in 5m 5s**: https://github.com/Vicky51175/VLC-Plus/actions/runs/51812831067
- [x] Published GitHub Release **v0.1.0**: https://github.com/Vicky51175/VLC-Plus/releases/tag/v0.1.0
  - `VLC.Plus_0.1.0_x64-setup.exe` (1.3 MB — NSIS installer)
  - `VLC.Plus_0.1.0_x64_en-US.msi` (1.9 MB — MSI installer)
  - Workflow artifact: `VLC-Plus-Windows-Installers` (4.6 MB zip)

### Git History (`main`)

- `4b77d74` — `ci: add Windows icon.ico, contents:write permission, and artifact upload`
- `c56d6b1` — `feat: initial VLC Plus v1 (Tauri 2 + React + TS + Rust)`
- `610b1e6` — `Initial commit`

---

## 4. Current Limitations & Gaps

1. **No live `libvlc` FFI decoding yet:** `src-tauri/src/player.rs` detects `libvlc.dll` on Windows (`C:\Program Files\VideoLAN\VLC\libvlc.dll` or beside the binary) and tracks state, but does not yet load/call `libvlc_new`, `libvlc_media_player_*` functions via `libloading` or render decoded frames into the WebView/native surface. Formats unsupported by WebView2/HTML5 (e.g., some MKV/HEVC/AC3/DTS streams) will need real `libvlc` bindings.
2. **Frontend persistence uses `localStorage`:** The Rust AppData store commands exist in `src-tauri/src/lib.rs`, but `src/utils/storage.ts` has not yet been wired to invoke them when running inside Tauri.
3. **CI action Node.js deprecation warning:** GitHub Actions warned that `actions/checkout@v4`, `actions/setup-node@v4`, and `actions/upload-artifact@v4` target Node.js 20 (forced onto Node.js 24 on runners).
4. **No automated test suite yet:** `npm run build` validates TypeScript and bundling, and CI validates Windows Tauri compilation, but there are no unit/E2E tests for the subtitle parser, storage layer, or UI interactions yet.
5. **Unverified runtime on Windows desktop:** Installers built cleanly on `windows-latest`, but manual smoke-testing on a real Windows machine is still pending.
6. **Unsigned Windows installers:** `certificateThumbprint` is `null` in `tauri.conf.json`, so Windows SmartScreen will show an unknown-publisher warning until code signing is configured.
7. **Unused Vite template files:** `src/App.css`, `src/assets/*`, `public/favicon.svg`, and `public/icons.svg` remain from initial scaffolding and can be cleaned up.

---

## 5. Pending Steps & Recommended Roadmap (`v0.2.0`)

### High Priority
- [ ] **Smoke-test v0.1.0 on Windows:** Install `VLC.Plus_0.1.0_x64-setup.exe` or `.msi`, verify frameless dragging, mini-player always-on-top resizing, file drag-and-drop, `.srt`/`.vtt` sync, and bookmark persistence.
- [ ] **Wire Tauri AppData persistence:** Update `src/utils/storage.ts` to call `save_resume_position` / `get_all_resume_positions` and `save_bookmarks` / `get_bookmarks` when `isTauriEnv()` is true (keeping `localStorage` as browser fallback).
- [ ] **Implement native `libvlc` FFI backend:** Expand `src-tauri/src/player.rs` using `libloading` on Windows to call `libvlc` APIs (open media, play/pause/seek, volume/rate, audio/subtitle track enumeration, embedded subtitle delay) and attach playback either to a child native HWND or a shared video surface.
- [ ] **Fix drag-and-drop native paths in Tauri:** Hook Tauri's native file-drop event so dropped files pass real filesystem paths to `player_load_media` (instead of browser `URL.createObjectURL` blobs only).

### Medium Priority (Feature Enhancements)
- [ ] **10-band audio equalizer & video filters:** Brightness, contrast, saturation, aspect ratio crop/fill (`16:9`, `4:3`, `21:9`), audio track selector.
- [ ] **Network stream playback:** Support opening `http://`, `https://`, `rtsp://`, and HLS (`.m3u8`) URLs from the UI.
- [ ] **Drag-to-reorder queue & persistent playlists:** Save custom playlists and allow reordering items in `SideDrawer.tsx`.
- [ ] **Add unit tests:** Add Vitest tests for `src/utils/subtitles.ts` (`parseSubtitles`, `findActiveCue`, `searchCues`) and `src/utils/format.ts`, and run them in CI.

### Maintenance & Polish
- [ ] **Update GitHub Actions versions** to silence Node.js 20 deprecation warnings.
- [ ] **Clean up unused template assets** (`src/App.css`, `src/assets/*`, `public/favicon.svg`, `public/icons.svg`).
- [ ] **Decouple `workflow_dispatch` from draft releases** (optional) if you want manual test builds without creating a draft release every time.
- [ ] **Update `index.html` favicon** to point to `/icon.png`.
- [ ] **Bump version** to `0.2.0` in both `package.json` and `src-tauri/tauri.conf.json` / `src-tauri/Cargo.toml` before tagging `v0.2.0`.

---

## 6. Quick Commands

```bash
# Local frontend dev preview
npm install
npm run dev

# Type-check & production frontend build
npm run build

# Local Tauri 2 desktop dev / build (Windows)
npx tauri dev
npx tauri build

# Trigger Windows installer build on GitHub Actions
gh workflow run windows-build.yml -R Vicky51175/VLC-Plus --ref main
```
