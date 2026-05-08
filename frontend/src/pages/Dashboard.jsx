import { useEffect, useState } from 'react'
import { getApiUrl } from '../config/api'
import StatCard from '../components/StatCard'
import RevenueChart from '../components/RevenueChart'
import ShopAnalyticsPie from '../components/ShopAnalyticsPie'
import RecentTransactions from '../components/RecentTransactions'
import TopShops from '../components/TopShops'
import EmptyState from '../components/EmptyState'

export default function Dashboard() {
  const [dashboardData, setDashboardData] = useState({
    stats: [],
    revenueData: [],
    shopWiseAnalytics: [],
    recentTransactions: [],
    topShops: []
  })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let mounted = true

    const loadDashboard = async () => {
      setIsLoading(true)
      setError(null)

      try {
        const response = await fetch(`${getApiUrl()}/dashboard`)
        if (!response.ok) throw new Error('Failed to load dashboard')
        const data = await response.json()

        if (!mounted) return

        setDashboardData({
          stats: Array.isArray(data.stats) ? data.stats : [],
          revenueData: Array.isArray(data.revenueData) ? data.revenueData : [],
          shopWiseAnalytics: Array.isArray(data.shopWiseAnalytics) ? data.shopWiseAnalytics : [],
          recentTransactions: Array.isArray(data.recentTransactions) ? data.recentTransactions.map((transaction) => ({ ...transaction, amount: transaction.totalAmount })) : [],
          topShops: Array.isArray(data.topShops) ? data.topShops : []
        })
      } catch (err) {
        if (mounted) {
          setError(err.message || 'Failed to load dashboard')
        }
      } finally {
        if (mounted) setIsLoading(false)
      }
    }

    loadDashboard()
    return () => {
      mounted = false
    }
  }, [])

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-heading mb-2">Dashboard</h1>
          <p className="text-earthy-brown">Loading live business data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-heading mb-2">Dashboard</h1>
        <p className="text-earthy-brown">Welcome back! Here's your business overview.</p>
      </div>

      {error && (
        <div className="card bg-red-50 border border-red-200 text-red-700 p-4">
          {error}
        </div>
      )}

      {/* Stat Cards Grid */}
      {dashboardData.stats.filter(s => s.id !== 'pending').length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {dashboardData.stats.filter(s => s.id !== 'pending').map((stat) => (
            <StatCard
              key={stat.id}
              title={stat.title}
              value={stat.value}
              percentage={stat.percentage}
              trend={stat.trend}
              icon={stat.icon}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No dashboard data yet"
          description="Connect live sales, shop, and transaction data to populate this overview."
        />
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RevenueChart data={dashboardData.revenueData} />
        </div>
        <div>
          <ShopAnalyticsPie shops={dashboardData.shopWiseAnalytics} />
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RecentTransactions transactions={dashboardData.recentTransactions} />
        </div>
        <div>
          <TopShops shops={dashboardData.topShops} />
        </div>
      </div>
    </div>
  )
}
