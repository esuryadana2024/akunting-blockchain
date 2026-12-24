import { readonly, shallowRef } from 'vue'
import type { Router } from 'vue-router'
import { groups } from './navigation'

declare module 'vue-router' {
  interface RouteMeta {
    accounting?: boolean
    requiresAccount?: boolean
    pageKey?: string
    enforceAccount?: boolean
  }
}

export type PagePermission = 'view' | 'edit'
export type AccountRole = 'admin' | 'member'

export interface Account {
  id: number
  name: string
  email: string
  role: AccountRole
  active: boolean
  permissions: Record<string, PagePermission>
}

export type AccountInput = Omit<Account, 'id'> & { password?: string }

const adminOnlyPages = new Set(['pengguna', 'cadangkan-data', 'cetak-ekspor'])
export const permissionGroups = groups
  .map(group => ({ ...group, items: group.items.filter(item => !adminOnlyPages.has(item.key)) }))
  .filter(group => group.items.length)
const pages = groups.flatMap(group => group.items)

export function pagePermission(account: Account | null, pageKey: string): PagePermission | undefined {
  if (!account?.active) return
  if (account.role === 'admin') return 'edit'
  if (adminOnlyPages.has(pageKey)) return
  const permission = account.permissions[pageKey]
  if (permission === 'view' || permission === 'edit') return permission
}

export function visibleGroups(account: Account | null) {
  return groups
    .map(group => ({ ...group, items: group.items.filter(item => pagePermission(account, item.key)) }))
    .filter(group => group.items.length)
}

export function accountHome(account: Account | null): string {
  return pages.find(item => pagePermission(account, item.key))?.path ?? '/akses-ditolak'
}

export function canOpenPath(account: Account | null, path: string): boolean {
  const item = pages.find(item => item.path === path)
  return !!item && !!pagePermission(account, item.key)
}

export function accountingDestination(router: Router, account: Account, redirect: unknown): string {
  if (typeof redirect === 'string' && redirect.startsWith('/') &&
      !redirect.startsWith('//') && !redirect.includes('\\')) {
    const destination = router.resolve(redirect)
    const key = destination.meta.pageKey
    if (key && pagePermission(account, key)) return destination.fullPath
  }
  return accountHome(account)
}

const sessionAccount = shallowRef<Account | null>(null)
let sessionRevision = 0
export const currentAccount = readonly(sessionAccount)

class AccountRequestError extends Error {
  constructor(readonly status: number, message: string) {
    super(message)
  }
}

async function request<T>(path: string, method = 'GET', data?: object | FormData, csrf?: string): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  const isMultipart = typeof FormData !== 'undefined' && data instanceof FormData
  if (data && !isMultipart) headers['Content-Type'] = 'application/json'
  if (csrf) headers['X-CSRF-TOKEN'] = csrf

  let response: Response
  try {
    response = await fetch(path, {
      method,
      credentials: 'same-origin',
      headers,
      body: data ? (isMultipart ? data : JSON.stringify(data)) : undefined,
    })
  } catch {
    throw new Error('Layanan akun tidak dapat dihubungi. Coba lagi.')
  }
  if (response.status === 204) return undefined as T
  const payload = await response.json().catch(() => undefined)
  if (!response.ok) {
    const validationMessage = Object.values(payload?.errors ?? {}).flat().find(value => typeof value === 'string')
    const message = response.status === 419 ? 'Sesi telah kedaluwarsa. Coba lagi.'
      : response.status === 403 ? 'Akun Anda tidak memiliki izin untuk tindakan ini.'
      : response.status === 401 ? 'Email atau kata sandi salah, atau sesi telah berakhir.'
      : response.status === 429 ? 'Terlalu banyak percobaan. Coba lagi nanti.'
      : response.status < 500 && typeof validationMessage === 'string' ? validationMessage
      : response.status < 500 && typeof payload?.message === 'string' ? payload.message
      : 'Layanan akun tidak dapat memproses permintaan. Coba lagi.'
    throw new AccountRequestError(response.status, message)
  }
  if (!payload) throw new Error('Layanan akun memberikan respons yang tidak dapat dibaca.')
  return payload as T
}

