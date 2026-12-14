use sys_locale::get_locale;

const EN: &str = include_str!("../assets/locales/en.txt");
const ES: &str = include_str!("../assets/locales/es.txt");

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Language {
    English,
    Spanish,
}

impl Language {
    pub fn from_code(code: &str) -> Option<Self> {
        let code = code.to_ascii_lowercase();

        if code.starts_with("es") {
            Some(Self::Spanish)
        } else if code.starts_with("en") {
            Some(Self::English)
        } else {
            None
        }
    }

    pub fn system() -> Self {
        get_locale()
            .and_then(|locale| Self::from_code(&locale))
            .unwrap_or(Self::English)
    }
}

#[derive(Debug, Clone)]
pub struct Locales {
    language: Language,
}

impl Locales {
    pub fn new(language: Language) -> Self {
        Self { language }
    }

    pub fn get(&self, key: &str) -> &'static str {
        let source = match self.language {
            Language::English => EN,
            Language::Spanish => ES,
        };

        lookup(source, key)
            .or_else(|| lookup(EN, key))
            .unwrap_or("")
    }
}

fn lookup(source: &'static str, key: &str) -> Option<&'static str> {
    source
        .lines()
        .filter_map(|line| line.split_once('='))
        .find(|(name, _)| name.trim() == key)
        .map(|(_, value)| value.trim())
}

#[cfg(test)]
mod tests {
    use super::{Language, Locales};

    #[test]
    fn detects_supported_languages() {
        assert_eq!(Language::from_code("es-ES"), Some(Language::Spanish));
        assert_eq!(Language::from_code("EN_us"), Some(Language::English));
        assert_eq!(Language::from_code("fr-FR"), None);
    }

    #[test]
    fn falls_back_to_english() {
        let locales = Locales::new(Language::Spanish);
        assert_eq!(locales.get("app.title"), "Planio");
        assert_eq!(locales.get("app.subtitle"), "Agenda local");
    }
}
