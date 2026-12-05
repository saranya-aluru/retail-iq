import { getAnalysisHistory, getAnalysisRules, getDatasets } from './backendApi.js'
import { fallbackProductEmoji } from '../workspace/productEmoji.js'

export async function getProductNetwork({ products = [] } = {}) {
  const [datasetResponse, historyResponse] = await Promise.all([getDatasets(), getAnalysisHistory()])
  const dataset = datasetResponse.datasets?.[0]
  if (!dataset) return { datasetId: null, datasetName: '', isDemo: false, analysisAvailable: false, nodes: [], edges: [], transactionCount: 0 }
  const analysis = (historyResponse.analyses || []).find((entry) => entry.dataset_id === dataset.id)
  if (!analysis) return { datasetId: dataset.id, datasetName: dataset.filename, isDemo: false, analysisAvailable: false, nodes: [], edges: [], transactionCount: dataset.unique_transactions }

  const rulesResponse = await getAnalysisRules(analysis.id)
  const itemRules = rulesResponse.rules || []
  const visualByName = new Map(products.map((product) => [product.label.toLowerCase(), product]))
  const nodes = new Map()
  const edges = new Map()
  const makeNode = (label) => {
    if (!nodes.has(label)) {
      const visual = visualByName.get(label.toLowerCase())
      nodes.set(label, {
        id: label,
        label,
        emoji: visual?.emoji || fallbackProductEmoji(label),
        category: visual?.category || 'Other products',
        categoryKey: visual?.categoryKey || 'other',
        categoryColor: visual?.categoryColor || '#92714f',
        tint: visual?.tint || '#f0e9e0',
      })
    }
  }
  for (const rule of itemRules) {
    const left = rule.if_customer_buys || rule.antecedents || []
    const right = rule.recommend || rule.consequents || []
    for (const source of left) for (const target of right) {
      if (!source || !target || source === target) continue
      makeNode(source); makeNode(target)
      const [a, b] = [source, target].sort()
      const key = `${a}|${b}`
      const candidate = {
        key,
        source: a,
        target: b,
        support: Number(rule.support) || 0,
        confidence: Number(rule.confidence) || 0,
        lift: Number(rule.lift) || 0,
      }
      const existing = edges.get(key)
      if (!existing || candidate.lift > existing.lift) edges.set(key, candidate)
    }
  }
  return {
    datasetId: dataset.id,
    datasetName: dataset.filename,
    analysisId: analysis.id,
    isDemo: false,
    analysisAvailable: edges.size > 0,
    nodes: [...nodes.values()],
    edges: [...edges.values()],
    transactionCount: dataset.unique_transactions,
  }
}
