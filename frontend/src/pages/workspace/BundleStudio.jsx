import { Suspense, lazy, useEffect, useState } from 'react'
import { ArrowDownRight, ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, RotateCcw, ShoppingBasket, Sparkles } from 'lucide-react'
import { getBasketRecommendations, getBundleRecommendations } from '../../services/recommendationService.js'
import { Badge, PageHeading } from '../../components/workspace/WorkspacePrimitives.jsx'
import { fallbackProductEmoji } from '../../workspace/productEmoji.js'

const BundleBasket3D = lazy(() => import('../../three/basket/BundleBasket3D.jsx'))

const productVisuals = {
  Sourdough: '🍞', Bread: '🍞', 'Olive oil': '🫒', Tomatoes: '🍅', Parmesan: '🧀',
  Coffee: '☕', 'Oat milk': '🥛', Granola: '🥣', Pear: '🍐', Pasta: '🍝',
  Brie: '🧀', Walnuts: '🌰', Butter: '🧈', Eggs: '🥚',
}
export default function BundleStudio() {
  const [recommendations, setRecommendations] = useState([])
  const [datasetName, setDatasetName] = useState('Active dataset')
  const [analysisContext, setAnalysisContext] = useState({ datasetId: null, analysisId: null })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [index, setIndex] = useState(0)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [basketRecommendations, setBasketRecommendations] = useState([])
  const [basketError, setBasketError] = useState('')
  const [basketLoading, setBasketLoading] = useState(false)
  const bundle = recommendations[index]

  useEffect(() => {
    let current = true
    getBundleRecommendations()
      .then((response) => {
        if (!current) return
        setRecommendations(response.recommendations)
        setDatasetName(response.datasetName)
        setAnalysisContext({ datasetId: response.datasetId, analysisId: response.analysisId })
        setIsLoading(false)
      })
      .catch(() => {
        if (!current) return
        setError('Bundle recommendations are unavailable right now.')
        setIsLoading(false)
      })
    return () => { current = false }
  }, [])

  const selectBundle = (next) => {
    setIndex((next + recommendations.length) % recommendations.length)
    setSelectedProduct(null)
  }
  const itemEmoji = (name) => {
    const normalizedName = name.toLowerCase()
    const knownEmoji = Object.entries(productVisuals).find(([product]) => product.toLowerCase() === normalizedName)?.[1]
    return knownEmoji || fallbackProductEmoji(name)
  }
  const recommendBasket = async () => {
    if (!bundle) return
    setBasketLoading(true); setBasketError('')
    try {
      const response = await getBasketRecommendations(bundle.products, 5, analysisContext)
      setBasketRecommendations(response.recommendations || [])
    } catch (issue) { setBasketError(issue.message || 'Basket recommendations are unavailable.') }
    finally { setBasketLoading(false) }
  }

  return <>
    <PageHeading
      eyebrow="MARKET BASKET ANALYSIS · BUNDLE STUDIO"
      title="Discover product bundles."
      description="Explore frequent product combinations discovered in your saved transaction analysis."
      action={<Badge tone="bronze"><Sparkles size={13}/> Analysis recommendations</Badge>}
    />
    <div className="demo-notice bundle-demo-notice">
      <ShoppingBasket size={17}/>
      <span>Analysis recommendations · {datasetName}</span>
      <span className="bundle-data-state">PostgreSQL-backed</span>
    </div>

    {isLoading && <div className="bundle-page-state" role="status">Preparing bundle recommendations…</div>}
    {error && <div className="bundle-page-state is-error" role="alert">{error}</div>}
    {!isLoading && !error && !recommendations.length && <div className="association-empty-state"><div><ShoppingBasket size={23}/></div><span className="panel-eyebrow">NO FREQUENT BUNDLES</span><h2>Run an analysis to discover product combinations.</h2><p>Bundle Studio uses frequent itemsets from the active dataset’s saved analysis.</p><a href="/app/setup">Open Analysis Setup <ArrowRight size={16}/></a></div>}
    {!isLoading && !error && bundle && <div className="bundle-layout bundle-layout-premium">
      <section className="bundle-visual-card" aria-label="Interactive 3D bundle preview">
        <header className="bundle-visual-header">
          <div><span className="bundle-section-kicker">INTERACTIVE BASKET</span><strong>{bundle.name}</strong></div>
          <button type="button" className="bundle-reset-button" aria-label="Reset basket view" title="Reset basket view" onClick={() => window.dispatchEvent(new CustomEvent('retailiq:bundle-reset-view'))}><RotateCcw size={16}/><span>Reset view</span></button>
        </header>
        <div className="bundle-stage bundle-stage-premium">
          <Suspense fallback={<div className="bundle-loading">Arranging the product display…</div>}>
            <BundleBasket3D key={bundle.id} products={bundle.products}/>
          </Suspense>
          <span className="bundle-drag-label"><RotateCcw size={13}/> Drag to rotate · scroll to zoom</span>
        </div>
        <div className="bundle-product-chooser">
          <div className="bundle-chooser-heading"><span>PRODUCTS IN THIS BUNDLE</span><small>Select an item to inspect</small></div>
          <div className="bundle-product-grid">
            {bundle.products.map((product, productIndex) => <button type="button" key={product} onClick={() => setSelectedProduct(product)} className={selectedProduct === product ? 'is-selected' : ''} aria-pressed={selectedProduct === product}>
              <span className="bundle-product-visual" aria-hidden="true">{itemEmoji(product)}</span>
              <span className="bundle-product-label"><small>{String(productIndex + 1).padStart(2, '0')}</small><strong>{product}</strong></span>
              <ArrowRight size={15}/>
            </button>)}
          </div>
        </div>
      </section>

      <aside className="bundle-recommendation-card" key={bundle.id}>
        <header className="bundle-recommendation-header">
          <div><span className="bundle-section-kicker">ITEMSET {String(index + 1).padStart(2, '0')} / {String(recommendations.length).padStart(2, '0')}</span><span className="bundle-affinity"><i/>{bundle.affinity} support</span></div>
          <div className="bundle-nav-controls">
            <button type="button" aria-label="Previous bundle" onClick={() => selectBundle(index - 1)}><ChevronLeft size={18}/></button>
            <button type="button" aria-label="Next bundle" onClick={() => selectBundle(index + 1)}><ChevronRight size={18}/></button>
          </div>
        </header>
        <div className="bundle-recommendation-content">
          <span className="bundle-note">{bundle.note}</span>
          <h2>{bundle.name}</h2>
          <p className="bundle-summary-copy">{bundle.summary}</p>

          <div className="bundle-included-products">
            <span>INCLUDED PRODUCTS</span>
            <div>{bundle.products.map((product) => <span className="bundle-included-item" key={product}><i>{itemEmoji(product)}</i>{product}</span>)}</div>
          </div>

          <div className="bundle-metrics bundle-metrics-premium" aria-label="Association metrics">
            <div><span>Support</span><strong>{bundle.support}</strong><small>Shared baskets</small></div>
            <div><span>Confidence</span><strong>{bundle.confidence}</strong><small>Not returned for itemsets</small></div>
            <div><span>Lift</span><strong>{bundle.lift === '—' ? '—' : `${bundle.lift}×`}</strong><small>{bundle.lift === '—' ? 'Not returned for itemsets' : 'Above chance'}</small></div>
          </div>

          <section className="bundle-explanation">
            <span className="bundle-section-kicker">WHY THIS BUNDLE?</span>
            <p>{bundle.why}</p>
          </section>
          <section className="bundle-opportunity">
            <span className="bundle-section-kicker"><ArrowDownRight size={15}/> MERCHANDISING OPPORTUNITY</span>
            <p>{bundle.opportunity}</p>
            <div className="bundle-opportunity-tags">{bundle.actions.map((action) => <span key={action}>{action}</span>)}</div>
          </section>

          <section className="bundle-opportunity">
            <span className="bundle-section-kicker">BASKET RECOMMENDATIONS</span>
            <p>Ask the backend for products that complement this itemset.</p>
            <button type="button" className="button button-outline workspace-button" disabled={basketLoading} onClick={recommendBasket}>{basketLoading ? 'Finding products…' : 'Find complementary products'} <ArrowRight size={14}/></button>
            {basketError && <p className="inline-alert is-error" role="alert">{basketError}</p>}
            {basketRecommendations.length > 0 && <div className="bundle-opportunity-tags">{basketRecommendations.map((item) => <span key={item.product}>{item.product} · lift {Number(item.lift).toFixed(2)}</span>)}</div>}
          </section>

          {selectedProduct && <section className="bundle-selected-product" aria-live="polite">
            <span className="bundle-product-visual" aria-hidden="true">{itemEmoji(selectedProduct)}</span>
            <div><span className="bundle-section-kicker">PRODUCT DETAIL</span><strong>{selectedProduct}</strong><p>This product is part of a frequent itemset returned by the backend.</p></div>
            <button type="button" aria-label="Close product detail" onClick={() => setSelectedProduct(null)}><ArrowLeft size={16}/></button>
          </section>}

          <footer className="bundle-recommendation-footer">
            <span>{index + 1} of {recommendations.length} frequent itemsets</span>
            <button type="button" onClick={() => selectBundle(index + 1)}>Explore next bundle <ArrowRight size={15}/></button>
          </footer>
        </div>
      </aside>
    </div>}
  </>
}
