import { ArrowRight } from 'lucide-react'
import { formatCurrency } from '../utils/helpers'
import EmptyState from './EmptyState'

export default function RecentTransactions({ transactions }) {
  // Status is no longer shown; this widget focuses on recent activity

  return (
    <div className="card">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-subheading">Recent Transactions</h3>
        <button className="text-earthy-green hover:text-earthy-dark font-semibold flex items-center gap-1 transition">
          View All
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <div className="overflow-x-auto">
        {transactions.length > 0 ? (
          <table className="w-full">
            <thead>
              <tr className="border-b border-earthy-light">
                <th className="text-left py-3 px-4 text-sm font-semibold text-earthy-brown">Shop Name</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-earthy-brown">Amount</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-earthy-brown">Date</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((transaction) => (
                <tr
                  key={transaction.id}
                  className="border-b border-earthy-light hover:bg-earthy-cream transition"
                >
                  <td className="py-3 px-4 text-sm text-earthy-dark font-medium">{transaction.shopName}</td>
                  <td className="py-3 px-4 text-sm font-semibold text-earthy-dark">{formatCurrency(transaction.amount ?? transaction.totalAmount)}</td>
                  <td className="py-3 px-4 text-sm text-earthy-brown">{new Date(transaction.date).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <EmptyState
            title="No recent transactions"
            description="New transaction activity will appear here once records are added."
          />
        )}
      </div>
    </div>
  )
}
