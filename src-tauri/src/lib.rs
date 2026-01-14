use tauri::Manager;
use tauri_plugin_decorum::WebviewWindowExt; // ← Импортируем extension trait

#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_decorum::init()) // ← Инициализируем плагин
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            if let Some(window) = app.get_webview_window("main") {
                // Создаём кастомный заголовок с traffic lights
                window.create_overlay_titlebar().unwrap();

                // Настройки для macOS
                #[cfg(target_os = "macos")]
                {
                    // Устанавливаем отступы для traffic lights (опционально)
                    window.set_traffic_lights_inset(12.0, 16.0).unwrap();

                    // Делаем окно прозрачным
                    window.make_transparent().unwrap();
                }
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
