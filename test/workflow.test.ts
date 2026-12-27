import { describe, expect, it } from 'vitest'
import { createSeed } from '../shared/seed.ts'
import { allowedActions, decide } from '../shared/workflow.ts'

const project = () => createSeed()[0]!

describe('reguły akceptacji', () => {
  it('akceptacja odblokowuje następny etap i nie zmienia oryginału', () => {
    const before = project()
    const after = decide(before, 'ui', { action: 'approve', role: 'client' })
    expect(after.stages[1]!.status).toBe('approved')
    expect(after.stages[2]!.status).toBe('in_progress')
    expect(before.stages[1]!.status).toBe('in_review')
  })
  it('poprawki wymagają konkretnego komentarza', () => {
    expect(() => decide(project(), 'ui', { action: 'request_changes', role: 'client', comment: '   źle   ' }))
      .toThrow(/Opisz poprawki/)
  })
  it('ponowne wysłanie zwiększa numer rundy', () => {
    const changed = decide(project(), 'ui', { action: 'request_changes', role: 'client', comment: 'Większy nagłówek.' })
    const sent = decide(changed, 'ui', { action: 'submit', role: 'agency' })
    expect(sent.stages[1]).toMatchObject({ status: 'in_review', round: 3 })
  })
  it('agencja nie może zaakceptować własnej pracy', () => {
    expect(allowedActions(project().stages[1]!, 'agency')).toEqual([])
    expect(() => decide(project(), 'ui', { action: 'approve', role: 'agency' })).toThrow(/rola/)
  })
})
