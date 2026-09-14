import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { getDb } from '@/lib/mysql'

export async function POST(request: Request) {
  try {
    const session = (await cookies()).get('portfolio_session')?.value
    if (!session) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 })
    const { interestType, email, message } = await request.json()
    const db = getDb()
    const [sessions] = await db.execute<any[]>('SELECT user_id FROM sessions WHERE id = ? AND expires_at > NOW() LIMIT 1', [session])
    if (!sessions[0] || !interestType || !email || !message) return NextResponse.json({ error: 'Complete all fields.' }, { status: 400 })
    await db.execute('INSERT INTO visitor_messages (user_id, interest_type, email, message) VALUES (?, ?, ?, ?)', [sessions[0].user_id, interestType, email, message])
    return NextResponse.json({ ok: true })
  } catch { return NextResponse.json({ error: 'Database is not configured.' }, { status: 503 }) }
}
