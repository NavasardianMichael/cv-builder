import type { DraftImportResult } from '@helpers/draftImport'
import type { LocalDraft } from '@helpers/localDraft'

export type LocalDraftsState = {
  /** This browser's drafts (`helpers/localDraft`), the last saved first. */
  drafts: LocalDraft[]
  /** Whether localStorage has been read: it exists only after hydration. */
  isLoaded: boolean
}

export type LocalDraftsActions = {
  /** Reads them again from localStorage. */
  refresh: () => void
  /** Saves them to the account (`helpers/draftImport`); those that failed stay. */
  importAll: () => Promise<DraftImportResult>
  /** Deletes them from this browser — only these: one started meanwhile stays. */
  discard: (ids: string[]) => void
}
