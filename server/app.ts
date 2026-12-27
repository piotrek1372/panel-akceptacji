import swagger from '@fastify/swagger'
import swaggerUi from '@fastify/swagger-ui'
import { Type, type TypeBoxTypeProvider } from '@fastify/type-provider-typebox'
import Fastify from 'fastify'
import { createSeed } from '../shared/seed.ts'
import { WorkflowError, decide } from '../shared/workflow.ts'

const Role = Type.Union([Type.Literal('agency'), Type.Literal('client')])
const Action = Type.Union([Type.Literal('submit'), Type.Literal('approve'), Type.Literal('request_changes')])
const Status = Type.Union([
  Type.Literal('locked'), Type.Literal('in_progress'), Type.Literal('in_review'),
  Type.Literal('changes_requested'), Type.Literal('approved'),
])
const Project = Type.Object({
  id: Type.String(), name: Type.String(), client: Type.String(),
  stages: Type.Array(Type.Object({
    id: Type.String(), name: Type.String(), scope: Type.String(), status: Status, round: Type.Integer(),
    history: Type.Array(Type.Object({ action: Action, role: Role, comment: Type.String(), at: Type.String() })),
  })),
})
const ErrorBody = Type.Object({ code: Type.String(), message: Type.String() })
const HTTP = { NOT_FOUND: 404, FORBIDDEN: 403, CONFLICT: 409, COMMENT_REQUIRED: 422 } as const

export async function buildApp(options: { logger?: boolean } = {}) {
  const app = Fastify({ logger: options.logger ?? false }).withTypeProvider<TypeBoxTypeProvider>()
  const projects = new Map(createSeed().map((p) => [p.id, p]))

  await app.register(swagger, {
    openapi: { info: { title: 'Panel akceptacji API', version: '1.0.0' } },
  })
  await app.register(swaggerUi, { routePrefix: '/docs' })

  app.setErrorHandler((error, request, reply) => {
    if (error instanceof WorkflowError) {
      return reply.status(HTTP[error.code]).send({ code: error.code, message: error.message })
    }
    const status = (error as { statusCode?: number }).statusCode ?? 500
    if (status < 500) {
      return reply.status(status).send({ code: 'BAD_REQUEST', message: (error as Error).message })
    }
    request.log.error(error)
    return reply.status(500).send({ code: 'INTERNAL', message: 'Błąd serwera.' })
  })

  app.get('/api/projects', {
    schema: { summary: 'Lista projektów', response: { 200: Type.Array(Project) } },
  }, async () => [...projects.values()])

  app.post('/api/projects/:projectId/stages/:stageId/decisions', {
    schema: {
      summary: 'Zapisz decyzję dotyczącą etapu',
      params: Type.Object({ projectId: Type.String(), stageId: Type.String() }),
      body: Type.Object(
        { action: Action, role: Role, comment: Type.Optional(Type.String({ maxLength: 1000 })) },
        { additionalProperties: false },
      ),
      response: { 200: Project, 400: ErrorBody, 403: ErrorBody, 404: ErrorBody, 409: ErrorBody, 422: ErrorBody },
    },
  }, async (request) => {
    const project = projects.get(request.params.projectId)
    if (!project) throw new WorkflowError('NOT_FOUND', 'Nie znaleziono projektu.')
    const updated = decide(project, request.params.stageId, request.body)
    projects.set(updated.id, updated)
    return updated
  })

  return app
}
