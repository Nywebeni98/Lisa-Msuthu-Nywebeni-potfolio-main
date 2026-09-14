import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { getDb } from '@/lib/mysql'

export async function POST() {
  const session = (await cookies()).get('portfolio_session')?.value
  if (session) { try { await getDb().execute('DELETE FROM sessions WHERE id = ?', [session]) } catch {} }
  const response = NextResponse.json({ ok: true })
  response.cookies.delete('portfolio_session')
  return response
}
