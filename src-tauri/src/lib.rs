mod settings;
mod storage;

use chrono::NaiveDate;
use serde::{Deserialize, Serialize};
use std::sync::Mutex;
use storage::{Kind, Store};

struct AppState {
    store: Mutex<Store>,
}

#[derive(Serialize)]
struct EntryDto {
    id: i64,
    date: String,
    title: String,
    pinned: bool,
    done: bool,
    kind: String,
}

#[derive(Deserialize)]
struct NewEntry {
    date: String,
    title: String,
    kind: String,
}

#[tauri::command]
fn list_entries(date: String, state: tauri::State<AppState>) -> Result<Vec<EntryDto>, String> {
    let date = NaiveDate::parse_from_str(&date, "%Y-%m-%d").map_err(|e| e.to_string())?;
    let store = state.store.lock().map_err(|e| e.to_string())?;
    let entries = store.list_for_date(date).map_err(|e| e.to_string())?;
    Ok(entries.into_iter().map(to_dto).collect())
}

#[tauri::command]
fn list_pinned(state: tauri::State<AppState>) -> Result<Vec<EntryDto>, String> {
    let store = state.store.lock().map_err(|e| e.to_string())?;
    let entries = store.list_pinned().map_err(|e| e.to_string())?;
    Ok(entries.into_iter().map(to_dto).collect())
}

#[tauri::command]
fn list_range(from: String, to: String, state: tauri::State<AppState>) -> Result<Vec<EntryDto>, String> {
    let from = NaiveDate::parse_from_str(&from, "%Y-%m-%d").map_err(|e| e.to_string())?;
    let to = NaiveDate::parse_from_str(&to, "%Y-%m-%d").map_err(|e| e.to_string())?;
    let store = state.store.lock().map_err(|e| e.to_string())?;
    let entries = store.list_range(from, to).map_err(|e| e.to_string())?;
    Ok(entries.into_iter().map(to_dto).collect())
}

#[tauri::command]
fn add_entry(payload: NewEntry, state: tauri::State<AppState>) -> Result<(), String> {
    let date = NaiveDate::parse_from_str(&payload.date, "%Y-%m-%d").map_err(|e| e.to_string())?;
    let kind = if payload.kind == "task" { Kind::Task } else { Kind::Note };
    let store = state.store.lock().map_err(|e| e.to_string())?;
    store.insert(date, payload.title.trim(), kind).map_err(|e| e.to_string())
}

#[tauri::command]
fn toggle_done(id: i64, value: bool, state: tauri::State<AppState>) -> Result<(), String> {
    let store = state.store.lock().map_err(|e| e.to_string())?;
    store.set_done(id, value).map_err(|e| e.to_string())
}

#[tauri::command]
fn toggle_pin(id: i64, value: bool, state: tauri::State<AppState>) -> Result<(), String> {
    let store = state.store.lock().map_err(|e| e.to_string())?;
    store.set_pinned(id, value).map_err(|e| e.to_string())
}

#[tauri::command]
fn delete_entry(id: i64, state: tauri::State<AppState>) -> Result<(), String> {
    let store = state.store.lock().map_err(|e| e.to_string())?;
    store.delete(id).map_err(|e| e.to_string())
}

#[tauri::command]
fn search_entries(query: String, state: tauri::State<AppState>) -> Result<Vec<EntryDto>, String> {
    let store = state.store.lock().map_err(|e| e.to_string())?;
    let entries = store.search(&query).map_err(|e| e.to_string())?;
    Ok(entries.into_iter().map(to_dto).collect())
}

fn to_dto(e: storage::Entry) -> EntryDto {
    EntryDto {
        id: e.id,
        date: e.date.format("%Y-%m-%d").to_string(),
        title: e.title,
        pinned: e.pinned,
        done: e.done,
        kind: match e.kind { Kind::Note => "note".into(), Kind::Task => "task".into() },
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let store = Store::open(&settings::data_dir()).expect("failed to open store");
    tauri::Builder::default()
        .manage(AppState { store: Mutex::new(store) })
        .invoke_handler(tauri::generate_handler![
            list_entries,
            list_pinned,
            list_range,
            add_entry,
            toggle_done,
            toggle_pin,
            delete_entry,
            search_entries
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
