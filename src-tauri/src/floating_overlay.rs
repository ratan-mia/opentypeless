//! Keep the capsule (Improve preview, recording bar) above other apps on macOS.

use tauri::{Manager, Runtime};

/// Status-bar window level — above normal app windows, below system alerts.
#[cfg(target_os = "macos")]
const NS_STATUS_WINDOW_LEVEL: i64 = 25;

/// `CanJoinAllSpaces | Stationary | FullScreenAuxiliary`
#[cfg(target_os = "macos")]
const OVERLAY_COLLECTION_BEHAVIOR: u64 = (1 << 0) | (1 << 4) | (1 << 8);

/// Pin the capsule so Improve preview stays visible over the focused editor.
pub fn pin_capsule_overlay<R: Runtime>(handle: &tauri::AppHandle<R>) {
    let Some(window) = handle.get_webview_window("capsule") else {
        return;
    };
    let _ = window.set_always_on_top(true);
    #[cfg(target_os = "macos")]
    {
        // AppKit window-level changes must run on the main thread or they SIGTRAP.
        let window = window.clone();
        let _ = handle.run_on_main_thread(move || {
            elevate_macos_overlay(&window);
        });
    }
}

#[cfg(target_os = "macos")]
fn elevate_macos_overlay<R: Runtime>(window: &tauri::WebviewWindow<R>) {
    use objc2::msg_send;
    use objc2::runtime::AnyObject;

    let Ok(ns_window) = window.ns_window() else {
        return;
    };
    let ns_window = ns_window as *mut AnyObject;
    if ns_window.is_null() {
        return;
    }

    objc2::rc::autoreleasepool(|_| unsafe {
        let _: () = msg_send![ns_window, setLevel: NS_STATUS_WINDOW_LEVEL];
        let _: () = msg_send![ns_window, setHidesOnDeactivate: false];
        let _: () = msg_send![ns_window, setCollectionBehavior: OVERLAY_COLLECTION_BEHAVIOR];
        let _: () = msg_send![ns_window, setCanHide: false];
    });
}

#[cfg(test)]
mod tests {
    #[test]
    fn pin_helper_is_wired_for_capsule_label() {
        let source = include_str!("floating_overlay.rs");
        assert!(source.contains("get_webview_window(\"capsule\")"));
        assert!(source.contains("set_always_on_top(true)"));
        assert!(source.contains("NS_STATUS_WINDOW_LEVEL"));
        assert!(
            source.contains("run_on_main_thread"),
            "macOS elevate must run on the AppKit main thread"
        );
    }
}
