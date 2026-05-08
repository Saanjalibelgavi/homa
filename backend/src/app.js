import express from 'express'
import cors from 'cors'
import { readStore, updateStore } from './lib/store.js'
import { buildDashboardPayload, buildReportsPayload, buildShopDetailsPayload } from './lib/metrics.js'

const INVENTORY_PRODUCT_NAME = 'Jaggery 500g Packs'
const INVENTORY_UNIT = 'packs'
const DEFAULT_FRONTEND_ORIGIN = 'https://homa-naturals.vercel.app'

const getAllowedOrigins = () => {
  const frontendUrl = (process.env.FRONTEND_URL || DEFAULT_FRONTEND_ORIGIN).replace(/\/$/, '')
  return [
    frontendUrl,
    DEFAULT_FRONTEND_ORIGIN,
    'http://localhost:3000',
    'http://localhost:5173'
  ]
}

const corsOptions = {
  origin: function (origin, callback) {
    const allowed = getAllowedOrigins()
    if (!origin || allowed.includes(origin)) {
      callback(null, true)
    } else {
      callback(new Error('Not allowed by CORS'))
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type']
}

const getStockStatus = (quantity, fallback = 'In Stock') => {
  if (quantity <= 0) return 'Out of Stock'
  if (quantity >= 1500) return 'High Stock'
  if (quantity >= 500) return 'In Stock'
  if (quantity > 0) return 'Low Stock'
  return fallback
}

const getPricingConfig = (settings = {}) => ({
  packPrice: Number(settings.packPrice) || 50,
  packWeight: settings.packWeight || '500g'
})

const normalizeInventoryItem = (item = {}, quantityOverride, settings = {}) => {
  const pricing = getPricingConfig(settings)
  const quantity = Number.isFinite(quantityOverride) ? quantityOverride : Number(item.quantity) || 0

  return {
    id: item.id ?? 1,
    productName: INVENTORY_PRODUCT_NAME,
    quantity,
    unit: INVENTORY_UNIT,
    packWeight: pricing.packWeight,
    price: `₹${pricing.packPrice}`,
    stock: getStockStatus(quantity, item.stock ?? 'In Stock'),
    lastUpdated: item.lastUpdated ?? new Date().toISOString()
  }
}

const normalizeInventory = (items = [], settings = {}) => {
  if (!Array.isArray(items) || items.length === 0) {
    return [normalizeInventoryItem({}, undefined, settings)]
  }

  const quantity = items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0)
  const latestItem = [...items].sort((left, right) => new Date(right.lastUpdated || 0) - new Date(left.lastUpdated || 0))[0] ?? items[0]

  return [normalizeInventoryItem(latestItem, quantity, settings)]
}

const app = express()

app.use(cors(corsOptions))
app.use(express.json())

const asyncHandler = (handler) => (request, response, next) => {
  Promise.resolve(handler(request, response, next)).catch(next)
}

app.get('/', (_request, response) => {
  response.json({
    ok: true,
    service: 'homa-naturals-backend',
    message: 'Backend API is running',
    health: '/health'
  })
})

app.get('/health', (_request, response) => {
  response.json({ ok: true })
})

app.get('/api/health', (_request, response) => {
  response.json({ ok: true })
})

app.get('/api/dashboard', asyncHandler(async (_request, response) => {
  try {
    const store = await readStore()
    response.json(buildDashboardPayload(store))
  } catch (error) {
    console.error('Dashboard load failed:', error)
    response.json(buildDashboardPayload({ shops: [], transactions: [], inventory: [], settings: {} }))
  }
}))

app.get('/api/shops', asyncHandler(async (_request, response) => {
  const store = await readStore()
  response.json(store.shops)
}))

app.get('/api/shops/:id', asyncHandler(async (request, response) => {
  const store = await readStore()
  const shopId = Number(request.params.id)
  const shop = store.shops.find((entry) => entry.id === shopId)

  if (!shop) {
    response.status(404).json({ message: 'Shop not found' })
    return
  }

  response.json(buildShopDetailsPayload(shop, store.transactions))
}))

app.post('/api/shops', asyncHandler(async (request, response) => {
  const { name, ownerName, gstNo = '', phone, email, address, status = 'Active', paymentStatus = 'Pending' } = request.body

  if (!name || !ownerName) {
    response.status(400).json({ message: 'name and ownerName are required' })
    return
  }

  const nextId = (await readStore()).shops.reduce((max, shop) => Math.max(max, shop.id), 0) + 1
  const shop = {
    id: nextId,
    name,
    ownerName,
    gstNo,
    phone: phone ?? '',
    email: email ?? '',
    address: address ?? '',
    status,
    paymentStatus,
    totalSales: '₹0',
    pendingBalance: '₹0',
    totalOrders: 0,
    rating: 0,
    joinDate: new Date().toISOString().slice(0, 10)
  }

  await updateStore((store) => ({
    ...store,
    shops: [shop, ...store.shops]
  }))

  response.status(201).json(shop)
}))

app.put('/api/shops/:id', asyncHandler(async (request, response) => {
  const shopId = Number(request.params.id)
  const updates = request.body ?? {}

  const updated = await updateStore((store) => {
    const exists = store.shops.some((s) => s.id === shopId)
    if (!exists) return store

    return {
      ...store,
      shops: store.shops.map((s) => (s.id === shopId ? { ...s, ...updates } : s))
    }
  })

  const newShop = updated.shops.find((s) => s.id === shopId)
  if (!newShop) {
    response.status(404).json({ message: 'Shop not found' })
    return
  }

  response.json(newShop)
}))

app.get('/api/transactions', asyncHandler(async (_request, response) => {
  const store = await readStore()
  response.json(store.transactions)
}))

app.post('/api/transactions', asyncHandler(async (request, response) => {
  const payload = request.body

  if (!payload?.shopName || !payload?.date) {
    response.status(400).json({ message: 'shopName and date are required' })
    return
  }

  const soldQuantity = Number(payload.quantity) || 0
  if (soldQuantity <= 0) {
    response.status(400).json({ message: 'quantity must be greater than 0' })
    return
  }

  const store = await readStore()
  const currentInventory = normalizeInventory(store.inventory, store.settings)
  const currentItem = currentInventory[0]

  if (currentItem.quantity < soldQuantity) {
    response.status(400).json({ message: 'Insufficient stock available' })
    return
  }

  const nextId = store.transactions.reduce((max, transaction) => Math.max(max, transaction.id), 0) + 1
  const transaction = {
    id: nextId,
    ...payload,
    serialNo: payload.serialNo ?? nextId,
    // Only record transaction when full amount is received
    status: 'Paid',
    createdAt: new Date().toISOString()
  }

  await updateStore((store) => ({
    ...store,
    inventory: [normalizeInventoryItem(currentItem, currentItem.quantity - soldQuantity, store.settings)],
    transactions: [transaction, ...store.transactions]
  }))

  response.status(201).json(transaction)
}))

app.delete('/api/transactions/:id', asyncHandler(async (request, response) => {
  const transactionId = Number(request.params.id)

  await updateStore((store) => ({
    ...store,
    transactions: store.transactions.filter((transaction) => transaction.id !== transactionId)
  }))

  response.status(204).send()
}))

app.get('/api/inventory', asyncHandler(async (_request, response) => {
  const store = await readStore()
  response.json(normalizeInventory(store.inventory, store.settings))
}))

app.post('/api/inventory', asyncHandler(async (request, response) => {
  const { quantity } = request.body ?? {}
  const store = await readStore()
  const currentInventory = normalizeInventory(store.inventory, store.settings)
  const currentItem = currentInventory[0]
  const nextQuantity = Number(quantity)
  const item = normalizeInventoryItem(
    {
      ...currentItem,
      lastUpdated: new Date().toISOString()
    },
    Number.isFinite(nextQuantity) ? nextQuantity : currentItem.quantity,
    store.settings
  )

  await updateStore((store) => ({
    ...store,
    inventory: [item]
  }))

  response.status(201).json(item)
}))

app.get('/api/reports', asyncHandler(async (request, response) => {
  const store = await readStore()
  const { startDate, endDate } = request.query
  response.json(buildReportsPayload(store, { startDate, endDate }))
}))

app.get('/api/settings', asyncHandler(async (_request, response) => {
  const store = await readStore()
  response.json(store.settings)
}))

app.patch('/api/settings', asyncHandler(async (request, response) => {
  const updates = request.body ?? {}

  const updated = await updateStore((store) => ({
    ...store,
    settings: {
      ...store.settings,
      ...updates,
      notifications: {
        ...store.settings.notifications,
        ...updates.notifications
      },
      user: {
        ...store.settings.user,
        ...updates.user
      }
    }
  }))

  response.json(updated.settings)
}))

app.use((error, _request, response, _next) => {
  response.status(500).json({ message: error.message ?? 'Internal server error' })
})

export default app