async function write<T>(path: string, method: 'POST' | 'PUT', data?: object): Promise<T> {
  const { token } = await request<{ token: string }>('/api/auth/csrf')
  return request<T>(path, method, data, token)
}

export async function refreshAccount(): Promise<Account | null> {
  const revision = sessionRevision
  try {
    const { user } = await request<{ user: Account }>('/api/auth/me')
    if (revision === sessionRevision) sessionAccount.value = user.active ? user : null
  } catch (error) {
    if (revision !== sessionRevision) return sessionAccount.value
    sessionAccount.value = null
    if (!(error instanceof AccountRequestError && [401, 403].includes(error.status))) throw error
  }
  return sessionAccount.value
}

export async function refreshActionAccount(router?: Router): Promise<Account | null> {
  const from = router?.currentRoute.value
  let account: Account | null
  try {
    account = await refreshAccount()
  } catch (error) {
    if (router && from && from === router.currentRoute.value) {
      void router.replace({ name: 'sia-login', query: { redirect: from.fullPath, unavailable: '1' } })
    }
    throw error
  }
  if (router && from && from === router.currentRoute.value) {
    if (!account) void router.replace({ name: 'sia-login', query: { redirect: from.fullPath } })
    else if (from.meta.pageKey && !pagePermission(account, from.meta.pageKey)) {
      void router.replace({ name: 'sia-access-denied' })
    }
  }
  return account
}

export async function signIn(email: string, password: string): Promise<Account> {
  const { user } = await write<{ user: Account }>('/api/auth/login', 'POST', { email, password })
  sessionRevision++
  sessionAccount.value = user
  return user
}

export async function signOut(): Promise<void> {
  try {
    await write('/api/auth/logout', 'POST')
  } catch (error) {
    if (!(error instanceof AccountRequestError && error.status === 401)) throw error
  }
  sessionRevision++
  sessionAccount.value = null
}

export async function listAccounts(): Promise<Account[]> {
  const { users } = await request<{ users: Account[] }>('/api/accounts')
  return users
}

export async function saveAccount(id: number | undefined, data: AccountInput): Promise<Account> {
  const { user } = id === undefined
    ? await write<{ user: Account }>('/api/accounts', 'POST', data)
    : await write<{ user: Account }>(`/api/accounts/${id}`, 'PUT', data)
  if (sessionAccount.value?.id === user.id) {
    sessionRevision++
    sessionAccount.value = user
  }
  return user
}

export async function uploadProductImage(file: File): Promise<{ path: string; url: string }> {
  const { token } = await request<{ token: string }>('/api/auth/csrf')
  const data = new FormData()
  data.append('image', file)
  const response = await request<{ data: { path: string; url: string } }>(
    '/api/master-data/produk/image', 'POST', data, token)
  return response.data
}

export async function saveMasterProduct(
  id: string | undefined, values: Record<string, string | number>, lines: Record<string, string | number>[]
): Promise<{ id: string; values: Record<string, string | number>; lines: Record<string, string | number>[]; metadataOnly?: boolean }> {
  try {
    const path = id ? `/api/master-data/produk/${id}` : '/api/master-data/produk'
    const response = await write<{ data: { id: string; values: Record<string, string | number>; lines: Record<string, string | number>[] } }>(
      path, id ? 'PUT' : 'POST', { values, lines })
    return response.data
  } catch (error) {
    if (!id || !(values.imageUrl) || !(error instanceof AccountRequestError)
      || error.status !== 422 || !error.message.includes('referensi yang tersedia')) throw error
    const metadataValues = Object.fromEntries(['code', 'name', 'description', 'imageUrl', 'price']
      .map(key => [key, values[key] ?? '']))
    const response = await write<{ data: { id: string; values: Record<string, string | number>; lines: Record<string, string | number>[] } }>(
      `/api/master-data/produk/${id}/image`, 'PUT', { values: metadataValues })
    return { ...response.data, metadataOnly: true }
  }
}
