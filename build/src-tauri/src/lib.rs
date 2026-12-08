use std::net::TcpListener;
use std::sync::Mutex;

use tauri::{Manager, State};
use tauri_plugin_shell::{
    process::{CommandChild, CommandEvent},
    ShellExt,
};

#[derive(Clone, serde::Serialize)]
struct Backend {
    url: String,
    token: String,
}

// Keeping the child alive keeps its stdin open. The backend exits when stdin
// closes, which happens when this process ends, even if it crashes.
struct BackendProcess(#[allow(dead_code)] Mutex<CommandChild>);

#[tauri::command]
fn backend_config(backend: State<'_, Backend>) -> Backend {
    backend.inner().clone()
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
        .invoke_handler(tauri::generate_handler![backend_config])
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
            app.manage(Backend {
                url: format!("http://127.0.0.1:{port}"),
                token,
            });
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running FlowControl");
}
