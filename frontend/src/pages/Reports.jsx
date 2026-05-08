import { useEffect, useMemo, useState } from 'react'
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts'
import { Download, TrendingUp, Calendar } from 'lucide-react'
import * as XLSX from 'xlsx'
import { getApiUrl } from '../config/api'
import Button from '../components/Button'
import EmptyState from '../components/EmptyState'

const dateRanges = [
  { label: 'This Month', value: 'month' },
  { label: 'Quarterly', value: 'quarter' },
  { label: 'Yearly', value: 'year' },
  { label: 'All Time', value: 'all' },
  { label: 'Custom Range', value: 'custom' }
]

const formatMoney = (value = 0) => `₹${new Intl.NumberFormat('en-IN').format(Math.round(value))}`

const getMonthStart = () => {
  const date = new Date()
  date.setDate(1)
  date.setHours(0, 0, 0, 0)
  return date
}

const getQuarterStart = () => {
  const date = new Date()
  const quarterStartMonth = Math.floor(date.getMonth() / 3) * 3
  date.setMonth(quarterStartMonth, 1)
  date.setHours(0, 0, 0, 0)
  return date
}

const getYearStart = () => {
  const date = new Date()
  date.setMonth(0, 1)
  date.setHours(0, 0, 0, 0)
  return date
}

const buildPresetQuery = (range) => {
  const today = new Date()
  today.setHours(23, 59, 59, 999)

  if (range === 'month') {
    return { startDate: getMonthStart().toISOString().slice(0, 10), endDate: today.toISOString().slice(0, 10) }
  }

  if (range === 'quarter') {
    return { startDate: getQuarterStart().toISOString().slice(0, 10), endDate: today.toISOString().slice(0, 10) }
  }

  if (range === 'year') {
    return { startDate: getYearStart().toISOString().slice(0, 10), endDate: today.toISOString().slice(0, 10) }
  }

  return {}
}

const buildRangeLabel = (range, startDate, endDate) => {
  if (range === 'all') return 'All time'
  if (range === 'custom' && startDate && endDate) return `${startDate} to ${endDate}`
  return dateRanges.find((item) => item.value === range)?.label ?? 'Reports'
}

