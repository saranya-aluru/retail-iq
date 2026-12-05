import {
  getAnalysisHistory,
  getAnalysisItemsets,
  getAnalysisRules,
  getDatasetProducts,
  getDatasetSummary,
  getDatasets,
  runAnalysis,
  uploadDataset,
} from './backendApi.js'

export function mapRules(records = []) {
  return records.map((rule, index) => ({
    id: `${rule.algorithm || 'active'}-${index}`,
    algorithm: rule.algorithm,
    antecedent: rule.if_customer_buys || rule.antecedents || [],
    consequent: rule.recommend || rule.consequents || [],
    support: Number(rule.support) || 0,
    confidence: Number(rule.confidence) || 0,
    lift: Number(rule.lift) || 0,
  }))
}

export function mapItemsets(records = []) {
  return records.map((itemset, index) => ({
    id: `${itemset.algorithm || 'active'}-${index}`,
    algorithm: itemset.algorithm,
    items: itemset.products || [],
    support: Number(itemset.support) || 0,
    count: null,
  }))
}

export async function getWorkspaceSnapshot(retry = true) {
  const [datasetResponse, analysisResponse] = await Promise.all([
    getDatasets(),
    getAnalysisHistory(),
  ])
  const datasets = datasetResponse.datasets || []
  const analyses = analysisResponse.analyses || []
  const activeDataset = datasets[0] || null
  const activeAnalysis = activeDataset
    ? analyses.find((analysis) => analysis.dataset_id === activeDataset.id) || null
    : null

  if (!activeDataset) {
    return { datasets, analyses, activeDataset, activeAnalysis, summary: null, products: [], itemsets: [], rules: [] }
  }

  const [summaryResponse, productsResponse] = await Promise.all([
    getDatasetSummary(),
    getDatasetProducts(),
  ])
  const confirmation = (await getDatasets()).datasets?.[0]
  if (confirmation?.id !== activeDataset.id) {
    if (retry) return getWorkspaceSnapshot(false)
    throw new Error('The active dataset changed while loading. Refresh the page to retrieve a consistent dataset summary.')
  }

  let itemsets = []
  let rules = []
  if (activeAnalysis) {
    const [itemsetResponse, ruleResponse] = await Promise.all([
      getAnalysisItemsets(activeAnalysis.id),
      getAnalysisRules(activeAnalysis.id),
    ])
    itemsets = mapItemsets(itemsetResponse.itemsets)
    rules = mapRules(ruleResponse.rules)
  }
  const finalDataset = (await getDatasets()).datasets?.[0]
  if (finalDataset?.id !== activeDataset.id) {
    if (retry) return getWorkspaceSnapshot(false)
    throw new Error('The active dataset changed while loading. Refresh the page to retrieve a consistent dataset summary.')
  }

  return {
    datasets,
    analyses,
    activeDataset,
    activeAnalysis,
    summary: summaryResponse.summary,
    products: productsResponse.products || [],
    itemsets,
    rules,
  }
}

export async function submitDataset(file) {
  const form = new FormData()
  form.append('file', file)
  return uploadDataset(form)
}

export async function submitAnalysis(parameters) {
  return runAnalysis(parameters)
}
