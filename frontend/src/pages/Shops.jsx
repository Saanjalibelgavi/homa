import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Edit, Trash2, Eye } from 'lucide-react'
import { getApiUrl } from '../config/api'
import SearchBox from '../components/SearchBox'
import FilterDropdown from '../components/FilterDropdown'
// StatusBadge removed — payment-status UI deprecated
import Table from '../components/Table'
import ShopForm from '../components/ShopForm'
import { Toast } from '../components/index'

export default function Shops() {
  const navigate = useNavigate()
  const [shops, setShops] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  // paymentFilter removed
  const [statusFilter, setStatusFilter] = useState('All')
  const [showForm, setShowForm] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [formError, setFormError] = useState(null)
  const [successMessage, setSuccessMessage] = useState(null)
  const [editingShop, setEditingShop] = useState(null)

  // Fetch shops from API
  useEffect(() => {
    const fetchShops = async () => {
      setIsLoading(true)
      setError(null)
      try {
        const response = await fetch(`${getApiUrl()}/shops`)
        if (!response.ok) throw new Error('Failed to fetch shops')
        const data = await response.json()
        setShops(Array.isArray(data) ? data : [])
      } catch (err) {
        setError(err.message || 'Failed to load shops')
        console.error('Error fetching shops:', err)
      } finally {
        setIsLoading(false)
      }
    }

    fetchShops()
  }, [])

  const handleAddShop = async (formData) => {
    setIsSubmitting(true)
    setFormError(null)
    try {
      const response = await fetch(`${getApiUrl()}/shops`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Failed to add shop')
      }

      const newShop = await response.json()
      setShops(prev => [newShop, ...prev])
      setShowForm(false)
      setSuccessMessage('Shop added successfully!')
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(null), 3000)
    } catch (err) {
      setFormError(err.message || 'Failed to add shop')
      console.error('Error adding shop:', err)
    } finally {
      setIsSubmitting(false)
    }
  }

  const filteredShops = useMemo(() => {
    return shops.filter((shop) => {
      const matchesSearch =
        shop.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        shop.ownerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        shop.phone.includes(searchQuery)

      const matchesStatus = statusFilter === 'All' || shop.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [shops, searchQuery, statusFilter])

  const columns = [
    { key: 'name', label: 'Shop Name', width: '20%' },
    { key: 'ownerName', label: 'Owner Name', width: '15%' },
    { key: 'phone', label: 'Phone', width: '12%' },
    {
      key: 'address',
      label: 'Address',
      width: '20%',
      render: (value) => <span className="text-xs">{value}</span>
    },
      { key: 'gstNo', label: 'GSTIN', width: '12%' },
    { key: 'totalSales', label: 'Total Sales', width: '12%' },
    {
      key: 'pendingBalance',
      label: 'Pending Balance',
      width: '12%',
      render: (value) => <span className="font-semibold text-red-600">{value}</span>
    },
    // paymentStatus column removed — payment-status UI deprecated
  ]

  const rowActions = [
    {
      icon: <Eye className="w-4 h-4" />,
      onClick: (shop) => navigate(`/shops/${shop.id}`),
      className: 'p-2 hover:bg-earthy-light rounded transition text-earthy-brown hover:text-earthy-dark',
      title: 'View Details'
    },
    {
      icon: <Edit className="w-4 h-4" />,
      onClick: (shop) => {
        setEditingShop(shop)
        setShowForm(true)
      },
      className: 'p-2 hover:bg-earthy-light rounded transition text-earthy-brown hover:text-earthy-dark',
      title: 'Edit'
    },
    {
      icon: <Trash2 className="w-4 h-4" />,
      onClick: (shop) => {},
      className: 'p-2 hover:bg-red-100 rounded transition text-red-600',
      title: 'Delete'
    }
  ]

  const handleUpdateShop = async (payload) => {
    setIsSubmitting(true)
    setFormError(null)
    try {
      const id = payload.id
      const response = await fetch(`${getApiUrl()}/shops/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Failed to update shop')
      }

      const updatedShop = await response.json()
      setShops((prev) => prev.map((s) => (s.id === updatedShop.id ? updatedShop : s)))
      setShowForm(false)
      setEditingShop(null)
      setSuccessMessage('Shop updated successfully!')
      setTimeout(() => setSuccessMessage(null), 3000)
    } catch (err) {
      setFormError(err.message || 'Failed to update shop')
      console.error('Error updating shop:', err)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-8">
      {successMessage && (
        <Toast message={successMessage} type="success" onClose={() => setSuccessMessage(null)} />
      )}

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-heading mb-2">Shops Management</h1>
          <p className="text-earthy-brown">Manage all your retail shops</p>
        </div>
        <button 
          onClick={() => setShowForm(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Add Shop
        </button>
      </div>

      {error && (
        <div className="card bg-red-50 border border-red-200 text-red-700 p-4">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="card text-center py-12">
          <p className="text-earthy-brown">Loading shops...</p>
        </div>
      ) : (
        <>
          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 min-w-0">
              <SearchBox
                placeholder="Search by shop name, owner, or phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            {/* Payment status filter removed */}
            <FilterDropdown
              label="Status"
              options={[
                { label: 'All', value: 'All' },
                { label: 'Active', value: 'Active' },
                { label: 'Inactive', value: 'Inactive' }
              ]}
              value={statusFilter}
              onChange={setStatusFilter}
            />
          </div>

          {/* Results Count */}
          <div className="text-sm text-earthy-brown">
            Showing <span className="font-semibold">{filteredShops.length}</span> of{' '}
            <span className="font-semibold">{shops.length}</span> shops
          </div>

          {/* Responsive Table / Cards */}
          <div className="card hidden md:block">
            <Table columns={columns} data={filteredShops} rowActions={rowActions} />
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden space-y-4">
            {filteredShops.map((shop) => (
              <div key={shop.id} className="card">
                <div className="space-y-3">
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-earthy-dark truncate">{shop.name}</h4>
                      <p className="text-xs text-earthy-brown">{shop.ownerName}</p>
                      {shop.gstNo && (
                        <p className="text-xs text-earthy-brown">GST: {shop.gstNo}</p>
                      )}
                    </div>
                    {/* paymentStatus removed */}
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <p className="text-earthy-brown">Phone</p>
                      <p className="font-medium text-earthy-dark">{shop.phone}</p>
                    </div>
                    <div>
                      <p className="text-earthy-brown">Total Sales</p>
                      <p className="font-medium text-earthy-green">{shop.totalSales}</p>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2 border-t border-earthy-light">
                    <button
                      onClick={() => navigate(`/shops/${shop.id}`)}
                      className="flex-1 p-2 bg-earthy-cream hover:bg-earthy-light rounded transition text-sm text-earthy-dark font-medium"
                    >
                      <Eye className="w-4 h-4 inline mr-1" />
                      View
                    </button>
                    <button className="p-2 bg-earthy-cream hover:bg-earthy-light rounded transition text-earthy-dark">
                      <Edit className="w-4 h-4" />
                    </button>
                    <button className="p-2 bg-red-100 hover:bg-red-200 rounded transition text-red-600">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredShops.length === 0 && (
            <div className="card text-center py-12">
              <p className="text-earthy-brown">No shops found matching your criteria</p>
            </div>
          )}
        </>
      )}

      <ShopForm 
        isOpen={showForm}
        initialData={editingShop}
        mode={editingShop ? 'edit' : 'add'}
        onClose={() => {
          setShowForm(false)
          setFormError(null)
          setEditingShop(null)
        }}
        onSubmit={editingShop ? handleUpdateShop : handleAddShop}
        isLoading={isSubmitting}
        error={formError}
      />
    </div>
  )
}
