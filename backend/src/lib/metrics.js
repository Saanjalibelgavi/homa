const numberFromCurrency = (value = '') => {
  if (typeof value === 'number') {
    return value
  }

  const cleaned = String(value).replace(/[^0-9.-]/g, '')
  const parsed = Number.parseFloat(cleaned)
  return Number.isFinite(parsed) ? parsed : 0
}

const formatCurrency = (value) => `₹${new Intl.NumberFormat('en-IN').format(Math.round(value))}`

const getMonthKey = (dateString) => {
  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return null
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

const getMonthLabel = (monthKey) => {
  const [year, month] = monthKey.split('-')
  return new Date(Number(year), Number(month) - 1).toLocaleString('en-IN', { month: 'short', year: 'numeric' })
}

const getYearLabel = (yearKey) => String(yearKey)

const parseDateBound = (value, endOfDay = false) => {
  if (!value) return null

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null

  if (endOfDay) {
    date.setHours(23, 59, 59, 999)
  } else {
    date.setHours(0, 0, 0, 0)
  }

  return date
}

const filterTransactionsByDateRange = (transactions, startDate, endDate) => {
  const start = parseDateBound(startDate)
  const end = parseDateBound(endDate, true)

  if (!start && !end) {
    return [...transactions]
  }

  return transactions.filter((transaction) => {
    const transactionDate = new Date(transaction.date)
    if (Number.isNaN(transactionDate.getTime())) return false
    if (start && transactionDate < start) return false
    if (end && transactionDate > end) return false
    return true
  })
}

const buildGrowthData = (revenueData) => {
  return revenueData.map((entry, index) => {
    const previousRevenue = revenueData[index - 1]?.revenue ?? 0
    const growth = previousRevenue > 0 ? ((entry.revenue - previousRevenue) / previousRevenue) * 100 : 0
    return {
      month: entry.month,
      growth: Math.round(growth * 10) / 10
    }
  })
}

const buildYearlyRevenueData = (transactions) => {
  const yearlyRevenue = new Map()

  for (const transaction of transactions) {
    const date = new Date(transaction.date)
    if (Number.isNaN(date.getTime())) continue

    const yearKey = date.getFullYear()
    yearlyRevenue.set(yearKey, (yearlyRevenue.get(yearKey) ?? 0) + numberFromCurrency(transaction.totalAmount))
  }

  return [...yearlyRevenue.entries()]
    .sort(([left], [right]) => left - right)
    .map(([year, revenue]) => ({
      year: getYearLabel(year),
      revenue: Math.round(revenue)
    }))
}

const getLatestTransactions = (transactions, limit = 5) => {
  return [...transactions]
    .sort((left, right) => new Date(right.date) - new Date(left.date))
    .slice(0, limit)
}

const getTopShops = (shops, transactions, limit = 5) => {
  const totals = new Map()

  for (const shop of shops) {
    totals.set(shop.name, { ...shop, revenue: 0, orders: 0 })
  }

  for (const transaction of transactions) {
    const current = totals.get(transaction.shopName) ?? {
      id: transaction.shopId ?? transaction.shopName,
      name: transaction.shopName,
      revenue: 0,
      orders: 0,
      rating: 0
    }

    current.revenue += numberFromCurrency(transaction.totalAmount)
    current.orders += 1
    totals.set(transaction.shopName, current)
  }

  return [...totals.values()]
    .sort((left, right) => right.revenue - left.revenue)
    .slice(0, limit)
    .map((shop) => ({
      id: shop.id,
      name: shop.name,
      sales: formatCurrency(shop.revenue),
      orders: shop.orders,
      rating: shop.rating ?? 0
    }))
}

export function buildDashboardPayload(store) {
  const shops = Array.isArray(store?.shops) ? store.shops : []
  const transactions = Array.isArray(store?.transactions) ? store.transactions : []
  const inventory = Array.isArray(store?.inventory) ? store.inventory : []

  const totalRevenue = transactions.reduce((sum, transaction) => sum + numberFromCurrency(transaction.totalAmount), 0)
  const totalOrders = transactions.length
  const totalQuantity = transactions.reduce((sum, transaction) => sum + (Number(transaction.quantity) || 0), 0)
  const pendingAmount = shops.reduce((sum, shop) => sum + numberFromCurrency(shop.pendingBalance), 0)
  const currentStock = inventory[0]?.quantity ?? 0
  const activeShops = shops.filter((shop) => (shop.status ?? 'Active') === 'Active').length

  const revenueByMonth = new Map()
  const shopAggregates = new Map()

  for (const shop of shops) {
    shopAggregates.set(shop.name, { id: shop.id ?? shop.name, name: shop.name, revenue: 0, orders: 0, quantity: 0 })
  }

  for (const transaction of transactions) {
    const monthKey = getMonthKey(transaction.date)
    if (monthKey) {
      revenueByMonth.set(monthKey, (revenueByMonth.get(monthKey) ?? 0) + numberFromCurrency(transaction.totalAmount))
    }

    const key = transaction.shopName ?? transaction.shopId ?? 'Unknown'
    const current = shopAggregates.get(key) ?? {
      id: transaction.shopId ?? key,
      name: transaction.shopName ?? key,
      revenue: 0,
      orders: 0,
      quantity: 0
    }

    current.revenue += numberFromCurrency(transaction.totalAmount)
    current.orders += 1
    current.quantity += Number(transaction.quantity) || 0
    shopAggregates.set(key, current)
  }

  const revenueData = [...revenueByMonth.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([monthKey, revenue]) => ({
      month: getMonthLabel(monthKey),
      revenue: Math.round(revenue)
    }))

  const shopWiseAnalytics = [...shopAggregates.values()]
    .map((shop) => ({
      id: shop.id,
      name: shop.name,
      revenue: Math.round(shop.revenue),
      revenueLabel: formatCurrency(shop.revenue),
      orders: shop.orders,
      quantity: shop.quantity,
      avgOrderValue: shop.orders > 0 ? Math.round(shop.revenue / shop.orders) : 0,
      avgOrderValueLabel: shop.orders > 0 ? formatCurrency(Math.round(shop.revenue / shop.orders)) : formatCurrency(0)
    }))
    .sort((a, b) => b.revenue - a.revenue)

  return {
    stats: [
      { id: 'revenue', title: 'Total Revenue', value: formatCurrency(totalRevenue), percentage: '+0%', trend: 'up', icon: 'IndianRupee' },
      { id: 'orders', title: 'Total Orders', value: totalOrders, percentage: '+0%', trend: 'up', icon: 'ShoppingCart' },
      { id: 'quantity', title: 'Total Quantity', value: totalQuantity, percentage: '+0%', trend: 'up', icon: 'Package' },
      { id: 'pending', title: 'Pending Amount', value: formatCurrency(pendingAmount), percentage: '0%', trend: 'flat', icon: 'Clock' },
      { id: 'shops', title: 'Active Shops', value: activeShops, percentage: '+0%', trend: 'up', icon: 'Store' },
      { id: 'inventory', title: 'Stock', value: currentStock, percentage: '+0%', trend: 'up', icon: 'Boxes' }
    ],
    revenueData,
    shopWiseAnalytics,
    recentTransactions: getLatestTransactions(transactions),
    topShops: getTopShops(shops, transactions)
  }
}

export function buildReportsPayload(store, options = {}) {
  const shops = Array.isArray(store?.shops) ? store.shops : []
  const transactions = Array.isArray(store?.transactions) ? store.transactions : []
  const filteredTransactions = filterTransactionsByDateRange(transactions, options.startDate, options.endDate)
  const totalRevenue = filteredTransactions.reduce((sum, transaction) => sum + numberFromCurrency(transaction.totalAmount), 0)
  const totalOrders = filteredTransactions.length
  const totalQuantity = filteredTransactions.reduce((sum, transaction) => sum + (Number(transaction.quantity) || 0), 0)
  const revenueByMonth = new Map()

  for (const transaction of filteredTransactions) {
    const monthKey = getMonthKey(transaction.date)
    if (!monthKey) continue
    revenueByMonth.set(monthKey, (revenueByMonth.get(monthKey) ?? 0) + numberFromCurrency(transaction.totalAmount))
  }

  const revenueData = [...revenueByMonth.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([monthKey, revenue]) => ({
      month: getMonthLabel(monthKey),
      revenue: Math.round(revenue)
    }))

  const salesGrowthData = buildGrowthData(revenueData)
  const yearlyRevenueData = buildYearlyRevenueData(filteredTransactions)

  const shopAggregates = new Map()
  for (const shop of shops) {
    shopAggregates.set(shop.name, {
      id: shop.id ?? shop.name,
      name: shop.name,
      revenue: 0,
      orders: 0,
      quantity: 0,
      rating: shop.rating ?? 0
    })
  }

  for (const transaction of filteredTransactions) {
    const key = transaction.shopName ?? transaction.shopId ?? 'Unknown'
    const current = shopAggregates.get(key) ?? {
      id: transaction.shopId ?? key,
      name: transaction.shopName ?? key,
      revenue: 0,
      orders: 0,
      quantity: 0,
      rating: 0
    }

    current.revenue += numberFromCurrency(transaction.totalAmount)
    current.orders += 1
    current.quantity += Number(transaction.quantity) || 0
    shopAggregates.set(key, current)
  }

  const shopWiseAnalytics = [...shopAggregates.values()]
    .map((shop) => ({
      id: shop.id,
      name: shop.name,
      revenue: Math.round(shop.revenue),
      revenueLabel: formatCurrency(shop.revenue),
      orders: shop.orders,
      quantity: shop.quantity,
      avgOrderValue: shop.orders > 0 ? Math.round(shop.revenue / shop.orders) : 0,
      avgOrderValueLabel: shop.orders > 0 ? formatCurrency(Math.round(shop.revenue / shop.orders)) : formatCurrency(0),
      rating: shop.rating ?? 0
    }))
    .sort((a, b) => b.revenue - a.revenue)

  return {
    summary: {
      totalRevenue,
      totalOrders,
      totalQuantity,
      avgOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0,
      pendingAmount: 0,
      dateRange: {
        startDate: options.startDate ?? null,
        endDate: options.endDate ?? null
      }
    },
    revenueData,
    paymentStatusData: [],
    salesGrowthData,
    monthlyPendingData: [],
    yearlyRevenueData,
    topShops: getTopShops(shops, filteredTransactions),
    shopWiseAnalytics,
    recentTransactions: getLatestTransactions(filteredTransactions),
    filteredTransactionCount: filteredTransactions.length
  }
}

export function buildShopDetailsPayload(shop, transactions) {
  if (!shop) {
    return null
  }

  const relatedTransactions = transactions.filter((transaction) => transaction.shopId === shop.id || transaction.shopName === shop.name)
  const paidAmount = relatedTransactions
    .filter((transaction) => transaction.status?.toLowerCase() === 'paid')
    .reduce((sum, transaction) => sum + numberFromCurrency(transaction.totalAmount), 0)

  return {
    shop,
    details: {
      paidAmount: formatCurrency(paidAmount),
      monthlySalesData: [],
      recentPayments: relatedTransactions.slice(0, 10)
    }
  }
}
