import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import crypto from 'node:crypto'
import { getDb } from '@/lib/mysql'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const fullName = String(body.fullName || body.name || '').trim()
    const username = String(body.username || '').trim()
    const email = String(body.email || '').trim().toLowerCase()
    const password = String(body.password || '')
    const confirmPassword = String(body.confirmPassword || '')
    const visitorType = String(body.visitorType || '').trim()
    const visitorReason = String(body.reason || body.visitorReason || '').trim()

    if (!fullName || !username || !email || !password || !confirmPassword || !visitorType) {
      return NextResponse.json({ error: 'Please complete every required field.' }, { status: 400 })
    }
    if (password.length < 8) {
      return NextResponse.json({ error: 'Your password must be at least 8 characters long.' }, { status: 400 })
    }
    if (password !== confirmPassword) {
      return NextResponse.json({ error: 'Your password confirmation does not match.' }, { status: 400 })
    }

    const db = getDb()
    const [existing] = await db.execute<any[]>('SELECT id FROM users WHERE email = ? OR username = ? LIMIT 1', [email, username])
    if (existing[0]) {
      return NextResponse.json({ error: 'An account with that email or username already exists.' }, { status: 409 })
    }

    const passwordHash = await bcrypt.hash(password, 12)
    const [result] = await db.execute<any>(
      'INSERT INTO users (full_name, username, email, password_hash, visitor_type, visitor_reason, is_admin, last_login_at) VALUES (?, ?, ?, ?, ?, ?, 0, NOW())',
      [fullName, username, email, passwordHash, visitorType, visitorReason || null]
    )

    const sessionId = crypto.randomBytes(32).toString('hex')
    await db.execute('INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 30 DAY))', [sessionId, result.insertId])

    const response = NextResponse.json({ ok: true, user: { id: result.insertId, fullName, username, email, visitorType } })
    response.cookies.set('portfolio_session', sessionId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    })
    return response
  } catch {
    return NextResponse.json({ error: 'Unable to create account.' }, { status: 503 })
  }
}