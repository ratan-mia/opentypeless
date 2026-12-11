//! Silent Grammarly-style Improve triggered from the Improve hotkey.

use crate::app_detector::{types::TargetAppGuard, ContextDetectorHandle};
use crate::{output, pipeline, selection::SelectionError, shortcut_release, storage};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Mutex;
use tauri::{Emitter, Manager};

/// Settle delay after hotkey release so the focused app keeps the selection.
const IMPROVE_CAPTURE_SETTLE_MS: u64 = 60;
/// Max wait for physical keys to clear before selection capture.
const IMPROVE_MODIFIER_RELEASE_TIMEOUT_MS: u64 = 2_500;
/// Brief pause after restoring the editor so Cmd+V lands in the right field.
const IMPROVE_REPLACE_FOCUS_SETTLE_MS: u64 = 120;

static IMPROVE_IN_FLIGHT: AtomicBool = AtomicBool::new(false);
/// Services Improve should keep the main window hidden and only show the capsule.
static SERVICES_CAPSULE_ONLY: AtomicBool = AtomicBool::new(false);

/// Frontmost editor captured when Improve runs — Restore uses this on Replace.
#[derive(Default)]
pub struct ImproveReplaceTarget(Mutex<Option<TargetAppGuard>>);

impl ImproveReplaceTarget {
    pub fn store(&self, target: Option<TargetAppGuard>) {
        *self.0.lock().unwrap_or_else(|error| error.into_inner()) = target;
    }

    pub fn current(&self) -> Option<TargetAppGuard> {
        self.0
            .lock()
            .unwrap_or_else(|error| error.into_inner())
            .clone()
    }

    pub fn clear(&self) {
        self.store(None);
    }
}

#[derive(Debug, Clone, serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ImprovePreviewPayload {
    pub original: String,
    pub improved: String,
    pub suggestions: Vec<crate::commands::llm::ImproveSuggestion>,
    pub model: String,
}

#[derive(Debug, Clone, serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ImproveErrorPayload {
    pub message: String,
}

/// Capture the current selection, improve it with `llm_improve_model`, and emit a preview.
pub async fn improve_selection_from_hotkey(handle: tauri::AppHandle) {
    if IMPROVE_IN_FLIGHT
        .compare_exchange(false, true, Ordering::SeqCst, Ordering::SeqCst)
        .is_err()
    {
        tracing::debug!("Ignoring duplicate Improve hotkey while a run is in flight");
        return;
    }

    clear_services_capsule_only_with_handle(&handle);
    let result = improve_selection_from_hotkey_inner(handle).await;
    IMPROVE_IN_FLIGHT.store(false, Ordering::SeqCst);
    result
}

/// Improve text already provided (e.g. macOS Services pasteboard), without Cmd+C capture.
pub async fn improve_from_provided_text(handle: tauri::AppHandle, text: String) {
    if IMPROVE_IN_FLIGHT
        .compare_exchange(false, true, Ordering::SeqCst, Ordering::SeqCst)
        .is_err()
    {
        tracing::debug!("Ignoring Services Improve while a run is in flight");
        return;
    }

    begin_services_capsule_only(&handle);
    run_improve_with_text(handle, text).await;
    IMPROVE_IN_FLIGHT.store(false, Ordering::SeqCst);
}

/// Called from macOS Services before the async Improve task starts.
pub fn begin_services_capsule_only(handle: &tauri::AppHandle) {
    SERVICES_CAPSULE_ONLY.store(true, Ordering::SeqCst);
    crate::floating_overlay::show_capsule_only(handle);
}

pub fn clear_services_capsule_only() {
    SERVICES_CAPSULE_ONLY.store(false, Ordering::SeqCst);
}

pub fn clear_services_capsule_only_with_handle(handle: &tauri::AppHandle) {
    clear_services_capsule_only();
    crate::floating_overlay::restore_regular_activation(handle);
}

pub fn services_capsule_only_active() -> bool {
    SERVICES_CAPSULE_ONLY.load(Ordering::SeqCst)
}

/// If Services Improve is active, keep the main window from coming forward.
pub fn suppress_main_for_services_improve(handle: &tauri::AppHandle) -> bool {
    if !services_capsule_only_active() {
        return false;
    }
    crate::floating_overlay::show_capsule_only(handle);
    true
}

