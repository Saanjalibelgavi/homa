import { useEffect, useState } from 'react'
import { Settings as SettingsIcon, Ruler, Save, AlertCircle, Check, X } from 'lucide-react'
import { getApiUrl } from '../config/api'
import Button from '../components/Button'

const FALLBACK_SETTINGS = {
  packPrice: 50,
  packWeight: '500g'
}

export default function Settings() {
  const [packPrice, setPackPrice] = useState(FALLBACK_SETTINGS.packPrice)
  const [packWeight, setPackWeight] = useState(FALLBACK_SETTINGS.packWeight)
  const [savedPrice, setSavedPrice] = useState(FALLBACK_SETTINGS.packPrice)
  const [savedWeight, setSavedWeight] = useState(FALLBACK_SETTINGS.packWeight)
  const [saving, setSaving] = useState(false)
  const [statusMessage, setStatusMessage] = useState('')
  const [showConfirm, setShowConfirm] = useState(false)

  const hasChanges = packPrice !== savedPrice || packWeight !== savedWeight

  useEffect(() => {
    let mounted = true

    ;(async () => {
      try {
        const res = await fetch(`${getApiUrl()}/settings`)
        if (!res.ok) return
        const data = await res.json()
        if (!mounted || !data) return
        const price = Number(data.packPrice) || FALLBACK_SETTINGS.packPrice
        const weight = data.packWeight || FALLBACK_SETTINGS.packWeight
        setPackPrice(price)
        setSavedPrice(price)
        setPackWeight(weight)
        setSavedWeight(weight)
      } catch (error) {
        console.error('Failed to load settings', error)
      }
    })()

    return () => {
      mounted = false
    }
  }, [])

  const handleSave = () => {
    if (!hasChanges) return
    setShowConfirm(true)
  }

  const handleConfirmSave = async () => {
    setSaving(true)
    setStatusMessage('')

    try {
      const res = await fetch(`${getApiUrl()}/settings`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          packPrice: Number(packPrice) || 0,
          packWeight: packWeight.trim() || FALLBACK_SETTINGS.packWeight
        })
      })

      if (!res.ok) {
        throw new Error('Failed to save settings')
      }

      setSavedPrice(Number(packPrice) || 0)
      setSavedWeight(packWeight.trim() || FALLBACK_SETTINGS.packWeight)
      setStatusMessage('Pricing settings saved successfully.')
      setShowConfirm(false)
    } catch (error) {
      setStatusMessage(error.message || 'Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="text-heading mb-2">Pricing Settings</h1>
        <p className="text-earthy-brown">Control only packet price and packet weight from here</p>
      </div>

      <div className="card">
        <h3 className="text-subheading mb-6 flex items-center gap-2">
          <SettingsIcon className="w-5 h-5 text-earthy-green" />
          Product Pricing
        </h3>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-earthy-dark mb-2">Packet Price</label>
            <div className="flex items-center gap-3">
              <span className="text-earthy-green font-bold text-lg">₹</span>
              <input
                type="number"
                min="0"
                value={packPrice}
                onChange={(e) => setPackPrice(e.target.value)}
                className="w-full px-4 py-3 border border-earthy-light rounded-lg focus:outline-none focus:ring-2 focus:ring-earthy-green transition"
              />
              <span className="text-earthy-brown text-sm whitespace-nowrap">INR</span>
            </div>
            <p className="text-xs text-earthy-brown mt-1">Used for transaction calculation and inventory value.</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-earthy-dark mb-2">Packet Weight</label>
            <div className="flex items-center gap-3">
              <Ruler className="w-5 h-5 text-earthy-green" />
              <input
                type="text"
                value={packWeight}
                onChange={(e) => setPackWeight(e.target.value)}
                className="w-full px-4 py-3 border border-earthy-light rounded-lg focus:outline-none focus:ring-2 focus:ring-earthy-green transition"
              />
            </div>
            <p className="text-xs text-earthy-brown mt-1">Example: 500g, 1kg, 250g.</p>
          </div>

          <div className="bg-earthy-cream rounded-lg p-4 border border-earthy-light">
            <p className="text-sm text-earthy-brown mb-1">Live preview</p>
            <p className="text-lg font-semibold text-earthy-dark">
              ₹{Number(packPrice) || 0} per {packWeight || FALLBACK_SETTINGS.packWeight} packet
            </p>
          </div>
        </div>
      </div>

      <div className="flex gap-4 items-center">
        <Button variant="primary" size="lg" onClick={handleSave} disabled={saving || !hasChanges}>
          <Save className="w-5 h-5" />
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
        {statusMessage && <p className="text-sm text-earthy-brown">{statusMessage}</p>}
      </div>

      {showConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-lg max-w-md w-full p-6 space-y-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-6 h-6 text-earthy-green flex-shrink-0 mt-1" />
              <div>
                <h3 className="text-lg font-semibold text-earthy-dark">Confirm Changes</h3>
                <p className="text-sm text-earthy-brown mt-2">
                  You're about to change the pricing settings. This will affect all future transactions and inventory calculations.
                </p>
              </div>
            </div>

            <div className="bg-earthy-cream rounded-lg p-3 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-earthy-dark font-medium">Old Price:</span>
                <span className="text-earthy-dark">₹{savedPrice} / {savedWeight}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-earthy-dark font-medium">New Price:</span>
                <span className="text-earthy-green font-semibold">₹{packPrice} / {packWeight}</span>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                onClick={() => setShowConfirm(false)}
                disabled={saving}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 border border-earthy-light rounded-lg text-earthy-dark hover:bg-earthy-cream transition disabled:opacity-50"
              >
                <X className="w-4 h-4" />
                Cancel
              </button>
              <button
                onClick={handleConfirmSave}
                disabled={saving}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-earthy-green text-white rounded-lg hover:bg-earthy-dark transition disabled:opacity-50"
              >
                <Check className="w-4 h-4" />
                Confirm & Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
