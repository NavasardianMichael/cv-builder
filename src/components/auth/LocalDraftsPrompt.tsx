'use client'

import { type FC, useCallback, useEffect, useState } from 'react'
import { App, Button, Modal, Popconfirm } from 'antd'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { getCvsAPI } from '@api/cvs/main'
import { useAuthStore } from '@store/auth/store'
import { useLocalDraftsStore } from '@store/cvs/drafts/store'
import { useCvsListStoreBase } from '@store/cvs/list/store'
import { ERROR_CODES } from '@constants/errors'
import { ROUTES } from '@constants/routes'
import { formatDateTime } from '@helpers/date'
import { classifyError } from '@helpers/error'
import { hasLocalDrafts } from '@helpers/localDraft'
import { reportError } from '@helpers/reportError'

/**
 * Not while signing in (the page is about to send the user on — maybe into a draft), never in
 * the editor (a draft open there is imported as it opens, so asking could delete the CV in hand;
 * and the checkout may be opening), not on the print page. The dashboard, where a sign-in lands,
 * asks.
 */
const QUIET_PATHS: string[] = [
  ROUTES.signIn,
  ROUTES.signUp,
  ROUTES.forgotPassword,
  ROUTES.resetPassword,
  ROUTES.verifyEmail,
  ROUTES.editor,
  ROUTES.render,
]

const canAskOn = (pathname: string): boolean => !QUIET_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`))

/** Checked once per page load and account: closing the dialog means "not now", asked again next visit. */
let checkedFor: string | null = null

/**
 * A guest's CVs kept in this browser (`helpers/localDraft`), met by a signed-in account — this
 * machine's work from before signing in, or someone else's on a shared computer. An account
 * with no CVs simply takes them. One that has CVs is asked: add them beside its own (nothing
 * is replaced), or delete them from this browser. Closing keeps them here, still listed on the
 * dashboard, where opening one adds it.
 */
export const LocalDraftsPrompt: FC = () => {
  const t = useTranslations('LocalDrafts')
  const tCommon = useTranslations('Common')
  const { message } = App.useApp()
  const pathname = usePathname()
  const userId = useAuthStore.use.user()?.id ?? null
  const drafts = useLocalDraftsStore.use.drafts()
  const refresh = useLocalDraftsStore.use.refresh()
  const importAll = useLocalDraftsStore.use.importAll()
  const discard = useLocalDraftsStore.use.discard()
  const [asking, setAsking] = useState(false)
  const [importing, setImporting] = useState(false)
  const allowed = canAskOn(pathname)

  const addToAccount = useCallback(async () => {
    const { imported, left, error } = await importAll()
    if (imported) {
      message.success(t('added', { count: imported }))
      const list = useCvsListStoreBase.getState()
      if (list.isLoaded) list.getCvs().catch((failure: unknown) => reportError(failure, 'localDrafts:reloadList'))
    }
    if (left) {
      const failure = classifyError(error)
      if (!failure.retryable) reportError(error, 'localDrafts:import')
      message.warning(t(failure.code === ERROR_CODES.cvLimitReached ? 'leftLimit' : 'leftFailed', { count: left }))
    }
  }, [importAll, message, t])

  useEffect(() => {
    if (!userId) {
      checkedFor = null
      return
    }
    if (!allowed || checkedFor === userId || !hasLocalDrafts()) return
    checkedFor = userId
    void (async () => {
      try {
        const cvs = await getCvsAPI()
        refresh()
        // Nothing to mix them with: they are this account's CVs, as they would have been.
        if (!cvs.length) return await addToAccount()
        setAsking(true)
      } catch (error) {
        // Unanswered: they stay in this browser, and the next page asks again.
        checkedFor = null
        if (!classifyError(error).retryable) reportError(error, 'localDrafts:check')
      }
    })()
  }, [addToAccount, allowed, refresh, userId])

  const onAdd = async () => {
    setImporting(true)
    try {
      await addToAccount()
    } finally {
      setImporting(false)
      setAsking(false)
    }
  }

  const onDiscard = () => {
    discard(drafts.map((draft) => draft.id))
    message.success(t('discarded'))
    setAsking(false)
  }

  return (
    <Modal
      open={asking && allowed && !!userId && drafts.length > 0}
      title={t('title')}
      onCancel={() => setAsking(false)}
      closable={!importing}
      mask={{ closable: !importing }}
      keyboard={!importing}
      width={480}
      footer={
        <div className='flex flex-wrap justify-end gap-2'>
          <Popconfirm
            title={t('discardConfirm', { count: drafts.length })}
            description={t('discardConfirmText')}
            okText={tCommon('delete')}
            okButtonProps={{ danger: true }}
            cancelText={tCommon('cancel')}
            onConfirm={onDiscard}
          >
            <Button danger disabled={importing}>
              {t('discard')}
            </Button>
          </Popconfirm>
          <Button type='primary' loading={importing} onClick={() => void onAdd()}>
            {t('add')}
          </Button>
        </div>
      }
    >
      <p className='mt-0 text-muted'>{t('text', { count: drafts.length })}</p>
      <ul className='my-4 flex max-h-56 flex-col gap-2 overflow-y-auto p-0'>
        {drafts.map((draft) => (
          <li key={draft.id} className='flex list-none flex-col rounded-lg border border-line px-3 py-2'>
            <span className='truncate font-semibold text-ink'>{draft.doc.title}</span>
            <span className='text-xs text-muted'>{t('saved', { date: formatDateTime(draft.savedAt) })}</span>
          </li>
        ))}
      </ul>
      <p className='mb-0 text-xs text-muted'>{t('later')}</p>
    </Modal>
  )
}
