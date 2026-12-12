use std::net::TcpListener;
use std::sync::Mutex;

use tauri::{AppHandle, Manager, UserAttentionType, WebviewWindowBuilder};
use tauri_plugin_notification::NotificationExt;
use tauri_plugin_shell::{
    process::{CommandChild, CommandEvent},
    ShellExt,
};

#[derive(serde::Serialize)]
struct Backend {
    url: String,
    token: String,
}

// A line of the backend's output that starts with this is a notification (see server.py).
const NOTICE: &str = "@@vibeflow-notice@@ ";

#[derive(serde::Deserialize)]
struct Notice {
    title: String,
    body: String,
    // The work is stopped until the user does something.
    urgent: bool,
}

// Shows it when the app is not in front: minimized, hidden or behind another window. When it is,
// its screens already say it. The icon in the Dock or in the taskbar calls for attention too.
fn notify(app: &AppHandle, notice: Notice) {
    let window = app.get_webview_window("main");
    if window
        .as_ref()
        .is_some_and(|window| window.is_focused().unwrap_or(false))
    {
        return;
    }
    let shown = app
        .notification()
        .builder()
        .title(notice.title)
        .body(notice.body)
        .show();
    if let Err(error) = shown {
        println!("[notification] could not be shown: {error}");
    }
    if let Some(window) = window {
        // "Critical" goes on until the app is opened.
        let kind = if notice.urgent {
            UserAttentionType::Critical
        } else {
            UserAttentionType::Informational
        };
        let _ = window.request_user_attention(Some(kind));
    }
}

// Keeping the child alive keeps its stdin open. The backend exits when stdin
// closes, which happens when this process ends, even if it crashes.
struct BackendProcess(#[allow(dead_code)] Mutex<CommandChild>);

// Runs in the window before the page does, so the frontend starts with the
// backend address and token. The check keeps them away from external pages.
fn init_script(backend: &Backend) -> serde_json::Result<String> {
    let json = serde_json::to_string(backend)?;
    Ok(format!(
        "if (['localhost', 'tauri.localhost', '127.0.0.1'].includes(location.hostname)) {{ window.__BACKEND__ = {json} }}"
    ))
}

// A new token on every launch, kept only in memory.
fn new_token() -> Result<String, getrandom::Error> {
    let mut bytes = [0u8; 32];
    getrandom::fill(&mut bytes)?;
    Ok(bytes.iter().map(|byte| format!("{byte:02x}")).collect())
}

// The window opens as a window, not fullscreen and not maximized: the size of tauri.conf.json
// (1280x820, room for the sidebar, a flow's board and the terminal dock), centered. On a screen
// too small for it (a 1366x768 laptop), it takes 90% of what the screen leaves free, never less
// than the minimum of tauri.conf.json. The user can still go fullscreen or maximize it.
fn fit_to_screen(window: &tauri::WebviewWindow) {
    let Ok(Some(monitor)) = window.current_monitor() else {
        return;
    };
    let scale = monitor.scale_factor();
    let free = monitor.work_area().size.to_logical::<f64>(scale);
    let Ok(current) = window.inner_size() else {
        return;
    };
    let current = current.to_logical::<f64>(scale);
    if current.width <= free.width * 0.9 && current.height <= free.height * 0.9 {
        let _ = window.center();
        return;
    }
    let size = tauri::LogicalSize::new(
        current.width.min(free.width * 0.9),
        current.height.min(free.height * 0.9),
    );
    let _ = window.set_size(size);
    let _ = window.center();
}

fn free_port() -> std::io::Result<u16> {
    Ok(TcpListener::bind("127.0.0.1:0")?.local_addr()?.port())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_shell::init())
        .setup(|app| {
            let token = new_token()?;
            let port = free_port()?;

            let mut command = app
                .shell()
                .sidecar("vibeflow-backend")?
                .env("VIBEFLOW_TOKEN", &token)
                .env("VIBEFLOW_PORT", port.to_string());
            if tauri::is_dev() {
                command = command.env("VIBEFLOW_DEV_ORIGIN", "http://127.0.0.1:5173");
            }
            let (mut events, child) = command.spawn()?;

            // Forward the backend logs to the terminal, and show the notifications that it asks.
            let handle = app.handle().clone();
            tauri::async_runtime::spawn(async move {
                while let Some(event) = events.recv().await {
                    match event {
                        CommandEvent::Stdout(line) | CommandEvent::Stderr(line) => {
                            let line = String::from_utf8_lossy(&line);
                            let notice = line
                                .strip_prefix(NOTICE)
                                .and_then(|json| serde_json::from_str(json).ok());
                            match notice {
                                Some(notice) => notify(&handle, notice),
                                None => println!("[backend] {}", line.trim_end()),
                            }
                        }
                        CommandEvent::Terminated(status) => {
                            println!("[backend] exited with code {:?}", status.code);
                        }
                        _ => {}
                    }
                }
            });

            app.manage(BackendProcess(Mutex::new(child)));

            // The window is created here ("create": false in tauri.conf.json)
            // because the script depends on this launch's port and token.
            let backend = Backend {
                url: format!("http://127.0.0.1:{port}"),
                token,
            };
            let window = WebviewWindowBuilder::from_config(app, &app.config().app.windows[0])?
                .initialization_script(init_script(&backend)?)
                .build()?;
            fit_to_screen(&window);
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running VibeFlow");
}
