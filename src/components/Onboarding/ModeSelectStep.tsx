import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import {
  Check,
  Cloud,
  HardDrive,
  KeyRound,
  Lock,
  ShieldCheck,
  WifiOff,
  Wallet,
  type LucideIcon,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { isMacPlatform, useAppStore } from '../../stores/appStore'
import { useAuthStore } from '../../stores/authStore'
import { spring } from '../../lib/animations'
import { ProviderLogo } from '../shared/ProviderLogo'
import { CLOUD_MODE_AVAILABLE, type SetupMode } from './modePresets'

export function ModeSelectStep() {
  const { t } = useTranslation()
  const onboardingMode = useAppStore((s) => s.onboardingMode)
  const setOnboardingMode = useAppStore((s) => s.setOnboardingMode)
  const user = useAuthStore((s) => s.user)
  const isMac = isMacPlatform()

  return (
    <div role="radiogroup" aria-label={t('onboarding.steps.chooseMode')} className="space-y-3 py-2">
      <ModeCard
        mode="byok"
        selected={onboardingMode === 'byok'}
        onSelect={setOnboardingMode}
        icon={<ProviderLogo provider="openrouter" />}
        title={t('onboarding.mode.openrouterTitle')}
        badge={t('onboarding.mode.recommended')}
        description={t('onboarding.mode.openrouterDesc')}
        details={[
          { icon: KeyRound, text: t('onboarding.mode.openrouterOneKey') },
          { icon: Wallet, text: t('onboarding.mode.payAsYouGo') },
          { icon: ShieldCheck, text: t('onboarding.mode.keysInKeychain') },
        ]}
      />
      <ModeCard
        mode="local"
        selected={onboardingMode === 'local'}
        onSelect={setOnboardingMode}
        icon={<HardDrive size={18} aria-hidden="true" />}
        title={t('onboarding.mode.localTitle')}
        description={t(isMac ? 'onboarding.mode.localDescMac' : 'onboarding.mode.localDescOther')}
        details={[
          { icon: WifiOff, text: t('onboarding.mode.worksOffline') },
          { icon: Lock, text: t('onboarding.mode.staysOnDevice') },
        ]}
      />
      <ModeCard
        mode="cloud"
        selected={CLOUD_MODE_AVAILABLE && onboardingMode === 'cloud'}
        onSelect={setOnboardingMode}
        disabled={!CLOUD_MODE_AVAILABLE}
        icon={<Cloud size={18} aria-hidden="true" />}
        title={t('onboarding.mode.cloudTitle')}
        badge={CLOUD_MODE_AVAILABLE ? undefined : t('onboarding.mode.comingSoon')}
        description={t('onboarding.mode.cloudDesc')}
        footer={
          <p className="flex items-center gap-1.5 text-[12px] text-text-tertiary">
            <ShieldCheck size={12} aria-hidden="true" />
            {user
              ? t('onboarding.mode.cloudAccountReady', { email: user.email })
              : t('onboarding.mode.cloudAccountNeeded')}
          </p>
        }
      />
    </div>
  )
}

function ModeCard({
  mode,
  selected,
  onSelect,
  disabled = false,
  icon,
  title,
  badge,
  description,
  details = [],
  footer,
}: {
  mode: SetupMode
  selected: boolean
  onSelect: (mode: SetupMode) => void
  disabled?: boolean
  icon: ReactNode
  title: string
  badge?: string
  description: string
  details?: Array<{ icon: LucideIcon; text: string }>
  footer?: ReactNode
}) {
  return (
    <motion.button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-disabled={disabled || undefined}
      disabled={disabled}
      data-mode={mode}
      onClick={() => onSelect(mode)}
      whileTap={disabled ? undefined : { scale: 0.99 }}
      transition={spring.jellyGentle}
      className={`relative w-full rounded-[14px] border p-4 text-left transition-colors ${
        disabled
          ? 'cursor-not-allowed border-dashed border-border bg-bg-secondary/60 opacity-80'
          : selected
            ? 'cursor-pointer border-accent bg-accent/10 shadow-sm'
            : 'cursor-pointer border-border bg-bg-elevated hover:border-text-tertiary'
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`grid h-9 w-9 shrink-0 place-items-center rounded-[10px] ${
            selected ? 'bg-accent/15 text-accent' : 'bg-bg-secondary text-text-secondary'
          }`}
        >
          {icon}
        </div>
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 pr-6">
            <span className="text-[14px] font-semibold text-text-primary">{title}</span>
            {badge && (
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                  disabled ? 'bg-fill-tough text-text-tertiary' : 'bg-accent/10 text-accent'
                }`}
              >
                {badge}
              </span>
            )}
          </div>
          <p className="text-[13px] leading-[18px] text-text-secondary">{description}</p>
          {details.length > 0 && (
            <ul className="flex flex-wrap gap-x-4 gap-y-1">
              {details.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-1.5 text-[12px] text-text-tertiary">
                  <Icon size={12} aria-hidden="true" />
                  {text}
                </li>
              ))}
            </ul>
          )}
          {footer}
        </div>
      </div>
      <span
        aria-hidden="true"
        className={`absolute right-4 top-4 grid h-5 w-5 place-items-center rounded-full border ${
          selected ? 'border-accent bg-accent text-white' : 'border-border bg-bg-primary'
        }`}
      >
        {selected && <Check size={12} />}
      </span>
    </motion.button>
  )
}
