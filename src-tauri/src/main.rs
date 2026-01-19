// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod key_crypto;
// mod storage;

fn main() {
    diam_desktop_lib::run()
}
