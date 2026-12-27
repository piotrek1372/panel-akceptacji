import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import fastifyStatic from '@fastify/static'
import { buildApp } from './app.ts'

const app = await buildApp({ logger: true })
const dist = fileURLToPath(new URL('../dist', import.meta.url))
if (existsSync(dist)) await app.register(fastifyStatic, { root: dist })
await app.listen({ port: Number(process.env.PORT ?? 3000), host: process.env.HOST ?? '127.0.0.1' })
