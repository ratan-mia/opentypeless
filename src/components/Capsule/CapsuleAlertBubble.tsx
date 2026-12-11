import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { AlertTriangle, Check, GripVertical, Info, Sparkles, X } from 'lucide-react'
import { useReducedMotion } from 'framer-motion'
import { writeText } from '@tauri-apps/plugin-clipboard-manager'
import { safeAlertWord, useCapsuleAlertStore } from '../../stores/capsuleAlertStore'
import {
  abortAskDictation,
  abortRecording,
  applyImprovedText,
  improveText,
  recoverUnfinishedTake,
  removeDictionaryEntry,
} from '../../lib/tauri'
import { capsuleErrorKeyFromPayload } from '../../lib/capsuleError'
import { historyRetryErrorKey } from '../../lib/historyRetryError'
import { useVoiceHotkeys } from '../../lib/hotkeyLabels'
import { Keycaps } from '../shared/Keycaps'
import { BrandMark } from '../MainLayout/BrandMark'
import { useAppStore } from '../../stores/appStore'
import { emit } from '@tauri-apps/api/event'
import { invoke } from '@tauri-apps/api/core'
import { AskModeHint } from './AskModeHint'
import { TranslateTargetChip } from './TranslateTargetChip'
import { openCapsuleSettings } from '../../lib/capsuleNavigation'
import { textPreview } from '../../lib/textPreview'

export function CapsuleAlertBubble() {
  const { t } = useTranslation()
  const alert = useCapsuleAlertStore((s) => s.alert)
  const dismiss = useCapsuleAlertStore((s) => s.dismiss)
  const keys = useVoiceHotkeys()

  if (!alert || (alert.kind === 'shortcut_guide' && !keys.dictate?.trim())) return null

  return (
    <div
      role="status"
      aria-live="polite"
      data-capsule-alert={alert.kind}
      onPointerDown={(event) => event.stopPropagation()}
      onPointerUp={(event) => event.stopPropagation()}
      className="pointer-events-auto mb-2 max-w-[440px]"
    >
      {alert.kind === 'ask_anything' && <AskModeHint />}
      {alert.kind === 'scene_changed' && (
        <div className="capsule-alert max-w-full break-words px-3 py-2 text-[14px] leading-5">
          {alert.text
            ? t('scenes.activeScene', { name: textPreview(alert.text, 80) })
            : t('scenes.noManualScene')}
        </div>
      )}
      {alert.kind === 'better_microphone' && <BetterMicrophone name={alert.text ?? ''} />}
      {alert.kind === 'microphone_in_use' && (
        <div className="capsule-alert max-w-full break-words px-3 py-2 text-[14px] leading-5">
          {t('capsule.alerts.microphoneUsing')} {alert.text}
        </div>
      )}
      {alert.kind === 'use_voice' && <UseVoice />}
      {alert.kind === 'switch_translation_mode' && <SwitchTranslationMode />}
      {alert.kind === 'shortcut_guide' && <ShortcutGuide />}
      {alert.kind === 'press_to_finish' && <PressToFinish />}
      {alert.kind === 'previous_pending' && (
        <PreviousPending
          key={alert.id}
          alertId={alert.id}
          onClose={() => useCapsuleAlertStore.getState().dismissById(alert.id)}
        />
      )}
      {alert.kind === 'weak_network' && <WeakNetwork />}
      {alert.kind === 'copy_last_transcript' && (
        <CopyLastTranscript
          key={alert.id}
          alertId={alert.id}
          text={alert.text ?? ''}
          onClose={() => useCapsuleAlertStore.getState().dismissById(alert.id)}
        />
      )}
      {alert.kind === 'last_output' && (
        <LastOutput
          key={alert.id}
          alertId={alert.id}
          text={alert.text ?? ''}
          onClose={() => useCapsuleAlertStore.getState().dismissById(alert.id)}
        />
      )}
      {alert.kind === 'improve_busy' && <ImprovingBusy />}
      {alert.kind === 'improve_preview' && (
        <ImprovePreview
          key={alert.id}
          alertId={alert.id}
          payload={alert.text ?? ''}
          onClose={() => useCapsuleAlertStore.getState().dismissById(alert.id)}
        />
      )}
      {alert.kind === 'improve_error' && (
        <div className="capsule-alert px-3 py-2 text-[13px]">
          {alert.text?.trim() || t('capsule.alerts.improveError')}
        </div>
      )}
      {alert.kind === 'transcript_cancelled' && (
        <TranscriptCancelled alertId={alert.id} historyId={alert.entryId} />
      )}
      {alert.kind === 'ready' && <ReadyAlert onClose={() => dismiss('ready')} />}
      {alert.kind === 'last_minute' && <LastMinute />}
      {alert.kind === 'input_duration_exceeded' && (
        <InputDurationExceeded duration={alert.text ?? ''} seconds={alert.durationSeconds} />
      )}
      {alert.kind === 'selected_text_tip' && <SelectedTextTip />}
      {alert.kind === 'translating_to' && <TranslateTargetChip />}
      {alert.kind === 'retry_copied' && <SimpleAlert textKey="capsule.alerts.retryCopied" />}
      {alert.kind === 'clipboard_copied' && <SimpleAlert textKey="capsule.alerts.copied" />}
      {alert.kind === 'update_available' && (
        <UpdateAvailable onClose={() => dismiss('update_available')} />
      )}
      {alert.kind === 'dictionary_auto_added' && (
        <DictionaryAutoAdded
          key={alert.id}
          alertId={alert.id}
          term={alert.text ?? ''}
          entryId={alert.entryId}
        />
      )}
      {alert.kind === 'dictionary_word_removed' && (
        <div className="capsule-alert px-3 py-2 text-[14px] leading-5">
          {t('dictionary.deleteSuccess', { term: alert.text ?? '' })}
        </div>
      )}
    </div>
  )
}

