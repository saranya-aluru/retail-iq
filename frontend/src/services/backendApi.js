import { apiBlob, apiJson } from './api.js'

// Routes and methods mirror the endpoint list supplied by the backend teammate.
// Payloads remain caller-owned until the backend request schemas are confirmed.
export const backendRoutes = Object.freeze({
  upload: '/api/upload',
  datasetSummary: '/api/dataset/summary',
  datasetProducts: '/api/dataset/products',
  datasets: '/api/datasets',
  runAnalysis: '/api/analysis/run',
  itemsets: '/api/analysis/itemsets',
  rules: '/api/analysis/rules',
  analysisHistory: '/api/analysis/history',
  recommendationsBasket: '/api/recommendations/basket',
  bundles: '/api/recommendations/bundles',
  insightsGenerate: '/api/insights/generate',
  reportCsv: '/api/reports/csv',
  reportExcel: '/api/reports/excel',
  reportPdf: '/api/reports/pdf',
})

const jsonPost = (path, payload) => apiJson(path, { method: 'POST', body: payload })
export const uploadDataset = (formData) => {
  if (!(typeof FormData !== 'undefined' && formData instanceof FormData)) {
    throw new TypeError('uploadDataset expects FormData. Confirm the required multipart field name with the backend before calling it.')
  }
  return apiJson(backendRoutes.upload, { method: 'POST', body: formData })
}
export const getDatasetSummary = () => apiJson(backendRoutes.datasetSummary)
export const getDatasetProducts = () => apiJson(backendRoutes.datasetProducts)
export const getDatasets = () => apiJson(backendRoutes.datasets)
export const runAnalysis = (payload) => jsonPost(backendRoutes.runAnalysis, payload)
export const getItemsets = () => apiJson(backendRoutes.itemsets)
export const getRules = () => apiJson(backendRoutes.rules)
export const getAnalysisHistory = () => apiJson(backendRoutes.analysisHistory)
export const getAnalysisItemsets = (analysisId) => apiJson(`/api/analysis/${encodeURIComponent(analysisId)}/itemsets`)
export const getAnalysisRules = (analysisId) => apiJson(`/api/analysis/${encodeURIComponent(analysisId)}/rules`)
export const getBasketRecommendations = (payload) => jsonPost(backendRoutes.recommendationsBasket, payload)
export const getBundles = ({ min_products = 2, top_n = 10 } = {}) => {
  const query = new URLSearchParams({ min_products: String(min_products), top_n: String(top_n) })
  return apiJson(`${backendRoutes.bundles}?${query}`)
}
// The backend creates one report from the active analysis; it does not accept chat text.
export const generateInsights = () => apiJson(backendRoutes.insightsGenerate, { method: 'POST' })

const reportFormats = Object.freeze({ csv: 'csv', excel: 'excel', pdf: 'pdf' })
export async function downloadReport(format) {
  const safeFormat = reportFormats[format]
  if (!safeFormat) throw new TypeError(`Unsupported report format: ${format}`)
  return apiBlob(backendRoutes[`report${safeFormat[0].toUpperCase()}${safeFormat.slice(1)}`])
}
