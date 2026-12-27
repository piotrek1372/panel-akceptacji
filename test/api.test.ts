import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { buildApp } from '../server/app.ts'

let app: Awaited<ReturnType<typeof buildApp>>
beforeEach(async () => { app = await buildApp() })
afterEach(async () => { await app.close() })

const url = '/api/projects/katalog-zbiorow/stages/ui/decisions'
const post = (payload: object, to = url) => app.inject({ method: 'POST', url: to, payload })

describe('API', () => {
  it('zapisuje decyzję i zwraca ją przy kolejnym odczycie', async () => {
    expect((await post({ action: 'approve', role: 'client' })).statusCode).toBe(200)
    const list = (await app.inject('/api/projects')).json()
    expect(list[0].stages[1].status).toBe('approved')
    expect(list[0].stages[1].history[0].action).toBe('approve')
  })
  it('zwraca właściwe kody błędów', async () => {
    expect((await post({ action: 'usun', role: 'client' })).statusCode).toBe(400)
    expect((await post({ action: 'approve', role: 'agency' })).statusCode).toBe(403)
    expect((await post({ action: 'approve', role: 'client' }, url.replace('ui', 'brak'))).statusCode).toBe(404)
    expect((await post({ action: 'approve', role: 'client' }, url.replace('ui', 'wdrozenie'))).statusCode).toBe(409)
    expect((await post({ action: 'request_changes', role: 'client' })).statusCode).toBe(422)
  })
  it('drugie zatwierdzenie tego samego etapu jest odrzucane', async () => {
    await post({ action: 'approve', role: 'client' })
    expect((await post({ action: 'approve', role: 'client' })).statusCode).toBe(409)
  })
  it('udostępnia dokumentację OpenAPI', async () => {
    const doc = (await app.inject('/docs/json')).json()
    expect(Object.keys(doc.paths)).toHaveLength(2)
  })
})
