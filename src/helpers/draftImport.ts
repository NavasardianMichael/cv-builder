import { createCvAPI } from '@api/cvs/main'
import { dedupe } from './dedupe'
import { classifyError } from './error'
import { finishDraftImport, importedCvIdOf, readLocalDraft } from './localDraft'

/**
 * Saving a guest's local drafts (`localDraft.ts`) to the account they signed in to. A draft
 * leaves this browser only once the server holds it, so a failure keeps it here to try again.
 *
 * Every import runs under one browser-wide lock (Web Locks, shared by all tabs): the editor
 * opening a draft, the sign-in prompt importing them all and a second tab doing either never
 * create the same CV twice — whoever comes second finds the draft gone and its record
 * (`importedCvIdOf`) in its place. Without the API (old browsers) the in-tab dedupe still holds.
 */
const LOCK_NAME = 'cv-builder:draft-import'

const withImportLock = <T>(run: () => Promise<T>): Promise<T> =>
  typeof navigator !== 'undefined' && navigator.locks ? navigator.locks.request(LOCK_NAME, run) : run()

/** Not reentrant (the lock is held by the caller): the server CV's id, or null if nothing to import. */
const importOne = async (draftId: string): Promise<string | null> => {
  const doc = readLocalDraft(draftId)
  if (!doc) return importedCvIdOf(draftId)
  const created = await createCvAPI(doc)
  finishDraftImport(draftId, created.id)
  return created.id
}

/**
 * The server CV a draft is, importing it if this browser still holds it — null when it neither
 * holds it nor has imported it. Rejects as the API did; the draft is then kept.
 */
export const importLocalDraft = (draftId: string): Promise<string | null> =>
  dedupe(`import-draft:${draftId}`, () => withImportLock(() => importOne(draftId)))

export type DraftImportResult = {
  imported: number
  /** Drafts still only in this browser. */
  left: number
  /** The first failure, when any draft was left: what to tell the user. */
  error: unknown
}

/**
 * Imports the given drafts in the order given — oldest first keeps their order in the account's
 * list (latest first). One failing does not stop the rest, unless the session is gone.
 */
export const importLocalDrafts = (draftIds: string[]): Promise<DraftImportResult> =>
  withImportLock(async () => {
    const result: DraftImportResult = { imported: 0, left: 0, error: null }
    for (const [index, draftId] of draftIds.entries()) {
      try {
        // Null: another tab, or the editor, imported it meanwhile — it is in the account.
        if (readLocalDraft(draftId) && (await importOne(draftId))) result.imported++
      } catch (error) {
        result.left++
        result.error ??= error
        if (classifyError(error).kind === 'unauthorized') {
          result.left += draftIds.length - index - 1
          break
        }
      }
    }
    return result
  })
