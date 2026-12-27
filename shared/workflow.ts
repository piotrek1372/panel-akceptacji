// Reguły akceptacji. Ten sam plik działa w API i w wersji demo bez serwera.

export type Role = 'agency' | 'client'
export type Action = 'submit' | 'approve' | 'request_changes'
export type StageStatus = 'locked' | 'in_progress' | 'in_review' | 'changes_requested' | 'approved'

export interface HistoryEntry { action: Action; role: Role; comment: string; at: string }
export interface Stage {
  id: string
  name: string
  scope: string
  status: StageStatus
  round: number
  history: HistoryEntry[]
}
export interface Project { id: string; name: string; client: string; stages: Stage[] }
export interface Decision { action: Action; role: Role; comment?: string }

export const MIN_COMMENT = 10

export class WorkflowError extends Error {
  constructor(public code: 'NOT_FOUND' | 'FORBIDDEN' | 'CONFLICT' | 'COMMENT_REQUIRED', message: string) {
    super(message)
  }
}

const RULES: Record<Action, { role: Role; from: StageStatus[]; to: StageStatus }> = {
  submit: { role: 'agency', from: ['in_progress', 'changes_requested'], to: 'in_review' },
  approve: { role: 'client', from: ['in_review'], to: 'approved' },
  request_changes: { role: 'client', from: ['in_review'], to: 'changes_requested' },
}

export function allowedActions(stage: Stage, role: Role): Action[] {
  return (Object.keys(RULES) as Action[]).filter(
    (action) => RULES[action].role === role && RULES[action].from.includes(stage.status),
  )
}

/** Zwraca nowy projekt; nie zmienia obiektu wejściowego. */
export function decide(project: Project, stageId: string, decision: Decision, now = new Date()): Project {
  const next = structuredClone(project)
  const index = next.stages.findIndex((s) => s.id === stageId)
  const stage = next.stages[index]
  if (!stage) throw new WorkflowError('NOT_FOUND', 'Nie znaleziono etapu.')

  const rule = RULES[decision.action]
  const comment = decision.comment?.trim() ?? ''
  if (rule.role !== decision.role) throw new WorkflowError('FORBIDDEN', 'Ta rola nie może wykonać tej akcji.')
  if (!rule.from.includes(stage.status)) {
    throw new WorkflowError('CONFLICT', 'Status etapu nie pozwala na tę akcję.')
  }
  if (decision.action === 'request_changes' && comment.length < MIN_COMMENT) {
    throw new WorkflowError('COMMENT_REQUIRED', `Opisz poprawki (co najmniej ${MIN_COMMENT} znaków).`)
  }

  if (decision.action === 'submit') stage.round += 1
  stage.status = rule.to
  stage.history.unshift({ action: decision.action, role: decision.role, comment, at: now.toISOString() })

  const following = next.stages[index + 1]
  if (decision.action === 'approve' && following?.status === 'locked') following.status = 'in_progress'
  return next
}
