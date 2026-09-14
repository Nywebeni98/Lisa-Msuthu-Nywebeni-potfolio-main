import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import crypto from 'node:crypto'
import { getDb } from '@/lib/mysql'

export async function POST(request: Request) {
  try {
    const { name, email, password } = await request.json()
    if (!name || !email || !password || password.length < 8) return NextResponse.json({ error: 'Valid username, email, and 8 character password required.' }, { status: 400 })
    const db = getDb()
    const passwordHash = await bcrypt.hash(password, 12)
    const [result] = await db.execute<mysql.ResultSetHeader>('INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)', [name.trim(), email.toLowerCase().trim(), passwordHash])
    const sessionId = crypto.randomBytes(32).toString('hex')
    await db.execute('INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 30 DAY))', [sessionId, result.insertId])
    const response = NextResponse.json({ ok: true })
    response.cookies.set('portfolio_session', sessionId, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 30 })
    return response
  } catch { return NextResponse.json({ error: 'Unable to create account.' }, { status: 503 }) }
}
