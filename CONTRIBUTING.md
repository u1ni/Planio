# Contributing to Planio

Contributions are welcome. Planio is at an early stage, so several technical decisions are still open.

## Getting started

1. Fork the repository and create a branch for your change.
2. Run `cargo fmt` and `cargo clippy` before opening a pull request.
3. Explain what problem the change solves. Write issues and pull requests in English.

## Open decisions

Check the README before starting large changes. The following points are not settled:

- Rust UI framework: egui, iced, slint or Tauri.
- Storage engine: local SQLite or an alternative.
- Encryption model and key management.
- i18n library and the first set of bundled languages.
- Provider and delivery method for email/SMS reminders.

To propose a different approach, open an issue with the context and the trade-offs.

## Localization

Do not add user-facing text directly to the UI. Put strings in locale files. The interface must follow the OS locale, fall back to English and allow a manual override.

## Reporting bugs

Include the operating system, the Planio version and steps to reproduce the problem. Do not report security or privacy issues in a public issue; contact the maintainers privately instead.