export default function Reports() {
  const [dateRange, setDateRange] = useState('month')
  const [reportData, setReportData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [customStartDate, setCustomStartDate] = useState('')
  const [customEndDate, setCustomEndDate] = useState('')
  const [appliedCustomRange, setAppliedCustomRange] = useState({ startDate: '', endDate: '' })

  const fetchReports = async (range, customRange = {}) => {
    setLoading(true)
    setError('')

    try {
      const query = new URLSearchParams()

      if (range === 'custom') {
        if (!customRange.startDate || !customRange.endDate) {
          throw new Error('Select both start and end dates for a custom range.')
        }
        query.set('startDate', customRange.startDate)
        query.set('endDate', customRange.endDate)
      } else {
        const preset = buildPresetQuery(range)
        if (preset.startDate) query.set('startDate', preset.startDate)
        if (preset.endDate) query.set('endDate', preset.endDate)
      }

      const response = await fetch(`${getApiUrl()}/reports${query.toString() ? `?${query.toString()}` : ''}`)
      if (!response.ok) {
        throw new Error('Failed to load reports')
      }

      const data = await response.json()
      setReportData(data)
    } catch (loadError) {
      setError(loadError.message || 'Failed to load reports')
      setReportData(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchReports('month')
  }, [])

  const summary = reportData?.summary ?? {}
  const revenueData = reportData?.revenueData ?? []
  const salesGrowthData = reportData?.salesGrowthData ?? []
  const yearlyRevenueData = reportData?.yearlyRevenueData ?? []
  const topShops = reportData?.topShops ?? []
  const shopWiseAnalytics = reportData?.shopWiseAnalytics ?? []
  const recentTransactions = reportData?.recentTransactions ?? []
  const activeRangeLabel = useMemo(
    () => buildRangeLabel(dateRange, appliedCustomRange.startDate, appliedCustomRange.endDate),
    [dateRange, appliedCustomRange.endDate, appliedCustomRange.startDate]
  )

  const summaryCards = [
    { title: 'Total Revenue', value: formatMoney(summary.totalRevenue ?? 0), subtitle: activeRangeLabel, color: 'green' },
    { title: 'Total Orders', value: summary.totalOrders ?? 0, subtitle: 'Paid transactions only', color: 'blue' },
    { title: 'Total Quantity', value: summary.totalQuantity ?? 0, subtitle: 'Packets sold', color: 'yellow' },
    { title: 'Average Order', value: formatMoney(summary.avgOrderValue ?? 0), subtitle: 'Per transaction', color: 'purple' }
  ]

  const handleRangeClick = (range) => {
    setDateRange(range)
    if (range !== 'custom') {
      fetchReports(range)
    }
  }

  const handleDownloadExcel = () => {
    if (!reportData) return

    const summary = reportData.summary ?? {}
    const recentTransactions = reportData.recentTransactions ?? []
    const topShops = reportData.topShops ?? []

    // Create workbook
    const wb = XLSX.utils.book_new()

    // Summary Sheet
    const summaryData = [
      ['HOMA-NATURALS SALES REPORT'],
      [`Generated: ${new Date().toLocaleString('en-IN')}`],
      [`Date Range: ${activeRangeLabel}`],
      [],
      ['Metric', 'Value'],
      ['Total Revenue', `₹${new Intl.NumberFormat('en-IN').format(Math.round(summary.totalRevenue ?? 0))}`],
      ['Total Orders', summary.totalOrders ?? 0],
      ['Total Quantity', summary.totalQuantity ?? 0],
      ['Average Order Value', `₹${new Intl.NumberFormat('en-IN').format(Math.round(summary.avgOrderValue ?? 0))}`]
    ]
    const summarySheet = XLSX.utils.aoa_to_sheet(summaryData)
    XLSX.utils.book_append_sheet(wb, summarySheet, 'Summary')

    // Top Shops Sheet
    const topShopsData = [
      ['Shop Name', 'Orders', 'Sales'],
      ...topShops.map(shop => [
        shop.name,
        shop.orders,
        `₹${new Intl.NumberFormat('en-IN').format(shop.sales)}`
      ])
    ]
    const topShopsSheet = XLSX.utils.aoa_to_sheet(topShopsData)
    XLSX.utils.book_append_sheet(wb, topShopsSheet, 'Top Shops')

    // Transactions Sheet
    const transactionsData = [
      ['Date', 'Shop', 'Quantity', 'Amount'],
      ...recentTransactions.map(t => [
        t.date,
        t.shopName,
        t.quantity,
        `₹${new Intl.NumberFormat('en-IN').format(t.totalAmount)}`
      ])
    ]
    const transactionsSheet = XLSX.utils.aoa_to_sheet(transactionsData)
    XLSX.utils.book_append_sheet(wb, transactionsSheet, 'Transactions')

    // Download
    XLSX.writeFile(wb, `homa-report-${new Date().toISOString().split('T')[0]}.xlsx`)
  }

  const handleCustomRangeApply = () => {
    if (!customStartDate || !customEndDate) {
      setError('Select both start and end dates for a custom range.')
      return
    }

    if (customStartDate > customEndDate) {
      setError('Start date must be before end date.')
      return
    }

    setDateRange('custom')
    setAppliedCustomRange({ startDate: customStartDate, endDate: customEndDate })
    fetchReports('custom', { startDate: customStartDate, endDate: customEndDate })
  }

  const shopPieData = topShops.map((shop) => ({ name: shop.name, value: shop.revenue }))
  const pieColors = ['#7BA428', '#C98C2A', '#8B6F47', '#5E7D2B', '#B85C38', '#4F6F52']

  const ReportCard = ({ title, value, subtitle, icon: Icon, color = 'green' }) => (
    <div className="card">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-earthy-brown mb-2">{title}</p>
          <p className="text-3xl font-bold text-earthy-dark mb-1">{value}</p>
          {subtitle && <p className="text-xs text-earthy-brown">{subtitle}</p>}
        </div>
        {Icon && (
          <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
            color === 'green' ? 'bg-green-100 text-green-600' :
            color === 'blue' ? 'bg-blue-100 text-blue-600' :
            color === 'yellow' ? 'bg-yellow-100 text-yellow-600' :
            'bg-purple-100 text-purple-600'
          }`}>
            <Icon className="w-6 h-6" />
          </div>
        )}
      </div>
    </div>
  )

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-heading mb-2">Reports & Analytics</h1>
        <p className="text-earthy-brown">Live business reporting with preset and custom date ranges</p>
      </div>

      {/* Date Range Selector */}
      <div className="card">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-earthy-dark font-semibold">
              <Calendar className="w-4 h-4" />
              Date Range
            </div>
            <div className="flex flex-wrap gap-3">
              {dateRanges.map((range) => (
                <button
                  key={range.value}
                  onClick={() => handleRangeClick(range.value)}
                  className={`px-4 py-2 rounded-lg transition ${
                    dateRange === range.value
                      ? 'bg-earthy-green text-white'
                      : 'bg-earthy-cream text-earthy-dark hover:bg-earthy-light'
                  }`}
                >
                  {range.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div>
              <label className="block text-xs font-semibold text-earthy-brown mb-1">Start Date</label>
              <input
                type="date"
                value={customStartDate}
                onChange={(e) => setCustomStartDate(e.target.value)}
                className="border border-earthy-light rounded-lg px-3 py-2 bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-earthy-brown mb-1">End Date</label>
              <input
                type="date"
                value={customEndDate}
                onChange={(e) => setCustomEndDate(e.target.value)}
                className="border border-earthy-light rounded-lg px-3 py-2 bg-white"
              />
            </div>
            <Button variant="primary" size="md" onClick={handleCustomRangeApply}>
              Apply Range
            </Button>
          </div>
        </div>
      </div>

      {error && <div className="card border border-red-200 bg-red-50 text-red-700">{error}</div>}

      {loading ? (
        <EmptyState title="Loading reports" description="Fetching live analytics from the backend..." />
      ) : !reportData ? (
        <EmptyState title="No report data" description="Add transactions to populate the reports dashboard." />
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            {summaryCards.map((card, index) => (
              <ReportCard key={card.title} title={card.title} value={card.value} subtitle={card.subtitle} color={card.color} icon={index === 0 ? TrendingUp : undefined} />
            ))}
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-subheading">Monthly Revenue Trend</h3>
                <Button variant="ghost" size="sm">
                  <Download className="w-4 h-4" />
                </Button>
              </div>
              {revenueData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={revenueData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E8D5C4" />
                    <XAxis dataKey="month" stroke="#8B6F47" />
                    <YAxis stroke="#8B6F47" />
                    <Tooltip contentStyle={{ backgroundColor: '#FFFCF7', border: '2px solid #D2B48C', borderRadius: '8px' }} />
                    <Bar dataKey="revenue" fill="#7BA428" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <EmptyState title="No revenue data" description="No transactions were found in the selected range." />
              )}
            </div>

            <div className="card">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-subheading">Sales Growth Rate</h3>
                <Button variant="ghost" size="sm">
                  <Download className="w-4 h-4" />
                </Button>
              </div>
              {salesGrowthData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={salesGrowthData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E8D5C4" />
                    <XAxis dataKey="month" stroke="#8B6F47" />
                    <YAxis stroke="#8B6F47" />
                    <Tooltip contentStyle={{ backgroundColor: '#FFFCF7', border: '2px solid #D2B48C', borderRadius: '8px' }} formatter={(value) => `${value}%`} />
                    <Line type="monotone" dataKey="growth" stroke="#7BA428" strokeWidth={2} dot={{ fill: '#7BA428' }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <EmptyState title="No growth data" description="Growth will appear once there are at least two months of sales in the selected range." />
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-subheading">Yearly Revenue Growth</h3>
                <Button variant="ghost" size="sm">
                  <Download className="w-4 h-4" />
                </Button>
              </div>
              {yearlyRevenueData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={yearlyRevenueData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E8D5C4" />
                    <XAxis dataKey="year" stroke="#8B6F47" />
                    <YAxis stroke="#8B6F47" />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#FFFCF7', border: '2px solid #D2B48C', borderRadius: '8px' }}
                      formatter={(value) => formatMoney(value)}
                    />
                    <Bar dataKey="revenue" fill="#7BA428" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <EmptyState title="No yearly data" description="Yearly revenue appears when the selected range contains transactions across one or more years." />
              )}
            </div>

            <div className="card">
              <h3 className="text-subheading mb-6">Top Performing Shops</h3>
              {topShops.length > 0 ? (
                <div className="space-y-4">
                  {topShops.map((shop, index) => (
                    <div key={shop.id} className="p-4 bg-earthy-cream rounded-lg hover:bg-earthy-light transition">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-earthy-green text-white rounded-full flex items-center justify-center text-sm font-bold">
                            {index + 1}
                          </div>
                          <h4 className="font-semibold text-earthy-dark">{shop.name}</h4>
                        </div>
                        <span className="text-earthy-green font-bold">{shop.sales}</span>
                      </div>
                      <div className="flex justify-between text-xs text-earthy-brown">
                        <span>{shop.orders} orders</span>
                        <span>⭐ {shop.rating}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState title="No top shops yet" description="Shop performance appears when transactions exist in the selected range." />
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card">
              <h3 className="text-subheading mb-6">Shop Revenue Share</h3>
              {shopPieData.length > 0 ? (
                <ResponsiveContainer width="100%" height={320}>
                  <PieChart>
                    <Pie data={shopPieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={110} label>
                      {shopPieData.map((entry, index) => (
                        <Cell key={`cell-${entry.name}`} fill={pieColors[index % pieColors.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#FFFCF7', border: '2px solid #D2B48C', borderRadius: '8px' }} formatter={(value) => formatMoney(value)} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <EmptyState title="No revenue share data" description="Revenue share by shop appears after transactions are recorded." />
              )}
            </div>

            <div className="card overflow-x-auto">
              <h3 className="text-subheading mb-6">Shop Wise Analytics</h3>
              {shopWiseAnalytics.length > 0 ? (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-earthy-light text-left">
                      <th className="py-3 pr-4">Shop</th>
                      <th className="py-3 pr-4">Revenue</th>
                      <th className="py-3 pr-4">Orders</th>
                      <th className="py-3 pr-4">Quantity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {shopWiseAnalytics.map((shop) => (
                      <tr key={shop.id} className="border-b border-earthy-light/60">
                        <td className="py-3 pr-4 font-medium text-earthy-dark">{shop.name}</td>
                        <td className="py-3 pr-4 text-earthy-brown">{shop.revenueLabel}</td>
                        <td className="py-3 pr-4 text-earthy-brown">{shop.orders}</td>
                        <td className="py-3 pr-4 text-earthy-brown">{shop.quantity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <EmptyState title="No shop analytics yet" description="Shop level analytics will appear when transactions are added." />
              )}
            </div>
          </div>

          <div className="card overflow-x-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-subheading">Recent Transactions</h3>
              <span className="text-sm text-earthy-brown">{summary.dateRange?.startDate || 'Start'} to {summary.dateRange?.endDate || 'Now'}</span>
            </div>
            {recentTransactions.length > 0 ? (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-earthy-light text-left">
                    <th className="py-3 pr-4">Date</th>
                    <th className="py-3 pr-4">Shop</th>
                    <th className="py-3 pr-4">Quantity</th>
                    <th className="py-3 pr-4">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {recentTransactions.map((transaction) => (
                    <tr key={transaction.id} className="border-b border-earthy-light/60">
                      <td className="py-3 pr-4 text-earthy-brown">{new Date(transaction.date).toLocaleDateString('en-IN')}</td>
                      <td className="py-3 pr-4 font-medium text-earthy-dark">{transaction.shopName}</td>
                      <td className="py-3 pr-4 text-earthy-brown">{transaction.quantity}</td>
                      <td className="py-3 pr-4 text-earthy-brown">{transaction.totalAmount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <EmptyState title="No recent transactions" description="There are no transactions in the selected date range yet." />
            )}
          </div>

          {/* Export Section */}
          <div className="card bg-gradient-to-r from-earthy-dark to-earthy-brown text-white">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold mb-2">Export Reports</h3>
                <p className="text-earthy-light">Download the current filtered report set</p>
              </div>
              <div className="flex gap-3">
                <Button variant="secondary" size="md" onClick={handleDownloadExcel} disabled={!reportData}>
                  <Download className="w-4 h-4" />
                  Download Excel
                </Button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
