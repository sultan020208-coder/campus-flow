import express from 'express'
import cors from 'cors'
import Database from 'better-sqlite3'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const db = new Database(path.join(__dirname, 'campusflow.sqlite'))
db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS places (
    id TEXT PRIMARY KEY,
    emoji TEXT NOT NULL,
    name_key TEXT NOT NULL,
    kind TEXT NOT NULL,
    parent_id TEXT,
    floor INTEGER,
    status_key TEXT NOT NULL,
    tone TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_by TEXT NOT NULL DEFAULT 'Campus Flow'
  );

  CREATE TABLE IF NOT EXISTS updates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    place_id TEXT NOT NULL,
    user_email TEXT,
    status_key TEXT NOT NULL,
    tone TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(place_id) REFERENCES places(id),
    FOREIGN KEY(user_email) REFERENCES users(email)
  );
`)

const count = db.prepare('SELECT COUNT(*) AS count FROM places').get().count
if (count === 0) {
  const insert = db.prepare(`
    INSERT INTO places (id, emoji, name_key, kind, parent_id, floor, status_key, tone, updated_at, updated_by)
    VALUES (@id, @emoji, @nameKey, @kind, @parentId, @floor, @statusKey, @tone, datetime('now', '-' || @minutes || ' minutes'), @author)
  `)
  const seed = db.transaction((places) => places.forEach((place) => insert.run(place)))
  const places = []
  const floorPresets = [
    ['crowded', 'danger', 4, 'Айдана'],
    ['fewPeople', 'success', 9, 'Нұрлан'],
    ['medium', 'warning', 6, 'Мәдина'],
    ['empty', 'success', 12, 'Арман'],
    ['fewPeople', 'success', 8, 'Сая'],
  ]
  for (let floor = 1; floor <= 5; floor++) {
    const [statusKey, tone, minutes, author] = floorPresets[floor - 1]
    places.push({
      id: `floor-${floor}`, emoji: '🏢', nameKey: `floor${floor}`, kind: 'floor',
      parentId: null, floor, statusKey, tone, minutes, author,
    })
    for (let index = 0; index < 7; index++) {
      const room = `${floor}0${index + 1}`
      const roomStatus = index % 3 === 0
        ? ['occupied', 'danger']
        : index % 3 === 1 ? ['medium', 'warning'] : ['empty', 'success']
      places.push({
        id: `room-${room}`, emoji: '🚪', nameKey: room, kind: 'room',
        parentId: `floor-${floor}`, floor, statusKey: roomStatus[0], tone: roomStatus[1],
        minutes: 3 + index * 2, author: ['Аружан', 'Данияр', 'Әлия'][index % 3],
      })
    }
  }
  places.push(
    { id: 'cafe', emoji: '☕', nameKey: 'cafe', kind: 'cafe', parentId: null, floor: null, statusKey: 'queueLong', tone: 'danger', minutes: 2, author: 'Дана' },
    { id: 'quiet', emoji: '📚', nameKey: 'quiet', kind: 'quiet', parentId: null, floor: null, statusKey: 'empty', tone: 'success', minutes: 15, author: 'Ерлан' },
  )
  seed(places)
}

const app = express()
app.use(cors())
app.use(express.json({ limit: '20kb' }))

function mapPlace(row) {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(`${row.updated_at.replace(' ', 'T')}Z`).getTime()) / 60000))
  return {
    id: row.id,
    emoji: row.emoji,
    nameKey: row.name_key,
    statusKey: row.status_key,
    tone: row.tone,
    minutes,
    author: row.updated_by,
    kind: row.kind,
    ...(row.parent_id ? { parentId: row.parent_id } : {}),
    ...(row.floor ? { floor: row.floor } : {}),
  }
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', database: 'SQLite', project: 'Campus Flow' })
})

app.get('/api/places', (_req, res) => {
  const rows = db.prepare("SELECT * FROM places ORDER BY CASE kind WHEN 'floor' THEN 1 WHEN 'cafe' THEN 2 WHEN 'quiet' THEN 3 ELSE 4 END, floor, id").all()
  res.json(rows.map(mapPlace))
})

app.post('/api/auth/demo', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase()
  const password = String(req.body?.password || '')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Email форматы дұрыс емес' })
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Құпиясөз кемінде 6 таңба болуы керек' })
  }
  db.prepare('INSERT INTO users (email) VALUES (?) ON CONFLICT(email) DO NOTHING').run(email)
  // Бұл оқу жобасына арналған demo кіру: құпиясөз әдейі сақталмайды.
  res.json({ user: { email, name: email.split('@')[0] }, demo: true })
})

const allowedStatuses = {
  cafe: new Set(['queueLong', 'queueMedium', 'queueShort']),
  floor: new Set(['crowded', 'medium', 'fewPeople', 'empty']),
  room: new Set(['empty', 'medium', 'occupied']),
  quiet: new Set(['empty', 'medium', 'occupied']),
}
const tones = {
  queueLong: 'danger', queueMedium: 'warning', queueShort: 'success',
  crowded: 'danger', medium: 'warning', fewPeople: 'success', empty: 'success',
  occupied: 'danger',
}

app.patch('/api/places/:id', (req, res) => {
  const place = db.prepare('SELECT * FROM places WHERE id = ?').get(req.params.id)
  if (!place) return res.status(404).json({ error: 'Орын табылмады' })

  const statusKey = String(req.body?.statusKey || '')
  const description = String(req.body?.description || '').trim()
  const author = String(req.body?.author || 'Студент').slice(0, 80)
  const email = String(req.body?.email || '').trim().toLowerCase() || null

  if (!allowedStatuses[place.kind]?.has(statusKey)) {
    return res.status(400).json({ error: 'Бұл орын үшін статус жарамсыз' })
  }
  if (description.length > 120) return res.status(400).json({ error: 'Сипаттама 120 таңбадан аспауы керек' })

  const update = db.transaction(() => {
    db.prepare(`
      UPDATE places SET status_key = ?, tone = ?, updated_at = CURRENT_TIMESTAMP, updated_by = ?
      WHERE id = ?
    `).run(statusKey, tones[statusKey], author, place.id)
    db.prepare(`
      INSERT INTO updates (place_id, user_email, status_key, tone, description)
      VALUES (?, ?, ?, ?, ?)
    `).run(place.id, email, statusKey, tones[statusKey], description)
  })
  update()
  const fresh = db.prepare('SELECT * FROM places WHERE id = ?').get(place.id)
  res.json({ place: mapPlace(fresh) })
})

app.get('/api/places/:id/history', (req, res) => {
  const exists = db.prepare('SELECT id FROM places WHERE id = ?').get(req.params.id)
  if (!exists) return res.status(404).json({ error: 'Орын табылмады' })
  const rows = db.prepare(`
    SELECT status_key AS statusKey, description, updates.created_at AS createdAt, u.email AS email
    FROM updates
    LEFT JOIN users u ON u.email = updates.user_email
    WHERE place_id = ?
    ORDER BY updates.id DESC LIMIT 20
  `).all(req.params.id)
  res.json(rows)
})

const PORT = Number(process.env.PORT || 3001)
app.listen(PORT, () => {
  console.log(`Campus Flow API: http://localhost:${PORT}`)
  console.log(`Health check: http://localhost:${PORT}/api/health`)
})
