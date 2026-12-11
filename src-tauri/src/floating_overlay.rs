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
    let _ = window.show();
    #[cfg(target_os = "macos")]
    {
        // AppKit window-level changes must run on the main thread or they SIGTRAP.
        let window = window.clone();
        let _ = handle.run_on_main_thread(move || {
            elevate_macos_overlay(&window);
            order_front_macos_overlay(&window);
        });
    }
}

/// Hide the main (and Ask) windows and keep only the capsule Improve UI visible.
/// Used when macOS Services activates the app — we do not want the full app chrome.
pub fn show_capsule_only<R: Runtime>(handle: &tauri::AppHandle<R>) {
    #[cfg(target_os = "macos")]
    {
        // Accessory stops Services activation from treating us like a normal
        // document app that brings every window (including main) forward.
        let _ = handle.set_activation_policy(tauri::ActivationPolicy::Accessory);
    }

    hide_chrome_windows(handle);
    pin_capsule_overlay(handle);

    // AppKit may re-order windows during activation; re-assert a few times.
    #[cfg(target_os = "macos")]
    {
        let handle = handle.clone();
        tauri::async_runtime::spawn(async move {
            for delay_ms in [16_u64, 50, 120, 300, 700] {
                tokio::time::sleep(std::time::Duration::from_millis(delay_ms)).await;
                if !crate::improve::services_capsule_only_active() {
                    return;
                }
                hide_chrome_windows(&handle);
                pin_capsule_overlay(&handle);
            }
        });
    }
}

/// Restore normal activation policy after Services Improve ends (tray / Replace / etc.).
pub fn restore_regular_activation(handle: &tauri::AppHandle) {
    #[cfg(target_os = "macos")]
    {
        let show_in_dock = handle
            .try_state::<crate::storage::ConfigManager>()
            .and_then(|manager| manager.cached_input_config().ok())
            .map(|config| config.show_in_dock)
            .unwrap_or(true);
        let policy = if show_in_dock {
            tauri::ActivationPolicy::Regular
        } else {
            tauri::ActivationPolicy::Accessory
        };
        let _ = handle.set_activation_policy(policy);
        crate::apply_dock_visibility(handle, show_in_dock);
    }
    #[cfg(not(target_os = "macos"))]
    let _ = handle;
}

fn hide_chrome_windows<R: Runtime>(handle: &tauri::AppHandle<R>) {
    for label in ["main", "ask"] {
        if let Some(window) = handle.get_webview_window(label) {
            let _ = window.hide();
            #[cfg(target_os = "macos")]
            {
                let window = window.clone();
                let _ = handle.run_on_main_thread(move || {
                    order_out_macos_window(&window);
                });
            }
        }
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

#[cfg(target_os = "macos")]
fn order_front_macos_overlay<R: Runtime>(window: &tauri::WebviewWindow<R>) {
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
        // Show the capsule without making the whole app the focused desktop app.
        let _: () = msg_send![ns_window, orderFrontRegardless];
    });
}

#[cfg(target_os = "macos")]
fn order_out_macos_window<R: Runtime>(window: &tauri::WebviewWindow<R>) {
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
        let nil: *mut AnyObject = std::ptr::null_mut();
        let _: () = msg_send![ns_window, orderOut: nil];
        let _: () = msg_send![ns_window, setIsVisible: false];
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
        assert!(
            source.contains("show_capsule_only"),
            "Services Improve must be able to hide main and keep capsule only"
        );
        assert!(
            source.contains("ActivationPolicy::Accessory"),
            "Services Improve must drop Regular activation so main stays hidden"
        );
        assert!(source.contains("orderOut"));
    }
}