async fn improve_selection_from_hotkey_inner(handle: tauri::AppHandle) {
    wait_for_improve_capture_ready().await;

    // Remember the editor before any capsule UI / focus change.
    remember_improve_target(&handle);

    // Capture before any capsule UI — showing "Improving…" can steal focus and
    // make macOS AX / clipboard selection read fail against our own windows.
    // Use a worker thread (not the AppKit main thread): posting Cmd+C via
    // CGEvent from the main thread can deadlock with the hotkey event tap.
    let captured = match capture_selection_for_improve().await {
        Ok(Some(text)) if !text.trim().is_empty() => text,
        Ok(_) => {
            emit_improve_error(
                &handle,
                "Select some text first, then press Improve.".to_string(),
            );
            return;
        }
        Err(message) => {
            emit_improve_error(&handle, message);
            return;
        }
    };

    run_improve_with_text(handle, captured).await;
}

async fn run_improve_with_text(handle: tauri::AppHandle, text: String) {
    let trimmed = text.trim();
    if trimmed.is_empty() {
        emit_improve_error(
            &handle,
            "Select some text first, then press Improve.".to_string(),
        );
        return;
    }

    let _ = handle.emit("improve:started", ());
    crate::floating_overlay::pin_capsule_overlay(&handle);
    match crate::commands::llm::improve_text_inner(Some(text), &handle).await {
        Ok(result) => {
            crate::floating_overlay::pin_capsule_overlay(&handle);
            let _ = handle.emit(
                "improve:preview",
                ImprovePreviewPayload {
                    original: result.original,
                    improved: result.improved,
                    suggestions: result.suggestions,
                    model: result.model,
                },
            );
        }
        Err(message) => {
            emit_improve_error(&handle, message);
        }
    }
}

/// Capture the frontmost non-self editor for Replace after Improve.
pub fn remember_improve_target(handle: &tauri::AppHandle) {
    let own_pid = std::process::id();
    let target = crate::app_detector::platform::default_source()
        .target_identity()
        .filter(|identity| identity.process_id.is_some_and(|pid| pid != own_pid));
    if let Some(store) = handle.try_state::<ImproveReplaceTarget>() {
        store.store(target);
    }
}

async fn wait_for_improve_capture_ready() {
    let release = shortcut_release::wait_for_release(
        || {
            shortcut_release::all_keys_released()
                .map(|released| !released)
                .or_else(|_| shortcut_release::native_key_pressed())
        },
        || true,
        std::time::Duration::from_millis(IMPROVE_MODIFIER_RELEASE_TIMEOUT_MS),
    )
    .await;
    if let Err(error) = release {
        tracing::debug!(%error, "Improve capture proceeding without confirmed key release");
    }
    tokio::time::sleep(std::time::Duration::from_millis(IMPROVE_CAPTURE_SETTLE_MS)).await;
}

async fn capture_selection_for_improve() -> Result<Option<String>, String> {
    let capture = tokio::task::spawn_blocking(crate::selection::capture_selected_text_for_improve);
    match tokio::time::timeout(std::time::Duration::from_secs(3), capture).await {
        Ok(Ok(Ok(text))) => Ok(text),
        Ok(Ok(Err(error))) => Err(friendly_selection_error(error)),
        Ok(Err(join_error)) => Err(format!("Could not read the selected text ({join_error}).")),
        Err(_) => Err("Could not read the selected text (timed out).".to_string()),
    }
}

fn friendly_selection_error(error: SelectionError) -> String {
    match error {
        SelectionError::BackupUnavailable
        | SelectionError::CopyFailed
        | SelectionError::ReadFailed
        | SelectionError::SelectionUnconfirmed
        | SelectionError::ClipboardChanged
        | SelectionError::MarkerFailed
        | SelectionError::RestoreFailed => {
            "Could not read the selected text. Keep it highlighted in the other app, then press Improve again.".to_string()
        }
        SelectionError::Cancelled => {
            "Could not read the selected text (capture cancelled).".to_string()
        }
    }
}

fn emit_improve_error(handle: &tauri::AppHandle, message: String) {
    tracing::warn!("Improve selection failed: {message}");
    let _ = handle.emit("improve:error", ImproveErrorPayload { message });
}

