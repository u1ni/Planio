mod localization;
mod settings;
mod storage;
mod ui;

use chrono::{Datelike, Duration, Local, NaiveDate};
use iced::{Size, Theme};

use crate::localization::Locales;
use crate::settings::Settings;
use crate::storage::{Kind, Store};

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) enum View {
    Day,
    Month,
    Year,
}

#[derive(Debug, Clone)]
pub(crate) enum Message {
    Previous,
    Next,
    Today,
    SetView(View),
    SelectDate(NaiveDate),
    SelectMonth(u32),
    TitleChanged(String),
    AddNote,
    AddTask,
    ToggleDone(i64),
    TogglePin(i64),
    Delete(i64),
}

pub(crate) struct State {
    pub(crate) locales: Locales,
    pub(crate) view: View,
    pub(crate) selected: NaiveDate,
    pub(crate) draft_title: String,
    pub(crate) entries: Vec<storage::Entry>,
    pub(crate) entry_count: usize,
    pub(crate) error: Option<String>,
    store: Option<Store>,
}

fn boot() -> State {
    let settings = Settings::load();
    let selected = Local::now().date_naive();

    let (store, error) = match Store::open(&Settings::data_dir()) {
        Ok(store) => (Some(store), None),
        Err(error) => (None, Some(error.to_string())),
    };

    let entries = store
        .as_ref()
        .and_then(|store| store.list_for_date(selected).ok())
        .unwrap_or_default();
    let entry_count = store
        .as_ref()
        .and_then(|store| store.count_for_date(selected).ok())
        .unwrap_or(entries.len());

    State {
        locales: Locales::new(settings.language()),
        view: View::Month,
        selected,
        draft_title: String::new(),
        entries,
        entry_count,
        error,
        store,
    }
}

fn main() -> iced::Result {
    env_logger::init();

    iced::application(boot, update, ui::view)
        .title(|state: &State| state.locales.get("app.title").to_owned())
        .theme(|_state: &State| Theme::TokyoNight)
        .window_size(Size::new(1000.0, 700.0))
        .run()
}

fn update(state: &mut State, message: Message) {
    match message {
        Message::Previous => match state.view {
            View::Day => shift_days(state, -1),
            View::Month => shift_months(state, -1),
            View::Year => shift_years(state, -1),
        },
        Message::Next => match state.view {
            View::Day => shift_days(state, 1),
            View::Month => shift_months(state, 1),
            View::Year => shift_years(state, 1),
        },
        Message::Today => {
            state.selected = Local::now().date_naive();
            reload(state);
        }
        Message::SetView(view) => {
            state.view = view;
            reload(state);
        }
        Message::SelectDate(date) => {
            state.selected = date;
            state.view = View::Day;
            reload(state);
        }
        Message::SelectMonth(month) => {
            if let Some(date) = NaiveDate::from_ymd_opt(state.selected.year(), month, 1) {
                state.selected = date;
                state.view = View::Month;
                reload(state);
            }
        }
        Message::TitleChanged(title) => state.draft_title = title,
        Message::AddNote => add_entry(state, Kind::Note),
        Message::AddTask => add_entry(state, Kind::Task),
        Message::ToggleDone(id) => {
            let value = state
                .entries
                .iter()
                .find(|entry| entry.id == id)
                .map(|entry| !entry.done);

            if let (Some(store), Some(value)) = (&state.store, value) {
                if let Err(error) = store.set_done(id, value) {
                    state.error = Some(error.to_string());
                }
                reload(state);
            }
        }
        Message::TogglePin(id) => {
            let value = state
                .entries
                .iter()
                .find(|entry| entry.id == id)
                .map(|entry| !entry.pinned);

            if let (Some(store), Some(value)) = (&state.store, value) {
                if let Err(error) = store.set_pinned(id, value) {
                    state.error = Some(error.to_string());
                }
                reload(state);
            }
        }
        Message::Delete(id) => {
            if let Some(store) = &state.store {
                if let Err(error) = store.delete(id) {
                    state.error = Some(error.to_string());
                }
                reload(state);
            }
        }
    }
}

fn add_entry(state: &mut State, kind: Kind) {
    let title = state.draft_title.trim().to_owned();

    if title.is_empty() {
        return;
    }

    if let Some(store) = &state.store {
        match store.insert(state.selected, &title, kind) {
            Ok(()) => {
                state.draft_title.clear();
                reload(state);
            }
            Err(error) => state.error = Some(error.to_string()),
        }
    }
}

fn reload(state: &mut State) {
    match &state.store {
        Some(store) => match store.list_for_date(state.selected) {
            Ok(entries) => {
                state.entry_count = store
                    .count_for_date(state.selected)
                    .unwrap_or(entries.len());
                state.entries = entries;
                state.error = None;
            }
            Err(error) => state.error = Some(error.to_string()),
        },
        None => state.error = Some(state.locales.get("error.storage").to_owned()),
    }
}

fn shift_days(state: &mut State, days: i64) {
    state.selected += Duration::days(days);
    reload(state);
}

fn shift_months(state: &mut State, months: i32) {
    let raw_month = state.selected.month() as i32 + months - 1;
    let year = state.selected.year() + raw_month.div_euclid(12);
    let month = raw_month.rem_euclid(12) as u32 + 1;
    let day = state.selected.day().min(days_in_month(year, month));

    if let Some(date) = NaiveDate::from_ymd_opt(year, month, day) {
        state.selected = date;
    }

    reload(state);
}

fn shift_years(state: &mut State, years: i32) {
    let year = state.selected.year() + years;
    let month = state.selected.month();
    let day = state.selected.day().min(days_in_month(year, month));

    if let Some(date) = NaiveDate::from_ymd_opt(year, month, day) {
        state.selected = date;
    }

    reload(state);
}

fn days_in_month(year: i32, month: u32) -> u32 {
    let next = match month {
        12 => NaiveDate::from_ymd_opt(year + 1, 1, 1),
        _ => NaiveDate::from_ymd_opt(year, month + 1, 1),
    };

    next.map(|date| {
        date.signed_duration_since(first_day(year, month))
            .num_days() as u32
    })
    .unwrap_or(30)
}

fn first_day(year: i32, month: u32) -> NaiveDate {
    NaiveDate::from_ymd_opt(year, month, 1).unwrap_or_else(|| Local::now().date_naive())
}
