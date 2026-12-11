import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Cloud, Loader2, LogIn, UserRound } from 'lucide-react'
import { loadHomeCloudSnapshot } from '../../lib/homeCloud'
import { isSupabaseConfigured } from '../../lib/supabase'
import { useAuthStore } from '../../stores/authStore'
import { displayName, useProfileStore } from '../../stores/profileStore'
import { useRoute } from '../../lib/router'

export function HomeCloudPanel() {
  const { t } = useTranslation()
  const { navigate } = useRoute()
  const user = useAuthStore((state) => state.user)
  const profile = useProfileStore((state) => state.profile)
  const loadProfile = useProfileStore((state) => state.load)
  const supabaseReady = isSupabaseConfigured()
  const [cloudCount, setCloudCount] = useState<number | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!user?.id || !supabaseReady) {
      setCloudCount(null)
      return
    }
    let cancelled = false
    setLoading(true)
    void loadHomeCloudSnapshot(user.id)
      .then(async (snapshot) => {
        if (cancelled) return
        setCloudCount(snapshot.cloudHistoryCount)
        // Refresh the shared profile store so greeting/name stay in sync.
        await loadProfile(user.id)
      })
      .catch(() => {
        if (!cancelled) setCloudCount(null)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [loadProfile, supabaseReady, user?.id])

  if (!supabaseReady) {
    return (
      <section aria-label={t('homeCloud.title')} className="home-cloud px-4 py-3.5">
        <p className="m-0 text-[13px] text-text-secondary">{t('account.supabaseNotConfigured')}</p>
      </section>
    )
  }

  if (!user) {
    return (
      <section aria-label={t('homeCloud.title')} className="home-cloud px-4 py-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-[12px] bg-accent-light text-accent">
              <Cloud size={16} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="m-0 text-[14px] font-medium text-text-primary">{t('homeCloud.title')}</p>
              <p className="m-0 mt-1 text-[12px] leading-5 text-text-secondary">
                {t('homeCloud.signedOut')}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="btn-accent inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[10px] px-3 text-[13px] font-medium"
            onClick={() => navigate('settings', { pane: 'account' })}
          >
            <LogIn size={14} aria-hidden="true" />
            {t('account.signIn')}
          </button>
        </div>
      </section>
    )
  }

  const name = displayName(profile, user.name || user.email)
  const roleLine = [profile?.current_designation, profile?.company].filter(Boolean).join(' · ')

  return (
    <section aria-label={t('homeCloud.title')} className="home-cloud px-4 py-3.5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-[12px] bg-accent-light text-accent">
            {loading ? (
              <Loader2 size={16} className="animate-spin" aria-hidden="true" />
            ) : (
              <UserRound size={16} aria-hidden="true" />
            )}
          </span>
          <div className="min-w-0">
            <p className="m-0 truncate text-[14px] font-medium text-text-primary">
              {name || user.email}
            </p>
            <p className="m-0 mt-1 text-[12px] leading-5 text-text-secondary">
              {roleLine || t('homeCloud.signedIn')}
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {profile?.preferred_language ? (
                <span className="home-cloud-chip">{profile.preferred_language}</span>
              ) : null}
              {profile?.preferred_tone ? (
                <span className="home-cloud-chip">{profile.preferred_tone}</span>
              ) : null}
              <span className="home-cloud-chip">
                {cloudCount == null
                  ? t('homeCloud.backupReady')
                  : t('homeCloud.backupCount', { count: cloudCount })}
              </span>
            </div>
          </div>
        </div>
        <button
          type="button"
          className="btn-outline inline-flex h-9 cursor-pointer items-center rounded-[10px] px-3 text-[13px] font-medium"
          onClick={() => navigate('settings', { pane: 'account' })}
        >
          {t('nav.account')}
        </button>
      </div>
    </section>
  )
}
