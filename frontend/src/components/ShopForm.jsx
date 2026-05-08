import React, { useState, useEffect } from 'react'
import { X, AlertCircle } from 'lucide-react'
import { Button } from './index'

const ShopForm = ({ isOpen, onClose, onSubmit, isLoading = false, error = null, initialData = null, mode = 'add' }) => {
  const [formData, setFormData] = useState({
    name: '',
    ownerName: '',
    gstNo: '',
    phone: '',
    email: '',
    address: '',
    status: 'Active',
    paymentStatus: 'Pending'
  })

  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (isOpen && initialData) {
      setFormData({
        name: initialData.name ?? '',
        ownerName: initialData.ownerName ?? '',
        gstNo: initialData.gstNo ?? '',
        phone: initialData.phone ?? '',
        email: initialData.email ?? '',
        address: initialData.address ?? '',
        status: initialData.status ?? 'Active',
        paymentStatus: initialData.paymentStatus ?? 'Pending'
      })
      setErrors({})
    }
    if (!isOpen && !initialData) {
      // reset to defaults when closed for add mode
      setFormData({
        name: '',
        ownerName: '',
        gstNo: '',
        phone: '',
        email: '',
        address: '',
        status: 'Active',
        paymentStatus: 'Pending'
      })
      setErrors({})
    }
  }, [isOpen, initialData])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.name.trim()) newErrors.name = 'Shop name is required'
    if (!formData.ownerName.trim()) newErrors.ownerName = 'Owner name is required'
    if (formData.gstNo && !/^([0-9A-Z]{15})$/.test(formData.gstNo.trim())) {
      newErrors.gstNo = 'GST number must be 15 uppercase alphanumeric characters'
    }
    if (formData.phone && !/^\d{10}$/.test(formData.phone.replace(/\D/g, ''))) {
      newErrors.phone = 'Phone number must be 10 digits'
    }
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email address'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    // include id when editing
    const payload = initialData?.id ? { ...formData, id: initialData.id } : formData
    onSubmit(payload)

    // Reset form
    setFormData({
      name: '',
      ownerName: '',
      gstNo: '',
      phone: '',
      email: '',
      address: '',
      status: 'Active',
      paymentStatus: 'Pending'
    })
    setErrors({})
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
          <div className="sticky top-0 flex justify-between items-center p-6 bg-gradient-to-r from-earthy-green to-earthy-dark border-b">
          <div>
            <h2 className="text-2xl font-bold text-white">{mode === 'edit' ? 'Edit Shop' : 'Add New Shop'}</h2>
            <p className="text-sm text-earthy-light mt-1">Enter shop details</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-white" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Error Alert */}
          {error && (
            <div className="flex gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {/* Basic Info */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-earthy-dark">Basic Information</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-earthy-dark mb-2">
                  Shop Name <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="e.g., Main Shop"
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-earthy-green ${
                    errors.name ? 'border-red-500' : 'border-earthy-light'
                  }`}
                />
                {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-earthy-dark mb-2">
                  Owner Name <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  name="ownerName"
                  value={formData.ownerName}
                  onChange={handleInputChange}
                  placeholder="e.g., John Doe"
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-earthy-green ${
                    errors.ownerName ? 'border-red-500' : 'border-earthy-light'
                  }`}
                />
                {errors.ownerName && <p className="text-xs text-red-600 mt-1">{errors.ownerName}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-earthy-dark mb-2">
                  GST Number
                </label>
                <input
                  type="text"
                  name="gstNo"
                  value={formData.gstNo}
                  onChange={(e) => setFormData(prev => ({ ...prev, gstNo: e.target.value.toUpperCase() }))}
                  placeholder="15-character GSTIN"
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-earthy-green ${
                    errors.gstNo ? 'border-red-500' : 'border-earthy-light'
                  }`}
                />
                {errors.gstNo && <p className="text-xs text-red-600 mt-1">{errors.gstNo}</p>}
              </div>
            </div>
          </div>

          {/* Contact Info */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-earthy-dark">Contact Information</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-earthy-dark mb-2">
                  Phone Number
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="e.g., 9876543210"
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-earthy-green ${
                    errors.phone ? 'border-red-500' : 'border-earthy-light'
                  }`}
                />
                {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-earthy-dark mb-2">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="e.g., owner@example.com"
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-earthy-green ${
                    errors.email ? 'border-red-500' : 'border-earthy-light'
                  }`}
                />
                {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
              </div>
            </div>
          </div>

          {/* Address */}
          <div className="space-y-4">
            <label className="block text-sm font-medium text-earthy-dark mb-2">
              Address
            </label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              placeholder="Enter shop address"
              rows="3"
              className="w-full px-4 py-2 border border-earthy-light rounded-lg focus:outline-none focus:ring-2 focus:ring-earthy-green"
            />
          </div>

          {/* Status */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-earthy-dark">Status</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-earthy-dark mb-2">
                  Shop Status
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-earthy-light rounded-lg focus:outline-none focus:ring-2 focus:ring-earthy-green"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-earthy-dark mb-2">
                  Payment Status
                </label>
                <select
                  name="paymentStatus"
                  value={formData.paymentStatus}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-earthy-light rounded-lg focus:outline-none focus:ring-2 focus:ring-earthy-green"
                >
                  <option value="Pending">Pending</option>
                  <option value="Partial">Partial</option>
                  <option value="Paid">Paid</option>
                </select>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-4 pt-6 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 border border-earthy-light rounded-lg text-earthy-dark hover:bg-earthy-cream transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-6 py-2 bg-earthy-green text-white rounded-lg hover:bg-earthy-dark transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (mode === 'edit' ? 'Saving...' : 'Adding Shop...') : (mode === 'edit' ? 'Save Changes' : 'Add Shop')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ShopForm
