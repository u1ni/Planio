use std::fs;
use std::path::Path;

use chrono::NaiveDate;
use rusqlite::{params, Connection};

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Kind {
    Note,
    Task,
}

impl Kind {
    fn as_str(self) -> &'static str {
        match self {
            Self::Note => "note",
            Self::Task => "task",
        }
    }

    fn from_db(value: &str) -> Self {
        if value == "task" {
            Self::Task
        } else {
            Self::Note
        }
    }
}

#[derive(Debug, Clone)]
pub struct Entry {
    pub id: i64,
    pub date: NaiveDate,
    pub title: String,
    pub pinned: bool,
    pub done: bool,
    pub kind: Kind,
}

pub struct Store {
    conn: Connection,
}

impl Store {
    pub fn open(data_dir: &Path) -> rusqlite::Result<Self> {
        fs::create_dir_all(data_dir)
            .map_err(|error| rusqlite::Error::ToSqlConversionFailure(Box::new(error)))?;

        let conn = Connection::open(data_dir.join("planio.sqlite3"))?;
        init(&conn)?;

        Ok(Self { conn })
    }

    pub fn list_for_date(&self, date: NaiveDate) -> rusqlite::Result<Vec<Entry>> {
        let mut statement = self.conn.prepare(
            "SELECT id, date, title, pinned, done, kind FROM entries
             WHERE date = ?1 ORDER BY pinned DESC, id DESC",
        )?;

        let rows = statement.query_map(params![date_string(date)], |row| {
            let raw_date: String = row.get(1)?;
            let parsed = NaiveDate::parse_from_str(&raw_date, "%Y-%m-%d").map_err(|error| {
                rusqlite::Error::FromSqlConversionFailure(
                    1,
                    rusqlite::types::Type::Text,
                    Box::new(error),
                )
            })?;

            Ok(Entry {
                id: row.get(0)?,
                date: parsed,
                title: row.get(2)?,
                pinned: row.get::<_, i64>(3)? != 0,
                done: row.get::<_, i64>(4)? != 0,
                kind: Kind::from_db(&row.get::<_, String>(5)?),
            })
        })?;

        rows.collect()
    }

    pub fn insert(&self, date: NaiveDate, title: &str, kind: Kind) -> rusqlite::Result<()> {
        self.conn.execute(
            "INSERT INTO entries (date, title, pinned, done, kind) VALUES (?1, ?2, 0, 0, ?3)",
            params![date_string(date), title, kind.as_str()],
        )?;

        Ok(())
    }

    pub fn set_done(&self, id: i64, value: bool) -> rusqlite::Result<()> {
        self.conn.execute(
            "UPDATE entries SET done = ?1 WHERE id = ?2",
            params![i64::from(value), id],
        )?;

        Ok(())
    }

    pub fn set_pinned(&self, id: i64, value: bool) -> rusqlite::Result<()> {
        self.conn.execute(
            "UPDATE entries SET pinned = ?1 WHERE id = ?2",
            params![i64::from(value), id],
        )?;

        Ok(())
    }

    pub fn delete(&self, id: i64) -> rusqlite::Result<()> {
        self.conn
            .execute("DELETE FROM entries WHERE id = ?1", params![id])?;

        Ok(())
    }

    pub fn list_pinned(&self) -> rusqlite::Result<Vec<Entry>> {
        let mut statement = self.conn.prepare(
            "SELECT id, date, title, pinned, done, kind FROM entries WHERE pinned = 1 ORDER BY date ASC, id DESC",
        )?;
        let rows = statement.query_map([], |row| {
            let raw_date: String = row.get(1)?;
            let parsed = NaiveDate::parse_from_str(&raw_date, "%Y-%m-%d").map_err(|error| {
                rusqlite::Error::FromSqlConversionFailure(1, rusqlite::types::Type::Text, Box::new(error))
            })?;
            Ok(Entry {
                id: row.get(0)?,
                date: parsed,
                title: row.get(2)?,
                pinned: row.get::<_, i64>(3)? != 0,
                done: row.get::<_, i64>(4)? != 0,
                kind: Kind::from_db(&row.get::<_, String>(5)?),
            })
        })?;
        rows.collect()
    }

