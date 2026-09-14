import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { getDb } from '@/lib/mysql'

export async function GET() {
  const sessionCookie = (await cookies()).get('portfolio_session')?.value
  if (!sessionCookie) {
    return NextResponse.json({ user: null }, { status: 200 })
  }

  try {
    const db = getDb()
    const [rows] = await db.execute<any[]>(
      `SELECT u.id, u.full_name, u.username, u.email, u.visitor_type, u.is_admin, u.created_at, MAX(v.created_at) AS last_visit
       FROM users u
       INNER JOIN sessions s ON s.user_id = u.id
       LEFT JOIN portfolio_visits v ON v.user_id = u.id
       WHERE s.id = ? AND s.expires_at > NOW()
       GROUP BY u.id
       LIMIT 1`,
      [sessionCookie]
    )

    if (!rows[0]) {
      return NextResponse.json({ user: null }, { status: 200 })
    }

    const user = rows[0]
    return NextResponse.json({
      user: {
        id: user.id,
        full_name: user.full_name,
        username: user.username,
        email: user.email,
        visitor_type: user.visitor_type,
        is_admin: Number(user.is_admin) === 1,
        created_at: user.created_at,
        last_visit: user.last_visit,
      },
    })
  } catch {
    return NextResponse.json({ user: null }, { status: 200 })
  }
}
