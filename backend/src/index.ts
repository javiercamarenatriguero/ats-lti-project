import express from 'express'
import cors from 'cors'
import { env } from './config/env'
import { checkDbConnection, pool } from './db/pool'

const app = express()

app.use(cors())
app.use(express.json())

app.get('/health', (_req, res) => {
  res.status(200).json({ ok: true })
})

app.get('/health/db', async (_req, res) => {
  try {
    await checkDbConnection()
    res.status(200).json({ ok: true, db: 'up' })
  } catch {
    res.status(500).json({ ok: false, db: 'down' })
  }
})

if (process.env.NODE_ENV !== 'test') {
  app.listen(env.port, () => {
    console.log(`API running on http://localhost:${env.port}`)
  })
}

process.on('SIGINT', async () => {
  await pool.end()
  process.exit(0)
})

export default app