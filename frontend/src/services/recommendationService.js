import { getAnalysisHistory, getBasketRecommendations as requestBasketRecommendations, getBundles, getDatasets } from './backendApi.js'

export async function getBundleRecommendations({ minProducts = 2, topN = 10 } = {}) {
  const [datasetResponse, historyResponse] = await Promise.all([getDatasets(), getAnalysisHistory()])
  const dataset = datasetResponse.datasets?.[0]
  const hasMatchingAnalysis = dataset && (historyResponse.analyses || []).some((item) => item.dataset_id === dataset.id)
  const analysis = (historyResponse.analyses || []).find((item) => item.dataset_id === dataset?.id)
  if (!hasMatchingAnalysis) return { recommendations: [], isDemo: false, datasetName: dataset?.filename || 'No dataset uploaded', datasetId: dataset?.id || null, analysisId: null }
  const response = await getBundles({ min_products: minProducts, top_n: topN })
  const [latestAfterRequest, historyAfterRequest] = await Promise.all([getDatasets(), getAnalysisHistory()])
  const latestAnalysis = (historyAfterRequest.analyses || []).find((item) => item.dataset_id === dataset.id)
  if (latestAfterRequest.datasets?.[0]?.id !== dataset.id || latestAnalysis?.id !== analysis.id) throw new Error('The active dataset or analysis changed while loading bundles. Refresh to load the latest saved results.')
  const recommendations = (response.bundles || []).map((bundle, index) => ({
    id: `bundle-${index}`,
    name: `Frequent bundle ${index + 1}`,
    products: bundle.products || [],
    support: `${(Number(bundle.support || 0) * 100).toFixed(1)}%`,
    confidence: '—',
    lift: '—',
    affinity: `${(Number(bundle.support || 0) * 100).toFixed(1)}%`,
    note: `${bundle.product_count || bundle.products?.length || 0} products · saved analysis`,
    summary: 'Products in this frequent itemset appeared together in the saved transaction data.',
    why: `This itemset appeared in ${(Number(bundle.support || 0) * 100).toFixed(1)}% of transactions.`,
    opportunity: 'Review whether this frequently purchased combination fits a merchandising or bundle strategy.',
    actions: [`${bundle.product_count || bundle.products?.length || 0} products`, 'Frequent itemset'],
  }))
  return { recommendations, isDemo: false, datasetName: dataset?.filename || 'Active dataset', datasetId: dataset.id, analysisId: analysis.id }
}

export async function getBasketRecommendations(products, topN = 5, expectedContext = {}) {
  const [datasetResponse, historyResponse] = await Promise.all([getDatasets(), getAnalysisHistory()])
  const dataset = datasetResponse.datasets?.[0]
  const analysis = (historyResponse.analyses || []).find((item) => item.dataset_id === dataset?.id)
  if (dataset?.id !== expectedContext.datasetId || analysis?.id !== expectedContext.analysisId) {
    throw new Error('The active dataset or analysis changed. Refresh Bundle Studio before requesting recommendations.')
  }
  return requestBasketRecommendations({ selected_products: products, top_n: topN })
}
