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
  Mic,
  Languages,
  MessageCircleQuestion,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { openUrl } from '@tauri-apps/plugin-opener'
import { useRoute, type Page } from '../../lib/router'
import { hasManagedCloudAccess, useAuthStore } from '../../stores/authStore'
import { displayName, useProfileStore } from '../../stores/profileStore'
import { hotkeyFromBinding } from '../../stores/appStore'
import { useVoiceShortcuts } from '../../hooks/useVoiceShortcuts'
import { APP_REPO_URL } from '../../lib/constants'
import { AccessibilityBanner } from './AccessibilityBanner'
import { CloudServiceBanner } from './CloudServiceBanner'
import { BrandMark } from './BrandMark'
import { UsageCard } from './UsageCard'
import { Keycaps } from '../shared/Keycaps'

const NAV_ITEMS: { id: Page; labelKey: string; icon: typeof Home }[] = [
  { id: 'home', labelKey: 'nav.home', icon: Home },
  { id: 'models', labelKey: 'nav.models', icon: Cpu },
  { id: 'history', labelKey: 'nav.history', icon: History },
  { id: 'personalization', labelKey: 'nav.personalization', icon: SlidersHorizontal },
  { id: 'dictionary', labelKey: 'nav.dictionary', icon: BookOpen },
]

const QUICK_LINKS: { id: Page; labelKey: string; icon: typeof Home }[] = [
  { id: 'history', labelKey: 'nav.history', icon: History },
  { id: 'dictionary', labelKey: 'nav.dictionary', icon: BookOpen },
  { id: 'personalization', labelKey: 'nav.personalization', icon: SlidersHorizontal },
  { id: 'models', labelKey: 'nav.models', icon: Cpu },
]

