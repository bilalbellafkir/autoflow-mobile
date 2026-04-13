export type WorkflowStatus = 'active' | 'paused' | 'archived'
export type JobStatus = 'pending' | 'running' | 'success' | 'failed'
export type StepType = 'csv_parse' | 'http_request' | 'db_insert' | 'notify' | 'transform'

export interface WorkflowStep {
  id: string
  type: StepType
  name: string
  config: Record<string, unknown>
}

export interface Workflow {
  id: string
  name: string
  description: string
  status: WorkflowStatus
  steps: WorkflowStep[]
  createdAt: string
  updatedAt: string
}

export interface StepResult {
  stepId: string
  stepName: string
  status: JobStatus
  output?: unknown
  error?: string
  durationMs: number
}

export interface JobRun {
  id: string
  workflowId: string
  workflowName: string
  status: JobStatus
  triggeredBy: string
  steps: StepResult[]
  startedAt: string
  finishedAt?: string
  durationMs?: number
}

export interface DashboardStats {
  totalWorkflows: number
  activeWorkflows: number
  totalRuns: number
  successRate: number
  avgDurationMs: number
  runsToday: number
}

export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
}

export interface PaginatedResponse<T> {
  success: boolean
  data: T[]
  total: number
  page: number
  limit: number
}
