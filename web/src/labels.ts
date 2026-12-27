import type { Action, Role, StageStatus } from '../../shared/workflow.ts'

export const STATUS: Record<StageStatus, string> = {
  locked: 'Zablokowany',
  in_progress: 'W przygotowaniu',
  in_review: 'Czeka na decyzję',
  changes_requested: 'Do poprawy',
  approved: 'Zaakceptowany',
}
export const ROLE: Record<Role, string> = { agency: 'Agencja', client: 'Klient' }
export const DONE: Record<Action, string> = {
  submit: 'Wysłano do akceptacji',
  approve: 'Zaakceptowano etap',
  request_changes: 'Poproszono o poprawki',
}
