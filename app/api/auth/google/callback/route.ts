import { NextResponse } from 'next/server'
import crypto from 'node:crypto'
import { cookies } from 'next/headers'
import { getDb } from '@/lib/mysql'

const googleClientId = process.env.GOOGLE_CLIENT_ID ?? process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? '741527957567-mkicfjd40tdfthdvm88q3j0v8p44794p.apps.googleusercontent.com'

function redirectToHome(request: Request, error?: string) {
  const url = new URL('/', request.url)
  if (error) url.searchParams.set('authError', error)
  return NextResponse.redirect(url)
}

export async function GET(request: Request) {
  const url = new URL(request.url)
  const code = url.searchParams.get('code')
  const oauthError = url.searchParams.get('error')
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET

  if (oauthError) return redirectToHome(request, 'Google sign-in was cancelled.')
  if (!code || !clientSecret) {
    return redirectToHome(request, 'Google sign-in is not configured on this deployment.')
  }

  try {
    const redirectUri = process.env.GOOGLE_CALLBACK_URL || process.env.NEXT_PUBLIC_GOOGLE_REDIRECT_URI || `${url.origin}/api/auth/google/callback`
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: googleClientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    })
    const tokens = await tokenResponse.json()
    if (!tokenResponse.ok || !tokens.access_token) return redirectToHome(request, 'Google sign-in could not be completed.')

    const profileResponse = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    })
    const profile = await profileResponse.json()
    if (!profileResponse.ok || !profile.email) return redirectToHome(request, 'Google did not return a usable email address.')

    const email = String(profile.email).toLowerCase()
    const fullName = String(profile.name || email.split('@')[0]).slice(0, 120)
    const username = `google_${String(profile.sub || crypto.randomBytes(8).toString('hex')).slice(0, 70)}`
    const db = getDb()
    const [rows] = await db.execute<any[]>('SELECT id, full_name, username, email, visitor_type, is_admin FROM users WHERE email = ? LIMIT 1', [email])
    let user = rows[0]

    if (!user) {
      const [result] = await db.execute<any>(
        'INSERT INTO users (full_name, username, email, password_hash, visitor_type, is_admin, last_login_at) VALUES (?, ?, ?, ?, ?, 0, NOW())',
        [fullName, username, email, crypto.randomBytes(32).toString('hex'), 'Google user']
      )
      user = { id: result.insertId, full_name: fullName, username, email, visitor_type: 'Google user', is_admin: 0 }
    } else {
      await db.execute('UPDATE users SET last_login_at = NOW() WHERE id = ?', [user.id])
    }

    const sessionId = crypto.randomBytes(32).toString('hex')
    await db.execute('INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 30 DAY))', [sessionId, user.id])
    const response = redirectToHome(request)
    response.cookies.set('portfolio_session', sessionId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    })
    return response
  } catch {
    return redirectToHome(request, 'Google sign-in could not connect to the database.')
  }
}
