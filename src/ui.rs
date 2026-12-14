use chrono::{Datelike, NaiveDate};
use iced::widget::{button, column, row, scrollable, text, text_input};
use iced::{Element, Fill};

use crate::{Message, State, View};

pub fn view(state: &State) -> Element<'_, Message> {
    let navigation = row![
        button(text(state.locales.get("action.previous"))).on_press(Message::Previous),
        button(text(state.locales.get("action.today"))).on_press(Message::Today),
        button(text(state.locales.get("action.next"))).on_press(Message::Next),
    ]
    .spacing(8);

    let tabs = row![
        tab(state, View::Day, "view.day"),
        tab(state, View::Month, "view.month"),
        tab(state, View::Year, "view.year"),
    ]
    .spacing(8);

    let body = match state.view {
        View::Day => day_view(state),
        View::Month => month_view(state),
        View::Year => year_view(state),
    };

    let error = text(state.error.as_deref().unwrap_or_default());

    column![
        text(state.locales.get("app.title")).size(28),
        text(state.locales.get("app.subtitle")),
        navigation,
        tabs,
        scrollable(body).height(Fill),
        error,
    ]
    .spacing(12)
    .padding(24)
    .into()
}

fn tab<'a>(state: &'a State, view: View, label_key: &'static str) -> Element<'a, Message> {
    button(text(state.locales.get(label_key)))
        .on_press(Message::SetView(view))
        .into()
}

fn day_view(state: &State) -> Element<'_, Message> {
    let input = text_input(state.locales.get("field.title"), &state.draft_title)
        .on_input(Message::TitleChanged)
        .on_submit(Message::AddNote);

    let actions = row![
        button(text(state.locales.get("action.add_note"))).on_press(Message::AddNote),
        button(text(state.locales.get("action.add_task"))).on_press(Message::AddTask),
    ]
    .spacing(8);

    let mut entries = column![].spacing(6);

    for entry in &state.entries {
        let status = if entry.done {
            "entry.done"
        } else {
            "entry.open"
        };
        let pin = if entry.pinned {
            "action.unpin"
        } else {
            "action.pin"
        };
        let kind = if entry.kind == crate::storage::Kind::Task {
            "entry.task"
        } else {
            "entry.note"
        };

        entries = entries.push(
            row![
                button(text(state.locales.get(status))).on_press(Message::ToggleDone(entry.id)),
                text(entry.title.as_str()),
                text(state.locales.get(kind)),
                text(entry.date.to_string()),
                button(text(state.locales.get(pin))).on_press(Message::TogglePin(entry.id)),
                button(text(state.locales.get("action.delete")))
                    .on_press(Message::Delete(entry.id)),
            ]
            .spacing(8),
        );
    }

    let count = state
        .locales
        .get("entry.count")
        .replace("{count}", &state.entry_count.to_string());

    column![
        text(state.selected.to_string()),
        text(count),
        input,
        actions,
        entries
    ]
    .spacing(10)
    .into()
}

fn month_view(state: &State) -> Element<'_, Message> {
    let year = state.selected.year();
    let month = state.selected.month();
    let first = NaiveDate::from_ymd_opt(year, month, 1)
        .unwrap_or_else(|| NaiveDate::from_ymd_opt(2026, 1, 1).unwrap());
    let offset = first.weekday().num_days_from_monday() as usize;
    let days = days_in_month(year, month);

    let weekdays = row![
        text(state.locales.get("weekday.0")),
        text(state.locales.get("weekday.1")),
        text(state.locales.get("weekday.2")),
        text(state.locales.get("weekday.3")),
        text(state.locales.get("weekday.4")),
        text(state.locales.get("weekday.5")),
        text(state.locales.get("weekday.6")),
    ]
    .spacing(4);

    let mut grid = column![].spacing(4);
    let mut week = row![].spacing(4);
    let mut count = 0usize;

    for _ in 0..offset {
        week = week.push(text(""));
        count += 1;

        if count.is_multiple_of(7) {
            grid = grid.push(week);
            week = row![].spacing(4);
        }
    }

    for day in 1..=days {
        if let Some(date) = NaiveDate::from_ymd_opt(year, month, day) {
            week = week.push(button(text(day.to_string())).on_press(Message::SelectDate(date)));
            count += 1;

            if count.is_multiple_of(7) {
                grid = grid.push(week);
                week = row![].spacing(4);
            }
        }
    }

    if !count.is_multiple_of(7) {
        grid = grid.push(week);
    }

    let month_key = format!("month.{month}");
    let title = format!("{} {}", state.locales.get(&month_key), year);

    column![text(title), weekdays, grid].spacing(10).into()
}

fn year_view(state: &State) -> Element<'_, Message> {
    let mut grid = column![].spacing(8);
    let mut line = row![].spacing(8);

    for month in 1..=12 {
        let key = format!("month.{month}");
        line =
            line.push(button(text(state.locales.get(&key))).on_press(Message::SelectMonth(month)));

        if month % 4 == 0 {
            grid = grid.push(line);
            line = row![].spacing(8);
        }
    }

    column![text(state.selected.year().to_string()), grid]
        .spacing(10)
        .into()
}

fn days_in_month(year: i32, month: u32) -> u32 {
    let next = match month {
        12 => NaiveDate::from_ymd_opt(year + 1, 1, 1),
        _ => NaiveDate::from_ymd_opt(year, month + 1, 1),
    };

    next.and_then(|date| {
        NaiveDate::from_ymd_opt(year, month, 1).map(|first| date.signed_duration_since(first))
    })
    .map(|duration| duration.num_days() as u32)
    .unwrap_or(30)
}
