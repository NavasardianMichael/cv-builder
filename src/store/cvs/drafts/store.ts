import { create } from 'zustand'
import { combine } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import { appendSelectors } from '@store/appendSelectors'
import { importLocalDrafts } from '@helpers/draftImport'
import { clearLocalDraft, listLocalDrafts } from '@helpers/localDraft'
import type { LocalDraftsActions, LocalDraftsState } from './types'

const initialState: LocalDraftsState = {
  drafts: [],
  isLoaded: false,
}

/**
 * A guest's local drafts as the dashboard and the sign-in prompt (`LocalDraftsPrompt`) see them:
 * one list, so a draft the prompt imports or deletes leaves the dashboard at once.
 */
export const useLocalDraftsStoreBase = create<LocalDraftsState & LocalDraftsActions>()(
  immer(
    combine(initialState, (set): LocalDraftsActions => {
      const refresh = () => set({ drafts: listLocalDrafts(), isLoaded: true })
      return {
        refresh,
        importAll: async () => {
          try {
            return await importLocalDrafts(listLocalDrafts().map((draft) => draft.id).reverse())
          } finally {
            refresh()
          }
        },
        discard: (ids) => {
          for (const id of ids) clearLocalDraft(id)
          refresh()
        },
      }
    })
  )
)

export const useLocalDraftsStore = appendSelectors(useLocalDraftsStoreBase)
