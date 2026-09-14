import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import crypto from 'node:crypto'
import { getDb } from '@/lib/mysql'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const identifier = String(body.identifier ?? body.email ?? body.username ?? '').trim()
    const password = String(body.password ?? '')

    if (!identifier || !password) {
      return NextResponse.json({ error: 'Please enter your username or email and password.' }, { status: 400 })
    }

    const db = getDb()
    const [rows] = await db.execute<any[]>(
      'SELECT id, full_name, username, email, password_hash, visitor_type, is_admin FROM users WHERE email = ? OR username = ? LIMIT 1',
      [identifier.toLowerCase(), identifier]
    )

    const user = rows[0]
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return NextResponse.json({ error: 'Invalid username/email or password.' }, { status: 401 })
    }

    const sessionId = crypto.randomBytes(32).toString('hex')
    await db.execute('INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 30 DAY))', [sessionId, user.id])
    await db.execute('UPDATE users SET last_login_at = NOW() WHERE id = ?', [user.id])

    const response = NextResponse.json({ ok: true, user: { id: user.id, full_name: user.full_name, username: user.username, email: user.email, visitor_type: user.visitor_type, is_admin: !!user.is_admin } })
    response.cookies.set('portfolio_session', sessionId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    })
    return response
  } catch {
    return NextResponse.json({ error: 'Unable to sign in.' }, { status: 503 })
  }
}