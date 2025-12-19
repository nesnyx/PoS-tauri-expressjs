use std::process::{Command, Stdio, Child};
use tauri::{RunEvent, WindowEvent};
use std::sync::{Arc, Mutex};
use std::io::{BufReader, BufRead};
use std::thread;
use tauri::Manager;
use dirs;

#[cfg(target_os = "windows")]
use std::os::windows::process::CommandExt;

type NodeChild = Arc<Mutex<Option<Child>>>;

#[tauri::command]
async fn save_file(content: String, filename: String) -> Result<String, String> {
    let downloads_dir = dirs::download_dir()
        .ok_or_else(|| "Tidak dapat mengakses folder Downloads".to_string())?;

    let file_path = downloads_dir.join(filename);
    std::fs::write(&file_path, content)
        .map_err(|e| format!("Gagal menyimpan file: {}", e))?;

    Ok(file_path.to_string_lossy().into_owned())
}

fn main() {
    let child_process: NodeChild = Arc::new(Mutex::new(None));
    let child_process_clone = child_process.clone();

    tauri::Builder::default()
        .setup(move |app| {
            let mut command = Command::new("node");
            command.arg("backend/server.js");
            command.current_dir(".."); 
            
            #[cfg(target_os = "windows")]
            {
                const CREATE_NO_WINDOW: u32 = 0x08000000;
                command.creation_flags(CREATE_NO_WINDOW);
            }

            let mut child = match command
                .stdout(Stdio::piped())
                .stderr(Stdio::piped())
                .spawn()
            {
                Ok(c) => c,
                Err(e) => {
                    eprintln!("❌ GAGAL SPAWN NODE: {:?}", e);
                    return Err(Box::new(e) as Box<dyn std::error::Error>);
                }
            };

            let stdout = child.stdout.take().expect("Failed to capture stdout");
            let stderr = child.stderr.take().expect("Failed to capture stderr");
            
            thread::spawn(move || {
                for line in BufReader::new(stdout).lines() {
                    if let Ok(l) = line { println!("▶️ NODE LOG: {}", l); } else { break; }
                }
            });

            thread::spawn(move || {
                for line in BufReader::new(stderr).lines() {
                    if let Ok(l) = line { eprintln!("🔥 NODE ERROR: {}", l); } else { break; }
                }
            });
            
            println!("✅ Node Server Attempted to Start!");
            *child_process_clone.lock().unwrap() = Some(child);

            let child_process_on_close = child_process_clone.clone();
            if let Some(window) = app.get_webview_window("main") {
                window.on_window_event(move |event| {
                    if let WindowEvent::Destroyed = event {
                        if let Ok(mut guard) = child_process_on_close.lock() {
                            if let Some(mut child) = guard.take() {
                                match child.kill() {
                                    Ok(()) => println!("🛑 [WINDOW CLOSE] Node Server Killed."),
                                    Err(e) => eprintln!("⚠️ [WINDOW CLOSE] Gagal mematikan Node Server: {:?}", e),
                                }
                            }
                        }
                    }
                });
            }

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![save_file])
        .build(tauri::generate_context!())
        .expect("error while building tauri application")
        .run(move |_app_handle, event| {
            if let RunEvent::Exit = event {
                if let Ok(mut guard) = child_process.lock() {
                    if let Some(mut child) = guard.take() {
                        match child.kill() {
                            Ok(()) => println!("🛑 [FALLBACK] Node Server Killed."),
                            Err(e) => eprintln!("⚠️ [FALLBACK] Gagal mematikan Node Server: {:?}", e),
                        }
                    }
                }
            }
        });
}