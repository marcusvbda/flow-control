use std::net::TcpListener;
use std::sync::Mutex;

use tauri::{Manager, WebviewWindowBuilder};
use tauri_plugin_shell::{
    process::{CommandChild, CommandEvent},
    ShellExt,
};

#[derive(serde::Serialize)]
struct Backend {
    url: String,
    token: String,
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

fn free_port() -> std::io::Result<u16> {
    Ok(TcpListener::bind("127.0.0.1:0")?.local_addr()?.port())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .setup(|app| {
            let token = new_token()?;
            let port = free_port()?;

            let mut command = app
                .shell()
                .sidecar("flowcontrol-backend")?
                .env("FLOWCONTROL_TOKEN", &token)
                .env("FLOWCONTROL_PORT", port.to_string());
            if tauri::is_dev() {
                command = command.env("FLOWCONTROL_DEV_ORIGIN", "http://127.0.0.1:5173");
            }
            let (mut events, child) = command.spawn()?;

            // Forward the backend logs to the terminal.
            tauri::async_runtime::spawn(async move {
                while let Some(event) = events.recv().await {
                    match event {
                        CommandEvent::Stdout(line) | CommandEvent::Stderr(line) => {
                            println!("[backend] {}", String::from_utf8_lossy(&line).trim_end());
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
            WebviewWindowBuilder::from_config(app, &app.config().app.windows[0])?
                .initialization_script(init_script(&backend)?)
                // The built app fills the screen (maximized, not fullscreen). `tauri dev` keeps
                // the size of tauri.conf.json.
                .maximized(!tauri::is_dev())
                .build()?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running FlowControl");
}
