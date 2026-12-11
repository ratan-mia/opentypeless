import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { X } from 'lucide-react'
import type { PracticeOptions } from '../../lib/tauri'
import { spring } from '../../lib/animations'
import { FeatureLesson } from '../Onboarding/FeatureLesson'
import { GeneralPane } from './GeneralPane'
import { ScenesPane } from './ScenesPane'
import { AboutPane } from './AboutPane'
import { HelpPane } from './HelpPane'
import { AccountPage } from '../AccountPage'
import { useAutoSaveConfig } from './shared/useAutoSaveConfig'
import {
  SETTINGS_TABS,
  paneFromHash,
  updateCheckFromHash,
  type SettingsTabId,
} from './settingsTabs'

interface Props {
  initialTab?: SettingsTabId
  onClose?: () => void
}

const TAB_BLURBS: Record<SettingsTabId, string> = {
  account: 'settingsModal.blurbs.account',
  general: 'settingsModal.blurbs.settings',
  personalization: 'settingsModal.blurbs.personalization',
  about: 'settingsModal.blurbs.about',
  help: 'settingsModal.blurbs.help',
}

export function Settings({ initialTab, onClose }: Props) {
  const [activeTab, setActiveTab] = useState<SettingsTabId>(
    () => paneFromHash() ?? initialTab ?? 'general',
  )
  const [updateCheck, setUpdateCheck] = useState(updateCheckFromHash)
  const [lessonMode, setLessonMode] = useState<PracticeOptions['mode'] | null>(null)
  const contentRef = useRef<HTMLDivElement | null>(null)
  const reducedMotion = useReducedMotion()
  const { t } = useTranslation()
  useAutoSaveConfig()

  useEffect(() => {
    const syncRequestedPane = () => {
      const requested = paneFromHash()
      if (requested) setActiveTab(requested)
      setUpdateCheck(updateCheckFromHash())
    }
    window.addEventListener('hashchange', syncRequestedPane)
    return () => window.removeEventListener('hashchange', syncRequestedPane)
  }, [])

  useEffect(() => {
    contentRef.current?.scrollTo?.({ top: 0 })
  }, [activeTab])

  const activeLabel = t(SETTINGS_TABS.find((tab) => tab.id === activeTab)!.labelKey)

  return (
    <div className="settings-shell relative flex h-full min-h-0 w-full flex-col overflow-hidden text-text-primary">
      <header className="relative flex shrink-0 items-end justify-between gap-4 px-6 pb-4 pt-5">
        <div className="settings-shell-glow pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative min-w-0">
          <p className="m-0 text-[11px] font-medium tracking-[0.12em] text-accent uppercase">
            Next Borno
          </p>
          <h2 className="m-0 mt-1 text-[18px] font-semibold tracking-[-0.02em]">
            {t('settingsModal.title')}
          </h2>
        </div>
        {onClose && (
          <button
            type="button"
            aria-label={t('common.close')}
            onClick={onClose}
            className="relative grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-[10px] border-none bg-fill-thin text-text-tertiary transition-colors hover:bg-fill-hover hover:text-text-primary"
          >
            <X size={16} />
          </button>
        )}
      </header>

      <div className="flex min-h-0 flex-1">
        <nav
          aria-label={t('settingsModal.title')}
          className="settings-shell-nav flex w-[188px] shrink-0 flex-col gap-1 border-r border-border-thin px-3 py-3"
        >
          {SETTINGS_TABS.map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex w-full cursor-pointer items-center gap-2.5 rounded-[12px] border-none px-2.5 py-2.5 text-left text-[13px] transition-colors ${
                  isActive
                    ? 'text-text-primary'
                    : 'bg-transparent text-text-secondary hover:bg-fill-hover hover:text-text-primary'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId={reducedMotion ? undefined : 'settings-nav-pill'}
                    className="absolute inset-0 rounded-[12px] bg-accent-light"
                    transition={spring.snappy}
                  />
                )}
                <span
                  className={`relative z-[1] grid size-8 shrink-0 place-items-center rounded-[10px] ${
                    isActive ? 'bg-bg-primary text-accent shadow-sm' : 'bg-fill-thin text-text-tertiary'
                  }`}
                >
                  <Icon size={15} strokeWidth={1.8} aria-hidden="true" />
                </span>
                <span className="relative z-[1] font-medium">{t(tab.labelKey)}</span>
              </button>
            )
          })}
        </nav>

        <div
          ref={contentRef}
          className={`settings-dialog-content min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden px-6 py-5${
            activeTab === 'account' ? ' flex flex-col' : ''
          }`}
        >
          <div className="mb-6 max-w-[52ch]">
            <h2 className="m-0 text-[22px] font-semibold leading-7 tracking-[-0.02em] text-text-primary">
              {activeLabel}
            </h2>
            <p className="m-0 mt-1.5 text-[13px] leading-5 text-text-secondary">
              {t(TAB_BLURBS[activeTab])}
            </p>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={reducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: reducedMotion ? 0 : 0.18 }}
              className={activeTab === 'account' ? 'flex w-full flex-1 flex-col' : 'w-full'}
            >
              {activeTab === 'account' && <AccountPage embedded />}
              {activeTab === 'general' && <GeneralPane />}
              {activeTab === 'personalization' && <ScenesPane />}
              {activeTab === 'about' && <AboutPane autoCheck={updateCheck} />}
              {activeTab === 'help' && <HelpPane onExploreFeatures={setLessonMode} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {lessonMode && (
        <FeatureLesson key={lessonMode} mode={lessonMode} onClose={() => setLessonMode(null)} />
      )}
    </div>
  )
}

