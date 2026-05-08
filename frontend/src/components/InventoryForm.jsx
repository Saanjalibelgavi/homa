import React, { useState } from 'react'
import { X } from 'lucide-react'
import { getApiUrl } from '../config/api'
import Button from './Button'

export default function InventoryForm({ isOpen, onClose, onSubmit, initial = {} }) {
  const [form, setForm] = useState({
    quantity: initial.quantity ?? 0,
  })

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  if (!isOpen) return null

  const handleChange = (key) => (e) => setForm((s) => ({ ...s, [key]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      const res = await fetch(`${getApiUrl()}/inventory`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.message || 'Failed to save product')
      }
      const saved = await res.json()
      onSubmit(saved)
      onClose()
    } catch (err) {
      setError(err.message || 'Failed to save')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="bg-white rounded-lg w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Update Jaggery 500g Stock</h3>
          <button onClick={onClose} className="p-1 text-gray-600 hover:text-gray-900"><X /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-sm text-earthy-brown mb-1">Quantity</label>
            <input
              type="number"
              min="0"
              value={form.quantity}
              onChange={handleChange('quantity')}
              className="w-full border px-3 py-2 rounded"
            />
          </div>

          {error && <div className="text-sm text-red-600">{error}</div>}

          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded border">Cancel</button>
            <Button type="submit" disabled={submitting}>{submitting ? 'Saving...' : 'Update Stock'}</Button>
          </div>
        </form>
      </div>
    </div>
  )
}