async fn restore_improve_editor(handle: &tauri::AppHandle) -> bool {
    let Some(target) = handle
        .try_state::<ImproveReplaceTarget>()
        .and_then(|store| store.current())
    else {
        tracing::debug!("Improve Replace has no stored editor target");
        return false;
    };
    let Some(detector) = handle.try_state::<ContextDetectorHandle>() else {
        return false;
    };
    let detector = detector.inner().clone();
    let (sender, receiver) = tokio::sync::oneshot::channel();
    if handle
        .run_on_main_thread(move || {
            let restored = detector.restore_after_capsule_click(&target);
            let _ = sender.send(restored);
        })
        .is_err()
    {
        return false;
    }
    let restored = tokio::time::timeout(std::time::Duration::from_secs(2), receiver)
        .await
        .ok()
        .and_then(Result::ok)
        .unwrap_or(false);
    tracing::debug!(restored, "Improve Replace restored editor focus");
    if restored {
        tokio::time::sleep(std::time::Duration::from_millis(IMPROVE_REPLACE_FOCUS_SETTLE_MS))
            .await;
    }
    restored
}

#[cfg(test)]
mod tests {
    #[test]
    fn improve_module_documents_capture_before_ui() {
        let source = include_str!("improve.rs");
        let hotkey_inner = source
            .find("async fn improve_selection_from_hotkey_inner")
            .expect("hotkey path");
        let capture = source[hotkey_inner..]
            .find("capture_selection_for_improve()")
            .expect("hotkey path captures selection")
            + hotkey_inner;
        let run = source[hotkey_inner..]
            .find("run_improve_with_text(handle, captured)")
            .expect("hotkey path runs improve after capture")
            + hotkey_inner;
        assert!(
            capture < run,
            "selection must be captured before the Improving UI can steal focus"
        );
        assert!(
            source.contains("spawn_blocking"),
            "Cmd+C capture must not run on the AppKit main thread"
        );
        assert!(
            source.contains("improve_from_provided_text"),
            "Services path must improve provided pasteboard text"
        );
    }

    #[test]
    fn improve_waits_for_modifier_release_before_capture() {
        let source = include_str!("improve.rs");
        assert!(
            source.contains("wait_for_improve_capture_ready"),
            "hotkey path must wait for modifiers before Cmd+C capture"
        );
        let wait = source
            .find("wait_for_improve_capture_ready")
            .expect("wait helper");
        let capture = source
            .find("capture_selection_for_improve()")
            .expect("capture call");
        assert!(wait < capture, "must wait for key release before capture");
    }

    #[test]
    fn improve_replace_restores_editor_before_paste() {
        let source = include_str!("improve.rs");
        let restore = source
            .find("restore_improve_editor")
            .expect("replace restores editor");
        let paste = source
            .find("output_with_strategy")
            .expect("replace pastes");
        assert!(restore < paste, "must restore focus before Cmd+V");
        assert!(
            source.contains("InsertStatus::Inserted =>"),
            "Replace success path requires a real insert"
        );
        assert!(
            source.contains("CopiedFallback => Err"),
            "Replace must not treat clipboard-only fallback as success"
        );
    }
}

pub async fn apply_improved_text_inner(
    handle: &tauri::AppHandle,
    text: &str,
) -> Result<(), String> {
    let improved = text.trim();
    if improved.is_empty() {
        return Err("Nothing to apply.".to_string());
    }

    let restored = restore_improve_editor(handle).await;
    if !restored {
        tracing::warn!("Improve Replace could not restore the original editor; attempting paste anyway");
    }

    let config = handle
        .state::<storage::ConfigManager>()
        .load()
        .await
        .map_err(|error| error.to_string())?;

    let requested = output::InsertionStrategy::from_config_value("clipboardPaste");
    let (strategy, _) =
        pipeline::effective_strategy_for_accessibility(requested, pipeline::is_accessibility_trusted());
    let result = output::output_with_strategy(
        handle,
        improved,
        strategy,
        output::clipboard::ClipboardOutputOptions {
            restore_after_paste: config.restore_clipboard_after_paste,
            paste_shortcut: output::clipboard::PasteShortcut::from_config_value(
                &config.paste_shortcut,
            ),
            auto_paste: true,
        },
        output::windows_sendinput::WindowsSendInputOptions {
            newline_mode: output::windows_sendinput::WindowsSendInputNewlineMode::from_config_value(
                &config.windows_sendinput_newline_mode,
            ),
        },
    )
    .await
    .map_err(|error| error.to_string())?;

    match result.insert_result.status {
        output::InsertStatus::Inserted => {
            if let Some(store) = handle.try_state::<ImproveReplaceTarget>() {
                store.clear();
            }
            clear_services_capsule_only_with_handle(handle);
            Ok(())
        }
        output::InsertStatus::CopiedFallback => Err(
            "Could not paste into the editor. The improved text is on the clipboard — click the field and press Cmd+V."
                .to_string(),
        ),
        _ => Err("Could not insert the improved text.".to_string()),
    }
}
