import { defaultSettings, query, withDbTransaction } from './db.js'

const mapShopRow = (row) => ({
  id: row.id,
  name: row.name,
  ownerName: row.owner_name,
  gstNo: row.gst_no,
  phone: row.phone,
  email: row.email,
  address: row.address,
  status: row.status,
  paymentStatus: row.payment_status,
  totalSales: row.total_sales,
  pendingBalance: row.pending_balance,
  totalOrders: row.total_orders,
  rating: Number(row.rating),
  joinDate: row.join_date
})

const mapTransactionRow = (row) => ({
  id: row.id,
  serialNo: row.serial_no,
  date: row.date,
  billNo: row.bill_no,
  gstNo: row.gst_no,
  shopId: row.shop_id,
  shopName: row.shop_name,
  quantity: Number(row.quantity),
  quantityAmount: row.quantity_amount,
  cgst: row.cgst,
  sgst: row.sgst,
  totalAmount: row.total_amount,
  status: row.status,
  createdAt: row.created_at
})

const mapInventoryRow = (row) => ({
  id: row.id,
  productName: row.product_name,
  quantity: Number(row.quantity),
  unit: row.unit,
  price: row.price,
  stock: row.stock,
  lastUpdated: row.last_updated
})

export async function readStore() {
  const [shopsResult, transactionsResult, inventoryResult, settingsResult] = await Promise.all([
    query('SELECT * FROM shops ORDER BY id ASC'),
    query('SELECT * FROM transactions ORDER BY id DESC'),
    query('SELECT * FROM inventory ORDER BY id ASC'),
    query("SELECT value FROM settings WHERE key = 'main' LIMIT 1")
  ])

  return {
    shops: shopsResult.rows.map(mapShopRow),
    transactions: transactionsResult.rows.map(mapTransactionRow),
    inventory: inventoryResult.rows.map(mapInventoryRow),
    settings: settingsResult.rows[0]?.value ?? defaultSettings
  }
}

export async function writeStore(store) {
  await withDbTransaction(async (client) => {
    await client.query('TRUNCATE TABLE settings, transactions, inventory, shops RESTART IDENTITY')

    for (const shop of store.shops ?? []) {
      await client.query(
        `INSERT INTO shops (
          id,
          name,
          owner_name,
          gst_no,
          phone,
          email,
          address,
          status,
          payment_status,
          total_sales,
          pending_balance,
          total_orders,
          rating,
          join_date
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
        [
          shop.id,
          shop.name,
          shop.ownerName,
          shop.gstNo ?? '',
          shop.phone ?? '',
          shop.email ?? '',
          shop.address ?? '',
          shop.status ?? 'Active',
          shop.paymentStatus ?? 'Pending',
          shop.totalSales ?? '₹0',
          shop.pendingBalance ?? '₹0',
          shop.totalOrders ?? 0,
          shop.rating ?? 0,
          shop.joinDate ?? ''
        ]
      )
    }

    for (const transaction of store.transactions ?? []) {
      await client.query(
        `INSERT INTO transactions (
          id,
          serial_no,
          date,
          bill_no,
          gst_no,
          shop_id,
          shop_name,
          quantity,
          quantity_amount,
          cgst,
          sgst,
          total_amount,
          status,
          created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
        [
          transaction.id,
          transaction.serialNo ?? transaction.id,
          transaction.date,
          transaction.billNo ?? '',
          transaction.gstNo ?? '',
          transaction.shopId ?? null,
          transaction.shopName,
          transaction.quantity ?? 0,
          transaction.quantityAmount ?? '₹0',
          transaction.cgst ?? '₹0',
          transaction.sgst ?? '₹0',
          transaction.totalAmount ?? '₹0',
          transaction.status ?? 'Paid',
          transaction.createdAt ?? ''
        ]
      )
    }

    for (const item of store.inventory ?? []) {
      await client.query(
        `INSERT INTO inventory (
          id,
          product_name,
          quantity,
          unit,
          price,
          stock,
          last_updated
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          item.id,
          item.productName,
          item.quantity ?? 0,
          item.unit ?? 'kg',
          item.price ?? '₹0',
          item.stock ?? 'In Stock',
          item.lastUpdated ?? ''
        ]
      )
    }

    await client.query(
      `INSERT INTO settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
      ['main', store.settings ?? defaultSettings]
    )
  })

  return store
}

export async function updateStore(updater) {
  const store = await readStore()
  const updated = await updater(store)
  return writeStore(updated ?? store)
}
