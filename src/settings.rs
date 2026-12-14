use std::path::PathBuf;

use crate::localization::Language;

#[derive(Debug, Clone)]
pub struct Settings {
    language: Option<Language>,
}

impl Settings {
    pub fn load() -> Self {
        let language = std::env::var("PLANIO_LANGUAGE")
            .ok()
            .and_then(|code| Language::from_code(&code));

        Self { language }
    }

    pub fn language(&self) -> Language {
        self.language.unwrap_or_else(Language::system)
    }

    pub fn data_dir() -> PathBuf {
        std::env::var_os("LOCALAPPDATA")
            .map(PathBuf::from)
            .unwrap_or_else(|| PathBuf::from("."))
            .join("Planio")
    }
}
