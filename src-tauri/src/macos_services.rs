//! macOS Services menu integration (right-click → Services → Improve with Next Borno).

use std::sync::{Mutex, OnceLock};

use tauri::AppHandle;

static APP_HANDLE: OnceLock<Mutex<Option<AppHandle>>> = OnceLock::new();

fn app_slot() -> &'static Mutex<Option<AppHandle>> {
    APP_HANDLE.get_or_init(|| Mutex::new(None))
}

/// Register the Services provider so Improve appears under the system Services menu
/// when text is selected in other apps.
pub fn install(handle: &AppHandle) {
    *app_slot().lock().unwrap_or_else(|error| error.into_inner()) = Some(handle.clone());
    install_provider();
}

fn take_handle() -> Option<AppHandle> {
    app_slot()
        .lock()
        .unwrap_or_else(|error| error.into_inner())
        .clone()
}

fn pasteboard_string(pboard: *mut objc2::runtime::AnyObject) -> Option<String> {
    use objc2::msg_send;
    use objc2::runtime::{AnyClass, AnyObject};
    use std::ffi::CStr;

    if pboard.is_null() {
        return None;
    }
    objc2::rc::autoreleasepool(|_| unsafe {
        let Some(string_class) = AnyClass::get("NSString") else {
            return None;
        };
        let Ok(type_name) = std::ffi::CString::new("public.utf8-plain-text") else {
            return None;
        };
        let modern_type: *mut AnyObject =
            msg_send![string_class, stringWithUTF8String: type_name.as_ptr()];
        let mut text: *mut AnyObject = msg_send![pboard, stringForType: modern_type];
        if text.is_null() {
            let Ok(legacy) = std::ffi::CString::new("NSStringPboardType") else {
                return None;
            };
            let legacy_type: *mut AnyObject =
                msg_send![string_class, stringWithUTF8String: legacy.as_ptr()];
            text = msg_send![pboard, stringForType: legacy_type];
        }
        if text.is_null() {
            return None;
        }
        let bytes: *const std::os::raw::c_char = msg_send![text, UTF8String];
        if bytes.is_null() {
            return None;
        }
        CStr::from_ptr(bytes).to_str().ok().map(str::to_string)
    })
}

fn handle_improve_selection(pboard: *mut objc2::runtime::AnyObject) {
    let Some(handle) = take_handle() else {
        tracing::warn!("macOS Services Improve invoked before app handle was ready");
        return;
    };
    // Prefer the calling editor while Services may still leave it frontmost.
    crate::improve::remember_improve_target(&handle);

    let Some(text) = pasteboard_string(pboard) else {
        tracing::debug!("macOS Services Improve received empty pasteboard text");
        return;
    };
    if text.trim().is_empty() {
        return;
    }
    tauri::async_runtime::spawn(async move {
        crate::improve::improve_from_provided_text(handle, text).await;
    });
}

fn install_provider() {
    use objc2::declare::ClassBuilder;
    use objc2::runtime::{AnyClass, AnyObject, Sel};
    use objc2::{msg_send, sel};

    // Method: - (void)improveSelection:(NSPasteboard *)pboard
    //                  userData:(NSString *)userData
    //                     error:(NSString **)error
    extern "C" fn improve_selection(
        _this: &AnyObject,
        _cmd: Sel,
        pboard: *mut AnyObject,
        _user_data: *mut AnyObject,
        _error: *mut *mut AnyObject,
    ) {
        handle_improve_selection(pboard);
    }

    let class = match AnyClass::get("NBImproveServicesProvider") {
        Some(existing) => existing,
        None => {
            let Some(superclass) = AnyClass::get("NSObject") else {
                tracing::warn!("NSObject unavailable; macOS Services Improve not registered");
                return;
            };
            match ClassBuilder::new("NBImproveServicesProvider", superclass) {
                Some(mut builder) => {
                    unsafe {
                        builder.add_method(
                            sel!(improveSelection:userData:error:),
                            improve_selection as extern "C" fn(_, _, _, _, _),
                        );
                    }
                    builder.register()
                }
                None => match AnyClass::get("NBImproveServicesProvider") {
                    Some(race) => race,
                    None => return,
                },
            }
        }
    };

    let provider: *mut AnyObject = unsafe { msg_send![class, new] };
    if provider.is_null() {
        tracing::warn!("Could not create macOS Services provider");
        return;
    }

    let Some(app_class) = AnyClass::get("NSApplication") else {
        return;
    };
    let app: *mut AnyObject = unsafe { msg_send![app_class, sharedApplication] };
    if app.is_null() {
        return;
    }
    let _: () = unsafe { msg_send![app, setServicesProvider: provider] };

    #[link(name = "AppKit", kind = "framework")]
    extern "C" {
        fn NSUpdateDynamicServices();
    }
    unsafe { NSUpdateDynamicServices() };
    tracing::info!("Registered macOS Services provider for Improve");
}

#[cfg(test)]
mod tests {
    #[test]
    fn services_module_registers_improve_selector() {
        let source = include_str!("macos_services.rs");
        assert!(source.contains("improveSelection:userData:error:"));
        assert!(source.contains("setServicesProvider"));
        assert!(source.contains("improve_from_provided_text"));
        assert!(source.contains("NSUpdateDynamicServices"));
    }
}
