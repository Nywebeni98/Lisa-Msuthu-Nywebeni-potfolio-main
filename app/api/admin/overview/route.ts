import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { getDb } from '@/lib/mysql'

export async function GET() {
  const sessionCookie = (await cookies()).get('portfolio_session')?.value
  if (!sessionCookie) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 })
  }

  try {
    const db = getDb()
    const [sessionRows] = await db.execute<any[]>(
      'SELECT u.id, u.is_admin FROM users u INNER JOIN sessions s ON s.user_id = u.id WHERE s.id = ? AND s.expires_at > NOW() LIMIT 1',
      [sessionCookie]
    )

    if (!sessionRows[0] || Number(sessionRows[0].is_admin) !== 1) {
      return NextResponse.json({ error: 'Admin access required.' }, { status: 403 })
    }

    const [statsRows] = await db.execute<any[]>(
      `SELECT
        (SELECT COUNT(*) FROM portfolio_visits) AS totalViews,
        (SELECT COUNT(DISTINCT visitor_key) FROM portfolio_visits) AS uniqueVisitors,
        (SELECT COUNT(*) FROM users) AS registeredUsers,
        (SELECT COUNT(*) FROM users WHERE visitor_type = 'Recruiter / Hiring Manager') AS recruiters,
        (SELECT COUNT(*) FROM users WHERE visitor_type = 'Potential Collaborator') AS collaborators`
    )

    const [trendRows] = await db.execute<any[]>(
      'SELECT DATE(created_at) AS date, COUNT(*) AS views FROM portfolio_visits GROUP BY DATE(created_at) ORDER BY DATE(created_at) DESC LIMIT 7'
    )

    const [sectionRows] = await db.execute<any[]>(
      'SELECT section_name AS name, COUNT(*) AS count FROM portfolio_visits WHERE section_name IS NOT NULL AND section_name != "" GROUP BY section_name ORDER BY count DESC LIMIT 5'
    )

    const [visitorsRows] = await db.execute<any[]>(
      `SELECT u.full_name, u.username, u.email, u.visitor_type, u.created_at, MAX(v.created_at) AS last_visit, COUNT(v.id) AS visits
       FROM users u
       LEFT JOIN portfolio_visits v ON v.user_id = u.id
       GROUP BY u.id
       ORDER BY last_visit DESC, u.created_at DESC
       LIMIT 12`
    )

    return NextResponse.json({
      totalViews: Number(statsRows[0]?.totalViews || 0),
      uniqueVisitors: Number(statsRows[0]?.uniqueVisitors || 0),
      registeredUsers: Number(statsRows[0]?.registeredUsers || 0),
      recruiters: Number(statsRows[0]?.recruiters || 0),
      collaborators: Number(statsRows[0]?.collaborators || 0),
      trend: (trendRows || []).map((row) => ({ date: row.date, views: Number(row.views || 0) })).reverse(),
      topSections: (sectionRows || []).map((row) => ({ name: row.name, count: Number(row.count || 0) })),
      recentVisitors: (visitorsRows || []).map((row) => ({
        full_name: row.full_name || 'Unknown',
        username: row.username,
        email: row.email,
        visitor_type: row.visitor_type || 'Visitor',
        created_at: row.created_at,
        last_visit: row.last_visit,
        visits: Number(row.visits || 0),
      })),
    })
  } catch {
    return NextResponse.json({ error: 'Dashboard data is unavailable.' }, { status: 503 })
  }
}
