# Planio

Planio is a local-first desktop agenda for Windows. It is built with Tauri v2, React, TypeScript, and a Rust backend with local SQLite storage.

The project is in active development. The current focus is a reliable desktop calendar and notes/tasks workflow with low resource usage and clear local-data behavior.

## Current features

- Day, week, month, and year calendar views.
- Notes and tasks stored locally in SQLite.
- Pin, complete, and delete entries.
- Local search by entry title.
- Manual language selection (system, English, Spanish) with English fallback.
- Native desktop window with custom titlebar and sidebar.

## Planned features

- Attachments copied into local Planio storage.
- Reminders and notifications.
- Optional AI assistance (explicitly enabled by the user).
- Optional email/SMS delivery (Twilio/SMTP), configured in Settings.
- Encryption at rest for local data.

Features listed as planned are not fully implemented unless documented otherwise.

## Localization

The interface follows the operating system locale when supported. English is the fallback. The user can override the language in Settings.

User-facing strings should be kept in locale resources instead of being hard-coded in UI components.

## Tech stack

| Layer | Current |
| --- | --- |
| Language | Rust (backend), TypeScript (frontend) |
| Desktop shell | Tauri v2 |
| Frontend | React + Vite |
| Storage | SQLite via `rusqlite` (bundled) |
| Platform target | Windows |

## Repository layout

```text
planio/
├─ src/            # React frontend
├─ src-tauri/      # Tauri/Rust backend
├─ assets/         # fonts and locale resources
├─ public/         # static frontend assets
├─ docs/           # design notes and technical decisions
└─ .github/        # CI workflows
```

## Development

Requires Node.js, a stable Rust toolchain (edition 2021), and Tauri prerequisites for Windows.

```powershell
git clone https://github.com/u1ni/Planio.git
cd Planio
npm install
npm run tauri dev
```

Build:

```powershell
npm run build
cd src-tauri
cargo check
```

## Privacy

Planio is local-first. Data is stored locally by default. Any external integration (AI, email, SMS, sync) must be explicit, optional, and reversible.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Issues and pull requests should be written in English.

## License

MIT. See [LICENSE](LICENSE).
