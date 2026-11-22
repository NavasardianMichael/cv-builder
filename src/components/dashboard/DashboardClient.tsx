'use client'

import { type FC, useCallback, useEffect, useState } from 'react'
import { PlusOutlined } from '@ant-design/icons'
import { Alert, App, Button, Empty, Skeleton, Tooltip } from 'antd'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useAuthStore } from '@store/auth/store'
import { useLocalDraftsStore } from '@store/cvs/drafts/store'
import { useCvsListStore } from '@store/cvs/list/store'
import type { Cv } from '@store/cvs/single/types'
import { useAccessActive } from '@hooks/useAccess'
import { usePdfDownload } from '@hooks/usePdfDownload'
import { RETURN_TO_QUERY, ROUTES } from '@constants/routes'
import { classifyError, errorCopyKey } from '@helpers/error'
import { hasLocalDrafts, type LocalDraft } from '@helpers/localDraft'
import { reportError } from '@helpers/reportError'
import { ErrorState } from '@components/ui/ErrorState'
import { AccessBanner } from './AccessBanner'
import { CvCard } from './CvCard'

export const DashboardClient: FC = () => {
  const t = useTranslations('Dashboard')
  const tCommon = useTranslations('Common')
  const tErrors = useTranslations('Errors')
  const list = useCvsListStore.use.list()
  const user = useAuthStore.use.user()
  const isResolved = useAuthStore.use.isResolved()
  // Signed out here means a guest whose cookie lists the CVs they bought (src/proxy.ts).
  const isGuest = isResolved && !user
  const accessActive = useAccessActive()
  const isLoaded = useCvsListStore.use.isLoaded()
  const getCvs = useCvsListStore.use.getCvs()
  const duplicateCv = useCvsListStore.use.duplicateCv()
  const deleteCv = useCvsListStore.use.deleteCv()
  const { message, modal } = App.useApp()
  const { download, downloadDraft } = usePdfDownload()
  const router = useRouter()
  const [loadError, setLoadError] = useState<unknown>(null)
  /** The API knows no owner here: signed out and no guest cookie, so no server CVs. */
  const [noOwner, setNoOwner] = useState(false)
  /**
   * This browser's drafts (`helpers/localDraft`). Signed in, they wait for the account's answer
   * (`LocalDraftsPrompt`); opening one meanwhile adds it to the account.
   */
  const drafts = useLocalDraftsStore.use.drafts()
  const refreshDrafts = useLocalDraftsStore.use.refresh()
  const discardDrafts = useLocalDraftsStore.use.discard()

  const load = useCallback(
    () =>
      getCvs().catch((failure: unknown) => {
        if (classifyError(failure).kind === 'unauthorized') return setNoOwner(true)
        reportError(failure, 'dashboard:list')
        setLoadError(failure)
      }),
    [getCvs]
  )

  useEffect(() => {
    void load()
  }, [load])

  // localStorage exists only after hydration; read again on every visit (the editor may have
  // imported one since).
  useEffect(() => refreshDrafts(), [refreshDrafts])

  // Nothing of theirs in this browser and not signed in: the dashboard is the account's.
  const nothingHere = isGuest && noOwner && !drafts.length && !hasLocalDrafts()
  useEffect(() => {
    if (nothingHere) router.replace(`${ROUTES.signIn}?${RETURN_TO_QUERY}=${encodeURIComponent(ROUTES.dashboard)}`)
  }, [nothingHere, router])

  const retry = () => {
    setLoadError(null)
    void load()
  }

  const showError = (failure: unknown) => message.error(tErrors(errorCopyKey(classifyError(failure))))

  const onDuplicate = (cv: Cv) =>
    duplicateCv(cv.id)
      .then(() => message.success(t('duplicated')))
      .catch(showError)

  const onDelete = (cv: Cv) =>
    modal.confirm({
      title: t('deleteTitle', { title: cv.title }),
      content: t('deleteText'),
      okText: tCommon('delete'),
      okButtonProps: { danger: true },
      cancelText: tCommon('cancel'),
      onOk: () =>
        deleteCv(cv.id)
          .then(() => message.success(t('deleted')))
          .catch(showError),
    })

  const onDeleteDraft = (draft: LocalDraft) =>
    modal.confirm({
      title: t('deleteTitle', { title: draft.doc.title }),
      content: t('deleteText'),
      okText: tCommon('delete'),
      okButtonProps: { danger: true },
      cancelText: tCommon('cancel'),
      onOk: () => {
        discardDrafts([draft.id])
        message.success(t('deleted'))
      },
    })

  /** A draft drawn as a CV card; its id opens it in the editor, which imports it when signed in. */
  const draftCv = (draft: LocalDraft): Cv => ({ ...draft.doc, id: draft.id, createdAt: draft.savedAt, updatedAt: draft.savedAt })
  const cvs = list.allIds.map((id) => list.byId[id])
  const loaded = isLoaded || noOwner
  const count = cvs.length + drafts.length

  const body = () => {
    if (loadError) return <ErrorState error={loadError} onRetry={retry} />
    if (!loaded || nothingHere) {
      return (
        <div className='mt-10 grid grid-cols-2 gap-6 md:grid-cols-3 xl:grid-cols-4'>
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton.Node key={index} active className='aspect-210/297 h-auto! w-full! rounded-2xl' />
          ))}
        </div>
      )
    }
    if (!count) {
      return (
        <Empty
          className='mt-12 sm:mt-20'
          description={
            <>
              <strong className='block text-lg text-ink'>{t('emptyTitle')}</strong>
              <span className='text-muted'>{t('emptyText')}</span>
            </>
          }
        >
          <Link href={ROUTES.templates}>
            <Button type='primary'>{t('new')}</Button>
          </Link>
        </Empty>
      )
    }
    return (
      <div className='mt-10 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3 xl:grid-cols-4'>
        {drafts.map((draft) => (
          <CvCard key={draft.id} cv={draftCv(draft)} onDelete={() => onDeleteDraft(draft)} onDownload={() => void downloadDraft(draft.doc)} />
        ))}
        {cvs.map((cv) => (
          <CvCard
            key={cv.id}
            cv={cv}
            onDuplicate={onDuplicate}
            onDelete={onDelete}
            onDownload={(item, variant) => void download(item.id, item.title, variant)}
            designed={accessActive ? 'download' : 'buy'}
          />
        ))}
      </div>
    )
  }

  return (
    <div className='mx-auto max-w-page px-4 py-10 sm:py-20 md:px-6'>
      <div className='flex items-start justify-between gap-4'>
        <div className='min-w-0 flex-1'>
          <h1 className='m-0 font-display text-title font-extrabold tracking-tight text-ink sm:text-4xl'>{t('title')}</h1>
          <p className='mt-2 mb-0 text-muted'>{t('subtitle')}</p>
          <p className='mt-1 mb-0 text-xs text-muted'>{t('kept')}</p>
        </div>
        {/* With no CVs the empty state carries its own button. */}
        {loaded && !loadError && count > 0 && (
          <Tooltip title={t('new')}>
            <Link href={ROUTES.templates} className='shrink-0'>
              <Button color='primary' variant='dashed' size='large' className='bg-transparent!' shape='circle' icon={<PlusOutlined />} aria-label={t('new')} />
            </Link>
          </Tooltip>
        )}
      </div>
      <AccessBanner className='mt-6' />
      {/* Margin on a wrapper: antd's Alert styles are unlayered and reset `margin`. */}
      {isGuest && !nothingHere && (
        <div className='mt-6'>
          <Alert
            type='warning'
            showIcon
            title={t('guestTitle')}
            description={t('guestText')}
            action={
              <Link href={`${ROUTES.signIn}?${RETURN_TO_QUERY}=${encodeURIComponent(ROUTES.dashboard)}`}>
                <Button size='small'>{t('guestSignIn')}</Button>
              </Link>
            }
          />
        </div>
      )}
      {body()}
    </div>
  )
}
