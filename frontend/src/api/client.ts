const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api'

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const token = localStorage.getItem('token')
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options?.headers as Record<string, string>),
  }
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }))
    throw new Error(err.detail || 'Request failed')
  }
  return res.json()
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'POST', body: body ? JSON.stringify(body) : undefined }),
  put: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PUT', body: body ? JSON.stringify(body) : undefined }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
}

// === 访客 token 管理 ===
const VISITOR_TOKEN_KEY = 'visitor_session_token'
const VISITOR_INFO_KEY = 'visitor_info'

export function getVisitorToken(): string | null {
  return localStorage.getItem(VISITOR_TOKEN_KEY)
}

export function setVisitorToken(token: string) {
  localStorage.setItem(VISITOR_TOKEN_KEY, token)
}

export function clearVisitorToken() {
  localStorage.removeItem(VISITOR_TOKEN_KEY)
  localStorage.removeItem(VISITOR_INFO_KEY)
}

export function getVisitorInfo(): VisitorInfo | null {
  try {
    const info = localStorage.getItem(VISITOR_INFO_KEY)
    return info ? JSON.parse(info) : null
  } catch {
    return null
  }
}

export function setVisitorInfo(info: VisitorInfo) {
  localStorage.setItem(VISITOR_INFO_KEY, JSON.stringify(info))
  if (info.session_token) {
    setVisitorToken(info.session_token)
  }
}

export function clearVisitor() {
  clearVisitorToken()
}

import type { VisitorInfo } from '../types'
