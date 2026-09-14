import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import crypto from 'node:crypto'
import { getDb } from '@/lib/mysql'

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json()
    const db = getDb()
    const [rows] = await db.execute<RowDataPacket[]>('SELECT id, password_hash FROM users WHERE email = ? LIMIT 1', [String(email || '').toLowerCase().trim()])
    const user = rows[0]
    if (!user || !(await bcrypt.compare(password || '', user.password_hash))) return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 })
    const sessionId = crypto.randomBytes(32).toString('hex')
    await db.execute('INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 30 DAY))', [sessionId, user.id])
    const response = NextResponse.json({ ok: true })
    response.cookies.set('portfolio_session', sessionId, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 30 })
    return response
  } catch { return NextResponse.json({ error: 'Unable to sign in.' }, { status: 503 }) }
}
