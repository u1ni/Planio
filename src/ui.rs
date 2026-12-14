use iced::widget::{column, text};
use iced::Element;

use crate::{Message, State};

pub fn view(state: &State) -> Element<'_, Message> {
    column![
        text(state.locales.get("app.title")).size(28),
        text(state.locales.get("app.subtitle")),
    ]
    .spacing(8)
    .padding(24)
    .into()
}
