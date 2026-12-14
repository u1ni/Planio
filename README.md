# Planio

Planio is a local-first desktop agenda written in Rust. It keeps notes, tasks, attachments and reminders for days, months and years in a single fast application with low resource usage.

Status: pre-MVP. The UI framework, storage engine and encryption model are still open decisions.

## Features

- Day, month and year views with notes and tasks.
- Pin selected items to keep them visible.
- Reminders and notifications, either at a fixed time or with a configurable lead time.
- Attachments (images, video and arbitrary files) copied into Planio so the original file can be deleted.
- Encrypted local storage. Information is never shared without the user's consent.
- Optional AI assistance to turn a written schedule into notes and reminders.
- Optional email or SMS delivery of reminders (own number or a provider such as Twilio), enabled explicitly by the user.

## Localization

Planio is not Spanish-only. The interface follows the operating system locale. English is the fallback when the current locale is not bundled, and the user can override the language in settings.

All user-facing strings must live in locale files instead of being hard-coded in the UI. Adding a language should not require changing application logic. The i18n library and the initial set of bundled languages are still to be decided.

## Design

The layout is inspired by macOS with a dark theme: a sidebar for sessions and workspaces, a title bar with a breadcrumb, and a main area that also hosts the AI chat.

## Tech stack

| Layer | Current decision |
| --- | --- |
| Language | Rust |
| Initial platform | Windows |
| UI | iced 0.14 with the tiny-skia renderer |
| Storage | Undecided: local SQLite is the leading candidate |
| Localization | OS locale by default, English fallback, manual override via `PLANIO_LANGUAGE`; final i18n library TBD |
| Encryption | Undecided: user-derived key, encrypted at rest |
| Optional services | Self-hosted API or Supabase, opt-in only |

## Repository layout

```text
planio/
├── src/            # application source code
├── docs/           # design notes and technical decisions
├── assets/         # icons and locale files
├── .github/        # CI workflows
├── Cargo.toml
├── CONTRIBUTING.md
├── LICENSE
├── README.md
└── plan.md
```

## Development

Requires a stable Rust toolchain (edition 2021). The current target platform is Windows.

```powershell
git clone https://github.com/u1ni/Planio.git
cd Planio
cargo run
```

## Roadmap

1. Local MVP: calendar, notes and persistence in SQLite.
2. Attachments: import files with an encrypted local copy.
3. Reminders: system tray, notifications and task scheduling.
4. AI integration: create notes and reminders from a schedule in natural language.
5. Optional: email/SMS delivery and encrypted synchronization.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Issues and pull requests should be written in English. Keep new UI strings in locale files so the localization requirement is preserved.

## Privacy

Storage is local by default. Any integration with an external service must be explicit and reversible.

## License

MIT. See [LICENSE](LICENSE).
