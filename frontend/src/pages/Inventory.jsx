import { useState, useEffect } from 'react'
import { AlertTriangle, Package } from 'lucide-react'
import { getApiUrl } from '../config/api'
import InventoryCard from '../components/InventoryCard'
import InventoryForm from '../components/InventoryForm'
import Button from '../components/Button'

const FALLBACK_INVENTORY = {
  id: 1,
  productName: 'Jaggery 500g Packs',
  quantity: 0,
  unit: 'packs',
  packWeight: '500g',
  price: '₹50',
  stock: 'Out of Stock',
  lastUpdated: new Date().toISOString()
}

export default function Inventory() {
  const [inventoryItem, setInventoryItem] = useState(FALLBACK_INVENTORY)
  const [showForm, setShowForm] = useState(false)
  const quantity = Number(inventoryItem.quantity) || 0
  const unitPrice = Number(String(inventoryItem.price || '₹50').replace(/[^0-9.-]/g, '')) || 50
  const totalValue = quantity * unitPrice

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const res = await fetch(`${getApiUrl()}/inventory`)
        if (!res.ok) throw new Error('Failed to fetch inventory')
        const data = await res.json()
        if (mounted) setInventoryItem(Array.isArray(data) && data[0] ? data[0] : FALLBACK_INVENTORY)
      } catch (err) {
        console.error('Failed to load inventory', err)
      }
    })()
    return () => { mounted = false }
  }, [])

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-heading mb-2">Inventory Management</h1>
          <p className="text-earthy-brown">Single-product stock tracker for Jaggery 500g packs</p>
        </div>
        <Button variant="primary" size="md" onClick={() => setShowForm(true)}>
          Update Stock
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <p className="text-sm text-earthy-brown mb-2">Total Stock</p>
          <p className="text-3xl font-bold text-earthy-dark mb-2">{quantity} packs</p>
          <p className="text-xs text-earthy-brown">{inventoryItem.packWeight || '500g'} per pack</p>
        </div>
        <div className="card">
          <p className="text-sm text-earthy-brown mb-2">Stock Value</p>
          <p className="text-3xl font-bold text-earthy-green mb-2">₹{totalValue}</p>
          <p className="text-xs text-earthy-brown">{inventoryItem.price || '₹50'} per pack</p>
        </div>
        <div className="card">
          <p className="text-sm text-earthy-brown mb-2">Stock Status</p>
          <p className="text-3xl font-bold text-earthy-dark mb-2">{inventoryItem.stock}</p>
          <p className="text-xs text-earthy-brown">Single product status</p>
        </div>
      </div>

      {/* Low Stock Alert */}
      {inventoryItem.stock === 'Low Stock' && (
        <div className="card bg-yellow-50 border border-yellow-300">
          <div className="flex items-start gap-4">
            <AlertTriangle className="w-6 h-6 text-yellow-600 mt-1 flex-shrink-0" />
            <div className="flex-1">
              <h3 className="font-semibold text-yellow-900 mb-2">Low Stock Alert</h3>
              <p className="text-sm text-yellow-800 mb-3">
                Jaggery 500g packs are running low. Please restock soon.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <InventoryCard product={inventoryItem} />
        <div className="card h-full flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <Package className="w-6 h-6 text-earthy-green" />
              <h3 className="text-xl font-semibold text-earthy-dark">Fixed inventory item</h3>
            </div>
            <p className="text-earthy-brown mb-4">
              This workspace tracks one product only: Jaggery 500g packs.
            </p>
            <div className="space-y-3 text-sm text-earthy-brown">
              <p><span className="font-semibold text-earthy-dark">Product:</span> Jaggery 500g Packs</p>
              <p><span className="font-semibold text-earthy-dark">Pack size:</span> {inventoryItem.packWeight || '500g'}</p>
              <p><span className="font-semibold text-earthy-dark">Unit:</span> Packs</p>
              <p><span className="font-semibold text-earthy-dark">Price:</span> {inventoryItem.price || '₹50'}</p>
              <p><span className="font-semibold text-earthy-dark">High stock threshold:</span> 1500+ packs</p>
            </div>
          </div>
        </div>
      </div>

      {showForm && (
        <InventoryForm
          isOpen={showForm}
          onClose={() => setShowForm(false)}
          initial={inventoryItem}
          onSubmit={(saved) => setInventoryItem(saved)}
        />
      )}
    </div>
  )
}
