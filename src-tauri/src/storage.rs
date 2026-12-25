use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::fs;
use std::path::PathBuf;
use std::time::{SystemTime, UNIX_EPOCH};
use tauri::{AppHandle, Manager};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ResumeEntry {
    pub position_secs: f64,
    pub duration_secs: f64,
    pub updated_at: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Bookmark {
    pub id: String,
    pub label: String,
    pub time_secs: f64,
    pub note: Option<String>,
    pub created_at: u64,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AppStore {
    pub resume: HashMap<String, ResumeEntry>,
    pub bookmarks: HashMap<String, Vec<Bookmark>>,
}

pub fn now_epoch_ms() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_millis() as u64
}

fn store_path(app: &AppHandle) -> Option<PathBuf> {
    let dir = app.path().app_data_dir().ok()?;
    let _ = fs::create_dir_all(&dir);
    Some(dir.join("vlc-plus-state.json"))
}

pub fn load_store(app: &AppHandle) -> AppStore {
    let Some(path) = store_path(app) else {
        return AppStore::default();
    };
    let Ok(raw) = fs::read_to_string(path) else {
        return AppStore::default();
    };
    serde_json::from_str(&raw).unwrap_or_default()
}

pub fn persist_store(app: &AppHandle, store: &AppStore) -> Result<(), String> {
    let path = store_path(app).ok_or_else(|| "Unable to resolve app data directory".to_string())?;
    let json = serde_json::to_string_pretty(store).map_err(|e| e.to_string())?;
    fs::write(path, json).map_err(|e| e.to_string())
}
