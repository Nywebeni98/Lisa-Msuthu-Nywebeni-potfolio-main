import { NextResponse } from 'next/server'
import crypto from 'node:crypto'
import { getDb } from '@/lib/mysql'

export async function POST(request: Request) {
  try {
    const { email } = await request.json()
    const db = getDb()
    const [rows] = await db.execute<any[]>('SELECT id FROM users WHERE email = ? LIMIT 1', [String(email || '').toLowerCase().trim()])
    if (rows[0]) { const token = crypto.randomBytes(32).toString('hex'); const hash = crypto.createHash('sha256').update(token).digest('hex'); await db.execute('INSERT INTO password_reset_tokens (user_id, token_hash, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 1 HOUR))', [rows[0].id, hash]) }
    return NextResponse.json({ ok: true })
  } catch { return NextResponse.json({ ok: true }) }
}
