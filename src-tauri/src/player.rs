use serde::{Deserialize, Serialize};
use std::path::Path;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MediaInfo {
    pub path: String,
    pub title: String,
    pub duration_secs: f64,
    pub audio_tracks: Vec<String>,
    pub subtitle_tracks: Vec<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PlayerSnapshot {
    pub is_playing: bool,
    pub position_secs: f64,
    pub duration_secs: f64,
    pub volume: f64,
    pub rate: f64,
    pub subtitle_delay_ms: i64,
    pub current_media: Option<MediaInfo>,
}

/// Manages playback state and discovers native libVLC on Windows.
///
/// On Windows, `discover_libvlc_path` probes standard VideoLAN installation
/// directories and the app bundle directory for `libvlc.dll`. On non-Windows
/// platforms or when `libvlc.dll` is not yet installed, the frontend HTML5
/// playback engine seamlessly handles local media and drag-and-drop files.
pub struct PlayerState {
    pub libvlc_available: bool,
    pub libvlc_path: Option<String>,
    is_playing: bool,
    position_secs: f64,
    duration_secs: f64,
    volume: f64,
    rate: f64,
    subtitle_delay_ms: i64,
    current_media: Option<MediaInfo>,
}

impl Default for PlayerState {
    fn default() -> Self {
        Self::new()
    }
}

impl PlayerState {
    pub fn new() -> Self {
        let libvlc_path = discover_libvlc_path();
        Self {
            libvlc_available: libvlc_path.is_some(),
            libvlc_path,
            is_playing: false,
            position_secs: 0.0,
            duration_secs: 0.0,
            volume: 0.85,
            rate: 1.0,
            subtitle_delay_ms: 0,
            current_media: None,
        }
    }

    pub fn engine_name(&self) -> &'static str {
        if self.libvlc_available {
            "libvlc-native"
        } else {
            "webview-html5-fallback"
        }
    }

    pub fn load(&mut self, path: &str, title: Option<String>) -> Result<MediaInfo, String> {
        let resolved_title = title.unwrap_or_else(|| {
            Path::new(path)
                .file_name()
                .and_then(|n| n.to_str())
                .unwrap_or(path)
                .to_string()
        });

        let info = MediaInfo {
            path: path.to_string(),
            title: resolved_title,
            duration_secs: self.duration_secs,
            audio_tracks: vec!["Default Audio Track".to_string()],
            subtitle_tracks: vec![],
        };

        self.current_media = Some(info.clone());
        self.position_secs = 0.0;
        self.is_playing = false;
        Ok(info)
    }

    pub fn play(&mut self) -> PlayerSnapshot {
        self.is_playing = true;
        self.snapshot()
    }

    pub fn pause(&mut self) -> PlayerSnapshot {
        self.is_playing = false;
        self.snapshot()
    }

    pub fn seek(&mut self, position_secs: f64) -> PlayerSnapshot {
        self.position_secs = position_secs.max(0.0);
        if self.duration_secs > 0.0 {
            self.position_secs = self.position_secs.min(self.duration_secs);
        }
        self.snapshot()
    }

    pub fn set_volume(&mut self, volume: f64) -> PlayerSnapshot {
        self.volume = volume.clamp(0.0, 2.0);
        self.snapshot()
    }

    pub fn set_rate(&mut self, rate: f64) -> PlayerSnapshot {
        self.rate = rate.clamp(0.25, 3.0);
        self.snapshot()
    }

    pub fn set_subtitle_delay(&mut self, delay_ms: i64) -> PlayerSnapshot {
        self.subtitle_delay_ms = delay_ms.clamp(-60_000, 60_000);
        self.snapshot()
    }

    pub fn snapshot(&self) -> PlayerSnapshot {
        PlayerSnapshot {
            is_playing: self.is_playing,
            position_secs: self.position_secs,
            duration_secs: self.duration_secs,
            volume: self.volume,
            rate: self.rate,
            subtitle_delay_ms: self.subtitle_delay_ms,
            current_media: self.current_media.clone(),
        }
    }
}

fn discover_libvlc_path() -> Option<String> {
    #[cfg(target_os = "windows")]
    {
        let candidates = [
            "libvlc.dll",
            r"C:\Program Files\VideoLAN\VLC\libvlc.dll",
            r"C:\Program Files (x86)\VideoLAN\VLC\libvlc.dll",
        ];
        for candidate in candidates {
            if Path::new(candidate).exists() {
                return Some(candidate.to_string());
            }
        }
    }
    None
}
