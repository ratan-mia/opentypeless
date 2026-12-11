import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Cloud, Loader2, LogIn } from 'lucide-react'
import { isSupabaseConfigured } from '../lib/supabase'
import {
  PROFILE_LANGUAGES,
  PROFILE_TONES,
  type EditableProfileField,
  type Profile,
} from '../lib/nextBornoProfile'
import { useAuthStore } from '../stores/authStore'
import { useProfileStore } from '../stores/profileStore'
import { toast } from './toast-service'

type CloudDraft = Pick<
  Record<EditableProfileField, string>,
  'preferred_language' | 'preferred_tone' | 'professional_summary'
>

function draftFrom(profile: Profile | null): CloudDraft {
  return {
    preferred_language: profile?.preferred_language || 'en',
    preferred_tone: profile?.preferred_tone || 'natural',
    professional_summary: profile?.professional_summary ?? '',
  }
}

export function PersonalizationCloudPanel({
  browserPreview = false,
}: {
  browserPreview?: boolean
}) {
  const { t } = useTranslation()
  const user = useAuthStore((state) => state.user)
  const { profile, loading, saving, error, save, load } = useProfileStore()
  const [draft, setDraft] = useState<CloudDraft>(() => draftFrom(profile))
  const [loadedFrom, setLoadedFrom] = useState<Profile | null>(profile)
  const supabaseReady = isSupabaseConfigured()

  useEffect(() => {
    if (profile !== loadedFrom) {
      setLoadedFrom(profile)
      setDraft(draftFrom(profile))
    }
  }, [loadedFrom, profile])

  if (browserPreview) {
    return (
      <section
        aria-label={t('personalizationCloud.title')}
        className="personalization-cloud mb-6 rounded-[18px] px-5 py-4"
      >
        <div className="flex items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-[12px] bg-accent-light text-accent">
            <Cloud size={16} aria-hidden="true" />
          </span>
          <div>
            <p className="m-0 text-[14px] font-medium text-text-primary">
              {t('personalizationCloud.title')}
            </p>
            <p className="m-0 mt-1 text-[12px] leading-5 text-text-secondary">
              {t('personalizationCloud.signedOut')}
            </p>
          </div>
        </div>
      </section>
    )
  }

  if (!supabaseReady) {
    return (
      <section
        aria-label={t('personalizationCloud.title')}
        className="personalization-cloud mb-6 rounded-[18px] px-5 py-4"
      >
        <p className="m-0 text-[13px] text-text-secondary">{t('account.supabaseNotConfigured')}</p>
      </section>
    )
  }

  if (!user) {
    return (
      <section
        aria-label={t('personalizationCloud.title')}
        className="personalization-cloud mb-6 rounded-[18px] px-5 py-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-[12px] bg-accent-light text-accent">
              <Cloud size={16} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="m-0 text-[14px] font-medium text-text-primary">
                {t('personalizationCloud.title')}
              </p>
              <p className="m-0 mt-1 text-[12px] leading-5 text-text-secondary">
                {t('personalizationCloud.signedOut')}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="btn-accent inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[10px] px-3 text-[13px] font-medium"
            onClick={() => {
              window.location.hash = '#/settings?pane=account'
            }}
          >
            <LogIn size={14} aria-hidden="true" />
            {t('account.signIn')}
          </button>
        </div>
      </section>
    )
  }

  const saved = draftFrom(profile)
  const changed =
    draft.preferred_language !== saved.preferred_language ||
    draft.preferred_tone !== saved.preferred_tone ||
    draft.professional_summary.trim() !== saved.professional_summary.trim()

  return (
    <section
      aria-label={t('personalizationCloud.title')}
      className="personalization-cloud mb-6 rounded-[18px] px-5 py-4"
    >
      <div className="mb-4 flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-[12px] bg-accent-light text-accent">
          <Cloud size={16} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="m-0 text-[14px] font-medium text-text-primary">
            {t('personalizationCloud.title')}
          </p>
          <p className="m-0 mt-1 text-[12px] leading-5 text-text-secondary">
            {t('personalizationCloud.signedIn', {
              name: user.name || user.email || '',
            })}
          </p>
        </div>
      </div>

      {loading && !profile ? (
        <p className="m-0 flex items-center gap-2 text-[13px] text-text-secondary">
          <Loader2 size={14} className="animate-spin" aria-hidden="true" />
          {t('common.loading')}
        </p>
      ) : !profile && error ? (
        <div className="space-y-2" role="alert">
          <p className="m-0 text-[13px] text-error">{t('account.profile.loadFailed')}</p>
          <button
            type="button"
            className="btn-outline inline-flex min-h-8 items-center px-3 text-[12px]"
            onClick={() => void load(user.id)}
          >
            {t('common.retry')}
          </button>
        </div>
      ) : (
        <form
          className="grid gap-3 sm:grid-cols-2"
          onSubmit={async (event) => {
            event.preventDefault()
            try {
              await save({
                preferred_language: draft.preferred_language,
                preferred_tone: draft.preferred_tone,
                professional_summary: draft.professional_summary,
              })
              toast.success(t('account.profile.saved'))
            } catch {
              toast.error(t('account.profile.saveFailed'))
            }
          }}
        >
          <label className="block space-y-1.5 text-[12px] text-text-secondary">
            <span>{t('account.profile.language')}</span>
            <select
              value={draft.preferred_language}
              onChange={(event) =>
                setDraft((previous) => ({ ...previous, preferred_language: event.target.value }))
              }
              className="field-control"
            >
              {PROFILE_LANGUAGES.map((language) => (
                <option key={language} value={language}>
                  {t(`account.profile.languages.${language}`)}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1.5 text-[12px] text-text-secondary">
            <span>{t('personalizationCloud.tone')}</span>
            <select
              value={draft.preferred_tone}
              onChange={(event) =>
                setDraft((previous) => ({ ...previous, preferred_tone: event.target.value }))
              }
              className="field-control"
            >
              {PROFILE_TONES.map((tone) => (
                <option key={tone} value={tone}>
                  {t(`personalizationCloud.tones.${tone}`)}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1.5 text-[12px] text-text-secondary sm:col-span-2">
            <span>{t('account.profile.summary')}</span>
            <textarea
              value={draft.professional_summary}
              onChange={(event) =>
                setDraft((previous) => ({
                  ...previous,
                  professional_summary: event.target.value,
                }))
              }
              rows={3}
              maxLength={2000}
              className="field-control min-h-[84px] resize-y py-2"
              placeholder={t('personalizationCloud.summaryPlaceholder')}
            />
          </label>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={saving || !changed}
              className="btn-primary inline-flex min-h-9 cursor-pointer items-center gap-2 px-4 text-[13px] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving && <Loader2 size={14} className="animate-spin" aria-hidden="true" />}
              {t('personalizationCloud.save')}
            </button>
          </div>
        </form>
      )}
    </section>
  )
}
