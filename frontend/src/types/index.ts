export type TemplateType = 'blank' | 'installation' | 'troubleshooting' | 'tutorial' | 'bug_report'
export type ProcedureStatus = 'draft' | 'published'

export interface Procedure {
  id: number
  title: string
  description: string
  template: TemplateType
  tags: string
  version: number
  status: ProcedureStatus
  created_at: string
  updated_at: string
  steps?: Step[]
}

export interface Step {
  id: number
  procedure_id: number
  order: number
  title: string
  content: string
  capture_id: number | null
  created_at: string
}

export interface Capture {
  id: number
  procedure_id: number | null
  step_id: number | null
  filename: string
  thumbnail: string
  annotations: string
  captured_at: string
}

export interface Annotation {
  type: 'arrow' | 'rectangle' | 'ellipse' | 'text'
  data: Record<string, unknown>
  created_at: string
}

export interface Template {
  id: TemplateType
  name: string
  description: string
  steps: number
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
}
