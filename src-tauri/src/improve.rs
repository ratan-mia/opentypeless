//! Silent Grammarly-style Improve triggered from the Improve hotkey.

use crate::{output, pipeline, storage};
use tauri::{Emitter, Manager};

#[derive(Debug, Clone, serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ImprovePreviewPayload {
    pub original: String,
    pub improved: String,
    pub model: String,
}

#[derive(Debug, Clone, serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ImproveErrorPayload {
    pub message: String,
}

/// Capture the current selection, improve it with `llm_improve_model`, and emit a preview.
pub async fn improve_selection_from_hotkey(handle: tauri::AppHandle) {
    let _ = handle.emit("improve:started", ());
    match crate::commands::llm::improve_text_inner(None, &handle).await {
        Ok(result) => {
            let _ = handle.emit(
                "improve:preview",
                ImprovePreviewPayload {
                    original: result.original,
                    improved: result.improved,
                    model: result.model,
                },
            );
        }
        Err(message) => {
            tracing::warn!("Improve selection failed: {message}");
            let _ = handle.emit("improve:error", ImproveErrorPayload { message });
        }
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
        output::InsertStatus::Inserted | output::InsertStatus::CopiedFallback => Ok(()),
        _ => Err("Could not insert the improved text.".to_string()),
    }
}
