# Contribuir a Planio

¡Gracias por tu interés! Planio está en una etapa temprana, así que hay mucho por definir.

## Cómo empezar

1. Haz un fork del repositorio y crea una rama para tu cambio.
2. Ejecuta `cargo fmt` y `cargo clippy` antes de abrir un pull request.
3. Describe claramente qué problema resuelve tu cambio.

## Decisiones abiertas

Antes de implementar una parte grande, revisa el [README](README.md). Hay puntos sin decidir:

- Framework de interfaz en Rust (`egui`, `iced`, `slint`, `Tauri`).
- Motor de persistencia (SQLite local u otra opción).
- Modelo de cifrado y gestión de claves.
- Proveedor y forma de enviar correos/SMS.

Si quieres proponer una alternativa, abre un issue con el contexto y las ventajas/desventajas.

## Reportar problemas

Incluye sistema operativo, versión de Planio y pasos para reproducir el fallo. Si es un problema de privacidad o seguridad, no lo publiques en un issue público: contacta a los mantenedores privadamente.
