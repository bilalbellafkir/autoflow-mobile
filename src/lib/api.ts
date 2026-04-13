import * as SecureStore from 'expo-secure-store'
import type {
  Workflow, JobRun, DashboardStats,
  ApiResponse, PaginatedResponse
} from '@/types'

const DEFAULT_BASE = 'http://localhost:4000'
const KEY = 'autoflow_api_url'

export async function getBaseUrl(): Promise<string> {
  const stored = await SecureStore.getItemAsync(KEY)
  return stored ?? DEFAULT_BASE
}

export async function setBaseUrl(url: string): Promise<void> {
  await SecureStore.setItemAsync(KEY, url.replace(/\/$/, ''))
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const base = await getBaseUrl()
  const res = await fetch(`${base}/api${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.message ?? `HTTP ${res.status}`)
  }
  return res.json()
}

export const api = {
  health: async (): Promise<boolean> => {
    try {
      const base = await getBaseUrl()
      const res = await fetch(`${base}/health`)
      return res.ok
    } catch {
      return false
    }
  },

  workflows: {
    list: (page = 1, limit = 20) =>
      request<PaginatedResponse<Workflow>>(`/workflows?page=${page}&limit=${limit}`),
    get: (id: string) =>
      request<ApiResponse<Workflow>>(`/workflows/${id}`),
    toggle: (id: string, status: 'active' | 'paused') =>
      request<ApiResponse<Workflow>>(`/workflows/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
  },

  jobs: {
    list: (workflowId?: string, page = 1, limit = 20) => {
      const params = new URLSearchParams({ page: String(page), limit: String(limit) })
      if (workflowId) params.set('workflowId', workflowId)
      return request<PaginatedResponse<JobRun>>(`/jobs?${params}`)
    },
    get: (id: string) =>
      request<ApiResponse<JobRun>>(`/jobs/${id}`),
    trigger: (workflowId: string) =>
      request<ApiResponse<JobRun>>(`/jobs/trigger/${workflowId}`, { method: 'POST' }),
  },

  stats: {
    get: () => request<ApiResponse<DashboardStats>>('/stats'),
  },
}
