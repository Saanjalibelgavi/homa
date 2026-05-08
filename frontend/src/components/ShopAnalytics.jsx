import React from 'react'
import EmptyState from './EmptyState'

export default function ShopAnalytics({ shops = [] }) {
  return (
    <div className="card">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-subheading">Shop Analytics</h3>
      </div>

      <div className="overflow-x-auto">
        {shops.length > 0 ? (
          <table className="w-full">
            <thead>
              <tr className="border-b border-earthy-light">
                <th className="text-left py-3 px-4 text-sm font-semibold text-earthy-brown">Shop</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-earthy-brown">Revenue</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-earthy-brown">Orders</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-earthy-brown">Avg Order</th>
              </tr>
            </thead>
            <tbody>
              {shops.map((s) => (
                <tr key={s.id} className="border-b border-earthy-light hover:bg-earthy-cream transition">
                  <td className="py-3 px-4 text-sm text-earthy-dark font-medium">{s.name}</td>
                  <td className="py-3 px-4 text-sm font-semibold text-earthy-dark">{s.revenueLabel}</td>
                  <td className="py-3 px-4 text-sm text-earthy-brown">{s.orders}</td>
                  <td className="py-3 px-4 text-sm text-earthy-brown">{s.avgOrderValueLabel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <EmptyState title="No shop analytics" description="Shop-wise metrics appear once transactions are recorded." />
        )}
      </div>
    </div>
  )
}
