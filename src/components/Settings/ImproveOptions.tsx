import { useTranslation } from 'react-i18next'
import { IMPROVE_STYLE_OPTIONS, IMPROVE_TRANSLATE_LANGUAGES } from '../../lib/constants'
import type { ImproveConfig, ImproveStyleId } from '../../stores/appStore'
import { Toggle } from './shared/Toggle'

interface ImproveOptionsProps {
  value: ImproveConfig
  onChange: (value: ImproveConfig) => void
}

export function ImproveOptions({ value, onChange }: ImproveOptionsProps) {
  const { t } = useTranslation()
  const styles = new Set(value.styles)
  const translateTargets = new Set(value.translate_targets)
  const enabledCount = styles.size + translateTargets.size

  const setStyle = (style: ImproveStyleId, enabled: boolean) => {
    if (!enabled && enabledCount <= 1) return
    const next = enabled
      ? [...value.styles, style]
      : value.styles.filter((item) => item !== style)
    onChange({
      styles: IMPROVE_STYLE_OPTIONS.map((option) => option.value).filter((item) =>
        next.includes(item),
      ),
      translate_targets: value.translate_targets,
    })
  }

  const setTranslate = (code: string, enabled: boolean) => {
    if (!enabled && enabledCount <= 1) return
    onChange({
      styles: value.styles,
      translate_targets: enabled
        ? [...value.translate_targets.filter((item) => item !== code), code]
        : value.translate_targets.filter((item) => item !== code),
    })
  }

  return (
    <div className="flex w-full min-w-0 flex-col gap-3" data-testid="improve-options">
      <div className="flex flex-col gap-2">
        <p className="m-0 text-[12px] font-medium uppercase tracking-[0.06em] text-text-tertiary">
          {t('modelsPage.improveStyles')}
        </p>
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
          {IMPROVE_STYLE_OPTIONS.map((option) => {
            const checked = styles.has(option.value)
            return (
              <li
                key={option.value}
                className="flex h-10 items-center justify-between gap-3 rounded-[8px] border border-border px-3"
              >
                <span className="text-[14px] text-text-primary">{t(option.labelKey)}</span>
                <Toggle
                  checked={checked}
                  disabled={checked && enabledCount <= 1}
                  onChange={(next) => setStyle(option.value, next)}
                  ariaLabel={t(option.labelKey)}
                />
              </li>
            )
          })}
        </ul>
      </div>

      <div className="flex flex-col gap-2">
        <p className="m-0 text-[12px] font-medium uppercase tracking-[0.06em] text-text-tertiary">
          {t('modelsPage.improveTranslations')}
        </p>
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
          {IMPROVE_TRANSLATE_LANGUAGES.map((language) => {
            const checked = translateTargets.has(language.value)
            return (
              <li
                key={language.value}
                data-testid={`improve-translate-${language.value}`}
                className="flex h-10 items-center justify-between gap-3 rounded-[8px] border border-border px-3"
              >
                <span className="min-w-0 truncate text-[14px] text-text-primary" lang={language.value}>
                  {language.label}
                  <span className="ml-2 text-[12px] text-text-tertiary">
                    {t(`modelsPage.improveLang.${language.value}`, {
                      defaultValue: language.value.toUpperCase(),
                    })}
                  </span>
                </span>
                <Toggle
                  checked={checked}
                  disabled={checked && enabledCount <= 1}
                  onChange={(next) => setTranslate(language.value, next)}
                  ariaLabel={t('modelsPage.improveTranslateTo', {
                    language: t(`modelsPage.improveLang.${language.value}`, {
                      defaultValue: language.label,
                    }),
                  })}
                />
              </li>
            )
          })}
        </ul>
        <p className="m-0 text-[12px] leading-4 text-text-tertiary">
          {t('modelsPage.improveOptionsHint')}
        </p>
      </div>
    </div>
  )
}
