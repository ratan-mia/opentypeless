import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Loader2, UserRound } from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'
import { useProfileStore } from '../../stores/profileStore'
import {
  EDITABLE_PROFILE_FIELDS,
  PROFILE_LANGUAGES,
  isValidProfileUrl,
  type EditableProfileField,
  type Profile,
} from '../../lib/nextBornoProfile'
import { toast } from '../toast-service'

type Draft = Record<EditableProfileField, string>

function draftFrom(profile: Profile | null): Draft {
  const draft = {} as Draft
  for (const field of EDITABLE_PROFILE_FIELDS) draft[field] = profile?.[field] ?? ''
  if (!draft.preferred_language) draft.preferred_language = 'en'
  if (!draft.preferred_tone) draft.preferred_tone = 'natural'
  return draft
}

const TEXT_FIELDS: Array<{ field: EditableProfileField; key: string; type?: string }> = [
  { field: 'full_name', key: 'fullName' },
  { field: 'preferred_name', key: 'preferredName' },
  { field: 'current_designation', key: 'designation' },
  { field: 'company', key: 'company' },
  { field: 'location', key: 'location' },
  { field: 'linkedin_url', key: 'linkedin', type: 'url' },
  { field: 'portfolio_url', key: 'portfolio', type: 'url' },
]

export function ProfileSection() {
  const { t } = useTranslation()
  const { profile, loading, saving, error } = useProfileStore()
  const save = useProfileStore((s) => s.save)
  const load = useProfileStore((s) => s.load)
  const userId = useAuthStore((s) => s.user?.id)
  const [draft, setDraft] = useState<Draft>(() => draftFrom(profile))
  const [loadedFrom, setLoadedFrom] = useState<Profile | null>(profile)
  const [formError, setFormError] = useState<string | null>(null)

  // Refill the form when a fresh copy of the profile arrives from Supabase.
  if (profile !== loadedFrom) {
    setLoadedFrom(profile)
    setDraft(draftFrom(profile))
  }

  const saved = draftFrom(profile)
  const changed = EDITABLE_PROFILE_FIELDS.filter((field) => draft[field] !== saved[field])

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setFormError(null)
    if (!isValidProfileUrl(draft.linkedin_url) || !isValidProfileUrl(draft.portfolio_url)) {
      setFormError(t('account.profile.invalidUrl'))
      return
    }
    const patch = Object.fromEntries(changed.map((field) => [field, draft[field]]))
    try {
      await save(patch)
      toast.success(t('account.profile.saved'))
    } catch {
      setFormError(t('account.profile.saveFailed'))
    }
  }

  const inputClass =
    'w-full rounded-[8px] border border-border bg-bg-primary px-3 py-2 text-[13px] text-text-primary outline-none focus:border-accent'

  return (
    <section
      className="account-profile-panel space-y-3"
      aria-labelledby="profile-title"
      data-testid="profile-section"
    >
      <div>
        <h3
          id="profile-title"
          className="m-0 flex items-center gap-2 text-[13px] font-semibold text-text-primary"
        >
          <UserRound size={14} aria-hidden="true" />
          {t('account.profile.title')}
        </h3>
        <p className="m-0 mt-1 text-[12px] text-text-tertiary">{t('account.profile.subtitle')}</p>
      </div>

      {loading && !profile ? (
        <p className="flex items-center gap-2 text-[13px] text-text-secondary">
          <Loader2 size={14} className="animate-spin" aria-hidden="true" />
          {t('common.loading')}
        </p>
      ) : !profile && error ? (
        <div className="space-y-2" role="alert">
          <p className="m-0 text-[13px] text-error">{t('account.profile.loadFailed')}</p>
          {userId && (
            <button
              type="button"
              className="btn-outline inline-flex min-h-8 items-center px-3 text-[12px]"
              onClick={() => void load(userId)}
            >
              {t('common.retry')}
            </button>
          )}
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-3" noValidate>
          <div className="grid grid-cols-2 gap-3">
            {TEXT_FIELDS.map(({ field, key, type }) => (
              <label key={field} className="block space-y-1 text-[12px] text-text-secondary">
                <span>{t(`account.profile.${key}`)}</span>
                <input
                  type={type ?? 'text'}
                  value={draft[field]}
                  onChange={(event) => setDraft({ ...draft, [field]: event.target.value })}
                  className={inputClass}
                  maxLength={type === 'url' ? 500 : 120}
                />
              </label>
            ))}
            <label className="block space-y-1 text-[12px] text-text-secondary">
              <span>{t('account.profile.language')}</span>
              <select
                value={draft.preferred_language}
                onChange={(event) => setDraft({ ...draft, preferred_language: event.target.value })}
                className={inputClass}
              >
                {PROFILE_LANGUAGES.map((language) => (
                  <option key={language} value={language}>
                    {t(`account.profile.languages.${language}`)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="block space-y-1 text-[12px] text-text-secondary">
            <span>{t('account.profile.summary')}</span>
            <textarea
              value={draft.professional_summary}
              onChange={(event) => setDraft({ ...draft, professional_summary: event.target.value })}
              rows={3}
              maxLength={2000}
              className={`${inputClass} resize-y`}
            />
          </label>
          {formError && (
            <p role="alert" className="m-0 text-[12px] text-error">
              {formError}
            </p>
          )}
          <button
            type="submit"
            disabled={saving || changed.length === 0}
            className="btn-primary inline-flex min-h-9 items-center gap-2 px-4 text-[13px] disabled:opacity-50"
          >
            {saving && <Loader2 size={14} className="animate-spin" aria-hidden="true" />}
            {t('account.profile.save')}
          </button>
        </form>
      )}
    </section>
  )
}