const VOICE_SHORTCUTS = [
  { role: 'dictation' as const, labelKey: 'home.modes.dictate.title', icon: Mic },
  { role: 'translate' as const, labelKey: 'home.modes.translate.title', icon: Languages },
  { role: 'ask' as const, labelKey: 'home.modes.ask.title', icon: MessageCircleQuestion },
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
  const profile = useProfileStore((s) => s.profile)
  const { bindings } = useVoiceShortcuts()
  const { t } = useTranslation()

  const planLabel = !user
    ? null
    : hasCloudAccess
      ? plan === 'lifetime_starter'
        ? t('shell.planLifetime')
        : t('nav.pro')
      : t('shell.planFree')

  const accountLabel = user
    ? displayName(profile, user.email) || user.email || t('nav.account')
    : t('shell.signIn')

  const go = (label: string, action: () => void) => {
    if (onPreviewAction) onPreviewAction(label)
    else action()
  }

  return (
    <div className="flex h-full w-full flex-col bg-bg-primary text-text-primary">
      <header className="shell-chrome shrink-0 border-b border-border-thin">
        <div
          data-tauri-drag-region
          className={`shell-chrome-bar relative flex items-end ${isMac ? 'pt-[40px]' : 'pt-3'}`}
        >
          <div className="shell-chrome-brand mb-3 flex w-[232px] shrink-0 items-center gap-2.5 px-3">
            <BrandMark size={22} className="text-accent" />
            <div className="min-w-0">
              <p className="m-0 truncate text-[15px] font-semibold tracking-[-0.02em]">
                {t('app.name')}
              </p>
              <p className="m-0 truncate text-[11px] text-text-tertiary">
                {planLabel ?? t('app.tagline')}
              </p>
            </div>
          </div>

          <nav
            className="shell-chrome-nav relative flex min-w-0 flex-1 items-stretch gap-0.5 pl-4"
            aria-label={t('nav.mainNavigation')}
          >
            {NAV_ITEMS.map(({ id, labelKey }) => {
              const active = displayedPage === id
              const label = t(labelKey)
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => go(label, () => navigate(id))}
                  aria-label={label}
                  aria-current={active ? 'page' : undefined}
                  className={`shell-chrome-tab ${active ? 'is-active' : ''}`}
                >
                  {label}
                </button>
              )
            })}
          </nav>

          <div className="mb-2.5 flex shrink-0 items-center gap-1 pr-4">
            <IconButton
              label={t('nav.account')}
              onClick={() =>
                go(t('nav.account'), () => navigate('settings', { pane: 'account' }))
              }
              icon={<CircleUser size={16} strokeWidth={1.8} aria-hidden="true" />}
            />
            <IconButton
              label={t('nav.settings')}
              onClick={() => go(t('nav.settings'), () => navigate('settings'))}
              icon={<Settings size={16} strokeWidth={1.8} aria-hidden="true" />}
            />
            <IconButton
              label={t('settingsModal.tabs.help')}
              onClick={() =>
                go(t('settingsModal.tabs.help'), () => navigate('settings', { pane: 'help' }))
              }
              icon={<CircleHelp size={16} strokeWidth={1.8} aria-hidden="true" />}
            />
            <IconButton
              label={t('shell.github')}
              onClick={() => go(t('shell.github'), () => openUrl(APP_REPO_URL))}
              icon={<Github size={16} strokeWidth={1.8} aria-hidden="true" />}
            />
          </div>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className="shell-chrome-aside flex w-[232px] shrink-0 flex-col gap-3 border-r border-border-thin p-3">
          <UsageCard
            onUpgrade={() => go(t('nav.upgrade'), () => navigate('upgrade'))}
          />

          <section className="shell-aside-block">
            <h2 className="shell-aside-heading">{t('shell.quickLinks')}</h2>
            <div className="flex flex-col gap-0.5">
              {QUICK_LINKS.map(({ id, labelKey, icon: Icon }) => {
                const label = t(labelKey)
                const active = displayedPage === id
                return (
                  <button
                    key={id}
                    type="button"
                    aria-label={label}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => go(label, () => navigate(id))}
                    className={`shell-aside-link ${active ? 'is-active' : ''}`}
                  >
                    <Icon size={15} strokeWidth={1.8} aria-hidden="true" />
                    <span className="truncate">{label}</span>
                  </button>
                )
              })}
            </div>
          </section>

          <section className="shell-aside-block">
            <h2 className="shell-aside-heading">{t('shell.voiceShortcuts')}</h2>
            <div className="flex flex-col gap-2">
              {VOICE_SHORTCUTS.map(({ role, labelKey, icon: Icon }) => {
                const binding = bindings[role][0]
                const hotkey = binding ? hotkeyFromBinding(binding) : null
                return (
                  <div key={role} className="flex items-center justify-between gap-2">
                    <span className="flex min-w-0 items-center gap-1.5 text-[12px] text-text-secondary">
                      <Icon size={13} strokeWidth={1.8} aria-hidden="true" />
                      <span className="truncate">{t(labelKey)}</span>
                    </span>
                    {hotkey ? (
                      <Keycaps hotkey={hotkey} className="scale-90 origin-right" />
                    ) : (
                      <span className="text-[11px] text-text-tertiary">{t('shell.shortcutOff')}</span>
                    )}
                  </div>
                )
              })}
            </div>
          </section>

          <button
            type="button"
            aria-label={accountLabel}
            onClick={() => go(t('nav.account'), () => navigate('settings', { pane: 'account' }))}
            className="shell-aside-account mt-auto flex w-full cursor-pointer items-center gap-2.5 rounded-[12px] border border-border-thin bg-bg-elevated px-2.5 py-2 text-left hover:bg-fill-hover"
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-fill-tough text-text-secondary">
              <CircleUser size={16} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12px] font-medium text-text-primary">
                {accountLabel}
              </span>
              <span className="block truncate text-[11px] text-text-tertiary">
                {user ? (planLabel ?? t('nav.account')) : t('settingsModal.blurbs.account')}
              </span>
            </span>
          </button>
        </aside>

        <main className="flex min-w-[540px] flex-1 flex-col">
          {!onPreviewAction && <AccessibilityBanner />}
          {!onPreviewAction && <CloudServiceBanner />}
          <div
            className={`min-h-0 flex-1 ${displayedPage === 'home' ? 'overflow-hidden' : 'overflow-y-auto'}`}
          >
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}

function IconButton({
  label,
  onClick,
  icon,
}: {
  label: string
  onClick: () => void
  icon: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="grid size-8 cursor-pointer place-items-center rounded-[8px] border-none bg-transparent text-text-secondary hover:bg-fill-hover hover:text-text-primary"
    >
      {icon}
    </button>
  )
}