function UseVoice() {
  const { t } = useTranslation()
  const { dictate } = useVoiceHotkeys()
  if (!dictate) return null
  return (
    <div className="capsule-alert flex max-w-full flex-wrap items-center justify-center gap-1.5 px-3 py-2 text-[14px] leading-4">
      <BrandMark size={18} className="shrink-0 text-white" />
      <span>{t('capsule.alerts.useVoicePrefix')}</span>
      <Keycaps hotkey={dictate} />
      <span>{t('capsule.alerts.useVoiceSuffix')}</span>
    </div>
  )
}

function BetterMicrophone({ name }: { name: string }) {
  const { t } = useTranslation()
  return (
    <div className="capsule-alert flex max-w-[360px] flex-col items-center gap-2 p-4 text-center">
      <div className="flex items-center gap-2 text-[14px] font-medium leading-5">
        <Info size={16} className="shrink-0 text-[#658aff]" />
        {t('capsule.alerts.betterMicTitle')}
      </div>
      <p className="m-0 text-[12px] leading-4 text-[#c9c9c9]">
        {t('capsule.alerts.betterMicDescription', { device: name })}
      </p>
      <button
        type="button"
        onClick={() =>
          void openCapsuleSettings(
            `#/settings?pane=general&dialog=microphone&open=${Date.now()}`,
          ).catch((error) => console.error('Failed to open microphone settings:', error))
        }
        className="min-h-8 cursor-pointer rounded-full border-none bg-white/15 px-3 text-[12px] text-white hover:bg-white/20"
      >
        {t('settings.microphone')}
      </button>
    </div>
  )
}

function SwitchTranslationMode() {
  const { t } = useTranslation()
  const { translate } = useVoiceHotkeys()
  if (!translate) return null
  return (
    <div className="capsule-alert flex max-w-[360px] flex-col items-center gap-2 p-4 text-center">
      <div className="flex items-center gap-2 text-[14px] font-medium leading-5">
        <Info size={16} className="shrink-0 text-[#658aff]" />
        {t('capsule.alerts.switchTranslationTitle')}
      </div>
      <p className="m-0 flex flex-wrap items-center justify-center gap-1.5 text-[13px] leading-5 text-[#c9c9c9]">
        <span>{t('capsule.alerts.switchTranslationPrefix')}</span>
        <Keycaps hotkey={translate} />
        <span>{t('capsule.alerts.switchTranslationSuffix')}</span>
      </p>
    </div>
  )
}

