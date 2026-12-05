import axios from 'axios'

const API = axios.create({
  baseURL: (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(/\/+$/, ''),
  timeout: 120000,
})

export class ApiError extends Error {
  constructor(message, { status, details } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

function normalizeError(error) {
  const body = error.response?.data
  const detail = body?.detail || body?.message || body?.title
  const message = typeof detail === 'string'
    ? detail
    : Array.isArray(detail)
      ? detail.map((item) => item.msg).filter(Boolean).join('; ')
      : error.code === 'ECONNABORTED'
        ? 'The request timed out. Please try again.'
        : error.response
          ? `Request failed with status ${error.response.status}.`
          : 'Could not reach the RetailIQ API. Check that the backend is running and CORS allows this frontend origin.'
  return new ApiError(message, { status: error.response?.status, details: body })
}

export async function apiJson(path, options = {}) {
  const { method = 'GET', body, headers = {}, ...rest } = options
  try {
    const response = await API.request({
      url: path,
      method,
      data: body,
      headers: {
        ...headers,
        ...(body !== undefined && !(typeof FormData !== 'undefined' && body instanceof FormData)
          ? { 'Content-Type': 'application/json' }
          : {}),
      },
      ...rest,
    })
    return response.status === 204 ? null : response.data
  } catch (error) {
    throw normalizeError(error)
  }
}

export async function apiBlob(path, options = {}) {
  try {
    const response = await API.request({ url: path, method: 'GET', responseType: 'blob', ...options })
    return { blob: response.data, headers: response.headers }
  } catch (error) {
    if (error.response?.data instanceof Blob) {
      const text = await error.response.data.text()
      try {
        const body = JSON.parse(text)
        throw new ApiError(body.detail || body.message || `Request failed with status ${error.response.status}.`, {
          status: error.response.status,
          details: body,
        })
      } catch (parseError) {
        if (parseError instanceof ApiError) throw parseError
      }
    }
    throw normalizeError(error)
  }
}

export const checkBackend = async () => apiJson('/health')
export default API
