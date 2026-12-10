import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { CheckCircle2, ShieldCheck } from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'
import { SignInPanel } from '../Auth/SignInPanel'

export function AccountStep() {
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)

  if (!user) return <SignInPanel variant="onboarding" />

  return (
    <div className="mx-auto flex max-w-[280px] flex-col items-center gap-6 py-4">
      <motion.div
        className="flex h-20 w-20 items-center justify-center rounded-full bg-success/10"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 500, damping: 20 }}
      >
        <CheckCircle2 size={36} className="text-success" aria-hidden="true" />
      </motion.div>
      <div className="text-center">
        <p className="text-[13px] text-text-secondary">{t('onboarding.account.signedInAs')}</p>
        <p className="mt-1 text-[15px] font-medium text-text-primary">{user.email}</p>
      </div>
      <p className="flex items-center gap-1.5 text-center text-[12px] text-text-secondary">
        <ShieldCheck size={13} aria-hidden="true" />
        {t('account.localFirstNote')}
      </p>
    </div>
  )
}
