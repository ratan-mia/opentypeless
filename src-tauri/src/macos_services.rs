//! macOS Services menu integration (right-click → Services → Improve with Next Borno).
//!
//! Launch Services only advertises NSServices from a real `.app` Info.plist. Dev binaries
//! without a registered bundle will not show in other apps' Services menus.

use std::sync::{Mutex, OnceLock};

use tauri::AppHandle;

static APP_HANDLE: OnceLock<Mutex<Option<AppHandle>>> = OnceLock::new();

/// Raw ObjC pointer kept for process lifetime. NSApplication does not retain the provider.
struct ServicesProviderPtr(#[allow(dead_code)] *mut objc2::runtime::AnyObject);
// SAFETY: written once on the main thread at install, then only read as an opaque keep-alive.
unsafe impl Send for ServicesProviderPtr {}
unsafe impl Sync for ServicesProviderPtr {}

static SERVICES_PROVIDER: OnceLock<ServicesProviderPtr> = OnceLock::new();

fn app_slot() -> &'static Mutex<Option<AppHandle>> {
    APP_HANDLE.get_or_init(|| Mutex::new(None))
}

/// Register the Services provider so Improve appears under the system Services menu
/// when text is selected in other apps.
pub fn install(handle: &AppHandle) {
    *app_slot().lock().unwrap_or_else(|error| error.into_inner()) = Some(handle.clone());
    install_provider();
    // Refresh again shortly after launch — pbs often needs a beat after LSRegisterURL.
    let delayed = handle.clone();
    tauri::async_runtime::spawn(async move {
        tokio::time::sleep(std::time::Duration::from_millis(800)).await;
        let _ = delayed;
        refresh_services();
    });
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
        for type_name in [
            "public.utf8-plain-text",
            "NSPasteboardTypeString",
            "NSStringPboardType",
        ] {
            let Ok(c_name) = std::ffi::CString::new(type_name) else {
                continue;
            };
            let pb_type: *mut AnyObject =
                msg_send![string_class, stringWithUTF8String: c_name.as_ptr()];
            let text: *mut AnyObject = msg_send![pboard, stringForType: pb_type];
            if text.is_null() {
                continue;
            }
            let bytes: *const std::os::raw::c_char = msg_send![text, UTF8String];
            if bytes.is_null() {
                continue;
            }
            if let Ok(value) = CStr::from_ptr(bytes).to_str() {
                return Some(value.to_string());
            }
        }
        None
    })
}

fn handle_improve_selection(pboard: *mut objc2::runtime::AnyObject) {
    let Some(handle) = take_handle() else {
        tracing::warn!("macOS Services Improve invoked before app handle was ready");
        return;
    };
    // Prefer the calling editor while Services may still leave it frontmost.
    crate::improve::remember_improve_target(&handle);
    // First: drop Regular activation so AppKit does not surface the main window.
    crate::improve::begin_services_capsule_only(&handle);

    let Some(text) = pasteboard_string(pboard) else {
        tracing::debug!("macOS Services Improve received empty pasteboard text");
        crate::improve::clear_services_capsule_only_with_handle(&handle);
        return;
    };
    if text.trim().is_empty() {
        crate::improve::clear_services_capsule_only_with_handle(&handle);
        return;
    }
    tauri::async_runtime::spawn(async move {
        crate::improve::improve_from_provided_text(handle, text).await;
    });
}

fn on_app_did_become_active() {
    let Some(handle) = take_handle() else {
        return;
    };
    let _ = crate::improve::suppress_main_for_services_improve(&handle);
}

fn register_bundle_with_launch_services() {
    use objc2::msg_send;
    use objc2::runtime::{AnyClass, AnyObject, Bool};

    #[link(name = "CoreServices", kind = "framework")]
    extern "C" {
        fn LSRegisterURL(url: *mut AnyObject, update: Bool) -> i32;
    }

    objc2::rc::autoreleasepool(|_| unsafe {
        let Some(bundle_class) = AnyClass::get("NSBundle") else {
            return;
        };
        let bundle: *mut AnyObject = msg_send![bundle_class, mainBundle];
        if bundle.is_null() {
            return;
        }
        let url: *mut AnyObject = msg_send![bundle, bundleURL];
        if url.is_null() {
            return;
        }
        let status = LSRegisterURL(url, Bool::YES);
        if status != 0 {
            tracing::debug!(status, "LSRegisterURL for Services returned non-zero");
        }
    });
}

fn refresh_services() {
    #[link(name = "AppKit", kind = "framework")]
    extern "C" {
        fn NSUpdateDynamicServices();
    }
    register_bundle_with_launch_services();
    unsafe { NSUpdateDynamicServices() };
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

    extern "C" fn app_did_become_active(
        _this: &AnyObject,
        _cmd: Sel,
        _notification: *mut AnyObject,
    ) {
        on_app_did_become_active();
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
                        builder.add_method(
                            sel!(appDidBecomeActive:),
                            app_did_become_active as extern "C" fn(_, _, _),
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
    // Keep a process-lifetime retain; NSApplication historically does not own the provider.
    let _: *mut AnyObject = unsafe { msg_send![provider, retain] };
    let _ = SERVICES_PROVIDER.set(ServicesProviderPtr(provider));

    let Some(app_class) = AnyClass::get("NSApplication") else {
        return;
    };
    let app: *mut AnyObject = unsafe { msg_send![app_class, sharedApplication] };
    if app.is_null() {
        return;
    }
    let _: () = unsafe { msg_send![app, setServicesProvider: provider] };

    // Re-hide main whenever Services activation brings the app forward.
    objc2::rc::autoreleasepool(|_| unsafe {
        let Some(center_class) = AnyClass::get("NSNotificationCenter") else {
            return;
        };
        let Some(string_class) = AnyClass::get("NSString") else {
            return;
        };
        let center: *mut AnyObject = msg_send![center_class, defaultCenter];
        if center.is_null() {
            return;
        }
        let Ok(name) = std::ffi::CString::new("NSApplicationDidBecomeActiveNotification") else {
            return;
        };
        let name_obj: *mut AnyObject =
            msg_send![string_class, stringWithUTF8String: name.as_ptr()];
        let nil: *mut AnyObject = std::ptr::null_mut();
        let _: () = msg_send![
            center,
            addObserver: provider
            selector: sel!(appDidBecomeActive:)
            name: name_obj
            object: nil
        ];
    });

    refresh_services();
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
        assert!(source.contains("LSRegisterURL"));
        assert!(source.contains("SERVICES_PROVIDER"));
    }
}
