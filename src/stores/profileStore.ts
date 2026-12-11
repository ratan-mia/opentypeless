import { create } from 'zustand'
import {
  ensureProfile,
  updateProfile,
  type Profile,
  type ProfilePatch,
} from '../lib/nextBornoProfile'
import { useAuthStore } from './authStore'

interface ProfileState {
  profile: Profile | null
  loading: boolean
  saving: boolean
  error: string | null
  load: (userId: string) => Promise<void>
  save: (patch: ProfilePatch) => Promise<void>
  clear: () => void
}

export const useProfileStore = create<ProfileState>()((set, get) => ({
  profile: null,
  loading: false,
  saving: false,
  error: null,

  load: async (userId) => {
    set({ loading: true, error: null })
    try {
      const profile = await ensureProfile(userId)
      // Ignore a late answer for someone who has since signed out or switched accounts.
      if (useAuthStore.getState().user?.id !== userId) return
      set({ profile, loading: false, error: null })
    } catch (error) {
      set({ loading: false, error: error instanceof Error ? error.message : String(error) })
    }
  },

  save: async (patch) => {
    const userId = useAuthStore.getState().user?.id
    if (!userId) throw new Error('Not signed in')
    set({ saving: true, error: null })
    try {
      const profile = await updateProfile(userId, patch)
      set({ profile, saving: false })
      const user = useAuthStore.getState().user
      if (user?.id === userId && 'full_name' in patch) {
        useAuthStore.setState({ user: { ...user, name: profile.full_name } })
      }
    } catch (error) {
      set({ saving: false, error: error instanceof Error ? error.message : String(error) })
      throw error
    }
  },

  clear: () => {
    if (get().profile || get().error) set({ profile: null, error: null, loading: false })
  },
}))

/** Loads the profile whenever someone signs in and forgets it on sign-out. Returns unsubscribe. */
export function startProfileSync(): () => void {
  let currentId: string | null = null
  const apply = (userId: string | null) => {
    if (userId === currentId) return
    currentId = userId
    if (userId) void useProfileStore.getState().load(userId)
    else useProfileStore.getState().clear()
  }
  apply(useAuthStore.getState().user?.id ?? null)
  return useAuthStore.subscribe((state) => apply(state.user?.id ?? null))
}

/** Name to greet the person with: preferred name, then full name, then the sign-in name. */
export function displayName(profile: Profile | null, fallback: string | null | undefined) {
  return profile?.preferred_name?.trim() || profile?.full_name?.trim() || fallback?.trim() || null
}