    pub fn list_range(&self, from: NaiveDate, to: NaiveDate) -> rusqlite::Result<Vec<Entry>> {
        let mut statement = self.conn.prepare(
            "SELECT id, date, title, pinned, done, kind FROM entries WHERE date >= ?1 AND date <= ?2 ORDER BY date ASC, pinned DESC, id DESC",
        )?;
        let rows = statement.query_map(params![date_string(from), date_string(to)], |row| {
            let raw_date: String = row.get(1)?;
            let parsed = NaiveDate::parse_from_str(&raw_date, "%Y-%m-%d").map_err(|error| {
                rusqlite::Error::FromSqlConversionFailure(1, rusqlite::types::Type::Text, Box::new(error))
            })?;
            Ok(Entry {
                id: row.get(0)?,
                date: parsed,
                title: row.get(2)?,
                pinned: row.get::<_, i64>(3)? != 0,
                done: row.get::<_, i64>(4)? != 0,
                kind: Kind::from_db(&row.get::<_, String>(5)?),
            })
        })?;
        rows.collect()
    }

    pub fn search(&self, query: &str) -> rusqlite::Result<Vec<Entry>> {
        let q = query.trim();
        if q.is_empty() {
            return Ok(Vec::new());
        }
        let escaped = q.replace('\\', "\\\\").replace('%', "\\%").replace('_', "\\_");
        let like = format!("%{}%", escaped);
        let mut statement = self.conn.prepare(
            "SELECT id, date, title, pinned, done, kind FROM entries
             WHERE title LIKE ?1 ESCAPE '\\'
             ORDER BY date DESC, pinned DESC, id DESC
             LIMIT 50",
        )?;
        let rows = statement.query_map(params![like], |row| {
            let raw_date: String = row.get(1)?;
            let parsed = NaiveDate::parse_from_str(&raw_date, "%Y-%m-%d").map_err(|error| {
                rusqlite::Error::FromSqlConversionFailure(1, rusqlite::types::Type::Text, Box::new(error))
            })?;
            Ok(Entry {
                id: row.get(0)?,
                date: parsed,
                title: row.get(2)?,
                pinned: row.get::<_, i64>(3)? != 0,
                done: row.get::<_, i64>(4)? != 0,
                kind: Kind::from_db(&row.get::<_, String>(5)?),
            })
        })?;
        rows.collect()
    }
}

fn date_string(date: NaiveDate) -> String {
    date.format("%Y-%m-%d").to_string()
}

fn init(conn: &Connection) -> rusqlite::Result<()> {
    conn.execute_batch(
        "CREATE TABLE IF NOT EXISTS entries (
             id INTEGER PRIMARY KEY AUTOINCREMENT,
             date TEXT NOT NULL,
             title TEXT NOT NULL,
             pinned INTEGER NOT NULL DEFAULT 0,
             done INTEGER NOT NULL DEFAULT 0,
             kind TEXT NOT NULL DEFAULT 'note'
         );
         CREATE INDEX IF NOT EXISTS entries_date_idx ON entries(date);",
    )
}

#[cfg(test)]
mod tests {
    use super::{init, Kind, Store};
    use chrono::NaiveDate;
    use rusqlite::Connection;

    #[test]
    fn stores_and_updates_entries() {
        let conn = Connection::open_in_memory().unwrap();
        init(&conn).unwrap();
        let store = Store { conn };

        let date = NaiveDate::from_ymd_opt(2026, 12, 14).unwrap();
        store.insert(date, "Buy milk", Kind::Task).unwrap();

        let entries = store.list_for_date(date).unwrap();
        assert_eq!(entries.len(), 1);
        assert_eq!(entries[0].title, "Buy milk");
        assert_eq!(entries[0].kind, Kind::Task);
        assert!(!entries[0].done);

        store.set_done(entries[0].id, true).unwrap();
        assert!(store.list_for_date(date).unwrap()[0].done);

        store.delete(entries[0].id).unwrap();
        assert_eq!(store.list_for_date(date).unwrap().len(), 0);
    }

    #[test]
    fn searches_entries_by_title() {
        let conn = Connection::open_in_memory().unwrap();
        init(&conn).unwrap();
        let store = Store { conn };
        let date = NaiveDate::from_ymd_opt(2026, 12, 14).unwrap();
        store.insert(date, "Comprar leche", Kind::Task).unwrap();
        store.insert(date, "Llamar al dentista", Kind::Note).unwrap();

        let results = store.search("leche").unwrap();
        assert_eq!(results.len(), 1);
        assert_eq!(results[0].title, "Comprar leche");

        assert!(store.search("   ").unwrap().is_empty());
        assert!(store.search("xyz").unwrap().is_empty());
    }
}