function TranscriptCancelled({ alertId, historyId }: { alertId: number; historyId?: number }) {
  const { t } = useTranslation()
  const idle = useAppStore((s) => s.pipelineState === 'idle')
  const undo = () => {
    if (historyId === undefined || useCapsuleAlertStore.getState().alert?.id !== alertId) return
    const app = useAppStore.getState()
    if (app.pipelineState !== 'idle') return
    app.resetRecording()
    app.setPipelineError(null)
    useCapsuleAlertStore.getState().dismissById(alertId)
    let superseded = false
    let listening = true
    const releaseSubscription = () => {
      if (!listening) return
      listening = false
      unsubscribe()
    }
    const unsubscribe = useAppStore.subscribe((state, previous) => {
      if (
        state.pipelineState !== previous.pipelineState &&
        (state.pipelineState === 'preparing' ||
          state.pipelineState === 'recording' ||
          state.pipelineState === 'ask_recording')
      ) {
        superseded = true
        releaseSubscription()
      }
    })
    void recoverUnfinishedTake(historyId)
      .catch((error) => {
        console.error('Failed to restore cancelled take:', error)
        const state = useAppStore.getState()
        if (superseded || state.pipelineState !== 'idle' || state.pipelineError !== null) return
        state.setPipelineErrorKey(capsuleErrorKeyFromPayload(String(error)))
        const messageKey = historyRetryErrorKey(error)
        state.setPipelineError(t(messageKey), messageKey)
      })
      .finally(releaseSubscription)
  }
  return (
    <div className="capsule-alert flex max-w-[360px] items-center gap-2 p-2">
      <span className="flex min-w-0 flex-1 items-center justify-center gap-2 px-1 text-[14px] font-medium leading-5 text-white">
        <Info size={16} className="shrink-0 text-[#658aff]" />
        <span className="min-w-0 break-words">{t('capsule.alerts.cancelled')}</span>
      </span>
      {historyId !== undefined && (
        <button
          type="button"
          onClick={undo}
          disabled={!idle}
          className="min-h-8 shrink-0 whitespace-nowrap rounded-full border-none bg-[rgba(119,119,119,0.4)] px-3 text-[12px] text-white cursor-pointer hover:bg-[rgba(119,119,119,0.5)] active:bg-[rgba(119,119,119,0.3)] disabled:opacity-40"
        >
          {t('capsule.alerts.undo')}
        </button>
      )}
    </div>
  )
}

function DictionaryAutoAdded({
  alertId,
  term,
  entryId,
}: {
  alertId: number
  term: string
  entryId?: number
}) {
  const { t } = useTranslation()
  const [busy, setBusy] = useState(false)
  const undoPending = useRef(false)
  const undo = async () => {
    if (
      entryId === undefined ||
      undoPending.current ||
      useCapsuleAlertStore.getState().alert?.id !== alertId
    )
      return
    undoPending.current = true
    setBusy(true)
    try {
      await removeDictionaryEntry(entryId)
      await emit('dictionary:changed').catch(() => {})
      const alerts = useCapsuleAlertStore.getState()
      if (alerts.alert?.id !== alertId) return
      alerts.dismissById(alertId)
      alerts.show('dictionary_word_removed', term)
    } catch (error) {
      console.error('Failed to undo auto-added word:', error)
    } finally {
      undoPending.current = false
      setBusy(false)
    }
  }
  return (
    <div className="capsule-alert flex max-w-[360px] items-center gap-2 p-2">
      <span className="min-w-0 flex-1 break-words px-1 text-center text-[14px] font-medium leading-5 text-white">
        {t('capsule.alerts.dictionaryAutoAdded', { word: safeAlertWord(term) })}
      </span>
      {entryId !== undefined && (
        <button
          type="button"
          onClick={undo}
          disabled={busy}
          className="min-h-8 shrink-0 whitespace-nowrap rounded-full border-none bg-[rgba(119,119,119,0.4)] px-3 text-[12px] text-white cursor-pointer hover:bg-[rgba(119,119,119,0.5)] active:bg-[rgba(119,119,119,0.3)] disabled:opacity-40"
        >
          {t('capsule.alerts.undo')}
        </button>
      )}
    </div>
  )
}

