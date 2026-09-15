import mysql from 'mysql2/promise'

let pool: mysql.Pool | undefined

/**
 * MySQL connection configuration lives here so it is easy to update from VS Code.
 * Configure MYSQL_HOST, MYSQL_PORT, MYSQL_DATABASE, MYSQL_USER, and MYSQL_PASSWORD
 * in your local .env file when you are ready to connect your own MySQL server.
 * These values are read only on the server and are never sent to the browser.
 */
export function getMySqlPool() {
  const { MYSQL_HOST, MYSQL_DATABASE, MYSQL_USER, MYSQL_PASSWORD } = process.env
  const databaseUrl = process.env.DATABASE_URL

  if (!databaseUrl && (!MYSQL_HOST || !MYSQL_DATABASE || !MYSQL_USER)) {
    throw new Error('MySQL environment variables are not configured.')
  }

  pool ??= databaseUrl
    ? mysql.createPool(databaseUrl)
    : mysql.createPool({
        host: MYSQL_HOST,
        port: Number(process.env.MYSQL_PORT || 3306),
        database: MYSQL_DATABASE,
        user: MYSQL_USER,
        password: MYSQL_PASSWORD,
        ssl: process.env.MYSQL_SSL === 'true' ? {} : undefined,
        connectionLimit: 5,
      })

  return pool
}

export const getDb = getMySqlPool
