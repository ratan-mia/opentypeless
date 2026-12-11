import { motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { Languages, MessageCircleQuestion, MessageSquare, Mail, List } from 'lucide-react'
import type { PracticeOptions } from '../../lib/tauri'

export function PracticeSurface({
  example,
  text,
  complete,
  mode = 'dictate',
  sample = false,
  listening = false,
  processing = false,
}: {
  example: number
  text: string
  complete: boolean
  mode?: PracticeOptions['mode']
  sample?: boolean
  listening?: boolean
  processing?: boolean
}) {
  const { t } = useTranslation()
  const reducedMotion = useReducedMotion()
  const Icon =
    mode === 'translate'
      ? Languages
      : mode === 'ask'
        ? MessageCircleQuestion
        : example === 0
          ? MessageSquare
          : example === 1
            ? Mail
            : List

  const title =
    mode !== 'dictate'
      ? t(`home.modes.${mode}.title`)
      : example === 0
        ? t('contextFamilies.work_chat')
        : example === 1
          ? t('contextFamilies.email')
          : t('onboarding.test.result')

  const footerState = text
    ? sample
      ? t('onboarding.desktopPractice.sample')
      : t('onboarding.test.result')
    : listening
      ? t('practice.recording')
      : processing
        ? t('practice.transcribing')
        : t('onboarding.desktopPractice.waiting')

  return (
    <div className="w-full min-w-0 max-w-[440px]">
      <div className="relative overflow-hidden rounded-[20px] border border-border/80 bg-bg-primary">
        <div
          className="pointer-events-none absolute inset-0 opacity-90"
          style={{
            background:
              'radial-gradient(120% 80% at 0% 0%, var(--color-accent-glow), transparent 55%), radial-gradient(90% 70% at 100% 100%, rgba(17,17,17,0.03), transparent 50%)',
          }}
          aria-hidden="true"
        />

        <header className="relative flex items-center justify-between gap-3 px-5 pt-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-accent-light text-accent">
              <Icon size={15} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="m-0 truncate text-[13px] font-medium text-text-primary">{title}</p>
              <p className="m-0 text-[11px] text-text-tertiary">
                {t('onboarding.desktopPractice.window')}
              </p>
            </div>
          </div>
          <LiveDot listening={listening} processing={processing} complete={complete && !!text} />
        </header>

        <div className="relative flex min-h-[250px] flex-col px-5 pb-5 pt-6">
          <div
            role="textbox"
            aria-readonly="true"
            aria-label={t('onboarding.test.result')}
            className={`flex-1 whitespace-pre-wrap text-[15px] leading-7 ${
              text ? 'text-text-primary' : 'text-text-tertiary'
            }`}
          >
            {text || t('onboarding.desktopPractice.placeholder')}
          </div>

          <div className="mt-8 flex items-center justify-between border-t border-border/70 pt-3 text-[11px] text-text-tertiary">
            <span className="inline-flex items-center gap-1.5">
              {(listening || processing) && (
                <motion.span
                  className="size-1.5 rounded-full bg-accent"
                  animate={reducedMotion ? undefined : { opacity: [0.35, 1, 0.35] }}
                  transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
                  aria-hidden="true"
                />
              )}
              {footerState}
            </span>
            {complete && text && (
              <span className="text-success">{t('practice.complete')}</span>
            )}
          </div>
        </div>
      </div>

      {text && complete && (
        <motion.p
          initial={reducedMotion ? false : { opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          transition={{ duration: 0.45 }}
          className="mt-4 text-[14px] text-text-secondary"
        >
          {sample ? t('onboarding.desktopPractice.sample') : t('onboarding.test.result')}
        </motion.p>
      )}
    </div>
  )
}

function LiveDot({
  listening,
  processing,
  complete,
}: {
  listening: boolean
  processing: boolean
  complete: boolean
}) {
  const tone = complete
    ? 'bg-success'
    : listening
      ? 'bg-accent'
      : processing
        ? 'bg-warning'
        : 'bg-text-disabled/50'

  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] text-text-tertiary" aria-hidden="true">
      <span className={`size-2 rounded-full ${tone} ${listening ? 'animate-pulse' : ''}`} />
    </span>
  )
}
