import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { openMacKeyboardSettings } from '../../lib/tauri'

export function MacFnKeyboardSetup() {
  const { t } = useTranslation()
  const [openFailed, setOpenFailed] = useState(false)

  return (
    <div className="max-w-[42ch] text-[12px] leading-5 text-text-tertiary">
      <p className="m-0">{t('onboarding.desktopPractice.fnSettingsHint')}</p>
      <button
        type="button"
        className="mt-1.5 cursor-pointer text-[12px] font-medium text-accent hover:underline"
        onClick={() => {
          setOpenFailed(false)
          void openMacKeyboardSettings().catch(() => setOpenFailed(true))
        }}
      >
        {t('onboarding.desktopPractice.openKeyboardSettings')}
      </button>
      {openFailed && (
        <p role="alert" className="mt-1 m-0 text-error">
          {t('onboarding.desktopPractice.openKeyboardSettingsFailed')}
        </p>
      )}
    </div>
  )
}
