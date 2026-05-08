import { Pool } from 'pg'
import { loadBackendEnv } from './env.js'

export const defaultSettings = {
  businessName: 'HOMA-NATURALS',
  businessEmail: 'business@homajaggery.com',
  phoneNumber: '+91 9876543210',
  address: 'Shop No. 42, Market Road, Bangalore - 560001',
  packPrice: 50,
  packWeight: '500g',
  theme: 'light',
  language: 'en',
  currency: 'INR',
  timezone: 'IST',
  notifications: {
    email: true,
    payment: true,
    inventory: true,
    reports: true
  },
  user: {
    fullName: 'Admin User',
    role: 'Manager',
    email: 'admin@example.com'
  }
}

let pool

async function getPool() {
  if (pool) {
    return pool
  }

  await loadBackendEnv()

  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is not configured')
  }

  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
      rejectUnauthorized: false
    }
  })

  return pool
}

export async function query(text, params = []) {
  const activePool = await getPool()
  return activePool.query(text, params)
}

export async function withDbTransaction(callback) {
  const activePool = await getPool()
  const client = await activePool.connect()

  try {
    await client.query('BEGIN')
    const result = await callback(client)
    await client.query('COMMIT')
    return result
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

export async function initializeDatabase() {
  const activePool = await getPool()

  await activePool.query(`
    CREATE TABLE IF NOT EXISTS shops (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      owner_name TEXT NOT NULL,
      phone TEXT DEFAULT '',
      email TEXT DEFAULT '',
      address TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Active',
      payment_status TEXT NOT NULL DEFAULT 'Pending',
      gst_no TEXT DEFAULT '',
      total_sales TEXT NOT NULL DEFAULT '₹0',
      pending_balance TEXT NOT NULL DEFAULT '₹0',
      total_orders INTEGER NOT NULL DEFAULT 0,
      rating NUMERIC NOT NULL DEFAULT 0,
      join_date TEXT NOT NULL DEFAULT ''
    )
  `)

  // Ensure gst_no column exists for older deployments
  await activePool.query(`
    ALTER TABLE shops
    ADD COLUMN IF NOT EXISTS gst_no TEXT DEFAULT ''
  `)

  await activePool.query(`
    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY,
      serial_no INTEGER NOT NULL,
      date TEXT NOT NULL,
      bill_no TEXT DEFAULT '',
      gst_no TEXT DEFAULT '',
      shop_id INTEGER,
      shop_name TEXT NOT NULL,
      quantity NUMERIC NOT NULL DEFAULT 0,
      quantity_amount TEXT DEFAULT '₹0',
      cgst TEXT DEFAULT '₹0',
      sgst TEXT DEFAULT '₹0',
      total_amount TEXT NOT NULL DEFAULT '₹0',
      status TEXT NOT NULL DEFAULT 'Paid',
      created_at TEXT NOT NULL DEFAULT ''
    )
  `)

  await activePool.query(`
    CREATE TABLE IF NOT EXISTS inventory (
      id INTEGER PRIMARY KEY,
      product_name TEXT NOT NULL,
      quantity NUMERIC NOT NULL DEFAULT 0,
      unit TEXT NOT NULL DEFAULT 'kg',
      price TEXT NOT NULL DEFAULT '₹0',
      stock TEXT NOT NULL DEFAULT 'In Stock',
      last_updated TEXT NOT NULL DEFAULT ''
    )
  `)

  await activePool.query(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value JSONB NOT NULL
    )
  `)

  // Ensure transactions.status default is 'Paid' for new entries
  await activePool.query(`
    ALTER TABLE transactions
    ALTER COLUMN status SET DEFAULT 'Paid'
  `)

  await activePool.query(
    `INSERT INTO settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING`,
    ['main', defaultSettings]
  )

  // Migrate any existing 'Pending' transactions to 'Paid' to enforce full-payment-only entries
  await activePool.query(`
    UPDATE transactions SET status = 'Paid' WHERE status = 'Pending'
  `)
}
