import { AxiosError, AxiosHeaders } from 'axios'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { CvDocument } from '@store/cvs/single/types'
import { DEFAULT_TEMPLATE_ID } from '@constants/templates'
import { newCvDocument } from '@helpers/cvFactory'
import { importLocalDraft, importLocalDrafts } from '@helpers/draftImport'
import { importedCvIdOf, listLocalDrafts, readLocalDraft, startLocalDraft, writeLocalDraft } from '@helpers/localDraft'

vi.mock('@helpers/reportError', () => ({ reportError: () => undefined }))

const createCvAPI = vi.fn<(doc: CvDocument) => Promise<{ id: string }>>()
vi.mock('@api/cvs/main', () => ({ createCvAPI: (doc: CvDocument) => createCvAPI(doc) }))

const fakeStorage = (): Storage => {
  const items = new Map<string, string>()
  return {
    get length() {
      return items.size
    },
    key: (index) => [...items.keys()][index] ?? null,
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => void items.set(key, String(value)),
    removeItem: (key) => void items.delete(key),
    clear: () => items.clear(),
  }
}

const apiError = (status: number, code = -1): AxiosError => {
  const config = { headers: new AxiosHeaders() }
  return new AxiosError('refused', 'ERR_BAD_REQUEST', config, null, {
    status,
    statusText: '',
    headers: {},
    config,
    data: { success: false, error: { code, message: 'refused' } },
  })
}

const doc = (title: string) => ({ ...newCvDocument(DEFAULT_TEMPLATE_ID, { sample: false, free: false }), title })

/** An edited draft (so the next one started does not replace it). */
const draft = (title: string): string => {
  const id = startLocalDraft(doc(title))!
  writeLocalDraft(id, doc(title))
  return id
}

let created: string[]

beforeEach(() => {
  vi.stubGlobal('window', { localStorage: fakeStorage() })
  created = []
  createCvAPI.mockReset()
  createCvAPI.mockImplementation(async (sent) => {
    created.push(sent.title)
    return { id: `cv-${created.length}` }
  })
})

describe('importing local drafts to the account', () => {
  it('imports every draft in the order given, even one just opened and never edited', async () => {
    const older = draft('older')
    const fresh = startLocalDraft(doc('fresh, untouched'))!

    expect(await importLocalDrafts([older, fresh])).toEqual({ imported: 2, left: 0, error: null })
    expect(created).toEqual(['older', 'fresh, untouched'])
    expect(listLocalDrafts()).toEqual([])
    expect(importedCvIdOf(older)).toBe('cv-1')
    expect(importedCvIdOf(fresh)).toBe('cv-2')
  })

  it('a draft imported already opens as its CV, never as a second copy', async () => {
    const id = draft('mine')
    await importLocalDrafts([id])

    expect(await importLocalDraft(id)).toBe('cv-1')
    expect(createCvAPI).toHaveBeenCalledTimes(1)
  })

  it('a draft refused by the server stays in this browser; the others still go', async () => {
    const refused = draft('refused')
    const accepted = draft('accepted')
    createCvAPI.mockImplementationOnce(() => Promise.reject(apiError(409, 4010)))

    const result = await importLocalDrafts([refused, accepted])
    expect(result.imported).toBe(1)
    expect(result.left).toBe(1)
    expect(readLocalDraft(refused)?.title).toBe('refused')
    expect(readLocalDraft(accepted)).toBeNull()
    expect(importedCvIdOf(refused)).toBeNull()
  })

  it('a lost session stops the rest and keeps them all', async () => {
    const ids = [draft('a'), draft('b'), draft('c')]
    createCvAPI.mockImplementation(() => Promise.reject(apiError(401)))

    expect((await importLocalDrafts(ids)).left).toBe(3)
    expect(createCvAPI).toHaveBeenCalledTimes(1)
    expect(listLocalDrafts()).toHaveLength(3)
  })

  it('edits saved after the import (a tab still open on it) come back as a CV of their own', async () => {
    const id = draft('first')
    await importLocalDrafts([id])
    writeLocalDraft(id, doc('edited in the other tab'))

    expect(await importLocalDraft(id)).toBe('cv-2')
    expect(created).toEqual(['first', 'edited in the other tab'])
  })

  it('an unknown draft is nothing to import', async () => {
    expect(await importLocalDraft('draft-unknown')).toBeNull()
    expect(createCvAPI).not.toHaveBeenCalled()
  })
})
