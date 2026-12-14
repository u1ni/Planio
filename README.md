# Planio

> Agenda personal de escritorio: rápida, ligera, local y privada. Hecha en Rust.

Planio es una aplicación de escritorio para organizar tu día: meses, años y días con notas, tareas, elementos fijados y recordatorios. Está pensada para consumir el mínimo de recursos posible y para que **tus datos se queden en tu equipo**.

> **Estado del proyecto:** fase de diseño / pre-MVP. La interfaz, la persistencia y el modelo de cifrado aún se están decidiendo.

## Funcionalidades planeadas

- 📅 **Agenda temporal** con navegación por día, mes y año.
- 📝 **Notas y tareas** por día, con la posibilidad de **fijar lo importante**.
- 🔔 **Recordatorios y notificaciones** (a una hora exacta o con antelación configurable).
- 📎 **Adjuntos**: imágenes, vídeos y archivos. Se guardan una copia en Planio aunque borres el original del PC.
- 🔐 **Privacidad**: información hasheada y cifrada de extremo a extremo; nada se comparte sin tu consentimiento.
- 🤖 **IA opcional**: describí tu horario y Planio organiza notas y recordatorios automáticamente, sin configurar uno por uno.
- 📨 **Envío opcional de avisos** por correo o SMS (número propio o proveedor como Twilio), solo si el usuario lo activa.

## Diseño visual

La interfaz se inspira en **macOS** y toma como referencia la estética de **Kimi Desktop** (Moonshot AI): tema oscuro, barra lateral con sesiones/espacos de trabajo, barra de título con breadcrumb y un área principal tipo chat para interactuar con la IA.

## Stack técnico

| Capa | Decisión actual |
| --- | --- |
| Lenguaje | Rust |
| Plataforma inicial | Windows |
| Interfaz | En evaluación: `egui/eframe`, `iced`, `slint` o `Tauri` |
| Persistencia | En evaluación: SQLite local es la candidata principal |
| Cifrado | En evaluación: clave derivada del usuario, datos cifrados en reposo |
| Servicios opcionales | API propia (Vercel) o Supabase, siempre bajo opt-in |

## Estructura del repositorio

```text
planio/
├── src/            # código fuente de la aplicación
├── docs/           # documentación de diseño y decisiones técnicas
├── assets/         # iconos, fuentes y otros recursos
├── Cargo.toml      # manifiesto de Rust
├── CONTRIBUTING.md
├── LICENSE
└── README.md
```

## Desarrollo

Requisitos: Rust estable (edition 2021) y, para la versión actual, Windows.

```powershell
git clone https://github.com/u1ni/Planio.git
cd Planio
cargo run
```

## Roadmap

1. **MVP local:** calendario, notas y persistencia en SQLite.
2. **Adjuntos:** importar archivos con copia interna y cifrado en reposo.
3. **Recordatorios:** bandeja del sistema, notificaciones y programador de tareas.
4. **Integración IA:** crear notas/avisos a partir de un horario en lenguaje natural.
5. **Opcional:** envío por correo/SMS y sincronización cifrada.

## Contribuir

¿Quieres ayudar? Lee [CONTRIBUTING.md](CONTRIBUTING.md). Las decisiones abiertas (base de datos, framework de UI, cifrado) están marcadas en este README y son un buen punto de entrada.

## Privacidad

Planio se diseña con un principio simple: **la información del usuario es suya**. El almacenamiento es local por defecto y cualquier integración con servicios externos debe ser explícita y reversible.

## Licencia

Distribuido bajo licencia [MIT](LICENSE).
