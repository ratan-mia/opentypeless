import { describe, expect, it, vi } from 'vitest'
import {
  cleanProfilePatch,
  fetchProfile,
  isValidProfileUrl,
  updateProfile,
} from '../nextBornoProfile'
import type { NextBornoClient } from '../supabase'

function fakeClient(result: { data: unknown; error: { message: string } | null }) {
  const calls: Array<[string, unknown[]]> = []
  const chain: Record<string, unknown> = {}
  for (const name of ['select', 'eq', 'update']) {
    chain[name] = (...args: unknown[]) => {
      calls.push([name, args])
      return chain
    }
  }
  chain.maybeSingle = async () => result
  chain.single = async () => result
  const updateUser = vi.fn().mockResolvedValue({ data: {}, error: null })
  const client = {
    from: (table: string) => {
      calls.push(['from', [table]])
      return chain
    },
    auth: { updateUser },
  } as unknown as NextBornoClient
  return { client, calls, updateUser }
}

const row = { id: 'u1', full_name: 'Rahim Uddin', preferred_name: null }

describe('profile data', () => {
  it('reads the signed-in person’s row', async () => {
    const { client, calls } = fakeClient({ data: row, error: null })
    await expect(fetchProfile('u1', client)).resolves.toEqual(row)
    expect(calls).toContainEqual(['from', ['profiles']])
    expect(calls).toContainEqual(['eq', ['id', 'u1']])
  })

  it('reports database errors', async () => {
    const { client } = fakeClient({ data: null, error: { message: 'permission denied' } })
    await expect(fetchProfile('u1', client)).rejects.toThrow('permission denied')
  })

  it('sends only editable, trimmed fields and keeps the sign-in name in step', async () => {
    const { client, calls, updateUser } = fakeClient({ data: row, error: null })
    await updateProfile(
      'u1',
      { full_name: '  Rahim Uddin ', company: '', id: 'someone-else' } as never,
      client,
    )
    expect(calls).toContainEqual(['update', [{ full_name: 'Rahim Uddin', company: null }]])
    expect(updateUser).toHaveBeenCalledWith({ data: { full_name: 'Rahim Uddin' } })
  })

  it('does not touch the sign-in record when the name is unchanged', async () => {
    const { client, updateUser } = fakeClient({ data: row, error: null })
    await updateProfile('u1', { location: 'Dhaka' }, client)
    expect(updateUser).not.toHaveBeenCalled()
  })

  it('cleans patches', () => {
    expect(cleanProfilePatch({ preferred_language: '' })).toEqual({})
    expect(cleanProfilePatch({ preferred_language: 'bn', location: ' ' })).toEqual({
      preferred_language: 'bn',
      location: null,
    })
  })

  it('accepts only web links', () => {
    expect(isValidProfileUrl('')).toBe(true)
    expect(isValidProfileUrl('https://linkedin.com/in/rahim')).toBe(true)
    expect(isValidProfileUrl('javascript:alert(1)')).toBe(false)
    expect(isValidProfileUrl('linkedin.com/in/rahim')).toBe(false)
  })
})
