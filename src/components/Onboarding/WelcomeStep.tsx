import { useTranslation } from 'react-i18next'
import i18n from '../../i18n'
import { invoke } from '@tauri-apps/api/core'
import { UI_LANGUAGES } from '../../lib/constants'
import { useAppStore } from '../../stores/appStore'
import { Check, Globe, Languages, MessageCircleQuestion, Mic, Sparkles } from 'lucide-react'
import { BrandMark } from '../MainLayout/BrandMark'

export function WelcomeStep() {
  const { t } = useTranslation()
  const config = useAppStore((s) => s.config)
  const updateConfig = useAppStore((s) => s.updateConfig)

  const currentLang = config.ui_language || i18n.language || 'en'

  const handleSelectLanguage = (value: string) => {
    i18n.changeLanguage(value)
    try {
      localStorage.setItem('ui_language', value)
    } catch {
      console.error('Failed to cache interface language')
    }
    updateConfig({ ui_language: value })
    invoke('refresh_tray_labels').catch(() => {})
  }

  return (
    <div
      data-welcome-layout=""
      className="mx-auto flex h-full w-full max-w-[880px] items-center gap-10"
    >
      <section className="min-w-0 flex-1">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-border-thin bg-bg-elevated px-3 py-1.5 text-[12px] font-medium text-text-secondary shadow-sm">
          <span className="grid h-5 w-5 place-items-center rounded-full bg-accent text-white">
            <BrandMark size={12} />
          </span>
          Next Borno
          <span aria-hidden="true" className="text-text-tertiary">
            ·
          </span>
          <span lang="bn">নেক্সট বর্ণ</span>
        </div>

        <h1 className="text-[40px] font-bold leading-[46px] tracking-tight text-text-primary">
          {t('onboarding.welcomeHero.title')}
        </h1>
        <p lang="bn" className="mt-2 text-[20px] font-medium leading-7 text-accent">
          আপনি বলুন, নেক্সট বর্ণ লিখবে।
        </p>
        <p className="mt-3 max-w-[420px] text-[15px] leading-[22px] text-text-secondary">
          {t('onboarding.speakToWrite')}
        </p>

        <figure
          aria-label={t('onboarding.welcomeHero.exampleLabel')}
          className="mt-6 max-w-[440px] overflow-hidden rounded-[16px] border border-border-thin bg-bg-elevated shadow-sm"
        >
          <div className="flex items-center gap-3 px-4 py-3">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent/10 text-accent">
              <Mic size={15} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-wide text-text-tertiary">
                {t('onboarding.welcomeHero.youSay')}
              </p>
              <p className="text-[14px] italic text-text-secondary">“ami kal office e jabo na”</p>
            </div>
            <span aria-hidden="true" className="ml-auto flex h-5 items-end gap-[3px]">
              {[8, 14, 10, 18, 12, 6].map((height, index) => (
                <span
                  key={index}
                  className="w-[3px] rounded-full bg-accent/60"
                  style={{ height }}
                />
              ))}
            </span>
          </div>
          <div className="flex items-center gap-3 border-t border-border-thin bg-accent/5 px-4 py-3">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent text-white">
              <Sparkles size={15} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-wide text-text-tertiary">
                {t('onboarding.welcomeHero.weWrite')}
              </p>
              <p lang="bn" className="text-[16px] font-medium text-text-primary">
                আমি কাল অফিসে যাব না।
              </p>
            </div>
          </div>
        </figure>

        <ul className="mt-5 flex flex-wrap gap-2">
          {[
            { mode: 'dictate', icon: Mic },
            { mode: 'translate', icon: Languages },
            { mode: 'ask', icon: MessageCircleQuestion },
          ].map(({ mode, icon: Icon }) => (
            <li
              key={mode}
              title={t(`home.modes.${mode}.description`)}
              className="inline-flex items-center gap-1.5 rounded-full bg-bg-secondary px-3 py-1.5 text-[12px] font-medium text-text-primary"
            >
              <Icon size={13} className="text-accent" aria-hidden="true" />
              {t(`home.modes.${mode}.title`)}
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="welcome-language-title"
        className="w-[300px] shrink-0 rounded-[20px] border border-border-thin bg-bg-elevated p-5 shadow-sm"
      >
        <h2
          id="welcome-language-title"
          className="flex items-center gap-2 text-[15px] font-semibold text-text-primary"
        >
          <Globe size={16} className="text-accent" aria-hidden="true" />
          {t('onboarding.selectLanguage')}
        </h2>
        <p className="mt-1 text-[12px] leading-[17px] text-text-tertiary">
          {t('onboarding.selectLanguageDesc')}
        </p>
        <div data-language-options="" className="mt-4 grid grid-cols-2 gap-2">
          {UI_LANGUAGES.map((lang) => {
            const selected = currentLang === lang.value
            return (
              <button
                key={lang.value}
                type="button"
                aria-pressed={selected}
                onClick={() => handleSelectLanguage(lang.value)}
                className={`flex cursor-pointer items-center justify-between gap-2 rounded-[10px] border px-3 py-2 text-left text-[13px] transition-colors ${
                  selected
                    ? 'border-accent bg-accent/10 font-medium text-accent'
                    : 'border-border-thin bg-bg-primary text-text-primary hover:border-text-tertiary'
                }`}
              >
                <span>{lang.label}</span>
                {selected && <Check size={14} aria-hidden="true" />}
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}
