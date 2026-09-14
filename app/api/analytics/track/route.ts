import crypto from 'node:crypto'
import { NextResponse } from 'next/server'
import { getDb } from '@/lib/mysql'

function getCookieValue(cookieHeader: string | null, key: string) {
  if (!cookieHeader) return null
  const match = cookieHeader.split(';').map((entry) => entry.trim()).find((entry) => entry.startsWith(`${key}=`))
  return match ? decodeURIComponent(match.split('=')[1]) : null
}

export async function POST(request: Request) {
  try {
    const payload = await request.json().catch(() => ({}))
    const cookieHeader = request.headers.get('cookie')
    const sessionCookie = getCookieValue(cookieHeader, 'portfolio_session')
    const visitorKey = getCookieValue(cookieHeader, 'portfolio_visitor_id') || crypto.randomBytes(16).toString('hex')
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || '127.0.0.1'
    const userAgent = request.headers.get('user-agent') || ''
    const userAgentHash = crypto.createHash('sha256').update(userAgent).digest('hex')
    const visitorHash = crypto.createHash('sha256').update(`${ip}|${userAgent}`).digest('hex')

    const db = getDb()
    let userId: number | null = null
    let visitorType: string | null = null

    if (sessionCookie) {
      const [userRows] = await db.execute<any[]>(
        'SELECT u.id, u.visitor_type FROM users u INNER JOIN sessions s ON s.user_id = u.id WHERE s.id = ? AND s.expires_at > NOW() LIMIT 1',
        [sessionCookie]
      )
      if (userRows[0]) {
        userId = Number(userRows[0].id)
        visitorType = userRows[0].visitor_type
      }
    }

    await db.execute(
      'INSERT INTO portfolio_visits (user_id, visitor_key, visitor_hash, visitor_type, page_path, section_name, user_agent_hash, referrer, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())',
      [
        userId,
        visitorKey,
        visitorHash,
        visitorType,
        String(payload.path || '/').slice(0, 255),
        String(payload.section || 'home').slice(0, 100),
        userAgentHash,
        request.headers.get('referer') || null,
      ]
    )

    const response = NextResponse.json({ ok: true, visitorKey })
    response.cookies.set('portfolio_visitor_id', visitorKey, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 365,
    })

    return response
  } catch {
    return NextResponse.json({ ok: false, error: 'Visitor tracking failed.' }, { status: 503 })
  }
}
