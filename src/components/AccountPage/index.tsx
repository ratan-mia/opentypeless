import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { BadgeCheck, KeyRound, Loader2, LogOut, MailWarning, ShieldCheck } from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'
import { PasswordRecoveryPanel, SignInPanel } from '../Auth/SignInPanel'
import { PasswordDialog } from './PasswordDialog'
import { ProfileSection } from './ProfileSection'
import { toast } from '../toast-service'

export function AccountPage({ embedded = false }: { embedded?: boolean } = {}) {
  const user = useAuthStore((s) => s.user)
  const passwordRecovery = useAuthStore((s) => s.passwordRecovery)

  const content = !user ? (
    <SignInPanel />
  ) : passwordRecovery ? (
    <PasswordRecoveryPanel />
  ) : (
    <AccountDetails key={user.id} embedded={embedded} />
  )

  return embedded ? (
    <div className={`account-embedded${user ? '' : ' account-embedded-auth'}`}>{content}</div>
  ) : (
    content
  )
}

function AccountDetails({ embedded }: { embedded: boolean }) {
  const { t } = useTranslation()
  const { user, credentialCapability, signOut, changePassword } = useAuthStore()
  const [passwordOpen, setPasswordOpen] = useState(false)
  const [passwordLoading, setPasswordLoading] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const passwordButtonRef = useRef<HTMLButtonElement | null>(null)

  if (!user) return null
  const initial = (user.name || user.email || '?').trim().charAt(0).toUpperCase()
  const capability = credentialCapability === 'present' ? 'present' : 'none'

  return (
    <div className="space-y-8 text-[14px]" data-testid="account-details">
      <h1
        className={
          embedded
            ? 'sr-only'
            : 'text-[24px] font-medium leading-8 text-text-primary'
        }
      >
        {t('account.title')}
      </h1>

      <section className="account-identity relative overflow-hidden rounded-[18px] px-5 py-5">
        <div className="account-identity-glow pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative flex items-center gap-4">
          <div
            aria-hidden="true"
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[16px] bg-accent text-[20px] font-semibold text-white"
          >
            {initial}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="m-0 break-words text-[18px] font-semibold tracking-[-0.02em] text-text-primary">
              {user.name || user.email}
            </h2>
            {user.name && (
              <p className="m-0 mt-0.5 break-all text-[13px] text-text-secondary">{user.email}</p>
            )}
            <p className="m-0 mt-2 flex items-center gap-1 text-[12px] text-text-tertiary">
              {user.emailVerified ? (
                <>
                  <BadgeCheck size={13} className="text-accent" aria-hidden="true" />
                  {t('account.emailVerified')}
                </>
              ) : (
                <>
                  <MailWarning size={13} aria-hidden="true" />
                  {t('account.emailNotVerified')}
                </>
              )}
            </p>
          </div>
        </div>
      </section>

      <ProfileSection />

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-[10px] bg-fill-thin text-text-secondary">
            <ShieldCheck size={15} aria-hidden="true" />
          </span>
          <h3 className="m-0 text-[15px] font-semibold text-text-primary">{t('account.security')}</h3>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            ref={passwordButtonRef}
            type="button"
            onClick={() => setPasswordOpen(true)}
            className="btn-outline inline-flex min-h-9 items-center gap-2 px-3 text-[13px]"
          >
            <KeyRound size={14} aria-hidden="true" />
            {capability === 'present' ? t('account.changePassword') : t('account.setPassword')}
          </button>
          <button
            type="button"
            disabled={signingOut}
            onClick={async () => {
              setSigningOut(true)
              try {
                await signOut()
              } catch {
                toast.error(t('account.networkError'))
              } finally {
                setSigningOut(false)
              }
            }}
            className="btn-outline inline-flex min-h-9 items-center gap-2 px-3 text-[13px] disabled:opacity-50"
          >
            {signingOut ? (
              <Loader2 size={14} className="animate-spin" aria-hidden="true" />
            ) : (
              <LogOut size={14} aria-hidden="true" />
            )}
            {t('account.signOut')}
          </button>
        </div>
        <p className="m-0 text-[12px] leading-5 text-text-tertiary">{t('account.localFirstNote')}</p>
      </section>

      {passwordOpen && (
        <PasswordDialog
          credentialCapability={capability}
          loading={passwordLoading}
          returnFocusRef={passwordButtonRef}
          onCancel={() => setPasswordOpen(false)}
          onSubmit={async (currentPassword, newPassword) => {
            setPasswordLoading(true)
            try {
              await changePassword(currentPassword, newPassword)
              toast.success(t('account.passwordChanged'))
              setPasswordOpen(false)
            } finally {
              setPasswordLoading(false)
            }
          }}
        />
      )}
    </div>
  )
}
