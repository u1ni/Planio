mod localization;
mod settings;
mod ui;

use iced::{Size, Theme};

use crate::localization::Locales;
use crate::settings::Settings;

#[derive(Debug, Clone)]
pub(crate) enum Message {}

pub(crate) struct State {
    pub(crate) locales: Locales,
}

impl State {
    fn new(settings: Settings) -> Self {
        Self {
            locales: Locales::new(settings.language()),
        }
    }
}

fn main() -> iced::Result {
    env_logger::init();

    let settings = Settings::load();
    log::info!("data directory: {}", Settings::data_dir().display());
    log::info!("language: {:?}", settings.language());

    iced::application(move || State::new(settings.clone()), update, ui::view)
        .title(|state: &State| state.locales.get("app.title").to_owned())
        .theme(|_state: &State| Theme::TokyoNight)
        .window_size(Size::new(1000.0, 700.0))
        .run()
}

fn update(_state: &mut State, _message: Message) {}
