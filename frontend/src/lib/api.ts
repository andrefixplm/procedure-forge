import type {
  Procedure,
  Step,
  Capture,
  Template,
  PaginatedResponse,
  TemplateType,
} from '../types'

const BASE = '/api'

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...init?.headers },
    ...init,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }))
    throw new Error(err.detail ?? 'Request failed')
  }
  return res.json()
}

// Procedures
export const api = {
  procedures: {
    list: (params?: { status?: string; search?: string; limit?: number; offset?: number }) => {
      const q = new URLSearchParams()
      if (params?.status) q.set('status', params.status)
      if (params?.search) q.set('search', params.search)
      if (params?.limit) q.set('limit', String(params.limit))
      if (params?.offset) q.set('offset', String(params.offset))
      return request<PaginatedResponse<Procedure>>(`/procedures?${q}`)
    },
    get: (id: number) => request<Procedure>(`/procedures/${id}`),
    create: (data: { title: string; description?: string; template?: TemplateType; tags?: string }) =>
      request<Procedure>('/procedures', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: Partial<Procedure>) =>
      request<Procedure>(`/procedures/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) =>
      request<{ success: boolean }>(`/procedures/${id}`, { method: 'DELETE' }),
  },

  steps: {
    create: (procedureId: number, data: { title?: string; content?: string; capture_id?: number }) =>
      request<Step>(`/procedures/${procedureId}/steps`, { method: 'POST', body: JSON.stringify(data) }),
    update: (procedureId: number, stepId: number, data: Partial<Step>) =>
      request<Step>(`/procedures/${procedureId}/steps/${stepId}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    delete: (procedureId: number, stepId: number) =>
      request<{ success: boolean }>(`/procedures/${procedureId}/steps/${stepId}`, { method: 'DELETE' }),
    reorder: (procedureId: number, order: number[]) =>
      request<{ success: boolean }>(`/procedures/${procedureId}/steps/reorder`, {
        method: 'POST',
        body: JSON.stringify({ order }),
      }),
  },

  captures: {
    list: (params?: { procedure_id?: number; limit?: number }) => {
      const q = new URLSearchParams()
      if (params?.procedure_id) q.set('procedure_id', String(params.procedure_id))
      if (params?.limit) q.set('limit', String(params.limit))
      return request<PaginatedResponse<Capture>>(`/captures?${q}`)
    },
    get: (id: number) => request<Capture>(`/captures/${id}`),
    screenshot: (mode: string, procedureId?: number, region?: object) =>
      request<Capture>('/captures/screenshot', {
        method: 'POST',
        body: JSON.stringify({ mode, procedure_id: procedureId, region }),
      }),
    upload: (file: File, procedureId?: number) => {
      const form = new FormData()
      form.append('file', file)
      if (procedureId) form.append('procedure_id', String(procedureId))
      return fetch(`${BASE}/captures/upload`, { method: 'POST', body: form }).then(r => r.json()) as Promise<Capture>
    },
    imageUrl: (capture: Capture) => `/captures/${capture.filename}`,
    thumbnailUrl: (capture: Capture) => `/captures/${capture.thumbnail}`,
  },

  export: {
    templates: () => request<{ templates: Template[] }>('/export/templates'),
    pdf: (procedureId: number) =>
      fetch(`${BASE}/export/pdf/${procedureId}`, { method: 'POST' }),
    docx: (procedureId: number) =>
      fetch(`${BASE}/export/docx/${procedureId}`, { method: 'POST' }),
  },
}

export async function downloadExport(procedureId: number, format: 'pdf' | 'docx', title: string) {
  const res = format === 'pdf'
    ? await api.export.pdf(procedureId)
    : await api.export.docx(procedureId)
  if (!res.ok) throw new Error('Export failed')
  const blob = await res.blob()
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${title.replace(/\s+/g, '_')}.${format}`
  a.click()
  URL.revokeObjectURL(url)
}
