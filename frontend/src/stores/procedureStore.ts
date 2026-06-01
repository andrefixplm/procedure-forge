import { create } from 'zustand'
import type { Procedure, Step, Capture, TemplateType } from '../types'
import { api } from '../lib/api'

interface ProcedureState {
  procedures: Procedure[]
  total: number
  activeProcedure: Procedure | null
  steps: Step[]
  captures: Capture[]
  loading: boolean
  error: string | null

  fetchProcedures: (params?: { status?: string; search?: string }) => Promise<void>
  fetchProcedure: (id: number) => Promise<void>
  createProcedure: (data: { title: string; description?: string; template?: TemplateType }) => Promise<Procedure>
  updateProcedure: (id: number, data: Partial<Procedure>) => Promise<void>
  deleteProcedure: (id: number) => Promise<void>

  addStep: (procedureId: number, data?: { title?: string; content?: string }) => Promise<Step>
  updateStep: (procedureId: number, stepId: number, data: Partial<Step>) => Promise<void>
  deleteStep: (procedureId: number, stepId: number) => Promise<void>
  reorderSteps: (procedureId: number, order: number[]) => Promise<void>

  fetchCaptures: (procedureId: number) => Promise<void>
  screenshotCapture: (mode: string, procedureId?: number) => Promise<Capture>
  uploadCapture: (file: File, procedureId?: number) => Promise<Capture>

  setActiveProcedure: (p: Procedure | null) => void
  setError: (err: string | null) => void
}

export const useProcedureStore = create<ProcedureState>((set, get) => ({
  procedures: [],
  total: 0,
  activeProcedure: null,
  steps: [],
  captures: [],
  loading: false,
  error: null,

  fetchProcedures: async (params) => {
    set({ loading: true, error: null })
    try {
      const res = await api.procedures.list(params)
      set({ procedures: res.items, total: res.total })
    } catch (e: unknown) {
      set({ error: (e as Error).message })
    } finally {
      set({ loading: false })
    }
  },

  fetchProcedure: async (id) => {
    set({ loading: true, error: null })
    try {
      const procedure = await api.procedures.get(id)
      const steps = (procedure.steps ?? []).sort((a, b) => a.order - b.order)
      set({ activeProcedure: procedure, steps })
    } catch (e: unknown) {
      set({ error: (e as Error).message })
    } finally {
      set({ loading: false })
    }
  },

  createProcedure: async (data) => {
    const procedure = await api.procedures.create(data)
    set(state => ({ procedures: [procedure, ...state.procedures] }))
    return procedure
  },

  updateProcedure: async (id, data) => {
    const updated = await api.procedures.update(id, data)
    set(state => ({
      procedures: state.procedures.map(p => p.id === id ? updated : p),
      activeProcedure: state.activeProcedure?.id === id ? updated : state.activeProcedure,
    }))
  },

  deleteProcedure: async (id) => {
    await api.procedures.delete(id)
    set(state => ({
      procedures: state.procedures.filter(p => p.id !== id),
      activeProcedure: state.activeProcedure?.id === id ? null : state.activeProcedure,
    }))
  },

  addStep: async (procedureId, data = {}) => {
    const step = await api.steps.create(procedureId, data)
    set(state => ({ steps: [...state.steps, step] }))
    return step
  },

  updateStep: async (procedureId, stepId, data) => {
    const updated = await api.steps.update(procedureId, stepId, data)
    set(state => ({
      steps: state.steps.map(s => s.id === stepId ? updated : s),
    }))
  },

  deleteStep: async (procedureId, stepId) => {
    await api.steps.delete(procedureId, stepId)
    set(state => ({ steps: state.steps.filter(s => s.id !== stepId) }))
  },

  reorderSteps: async (procedureId, order) => {
    await api.steps.reorder(procedureId, order)
    const steps = get().steps
    const reordered = order.map((id, idx) => {
      const s = steps.find(s => s.id === id)!
      return { ...s, order: idx }
    })
    set({ steps: reordered })
  },

  fetchCaptures: async (procedureId) => {
    const res = await api.captures.list({ procedure_id: procedureId, limit: 100 })
    set({ captures: res.items })
  },

  screenshotCapture: async (mode, procedureId) => {
    const capture = await api.captures.screenshot(mode, procedureId)
    set(state => ({ captures: [capture, ...state.captures] }))
    return capture
  },

  uploadCapture: async (file, procedureId) => {
    const capture = await api.captures.upload(file, procedureId)
    set(state => ({ captures: [capture, ...state.captures] }))
    return capture
  },

  setActiveProcedure: (p) => set({ activeProcedure: p }),
  setError: (err) => set({ error: err }),
}))