/** A background download finished; the main window owns the package, so ask it to install. */
function UpdateAvailable({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation()
  const restart = () => {
    invoke('request_update_install').catch((error) =>
      console.error('Failed to request update install:', error),
    )
    onClose()
  }
  return (
    <div className="capsule-alert relative flex min-w-[320px] max-w-[360px] flex-col items-center gap-2 p-4 text-center">
      <button
        type="button"
        aria-label={t('common.close')}
        onClick={onClose}
        className="absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-full border-none bg-transparent text-white/60 cursor-pointer hover:bg-white/10 hover:text-white"
      >
        <X size={14} />
      </button>
      <div className="flex items-center gap-2 text-[14px] font-medium leading-5">
        <Info size={16} className="shrink-0 text-[#658aff]" />
        {t('updates.availableTitle')}
      </div>
      <p className="m-0 text-[12px] leading-4 text-[#c9c9c9]">
        {t('updates.check.downloadedText')}
      </p>
      <button
        type="button"
        onClick={restart}
        className="mt-1 min-h-8 rounded-full border-none bg-[rgba(119,119,119,0.4)] px-3 text-[12px] text-white cursor-pointer hover:bg-[rgba(119,119,119,0.5)]"
      >
        {t('updates.check.restart')}
      </button>
    </div>
  )
}

/** First run after onboarding: where the bar lives and which key starts dictation. */
function ReadyAlert({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation()
  const keys = useVoiceHotkeys()
  return (
    <div className="capsule-alert flex min-w-[360px] max-w-[440px] flex-col items-center gap-2 p-4 text-center">
      <div className="flex items-center gap-2 text-[15px] font-semibold">
        <BrandMark size={18} className="text-white" />
        {t('capsule.alerts.readyTitle', { app: t('app.name') })}
      </div>
      <p className="m-0 flex flex-wrap items-center justify-center gap-1 text-[13px] leading-5 text-[#c9c9c9]">
        {t('capsule.alerts.readyPrefix')}
        {keys.dictate && <Keycaps hotkey={keys.dictate} />}
        {t('capsule.alerts.readySuffix')}
      </p>
      <button
        type="button"
        onClick={onClose}
        className="mt-1 h-7 rounded-full border-none bg-accent px-3 text-[12px] font-medium text-white cursor-pointer hover:bg-accent-hover"
      >
        {t('capsule.alerts.gotIt')}
      </button>
    </div>
  )
}

/** Recording is about to hit its provider limit; the bar also shows an mm:ss countdown. */
function LastMinute() {
  const { t } = useTranslation()
  return (
    <div className="capsule-alert flex max-w-[360px] flex-col items-center gap-1 p-4 text-center">
      <div className="flex items-center gap-2 text-[14px] font-medium leading-5">
        <AlertTriangle size={16} className="shrink-0 text-[#ff9e6c]" />
        {t('capsule.alerts.lastMinuteTitle')}
      </div>
      <p className="m-0 text-[12px] leading-4 text-[#c9c9c9]">
        {t('capsule.alerts.lastMinuteDesc')}
      </p>
    </div>
  )
}

function InputDurationExceeded({ duration, seconds }: { duration: string; seconds?: number }) {
  const { t } = useTranslation()
  const localizedDuration =
    seconds === undefined
      ? duration
      : seconds === 60
        ? t('recordingLimits.durationMinute', { count: 1 })
        : seconds > 0 && seconds % 60 === 0
          ? t('recordingLimits.durationMinutes', { count: seconds / 60 })
          : t('recordingLimits.durationSeconds', { count: seconds })
  return (
    <div className="capsule-alert flex max-w-[360px] flex-col items-center gap-2 p-4 text-center">
      <div className="flex items-center gap-2 text-[14px] font-medium leading-5">
        <AlertTriangle size={16} className="shrink-0 text-[#ff9e6c]" />
        {t('capsule.alerts.sessionEndedTitle')}
      </div>
      <p className="m-0 text-[12px] leading-4 text-[#c9c9c9]">
        {t('capsule.alerts.sessionEndedDesc', { duration: localizedDuration })}
      </p>
    </div>
  )
}

/** Dictating over a selection: point at the Ask key, which answers about the selected text. */
function SelectedTextTip() {
  const { t } = useTranslation()
  const keys = useVoiceHotkeys()
  if (!keys.ask) return null
  return (
    <div className="capsule-alert flex items-center gap-1.5 px-3 py-2 text-[14px] leading-4">
      <BrandMark size={18} className="shrink-0 text-white" />
      <span>{t('capsule.alerts.selectedTipPrefix')}</span>
      <Keycaps hotkey={keys.ask} />
      <span>{t('capsule.alerts.selectedTipSuffix')}</span>
    </div>
  )
}

/** Shown while a voice key is held past the long-press threshold; hidden on release. */
function ShortcutGuide() {
  const { t } = useTranslation()
  const keys = useVoiceHotkeys()
  const rows = [
    { id: 'dictate', label: t('capsule.alerts.guideDictate'), hotkey: keys.dictate },
    { id: 'translate', label: t('capsule.alerts.guideTranslate'), hotkey: keys.translate },
    { id: 'ask', label: t('capsule.alerts.guideAsk'), hotkey: keys.ask },
  ].filter((row): row is { id: string; label: string; hotkey: string } => Boolean(row.hotkey))

  return (
    <div className="capsule-alert min-w-[360px] max-w-[440px] overflow-hidden p-2">
      <div className="flex items-center justify-center gap-2 px-2 pt-2">
        <BrandMark size={16} className="text-white" />
        <span className="text-[14px] font-medium leading-4 text-[#f2f1f0]">
          {t('capsule.alerts.guideTitle', { app: t('app.name') })}
        </span>
      </div>
      <div className="flex flex-col items-center gap-2 p-2">
        <p className="m-0 flex flex-wrap items-center justify-center text-center text-[14px] leading-[22px] text-[rgba(242,241,240,0.7)]">
          {t('capsule.alerts.guidePrefix')}
          {keys.dictate && (
            <span className="mx-1 inline-flex">
              <Keycaps hotkey={keys.dictate} />
            </span>
          )}
          {t('capsule.alerts.guideSuffix')}
        </p>
        <div className="capsule-shortcut-table w-full" role="table">
          {rows.map((row) => (
            <div key={row.id} role="row" className="flex" data-guide-row={row.id}>
              <div
                role="rowheader"
                className="flex w-[138px] shrink-0 items-center px-3 py-2 text-[14px] font-medium text-[#c9c9c9]"
              >
                {row.label}
              </div>
              <div
                role="cell"
                className="flex flex-1 flex-wrap items-center gap-1 border-l border-[rgba(242,241,240,0.12)] px-3 py-2"
              >
                <Keycaps hotkey={row.hotkey} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/** Nudge after finishing with the ✓ button: the dictation key finishes faster. */
function PressToFinish() {
  const { t } = useTranslation()
  const keys = useVoiceHotkeys()
  return (
    <div className="capsule-alert flex items-center gap-1.5 px-3 py-2 text-[14px] leading-4">
      <BrandMark size={18} className="shrink-0 text-white" />
      <span>{t('capsule.alerts.pressToFinishPrefix')}</span>
      {keys.dictate && <Keycaps hotkey={keys.dictate} />}
      <span>{t('capsule.alerts.pressToFinishSuffix')}</span>
    </div>
  )
}

/** The voice key was pressed while the previous take is still being processed. */
function PreviousPending({ alertId, onClose }: { alertId: number; onClose: () => void }) {
  const { t } = useTranslation()
  const pending = useRef(false)
  const [busy, setBusy] = useState(false)
  const discard = async () => {
    if (pending.current || useCapsuleAlertStore.getState().alert?.id !== alertId) return
    const state = useAppStore.getState().pipelineState
    if (
      state !== 'transcribing' &&
      state !== 'polishing' &&
      state !== 'outputting' &&
      state !== 'ask_thinking'
    ) {
      onClose()
      return
    }
    pending.current = true
    setBusy(true)
    try {
      if (state === 'ask_thinking') await abortAskDictation()
      else await abortRecording()
      onClose()
    } catch (error) {
      console.error('Failed to discard pending take:', error)
    } finally {
      pending.current = false
      setBusy(false)
    }
  }
  return (
    <div className="capsule-alert flex max-w-[360px] flex-col items-center gap-2 p-4 text-center">
      <div className="flex items-center gap-2 text-[14px] font-medium leading-5">
        <AlertTriangle size={16} className="shrink-0 text-[#ff9e6c]" />
        {t('capsule.alerts.previousPendingTitle')}
      </div>
      <p className="m-0 text-[12px] leading-4 text-[#c9c9c9]">
        {t('capsule.alerts.previousPendingDesc')}
      </p>
      <button
        type="button"
        disabled={busy}
        onClick={() => void discard()}
        className="mt-1 min-h-8 rounded-full border-none bg-[rgba(119,119,119,0.4)] px-3 text-[12px] text-white cursor-pointer hover:bg-[rgba(119,119,119,0.5)]"
      >
        {t('capsule.cancel')}
      </button>
    </div>
  )
}

function WeakNetwork() {
  const { t } = useTranslation()
  return (
    <div className="capsule-alert px-3 py-2 text-[12px] leading-[18px]">
      {t('capsule.alerts.weakNetwork')}
    </div>
  )
}

function SimpleAlert({ textKey }: { textKey: string }) {
  const { t } = useTranslation()
  return <div className="capsule-alert px-3 py-2 text-[13px]">{t(textKey)}</div>
}

function CopyLastTranscript({
  alertId,
  text,
  onClose,
}: {
  alertId: number
  text: string
  onClose: () => void
}) {
  const { t } = useTranslation()
  const [copied, setCopied] = useState(false)
  const copying = useRef(false)
  const [busy, setBusy] = useState(false)
  const [improving, setImproving] = useState(false)
  const preview = textPreview(text, 32)

  const copy = async () => {
    if (copying.current || useCapsuleAlertStore.getState().alert?.id !== alertId) return
    copying.current = true
    setBusy(true)
    try {
      await writeText(text)
      setCopied(true)
    } catch (error) {
      console.error('Failed to copy last transcript:', error)
    } finally {
      copying.current = false
      setBusy(false)
    }
  }

  const improve = async () => {
    if (improving || useCapsuleAlertStore.getState().alert?.id !== alertId) return
    setImproving(true)
    useCapsuleAlertStore.getState().show('improve_busy')
    try {
      const result = await improveText(text)
      useCapsuleAlertStore.getState().show('improve_preview', serializeImprovePreview(result))
    } catch (error) {
      console.error('Failed to improve transcript:', error)
      useCapsuleAlertStore
        .getState()
        .show(
          'improve_error',
          error instanceof Error ? error.message : t('capsule.alerts.improveError'),
        )
    } finally {
      setImproving(false)
    }
  }

  return (
    <div className="capsule-alert relative min-w-[320px] px-4 pb-3 pt-3 text-center">
      <button
        type="button"
        aria-label={t('common.close')}
        onClick={onClose}
        className="absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-full border-none bg-transparent text-white/60 cursor-pointer hover:bg-white/10 hover:text-white"
      >
        <X size={14} />
      </button>
      <div className="flex items-center justify-center gap-2 text-[14px] font-semibold">
        <Info size={16} className="text-accent" />
        {t('capsule.alerts.copyLastTitle')}
      </div>
      <p className="mt-1 text-[13px] text-white/80">“{preview}”</p>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          disabled={busy || improving}
          onClick={() => void copy()}
          className="rounded-[8px] border-none bg-white/12 px-3 py-1.5 text-[13px] font-medium text-white cursor-pointer hover:bg-white/20"
        >
          {copied ? t('capsule.alerts.copied') : t('capsule.alerts.copy')}
        </button>
        <button
          type="button"
          disabled={busy || improving || !text.trim()}
          onClick={() => void improve()}
          className="rounded-[8px] border-none bg-accent/90 px-3 py-1.5 text-[13px] font-medium text-white cursor-pointer hover:bg-accent"
        >
          {t('capsule.alerts.improve')}
        </button>
      </div>
    </div>
  )
}

function LastOutput({
  alertId,
  text,
  onClose,
}: {
  alertId: number
  text: string
  onClose: () => void
}) {
  const { t } = useTranslation()
  const [improving, setImproving] = useState(false)
  const preview = textPreview(text, 32)

  const improve = async () => {
    if (improving || useCapsuleAlertStore.getState().alert?.id !== alertId) return
    setImproving(true)
    useCapsuleAlertStore.getState().show('improve_busy')
    try {
      const result = await improveText(text)
      useCapsuleAlertStore.getState().show('improve_preview', serializeImprovePreview(result))
    } catch (error) {
      console.error('Failed to improve last output:', error)
      useCapsuleAlertStore
        .getState()
        .show(
          'improve_error',
          error instanceof Error ? error.message : t('capsule.alerts.improveError'),
        )
    } finally {
      setImproving(false)
    }
  }

  return (
    <div className="capsule-alert relative min-w-[280px] px-4 pb-3 pt-3 text-center">
      <button
        type="button"
        aria-label={t('common.close')}
        onClick={onClose}
        className="absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-full border-none bg-transparent text-white/60 cursor-pointer hover:bg-white/10 hover:text-white"
      >
        <X size={14} />
      </button>
      <div className="text-[14px] font-semibold">{t('capsule.alerts.lastOutputTitle')}</div>
      <p className="mt-1 text-[13px] text-white/80">“{preview}”</p>
      <button
        type="button"
        disabled={improving || !text.trim()}
        onClick={() => void improve()}
        className="mt-2 rounded-[8px] border-none bg-accent/90 px-3 py-1.5 text-[13px] font-medium text-white cursor-pointer hover:bg-accent"
      >
        {t('capsule.alerts.improve')}
      </button>
    </div>
  )
}

type ImprovePreviewSuggestion = { label: string; text: string }

function serializeImprovePreview(result: {
  original: string
  improved: string
  suggestions?: ImprovePreviewSuggestion[]
}): string {
  const suggestions =
    result.suggestions && result.suggestions.length > 0
      ? result.suggestions
      : result.improved.trim()
        ? [{ label: 'Polished', text: result.improved }]
        : []
  return JSON.stringify({
    original: result.original,
    improved: suggestions[0]?.text ?? result.improved,
    suggestions,
  })
}

function parseImprovePreview(payload: string): {
  original: string
  suggestions: ImprovePreviewSuggestion[]
} {
  try {
    const parsed = JSON.parse(payload) as {
      original?: unknown
      improved?: unknown
      suggestions?: unknown
    }
    const original = typeof parsed.original === 'string' ? parsed.original : ''
    const suggestions: ImprovePreviewSuggestion[] = []
    if (Array.isArray(parsed.suggestions)) {
      for (const item of parsed.suggestions) {
        if (!item || typeof item !== 'object') continue
        const label = typeof (item as { label?: unknown }).label === 'string'
          ? (item as { label: string }).label.trim()
          : ''
        const text = typeof (item as { text?: unknown }).text === 'string'
          ? (item as { text: string }).text.trim()
          : ''
        if (!text) continue
        suggestions.push({ label: label || `Option ${suggestions.length + 1}`, text })
      }
    }
    if (suggestions.length === 0 && typeof parsed.improved === 'string' && parsed.improved.trim()) {
      suggestions.push({ label: 'Polished', text: parsed.improved.trim() })
    }
    if (suggestions.length === 0 && payload.trim()) {
      suggestions.push({ label: 'Polished', text: payload.trim() })
    }
    return { original, suggestions }
  } catch {
    return {
      original: '',
      suggestions: payload.trim() ? [{ label: 'Polished', text: payload.trim() }] : [],
    }
  }
}

function ImprovingBusy() {
  const { t } = useTranslation()
  const reduced = useReducedMotion()
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    if (reduced) return
    const started = performance.now()
    const timer = window.setInterval(() => {
      setElapsed((performance.now() - started) / 1000)
    }, 80)
    return () => window.clearInterval(timer)
  }, [reduced])

  // Soft indeterminate fill: rises quickly, then creeps without finishing.
  const progress = reduced
    ? 28
    : Math.min(92, elapsed < 1.2 ? (elapsed / 1.2) * 62 : 62 + Math.log10(1 + (elapsed - 1.2) * 4) * 22)

  return (
    <div
      className="capsule-alert capsule-improving relative min-w-[200px] overflow-hidden px-3.5 py-2.5"
      role="status"
      aria-live="polite"
      data-testid="improve-busy"
    >
      <div
        className="pointer-events-none absolute inset-y-0 left-0 bg-accent/20"
        style={{
          width: `${progress}%`,
          transition: reduced ? undefined : 'width 100ms linear',
        }}
        aria-hidden="true"
      />
      <div className="relative z-[1] flex items-center gap-2.5">
        <span className="capsule-improving-spark grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent/20 text-accent">
          <Sparkles size={13} strokeWidth={2.25} aria-hidden="true" />
        </span>
        <span className="capsule-thinking-text text-[13px] font-medium leading-4">
          {t('capsule.alerts.improving')}
        </span>
        {!reduced ? (
          <span className="capsule-improving-dots ml-auto flex items-center gap-1" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        ) : null}
      </div>
    </div>
  )
}

function startCapsuleWindowDrag(event: ReactPointerEvent) {
  if (event.button !== 0) return
  const target = event.target as HTMLElement | null
  if (target?.closest('button, a, input, textarea, [role="option"]')) return
  void import('@tauri-apps/api/window')
    .then(({ getCurrentWindow }) => getCurrentWindow().startDragging())
    .catch(() => {})
}

function ImprovePreview({
  alertId,
  payload,
  onClose,
}: {
  alertId: number
  payload: string
  onClose: () => void
}) {
  const { t } = useTranslation()
  const { original, suggestions } = parseImprovePreview(payload)
  const [selected, setSelected] = useState(0)
  const [copied, setCopied] = useState(false)
  const [busy, setBusy] = useState(false)
  const active = suggestions[Math.min(selected, Math.max(suggestions.length - 1, 0))]
  const activeText = active?.text ?? ''

  const stillCurrent = () => useCapsuleAlertStore.getState().alert?.id === alertId

  const copy = async () => {
    if (busy || !stillCurrent() || !activeText.trim()) return
    setBusy(true)
    try {
      await writeText(activeText)
      if (stillCurrent()) setCopied(true)
    } catch (error) {
      console.error('Failed to copy improved text:', error)
    } finally {
      setBusy(false)
    }
  }

  const replace = async () => {
    if (busy || !stillCurrent() || !activeText.trim()) return
    setBusy(true)
    // Dismiss first so the capsule releases the click focus path and the
    // editor can receive Cmd+V over the still-highlighted selection.
    onClose()
    try {
      await applyImprovedText(activeText)
    } catch (error) {
      console.error('Failed to replace with improved text:', error)
      useCapsuleAlertStore
        .getState()
        .show(
          'improve_error',
          error instanceof Error ? error.message : t('capsule.alerts.improveError'),
        )
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      className="capsule-alert relative w-[min(380px,calc(100vw-24px))] overflow-hidden text-left"
      data-testid="improve-preview"
    >
      <header
        className="flex cursor-grab items-center gap-2 border-b border-white/[0.08] px-3.5 pb-2.5 pt-3 active:cursor-grabbing"
        data-tauri-drag-region
        title={t('capsule.alerts.improveMove')}
        onPointerDown={startCapsuleWindowDrag}
      >
        <GripVertical
          size={14}
          className="pointer-events-none shrink-0 text-white/35"
          aria-hidden="true"
        />
        <div className="pointer-events-none min-w-0 flex-1">
          <div className="text-[13px] font-semibold tracking-[-0.01em] text-white">
            {t('capsule.alerts.improveTitle')}
          </div>
          {original.trim() ? (
            <p className="mt-0.5 truncate text-[11px] leading-4 text-white/45">
              <span className="text-white/30">{t('capsule.alerts.improveOriginal')}</span>
              <span className="mx-1 text-white/20">·</span>
              <span className="line-through decoration-white/25">
                {textPreview(original, 42)}
              </span>
            </p>
          ) : null}
        </div>
        <button
          type="button"
          aria-label={t('common.close')}
          onClick={onClose}
          className="grid h-7 w-7 shrink-0 place-items-center rounded-full border-none bg-transparent text-white/50 cursor-pointer hover:bg-white/10 hover:text-white"
        >
          <X size={14} />
        </button>
      </header>

      <div
        className="flex max-h-[240px] flex-col gap-1.5 overflow-y-auto px-3.5 py-3"
        role="listbox"
        aria-label={t('capsule.alerts.improveTitle')}
      >
        {suggestions.map((suggestion, index) => {
          const isActive = index === selected
          const label =
            suggestion.label.trim() || t('capsule.alerts.improveOption', { n: index + 1 })
          return (
            <button
              key={`${suggestion.label}-${index}`}
              type="button"
              role="option"
              aria-selected={isActive}
              disabled={busy}
              onClick={() => {
                setSelected(index)
                setCopied(false)
              }}
              className={`group flex w-full items-start gap-2.5 rounded-[12px] border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                isActive
                  ? 'border-accent/70 bg-accent/20 text-white shadow-[inset_0_0_0_1px_rgba(42,187,167,0.18)]'
                  : 'border-white/[0.08] bg-white/[0.04] text-white/88 hover:border-white/15 hover:bg-white/[0.07]'
              }`}
            >
              <span
                className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border ${
                  isActive
                    ? 'border-accent bg-accent'
                    : 'border-white/25 bg-transparent'
                }`}
                aria-hidden="true"
              >
                {isActive ? <Check size={10} strokeWidth={3} className="text-[#062b27]" /> : null}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span
                    className={`text-[10px] font-semibold uppercase tracking-[0.08em] ${
                      isActive ? 'text-accent' : 'text-white/45'
                    }`}
                  >
                    {label}
                  </span>
                  <span className="text-[10px] tabular-nums text-white/25">{index + 1}</span>
                </span>
                <span className="mt-1 block text-[13px] leading-[1.35] text-white/92">
                  {textPreview(suggestion.text, 110)}
                </span>
              </span>
            </button>
          )
        })}
      </div>

      <div className="flex items-center gap-2 border-t border-white/[0.08] px-3.5 py-2.5">
        <button
          type="button"
          disabled={busy || !activeText.trim()}
          onClick={() => void replace()}
          className="rounded-[9px] border-none bg-accent px-3.5 py-1.5 text-[13px] font-semibold text-[#062b27] cursor-pointer hover:brightness-110 disabled:opacity-50"
        >
          {t('capsule.alerts.improveReplace')}
        </button>
        <button
          type="button"
          disabled={busy || !activeText.trim()}
          onClick={() => void copy()}
          className="rounded-[9px] border border-white/10 bg-white/[0.08] px-3 py-1.5 text-[13px] font-medium text-white cursor-pointer hover:bg-white/[0.14] disabled:opacity-50"
        >
          {copied ? t('capsule.alerts.copied') : t('capsule.alerts.copy')}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={onClose}
          className="ml-auto rounded-[9px] border-none bg-transparent px-2 py-1.5 text-[13px] font-medium text-white/55 cursor-pointer hover:bg-white/10 hover:text-white"
        >
          {t('capsule.alerts.improveDismiss')}
        </button>
      </div>
    </div>
  )
}