/** Settings rendered as a modal above the current page. */
export function SettingsModal({ onClose }: { onClose: () => void }) {
  return (
    <ModalFrame onClose={onClose}>
      <Settings onClose={onClose} />
    </ModalFrame>
  )
}

function modalElementVisible(element: HTMLElement) {
  if (element.closest('[hidden], [inert]')) return false
  let ancestor: HTMLElement | null = element
  while (ancestor) {
    const style = window.getComputedStyle(ancestor)
    if (style.display === 'none' || style.visibility === 'hidden') return false
    ancestor = ancestor.parentElement
  }
  return true
}

function otherVisibleModalPresent(panel: HTMLElement) {
  return Array.from(
    document.querySelectorAll<HTMLElement>('[role="dialog"], [role="alertdialog"]'),
  ).some((element) => element !== panel.parentElement && modalElementVisible(element))
}

export function ModalFrame({
  children,
  onClose,
  title,
  maxWidth = 940,
  maxHeight = 652,
}: {
  children: React.ReactNode
  onClose: () => void
  title?: string
  maxWidth?: number
  maxHeight?: number
}) {
  const { t } = useTranslation()
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  useEffect(() => {
    const panel = panelRef.current
    if (!panel) return
    const previousFocus = document.activeElement
    const otherModalPresent = () => otherVisibleModalPresent(panel)
    const controls = () =>
      Array.from(
        panel.querySelectorAll<HTMLElement>(
          'button, input:not([type="hidden"]), textarea, select, [href], [tabindex]',
        ),
      ).filter(
        (element) =>
          element.tabIndex >= 0 && !element.matches(':disabled') && modalElementVisible(element),
      )
    if (!otherModalPresent() && !panel.contains(document.activeElement)) {
      ;(controls()[0] ?? panel).focus()
    }
    const keydown = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.isComposing ||
        event.keyCode === 229 ||
        otherModalPresent()
      )
        return
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopImmediatePropagation()
        closeRef.current()
        return
      }
      if (event.key !== 'Tab') return
      const items = controls()
      const first = items[0]
      const last = items[items.length - 1]
      if (!first) {
        event.preventDefault()
        panel.focus()
      } else if (!items.some((element) => element === document.activeElement)) {
        event.preventDefault()
        ;(event.shiftKey ? last : first).focus()
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', keydown)
    return () => {
      window.removeEventListener('keydown', keydown)
      if (
        previousFocus instanceof HTMLElement &&
        previousFocus.isConnected &&
        !previousFocus.matches(':disabled') &&
        modalElementVisible(previousFocus) &&
        !otherModalPresent()
      )
        previousFocus.focus()
    }
  }, [])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title ?? t('settingsModal.title')}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/25 p-4 backdrop-blur-[3px]"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          panelRef.current &&
          !otherVisibleModalPresent(panelRef.current)
        )
          onClose()
      }}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className="dialog-surface h-[calc(100dvh-32px)] w-full overflow-hidden rounded-[20px]"
        style={{ maxWidth, maxHeight }}
      >
        {children}
      </div>
    </div>
  )
}
