import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { Check, Mic, AlertCircle } from 'lucide-react'
import { useAppStore, type ShortcutBinding } from '../../stores/appStore'
import { useVoiceHotkeys } from '../../lib/hotkeyLabels'
import { TARGET_LANGUAGES } from '../../lib/constants'
import { isMacPlatform } from '../../lib/accessibility'
import { queueShortcutCaptureSave } from '../../hooks/useHotkeyCapture'
import { useVoiceShortcuts } from '../../hooks/useVoiceShortcuts'
import { spring } from '../../lib/animations'
import { Keycaps } from '../shared/Keycaps'
import { MacFnKeyboardSetup } from '../shared/MacFnKeyboardSetup'
import { ShortcutRecorderBox } from '../Settings/ShortcutKeycapInput'
import { enqueueConfigSave } from '../Settings/shared/useAutoSaveConfig'
import { usePracticeSession } from './usePracticeSession'
import { usePracticeShortcut } from './usePracticeShortcut'
import { PracticeSurface } from './PracticeSurface'

type PracticeMode = 'dictate' | 'translate' | 'ask'

export function DesktopPracticeStep({
  onCompleted,
  onSurfaceChange,
}: {
  onCompleted: (complete: boolean) => void
  onSurfaceChange: (surface: React.ReactNode) => void
}) {
  const { t } = useTranslation()
  const reducedMotion = useReducedMotion()
  const [mode, setMode] = useState<PracticeMode>('dictate')
  const [retry, setRetry] = useState(0)
  const [editingShortcut, setEditingShortcut] = useState(false)
  const [switchingShortcut, setSwitchingShortcut] = useState(false)
  const [shortcutSaveFailed, setShortcutSaveFailed] = useState(false)
  const targetLanguage = useAppStore((state) => state.config.translation.active_target)
  const target = TARGET_LANGUAGES.find((language) => language.value === targetLanguage)
  const practice = usePracticeSession({
    mode,
    targetLanguage: mode === 'translate' ? targetLanguage : undefined,
  })
  const { cancel } = practice
  const hotkeys = useVoiceHotkeys()
  const shortcutOptions = useVoiceShortcuts()
  const shortcutRole = mode === 'dictate' ? 'dictation' : mode
  const inputMode = useAppStore((state) => state.config.hotkey_mode)
  const phase = practice.snapshot?.phase
  const active = practice.starting || phase === 'preparing' || phase === 'recording'
  const finishing = practice.stopping || phase === 'transcribing' || phase === 'polishing'
  const complete = phase === 'complete'
  const currentShortcut = hotkeys[mode] ?? ''
  const showFnHelp = isMacPlatform() && /(^|\+)\s*fn\s*(\+|$)/i.test(currentShortcut)
  const pressed = useRef(false)
  const start = () => {
    onCompleted(false)
    void practice.start()
  }
  const shortcutStatus = usePracticeShortcut(
    mode,
    (down) => {
      if (down) {
        if (pressed.current || finishing || switchingShortcut) return
        pressed.current = true
        if (active) void practice.stop()
        else start()
      } else {
        const held = pressed.current
        pressed.current = false
        if (held && inputMode === 'hold') void practice.stop()
      }
    },
    () => {
      pressed.current = false
    },
    currentShortcut,
    retry,
    !switchingShortcut && !editingShortcut,
  )
  const saveShortcut = (binding: ShortcutBinding) => {
    const previous = useAppStore.getState().config.hotkeys
    shortcutOptions.setPrimaryBinding(shortcutRole, binding)
    const draft = useAppStore.getState().config.hotkeys
    setSwitchingShortcut(true)
    setShortcutSaveFailed(false)
    setEditingShortcut(false)
    void queueShortcutCaptureSave(enqueueConfigSave)
      .then((saved) => {
        if (!saved) throw new Error('Shortcut configuration was not saved')
      })
      .catch(() => {
        if (useAppStore.getState().config.hotkeys === draft) {
          useAppStore.getState().updateConfig({ hotkeys: previous })
        }
        setShortcutSaveFailed(true)
      })
      .finally(() => setSwitchingShortcut(false))
  }
  useEffect(() => {
    useAppStore.getState().setAudioVolume(practice.snapshot?.level ?? 0)
    return () => useAppStore.getState().setAudioVolume(0)
  }, [practice.snapshot?.level])
  useEffect(() => {
    onCompleted(complete)
  }, [complete, onCompleted])
  useEffect(() => {
    onSurfaceChange(
      <PracticeSurface
        mode={mode}
        example={0}
        text={practice.snapshot?.result ?? ''}
        complete={complete}
        listening={active}
        processing={finishing}
      />,
    )
    return () => onSurfaceChange(null)
  }, [mode, complete, active, finishing, practice.snapshot?.result, onSurfaceChange])
  useEffect(() => {
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') void cancel()
    }
    window.addEventListener('keydown', onEscape)
    return () => window.removeEventListener('keydown', onEscape)
  }, [cancel])

  const sentenceKey =
    mode === 'ask'
      ? 'onboarding.desktopPractice.askSentence'
      : mode === 'translate'
        ? 'onboarding.desktopPractice.translateSentence'
        : 'onboarding.desktopPractice.sentence'

  const statusLabel = complete
    ? t('practice.complete')
    : finishing
      ? phase === 'polishing'
        ? t('practice.polishing')
        : t('practice.transcribing')
      : active
        ? t('practice.recording')
        : null

  return (
    <div className="flex h-full flex-col justify-center gap-6 pb-8">
      <div className="space-y-3">
        <p className="m-0 text-[12px] font-medium tracking-[0.08em] text-accent uppercase">
          {t(`home.modes.${mode}.title`)}
        </p>
        <h1 className="m-0 text-[30px] font-semibold leading-[1.15] tracking-[-0.02em]">
          {t('onboarding.desktopPractice.title')}
        </h1>
        <p className="m-0 max-w-[34ch] text-[14px] leading-6 text-text-secondary">
          {t('onboarding.desktopPractice.instructions')}
        </p>
      </div>

      <div
        role="tablist"
        aria-label={t('onboarding.desktopPractice.title')}
        className="flex w-fit max-w-full gap-1 rounded-[12px] bg-fill-thin p-1"
      >
        {(['dictate', 'translate', 'ask'] as const).map((value) => {
          const selected = mode === value
          return (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={selected}
              className={`relative cursor-pointer rounded-[10px] px-3.5 py-2 text-[13px] transition-colors ${
                selected
                  ? 'text-text-primary'
                  : 'text-text-tertiary hover:text-text-secondary'
              }`}
              onClick={() => {
                if (value === mode) return
                void practice.cancel()
                setEditingShortcut(false)
                setMode(value)
                onCompleted(false)
              }}
            >
              {selected && (
                <motion.span
                  layoutId={reducedMotion ? undefined : 'practice-mode-pill'}
                  className="absolute inset-0 rounded-[10px] bg-bg-primary shadow-sm"
                  transition={spring.snappy}
                />
              )}
              <span className="relative z-[1]">{t(`home.modes.${value}.title`)}</span>
            </button>
          )
        })}
      </div>

      <motion.blockquote
        key={mode}
        initial={reducedMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reducedMotion ? 0 : 0.22 }}
        className="m-0 border-l-2 border-accent/50 pl-4"
      >
        <p className="m-0 text-[18px] leading-8 tracking-[-0.01em] text-text-primary">
          {t(sentenceKey)}
        </p>
        {mode === 'translate' && (
          <p className="mt-2 m-0 text-[13px] text-text-secondary">
            {t('capsule.translationTarget')}:{' '}
            <span className="text-text-primary">{target?.label ?? targetLanguage}</span>
          </p>
        )}
      </motion.blockquote>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <div
            className={`flex items-center gap-2 rounded-[12px] px-3 py-2 transition-colors ${
              active
                ? 'bg-accent-light text-accent'
                : 'bg-fill-thin text-text-primary'
            }`}
          >
            <Keycaps hotkey={currentShortcut} />
          </div>
          <button
            type="button"
            className="btn-accent flex h-11 cursor-pointer items-center gap-2 rounded-[12px] px-4 text-[13px] font-medium disabled:cursor-not-allowed disabled:opacity-50"
            disabled={finishing || switchingShortcut || editingShortcut}
            onClick={() => (active ? void practice.stop() : start())}
          >
            {active ? (
              <Check size={15} aria-hidden="true" />
            ) : (
              <Mic size={15} aria-hidden="true" />
            )}
            {t(active ? 'practice.stop' : 'onboarding.desktopPractice.startWithButton')}
          </button>
          <AnimatePresence>
            {statusLabel && (
              <motion.span
                initial={reducedMotion ? false : { opacity: 0, x: -4 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-1.5 text-[12px] text-text-secondary"
              >
                <span
                  className={`size-1.5 rounded-full ${
                    complete ? 'bg-success' : active ? 'bg-accent animate-pulse' : 'bg-warning'
                  }`}
                  aria-hidden="true"
                />
                {statusLabel}
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        {showFnHelp && <MacFnKeyboardSetup />}
      </div>

      {practice.failed && (
        <p role="alert" className="m-0 flex items-center gap-1.5 text-[13px] text-error">
          <AlertCircle size={14} aria-hidden="true" />
          {t('microphoneDialog.previewError')}
        </p>
      )}

      {shortcutStatus === 'error' && (
        <div
          className="flex flex-wrap items-center gap-3 rounded-[12px] bg-error/10 px-3 py-2.5"
          role="alert"
        >
          <span className="flex items-center gap-1.5 text-[13px] text-error">
            <AlertCircle size={14} aria-hidden="true" />
            {t('settings.hotkeyRegistrationFailed')}
          </span>
          <button
            type="button"
            className="text-[13px] font-medium text-accent hover:underline"
            onClick={() => setRetry((current) => current + 1)}
          >
            {t('common.retry')}
          </button>
          <button
            type="button"
            disabled={active || finishing || switchingShortcut}
            className="text-[13px] font-medium text-accent hover:underline disabled:opacity-50"
            onClick={() => setEditingShortcut(true)}
          >
            {t('home.editShortcut')}
          </button>
        </div>
      )}

      {editingShortcut && (
        <ShortcutRecorderBox
          binding={shortcutOptions.bindings[shortcutRole][0] ?? null}
          otherBindings={[
            ...shortcutOptions.otherBindings(shortcutRole),
            ...shortcutOptions.bindings[shortcutRole].slice(1),
          ]}
          onCancel={() => setEditingShortcut(false)}
          onSave={saveShortcut}
        />
      )}

      {shortcutSaveFailed && (
        <p role="alert" className="m-0 text-[13px] text-error">
          {t('common.saveFailed')}
        </p>
      )}
    </div>
  )
}
