import React from 'react'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell } from 'recharts'
import EmptyState from './EmptyState'

const COLORS = ['#7BA428', '#F4A261', '#D2B48C', '#8B6F47', '#7AA7FF', '#FFA07A', '#B19CD9', '#E07A5F', '#3D405B']

export default function ShopAnalyticsPie({ shops = [] }) {
  // Aggregate top N shops and group the rest into "Others" to avoid overcrowding
  const TOP_N = 8
  const sorted = [...shops].sort((a, b) => (b.revenue || 0) - (a.revenue || 0))
  const top = sorted.slice(0, TOP_N)
  const others = sorted.slice(TOP_N)
  const othersRevenue = others.reduce((sum, s) => sum + (s.revenue || 0), 0)

  const data = top.map((s) => ({ name: s.name, value: s.revenue || 0 }))
  if (othersRevenue > 0) data.push({ name: 'Others', value: othersRevenue })

  return (
    <div className="card">
      <h3 className="text-subheading mb-6">Shop Revenue Share (Top {TOP_N})</h3>
      {data.length > 0 ? (
        <ResponsiveContainer width="100%" height={300}>
          <BarChart layout="vertical" data={data} margin={{ top: 10, right: 20, left: 20, bottom: 10 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" tickFormatter={(v) => `₹${v.toLocaleString('en-IN')}`} />
            <YAxis type="category" dataKey="name" width={160} />
            <Tooltip formatter={(value) => `₹${value.toLocaleString('en-IN')}`} />
            <Bar dataKey="value" barSize={18}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <EmptyState title="No shop analytics" description="Shop-wise metrics will appear after transactions are recorded." />
      )}
    </div>
  )
}
