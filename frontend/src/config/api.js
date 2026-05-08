/**
 * API Configuration
 * Dynamically determines the API base URL based on environment
 */

export const getApiUrl = () => {
  // In development
  if (import.meta.env.DEV) {
    return import.meta.env.VITE_API_URL || 'http://localhost:4000/api'
  }

  // In production, use the production URL from environment or fallback
  return import.meta.env.VITE_API_URL_PROD || import.meta.env.VITE_API_URL || 'http://localhost:4000/api'
}

/**
 * Make API request with automatic base URL
 */
export const apiCall = async (endpoint, options = {}) => {
  const baseUrl = getApiUrl()
  const url = `${baseUrl}${endpoint}`

  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    }
  })

  if (!response.ok) {
    throw new Error(`API Error: ${response.status} ${response.statusText}`)
  }

  return response.json()
}

export default {
  getApiUrl,
  apiCall
}
