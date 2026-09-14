import { NextResponse } from 'next/server'
import { getDb } from '@/lib/mysql'

export async function GET() {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'Debug user listing is disabled in production.' }, { status: 403 })
  }

  try {
    const db = getDb()
    const [rows] = await db.execute<any[]>(
      'SELECT id, username, email, password_hash, created_at FROM users ORDER BY created_at DESC'
    )

    return NextResponse.json({ users: rows })
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Database unavailable.',
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 503 }
    )
  }
}
