import { createSeed } from '../../shared/seed.ts'
import { decide, type Decision, type Project } from '../../shared/workflow.ts'

export interface Api {
  list(): Promise<Project[]>
  decide(projectId: string, stageId: string, decision: Decision): Promise<Project>
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, init)
  const body = await response.json().catch(() => null)
  if (!response.ok) throw new Error(body?.message ?? 'Serwer nie odpowiada. Spróbuj ponownie.')
  return body as T
}

const http: Api = {
  list: () => request('/api/projects'),
  decide: (projectId, stageId, decision) =>
    request(`/api/projects/${encodeURIComponent(projectId)}/stages/${encodeURIComponent(stageId)}/decisions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(decision),
    }),
}

/** Wersja bez serwera: te same reguły, dane znikają po odświeżeniu. */
function createDemo(): Api {
  const projects = createSeed()
  return {
    list: async () => structuredClone(projects),
    async decide(projectId, stageId, decision) {
      const index = projects.findIndex((p) => p.id === projectId)
      const project = projects[index]
      if (!project) throw new Error('Nie znaleziono projektu.')
      projects[index] = decide(project, stageId, decision)
      return structuredClone(projects[index]!)
    },
  }
}

export const isDemo = import.meta.env.MODE === 'demo'
export const api: Api = isDemo ? createDemo() : http
