import { NextResponse } from 'next/server'
import crypto from 'node:crypto'
import bcrypt from 'bcryptjs'
import nodemailer from 'nodemailer'
import { getDb } from '@/lib/mysql'

// FORGOT PASSWORD
// STEP 1: User enters email
// STEP 2: Server generates verification code
// STEP 3: Verification code is emailed to the user
// STEP 4: User verifies the code
// STEP 5: User creates a new password
// STEP 6: New hashed password is saved to MySQL

function formatCode(code: string) {
  return String(code || '').replace(/\D/g, '').slice(0, 6)
}

function getEmailTransporter() {
  const host = process.env.EMAIL_HOST
  const port = Number(process.env.EMAIL_PORT || 587)
  const user = process.env.EMAIL_USER
  const pass = process.env.EMAIL_PASSWORD

  if (!host || !user || !pass) {
    return null
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  })
}

async function sendResetCodeEmail(to: string, code: string) {
  const transporter = getEmailTransporter()
  const from = process.env.EMAIL_FROM || process.env.EMAIL_USER || 'no-reply@example.com'

  if (!transporter) {
    console.info(`Password reset code for ${to}: ${code}`)
    return false
  }

  try {
    await transporter.sendMail({
      from,
      to,
      subject: 'Your portfolio password reset code',
      text: `Your verification code is ${code}. It expires in 1 hour.`,
      html: `<p>Your verification code is <strong>${code}</strong>. It expires in 1 hour.</p>`,
    })
    return true
  } catch (error) {
    console.error('Failed to send password reset email:', error)
    return false
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const action = String(body.action || 'request')
    const email = String(body.email || '').trim().toLowerCase()
    const db = getDb()

    if (action === 'request') {
      const [rows] = await db.execute<any[]>(
        'SELECT id, email FROM users WHERE email = ? LIMIT 1',
        [email]
      )

      if (!rows[0]) {
        return NextResponse.json({ ok: true, message: 'If an account exists for that email, a reset code has been prepared.' })
      }

      const code = crypto.randomInt(100000, 999999).toString()
      const codeHash = crypto.createHash('sha256').update(code).digest('hex')

      await db.execute(
        'INSERT INTO password_reset_tokens (user_id, token_hash, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 1 HOUR))',
        [rows[0].id, codeHash]
      )

      const emailSent = await sendResetCodeEmail(email, code)

      return NextResponse.json({
        ok: true,
        message: emailSent
          ? 'A reset code has been sent to your email. Enter it below to continue.'
          : 'A reset code was prepared, but email delivery is not configured yet. Add valid SMTP settings or check the server logs for the code during setup.',
      })
    }

    if (action === 'reset') {
      const code = formatCode(String(body.code || ''))
      const newPassword = String(body.newPassword || '')

      if (!email || !code || !newPassword) {
        return NextResponse.json({ error: 'Email, verification code, and new password are required.' }, { status: 400 })
      }

      if (newPassword.length < 8) {
        return NextResponse.json({ error: 'New password must be at least 8 characters long.' }, { status: 400 })
      }

      const [rows] = await db.execute<any[]>(
        'SELECT id FROM users WHERE email = ? LIMIT 1',
        [email]
      )

      if (!rows[0]) {
        return NextResponse.json({ error: 'No user was found for that email.' }, { status: 404 })
      }

      const codeHash = crypto.createHash('sha256').update(code).digest('hex')
      const [tokenRows] = await db.execute<any[]>(
        'SELECT id, token_hash, expires_at, used_at FROM password_reset_tokens WHERE user_id = ? AND token_hash = ? AND used_at IS NULL ORDER BY id DESC LIMIT 1',
        [rows[0].id, codeHash]
      )

      const token = tokenRows[0]
      if (!token) {
        return NextResponse.json({ error: 'The verification code is invalid or has already been used.' }, { status: 400 })
      }

      const expiresAt = new Date(token.expires_at)
      if (Number.isNaN(expiresAt.getTime()) || expiresAt.getTime() < Date.now()) {
        return NextResponse.json({ error: 'The verification code has expired. Please request a new one.' }, { status: 400 })
      }

      const passwordHash = await bcrypt.hash(newPassword, 12)

      await db.execute('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, rows[0].id])
      await db.execute('UPDATE password_reset_tokens SET used_at = NOW() WHERE id = ?', [token.id])

      return NextResponse.json({ ok: true, message: 'Your password has been reset successfully.' })
    }

    return NextResponse.json({ ok: true, message: 'Password reset request processed.' })
  } catch (error) {
    return NextResponse.json({ error: 'Unable to process your password reset request.' }, { status: 503 })
  }
}
