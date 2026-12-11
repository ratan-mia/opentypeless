import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Cloud, Loader2, LogIn, RefreshCw } from 'lucide-react'
import { isSupabaseConfigured } from '../../lib/supabase'
import {
  countCloudDictationHistory,
  syncDictationHistoryToCloud,
} from '../../lib/dictationHistoryCloud'
import { useAuthStore } from '../../stores/authStore'
import type { HistoryEntry } from '../../stores/appStore'
import { toast } from '../toast-service'

interface Props {
  entries: HistoryEntry[]
}

export function HistoryCloudPanel({ entries }: Props) {
  const { t } = useTranslation()
  const user = useAuthStore((state) => state.user)
  const supabaseReady = isSupabaseConfigured()
  const [cloudCount, setCloudCount] = useState<number | null>(null)
  const [loadingCount, setLoadingCount] = useState(false)
  const [syncing, setSyncing] = useState(false)

  const refreshCount = useCallback(async () => {
    if (!user?.id || !supabaseReady) {
      setCloudCount(null)
      return
    }
    setLoadingCount(true)
    try {
      setCloudCount(await countCloudDictationHistory(user.id))
    } catch {
      setCloudCount(null)
    } finally {
      setLoadingCount(false)
    }
  }, [supabaseReady, user?.id])

  useEffect(() => {
    void refreshCount()
  }, [refreshCount])

  const handleSync = async () => {
    if (!user?.id || syncing) return
    const syncable = entries.filter(
      (entry) => entry.raw_text.trim() || entry.polished_text.trim() || entry.answer_text?.trim(),
    )
    if (syncable.length === 0) {
      toast.error(t('historyCloud.nothingToSync'))
      return
    }
    setSyncing(true)
    try {
      const synced = await syncDictationHistoryToCloud(user.id, syncable, {
        deviceLabel: typeof navigator !== 'undefined' ? navigator.platform : null,
      })
      toast.success(t('historyCloud.synced', { count: synced }))
      await refreshCount()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('historyCloud.syncFailed'))
    } finally {
      setSyncing(false)
    }
  }

  if (!supabaseReady) {
    return (
      <section aria-label={t('historyCloud.title')} className="history-cloud mb-5 px-4 py-3.5">
        <p className="m-0 text-[13px] text-text-secondary">{t('account.supabaseNotConfigured')}</p>
      </section>
    )
  }

  if (!user) {
    return (
      <section aria-label={t('historyCloud.title')} className="history-cloud mb-5 px-4 py-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-[12px] bg-accent-light text-accent">
              <Cloud size={16} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="m-0 text-[14px] font-medium text-text-primary">{t('historyCloud.title')}</p>
              <p className="m-0 mt-1 text-[12px] leading-5 text-text-secondary">
                {t('historyCloud.signedOut')}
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

  return (
    <section aria-label={t('historyCloud.title')} className="history-cloud mb-5 px-4 py-3.5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-[12px] bg-accent-light text-accent">
            <Cloud size={16} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="m-0 text-[14px] font-medium text-text-primary">{t('historyCloud.title')}</p>
            <p className="m-0 mt-1 text-[12px] leading-5 text-text-secondary">
              {loadingCount
                ? t('common.loading')
                : cloudCount === null
                  ? t('historyCloud.countUnknown')
                  : t('historyCloud.count', { count: cloudCount })}
            </p>
          </div>
        </div>
        <button
          type="button"
          disabled={syncing}
          onClick={() => void handleSync()}
          className="btn-outline inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[10px] px-3 text-[13px] font-medium disabled:opacity-50"
        >
          {syncing ? (
            <Loader2 size={14} className="animate-spin" aria-hidden="true" />
          ) : (
            <RefreshCw size={14} aria-hidden="true" />
          )}
          {syncing ? t('historyCloud.syncing') : t('historyCloud.syncNow')}
        </button>
      </div>
    </section>
  )
}
