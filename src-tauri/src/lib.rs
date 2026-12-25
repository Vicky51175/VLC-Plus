pub mod player;
pub mod storage;

use player::{MediaInfo, PlayerSnapshot, PlayerState};
use std::sync::Mutex;
use storage::{AppStore, Bookmark, ResumeEntry};
use tauri::{AppHandle, Manager, State, WebviewWindow};

pub struct AppContext {
    pub player: Mutex<PlayerState>,
    pub store: Mutex<AppStore>,
}

#[tauri::command]
fn get_backend_info(ctx: State<'_, AppContext>) -> serde_json::Value {
    let player = ctx.player.lock().unwrap();
    serde_json::json!({
        "engine": player.engine_name(),
        "libvlcDetected": player.libvlc_available,
        "libvlcPath": player.libvlc_path,
        "platform": std::env::consts::OS,
    })
}

#[tauri::command]
fn player_load_media(path: String, title: Option<String>, ctx: State<'_, AppContext>) -> Result<MediaInfo, String> {
    let mut player = ctx.player.lock().unwrap();
    player.load(&path, title)
}

#[tauri::command]
fn player_play(ctx: State<'_, AppContext>) -> Result<PlayerSnapshot, String> {
    let mut player = ctx.player.lock().unwrap();
    Ok(player.play())
}

#[tauri::command]
fn player_pause(ctx: State<'_, AppContext>) -> Result<PlayerSnapshot, String> {
    let mut player = ctx.player.lock().unwrap();
    Ok(player.pause())
}

#[tauri::command]
fn player_seek(position_secs: f64, ctx: State<'_, AppContext>) -> Result<PlayerSnapshot, String> {
    let mut player = ctx.player.lock().unwrap();
    Ok(player.seek(position_secs))
}

#[tauri::command]
fn player_set_volume(volume: f64, ctx: State<'_, AppContext>) -> Result<PlayerSnapshot, String> {
    let mut player = ctx.player.lock().unwrap();
    Ok(player.set_volume(volume))
}

#[tauri::command]
fn player_set_rate(rate: f64, ctx: State<'_, AppContext>) -> Result<PlayerSnapshot, String> {
    let mut player = ctx.player.lock().unwrap();
    Ok(player.set_rate(rate))
}

#[tauri::command]
fn player_set_subtitle_delay(delay_ms: i64, ctx: State<'_, AppContext>) -> Result<PlayerSnapshot, String> {
    let mut player = ctx.player.lock().unwrap();
    Ok(player.set_subtitle_delay(delay_ms))
}

#[tauri::command]
fn player_get_snapshot(ctx: State<'_, AppContext>) -> PlayerSnapshot {
    let player = ctx.player.lock().unwrap();
    player.snapshot()
}

#[tauri::command]
fn save_resume_position(
    media_id: String,
    position_secs: f64,
    duration_secs: f64,
    app: AppHandle,
    ctx: State<'_, AppContext>,
) -> Result<(), String> {
    let mut store = ctx.store.lock().unwrap();
    store.resume.insert(
        media_id,
        ResumeEntry {
            position_secs,
            duration_secs,
            updated_at: storage::now_epoch_ms(),
        },
    );
    storage::persist_store(&app, &store)
}

#[tauri::command]
fn get_all_resume_positions(ctx: State<'_, AppContext>) -> std::collections::HashMap<String, ResumeEntry> {
    let store = ctx.store.lock().unwrap();
    store.resume.clone()
}

#[tauri::command]
fn save_bookmarks(
    media_id: String,
    bookmarks: Vec<Bookmark>,
    app: AppHandle,
    ctx: State<'_, AppContext>,
) -> Result<(), String> {
    let mut store = ctx.store.lock().unwrap();
    store.bookmarks.insert(media_id, bookmarks);
    storage::persist_store(&app, &store)
}

#[tauri::command]
fn get_bookmarks(media_id: String, ctx: State<'_, AppContext>) -> Vec<Bookmark> {
    let store = ctx.store.lock().unwrap();
    store.bookmarks.get(&media_id).cloned().unwrap_or_default()
}

#[tauri::command]
fn set_mini_player_mode(enabled: bool, window: WebviewWindow) -> Result<(), String> {
    window
        .set_always_on_top(enabled)
        .map_err(|e| e.to_string())?;
    if enabled {
        let _ = window.set_size(tauri::LogicalSize::new(420.0, 260.0));
    } else {
        let _ = window.set_size(tauri::LogicalSize::new(1280.0, 760.0));
    }
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            let store = storage::load_store(app.handle());
            let player = PlayerState::new();
            app.manage(AppContext {
                player: Mutex::new(player),
                store: Mutex::new(store),
            });
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            get_backend_info,
            player_load_media,
            player_play,
            player_pause,
            player_seek,
            player_set_volume,
            player_set_rate,
            player_set_subtitle_delay,
            player_get_snapshot,
            save_resume_position,
            get_all_resume_positions,
            save_bookmarks,
            get_bookmarks,
            set_mini_player_mode,
        ])
        .run(tauri::generate_context!())
        .expect("error while running VLC Plus");
}
