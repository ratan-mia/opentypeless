import {
  Home,
  History,
  BookOpen,
  Cpu,
  CircleUser,
  Settings,
  CircleHelp,
  Github,
  SlidersHorizontal,
} from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { openUrl } from '@tauri-apps/plugin-opener'
import { useRoute, type Page } from '../../lib/router'
import { hasManagedCloudAccess, useAuthStore } from '../../stores/authStore'
import { APP_REPO_URL } from '../../lib/constants'
import { spring } from '../../lib/animations'
import { AccessibilityBanner } from './AccessibilityBanner'
import { CloudServiceBanner } from './CloudServiceBanner'
import { BrandMark } from './BrandMark'
import { UsageCard } from './UsageCard'

const NAV_ITEMS: { id: Page; labelKey: string; icon: typeof Home }[] = [
  { id: 'home', labelKey: 'nav.home', icon: Home },
  { id: 'models', labelKey: 'nav.models', icon: Cpu },
  { id: 'history', labelKey: 'nav.history', icon: History },
  { id: 'personalization', labelKey: 'nav.personalization', icon: SlidersHorizontal },
  { id: 'dictionary', labelKey: 'nav.dictionary', icon: BookOpen },
]

const isMac = typeof navigator !== 'undefined' && /mac/i.test(navigator.platform)

interface Props {
  children: React.ReactNode
  onPreviewAction?: (label: string) => void
  previewPage?: Page
}

export function MainLayout({ children, onPreviewAction, previewPage }: Props) {
  const { page, navigate } = useRoute()
  const displayedPage = previewPage ?? page
  const hasCloudAccess = useAuthStore(hasManagedCloudAccess)
  const plan = useAuthStore((s) => s.plan)
  const user = useAuthStore((s) => s.user)
  const reducedMotion = useReducedMotion()
  const { t } = useTranslation()

  const planLabel = !user
    ? null
    : hasCloudAccess
      ? plan === 'lifetime_starter'
        ? t('shell.planLifetime')
        : t('nav.pro')
      : t('shell.planFree')

  return (
    <div className="flex h-full w-full bg-bg-primary text-text-primary">
      <aside className="shell-sidebar flex w-[220px] shrink-0 flex-col py-2 pl-2">
        <div className="shell-sidebar-panel relative flex h-full flex-col overflow-hidden rounded-[22px] px-3">
          <div className="shell-sidebar-glow pointer-events-none absolute inset-0" aria-hidden="true" />

          <div
            data-tauri-drag-region
            className={`relative flex items-center gap-2.5 px-1.5 pb-5 ${isMac ? 'pt-[52px]' : 'pt-5'}`}
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-[12px] bg-bg-primary text-accent shadow-sm">
              <BrandMark size={18} className="text-accent" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="m-0 truncate text-[15px] font-semibold tracking-[-0.02em]">
                {t('app.name')}
              </p>
              {planLabel ? (
                <p
                  className={`m-0 mt-0.5 text-[11px] font-medium ${
                    hasCloudAccess ? 'text-accent' : 'text-text-tertiary'
                  }`}
                >
                  {planLabel}
                </p>
              ) : (
                <p className="m-0 mt-0.5 truncate text-[11px] text-text-tertiary">
                  {t('app.tagline')}
                </p>
              )}
            </div>
          </div>

          <nav className="relative space-y-1" aria-label={t('nav.mainNavigation')}>
            {NAV_ITEMS.map(({ id, labelKey, icon: Icon }) => {
              const active = displayedPage === id
              const label = t(labelKey)
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => (onPreviewAction ? onPreviewAction(label) : navigate(id))}
                  aria-label={label}
                  aria-current={active ? 'page' : undefined}
                  className={`relative flex w-full cursor-pointer items-center gap-2.5 rounded-[14px] border-none px-2 py-2 text-left text-[13px] font-medium transition-colors ${
                    active
                      ? 'text-text-primary'
                      : 'bg-transparent text-text-secondary hover:bg-fill-hover hover:text-text-primary'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={reducedMotion ? undefined : 'shell-nav-pill'}
                      className="absolute inset-0 rounded-[14px] bg-bg-primary shadow-sm"
                      transition={spring.snappy}
                    />
                  )}
                  <span
                    className={`relative z-[1] grid size-8 shrink-0 place-items-center rounded-[10px] ${
                      active
                        ? 'bg-accent-light text-accent'
                        : 'bg-fill-thin text-text-tertiary'
                    }`}
                  >
                    <Icon size={16} strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  <span className="relative z-[1]">{label}</span>
                </button>
              )
            })}
          </nav>

          <div className="relative mt-auto space-y-3 pb-3 pt-4">
            <UsageCard
              onUpgrade={() =>
                onPreviewAction ? onPreviewAction(t('nav.upgrade')) : navigate('upgrade')
              }
            />
            <div className="shell-sidebar-dock flex items-center gap-1 rounded-[14px] px-1 py-1">
              <IconButton
                label={t('nav.account')}
                onClick={() =>
                  onPreviewAction
                    ? onPreviewAction(t('nav.account'))
                    : navigate('settings', { pane: 'account' })
                }
              >
                <CircleUser size={16} strokeWidth={1.8} />
              </IconButton>
              <div className="ml-auto flex items-center gap-0.5">
                <IconButton
                  label={t('shell.github')}
                  onClick={() =>
                    onPreviewAction ? onPreviewAction(t('shell.github')) : openUrl(APP_REPO_URL)
                  }
                >
                  <Github size={16} strokeWidth={1.8} />
                </IconButton>
                <IconButton
                  label={t('nav.settings')}
                  onClick={() =>
                    onPreviewAction ? onPreviewAction(t('nav.settings')) : navigate('settings')
                  }
                >
                  <Settings size={16} strokeWidth={1.8} />
                </IconButton>
                <IconButton
                  label={t('settingsModal.tabs.help')}
                  onClick={() =>
                    onPreviewAction
                      ? onPreviewAction(t('settingsModal.tabs.help'))
                      : navigate('settings', { pane: 'help' })
                  }
                >
                  <CircleHelp size={16} strokeWidth={1.8} />
                </IconButton>
              </div>
            </div>
          </div>
        </div>
      </aside>

      <main className="flex min-w-[540px] flex-1 flex-col">
        <div data-tauri-drag-region className="h-[12px] shrink-0" />
        {!onPreviewAction && <AccessibilityBanner />}
        {!onPreviewAction && <CloudServiceBanner />}
        <div
          className={`min-h-0 flex-1 ${displayedPage === 'home' ? 'overflow-hidden' : 'overflow-y-auto'}`}
        >
          {children}
        </div>
      </main>
    </div>
  )
}

function IconButton({
  label,
  onClick,
  children,
}: {
  label: string
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="grid h-8 w-8 cursor-pointer place-items-center rounded-[10px] border-none bg-transparent text-text-secondary hover:bg-fill-hover hover:text-text-primary"
    >
      {children}
    </button>
  )
}
