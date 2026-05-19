mod actions;
mod config;

use config::{Binding, Config};
use std::path::PathBuf;
use std::sync::Mutex;
use tauri::{Manager, State};
use tauri_plugin_global_shortcut::{GlobalShortcutExt, ShortcutState};

pub struct AppState {
    pub config: Mutex<Config>,
    pub config_path: PathBuf,
}

fn register_hotkey(app: &tauri::AppHandle, binding: &Binding) {
    let id = binding.id.clone();
    let app_clone = app.clone();

    if let Err(e) = app
        .global_shortcut()
        .on_shortcut(binding.hotkey.as_str(), move |_app, _shortcut, event| {
            if event.state() == ShortcutState::Pressed {
                let state: State<AppState> = app_clone.state();
                let config = state.config.lock().unwrap();
                if let Some(b) = config.bindings.iter().find(|b| b.id == id) {
                    if let Err(e) = actions::execute(&b.action) {
                        eprintln!("Action error for binding {}: {}", id, e);
                    }
                }
            }
        })
    {
        eprintln!("Failed to register hotkey '{}': {}", binding.hotkey, e);
    }
}

#[tauri::command]
fn get_bindings(state: State<AppState>) -> Result<Vec<Binding>, String> {
    let config = state.config.lock().map_err(|e| e.to_string())?;
    Ok(config.bindings.clone())
}

#[tauri::command]
fn save_bindings(
    state: State<AppState>,
    app: tauri::AppHandle,
    bindings: Vec<Binding>,
) -> Result<(), String> {
    // 1. Swap config and collect old hotkeys under one lock acquisition
    let old_hotkeys = {
        let mut config = state.config.lock().map_err(|e| e.to_string())?;
        let old: Vec<String> = config
            .bindings
            .iter()
            .filter(|b| b.enabled && !b.hotkey.is_empty())
            .map(|b| b.hotkey.clone())
            .collect();
        config.bindings = bindings.clone();
        let json = serde_json::to_string_pretty(&*config).map_err(|e| e.to_string())?;
        std::fs::write(&state.config_path, json).map_err(|e| e.to_string())?;
        old
    };

    // 2. Unregister previous hotkeys (lock not held)
    for hotkey in &old_hotkeys {
        let _ = app.global_shortcut().unregister(hotkey.as_str());
    }

    // 3. Register new hotkeys (lock not held)
    for binding in bindings.iter().filter(|b| b.enabled && !b.hotkey.is_empty()) {
        register_hotkey(&app, binding);
    }

    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_global_shortcut::Builder::new().build())
        .setup(|app| {
            let config_dir = app.path().app_config_dir()?;
            std::fs::create_dir_all(&config_dir)?;
            let config_path = config_dir.join("bindings.json");

            let config: Config = if config_path.exists() {
                let data = std::fs::read_to_string(&config_path)?;
                serde_json::from_str(&data).unwrap_or_default()
            } else {
                Config::default()
            };

            let bindings = config.bindings.clone();

            app.manage(AppState {
                config: Mutex::new(config),
                config_path,
            });

            for binding in bindings.iter().filter(|b| b.enabled && !b.hotkey.is_empty()) {
                register_hotkey(app.handle(), binding);
            }

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![get_bindings, save_bindings])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
