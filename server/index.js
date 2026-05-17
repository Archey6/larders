import express from 'express'
import fs from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.join(__dirname, '..')
const DATA_FILE = path.join(ROOT, 'data', 'timers.json')
const DIST_DIR = path.join(ROOT, 'dist')

const PORT = Number(process.env.PORT) || 3001

const EMPTY = { nextId: 0, updatedAt: null, timers: [] }

async function readStore() {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8')
    const data = JSON.parse(raw)
    return {
      nextId: data.nextId ?? 0,
      updatedAt: data.updatedAt ?? null,
      timers: Array.isArray(data.timers) ? data.timers : [],
    }
  } catch (err) {
    if (err.code === 'ENOENT') {
      await fs.mkdir(path.dirname(DATA_FILE), { recursive: true })
      await fs.writeFile(DATA_FILE, JSON.stringify(EMPTY, null, 2))
      return { ...EMPTY }
    }
    throw err
  }
}

async function writeStore(data) {
  const payload = {
    nextId: data.nextId ?? 0,
    updatedAt: new Date().toISOString(),
    timers: Array.isArray(data.timers) ? data.timers : [],
  }
  await fs.writeFile(DATA_FILE, JSON.stringify(payload, null, 2))
  return payload
}

function validateTimer(t) {
  return (
    typeof t.id === 'number' &&
    typeof t.x === 'number' &&
    typeof t.y === 'number' &&
    typeof t.label === 'string' &&
    typeof t.duration === 'string' &&
    (t.endTime === null || typeof t.endTime === 'string')
  )
}

const app = express()
app.set('trust proxy', 1)
app.use(express.json({ limit: '256kb' }))

app.get('/api/timers', async (_req, res) => {
  try {
    res.json(await readStore())
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to read timers' })
  }
})

app.put('/api/timers', async (req, res) => {
  try {
    const { nextId, timers } = req.body ?? {}
    if (typeof nextId !== 'number' || !Array.isArray(timers)) {
      res.status(400).json({ error: 'Invalid payload' })
      return
    }
    if (!timers.every(validateTimer)) {
      res.status(400).json({ error: 'Invalid timer entry' })
      return
    }
    const saved = await writeStore({ nextId, timers })
    res.json(saved)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to save timers' })
  }
})

const distExists = await fs.access(DIST_DIR).then(() => true).catch(() => false)
if (distExists) {
  app.use(express.static(DIST_DIR))
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api')) {
      next()
      return
    }
    res.sendFile(path.join(DIST_DIR, 'index.html'))
  })
}

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`)
})
