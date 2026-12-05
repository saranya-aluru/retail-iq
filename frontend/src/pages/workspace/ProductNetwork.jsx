import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, CircleHelp, Maximize2, Network, RotateCcw, Search, ZoomIn, ZoomOut } from 'lucide-react'
import { Badge, PageHeading, Panel } from '../../components/workspace/WorkspacePrimitives.jsx'
import { getProductNetwork } from '../../services/networkService.js'

const catalog = [
  { key:'produce', label:'Produce', color:'#748167', tint:'#edf0e9', items:[['Tomatoes','🍅'],['Potatoes','🥔'],['Apples','🍎'],['Bananas','🍌'],['Oranges','🍊'],['Grapes','🍇'],['Strawberries','🍓'],['Blueberries','🫐'],['Carrots','🥕'],['Lettuce','🥬'],['Spinach','🥬'],['Broccoli','🥦'],['Onions','🧅'],['Garlic','🧄'],['Cucumber','🥒'],['Bell peppers','🫑'],['Avocado','🥑'],['Pears','🍐'],['Lemons','🍋'],['Mushrooms','🍄'],['Sweet potatoes','🍠'],['Zucchini','🥒'],['Basil','🌿'],['Celery','🥬']] },
  { key:'dairy', label:'Dairy & eggs', color:'#a78d6d', tint:'#f1ebe2', items:[['Whole milk','🥛'],['Oat milk','🥛'],['Butter','🧈'],['Cheddar','🧀'],['Parmesan','🧀'],['Mozzarella','🧀'],['Greek yoghurt','🥣'],['Brie','🧀'],['Eggs','🥚'],['Cream','🥛'],['Feta','🧀'],['Cottage cheese','🥣'],['Sour cream','🥣'],['Kefir','🥛'],['Ricotta','🧀'],['Goat cheese','🧀'],['Vanilla yoghurt','🥣'],['Free-range eggs','🥚']] },
  { key:'bakery', label:'Bakery', color:'#ae835e', tint:'#f4ebe3', items:[['Bread','🍞'],['Sourdough','🍞'],['Baguette','🥖'],['Croissants','🥐'],['Bagels','🥯'],['Brioche','🍞'],['Ciabatta','🥖'],['Focaccia','🍞'],['Wholegrain loaf','🍞'],['Rye bread','🍞'],['Pita','🫓'],['Naan','🫓'],['Flatbread','🫓'],['Seed crackers','🍘'],['Oat biscuits','🍪'],['Tortillas','🫓']] },
  { key:'pantry', label:'Pantry', color:'#92714f', tint:'#f0e9e0', items:[['Pasta','🍝'],['Rice','🍚'],['Cereal','🥣'],['Granola','🥣'],['Olive oil','🫒'],['Tomato passata','🥫'],['Chickpeas','🫘'],['Lentils','🫘'],['Black beans','🫘'],['Quinoa','🌾'],['Couscous','🍲'],['Pesto','🌿'],['Honey','🍯'],['Jam','🍓'],['Peanut butter','🥜'],['Almonds','🌰'],['Walnuts','🌰'],['Mixed nuts','🥜'],['Balsamic vinegar','🍾'],['Sea salt','🧂'],['Black pepper','🫙'],['Flour','🌾'],['Sugar','🧂'],['Stock cubes','🧊'],['Mayonnaise','🥣'],['Mustard','🫙']] },
  { key:'beverages', label:'Beverages', color:'#81745f', tint:'#efede8', items:[['Coffee','☕'],['Tea','🍵'],['Soft drinks','🥤'],['Orange juice','🧃'],['Apple juice','🧃'],['Sparkling water','💧'],['Still water','💧'],['Kombucha','🫙'],['Hot chocolate','☕'],['Espresso beans','☕'],['Herbal tea','🍵'],['Lemonade','🍋'],['Coconut water','🥥'],['Red wine','🍷'],['White wine','🍾'],['Craft beer','🍺']] },
  { key:'meat-seafood', label:'Meat & seafood', color:'#a56f5d', tint:'#f2e9e4', items:[['Chicken','🍗'],['Beef','🥩'],['Lamb','🍖'],['Pork','🥩'],['Turkey','🍗'],['Salmon','🐟'],['White fish','🐟'],['Tuna','🐟'],['Prawns','🦐'],['Bacon','🥓'],['Sausages','🌭'],['Mince','🥩'],['Steak','🥩'],['Roast chicken','🍗'],['Cod','🐟'],['Smoked salmon','🐟'],['Ham','🍖'],['Meatballs','🍝']] },
  { key:'snacks', label:'Snacks & treats', color:'#a77a62', tint:'#f3ebe5', items:[['Cookies','🍪'],['Chocolate','🍫'],['Crisps','🥔'],['Popcorn','🍿'],['Crackers','🍘'],['Dark chocolate','🍫'],['Dried fruit','🍇'],['Protein bars','🍫'],['Pretzels','🥨'],['Rice cakes','🍘'],['Trail mix','🥜'],['Cereal bars','🍫'],['Ice cream','🍨'],['Biscuits','🍪']] },
  { key:'household', label:'Household', color:'#7c8173', tint:'#eceeea', items:[['Surface cleaner','🧴'],['Dish soap','🧼'],['Laundry detergent','🧺'],['Fabric softener','🫧'],['Paper towels','🧻'],['Toilet paper','🧻'],['Tissues','📦'],['Cleaning supplies','🧽'],['Disinfectant','🧴'],['Sponges','🧽'],['Bin bags','🗑️'],['Dishwasher tablets','🫧'],['Hand soap','🧼'],['Shampoo','🧴'],['Toothpaste','🪥'],['Aluminium foil','📦']] },
]

const products = catalog.flatMap((group) => group.items.map(([label, emoji], index) => ({
  id:group.key + '-' + index, label, emoji, category:group.label, categoryKey:group.key, categoryColor:group.color, tint:group.tint,
})))
const categoryOptions = ['All categories', ...catalog.map((group) => group.label), 'Other products']
const EMPTY_EDGES = []
const EMPTY_NODES = []
const WIDTH = 1600
const HEIGHT = 960
const NODE_RADIUS = 25

function hash(value) {
  let result = 2166136261
  for (let index = 0; index < value.length; index += 1) result = Math.imul(result ^ value.charCodeAt(index), 16777619)
  return result >>> 0
}

function createForceLayout(nodes, edges) {
  if (!nodes.length) return {}
  const points = nodes.map((node, index) => {
    const seed = hash(node.id)
    const angle = index * 2.399963229728653
    const radius = 45 + Math.sqrt((index + .5) / nodes.length) * Math.min(WIDTH, HEIGHT) * .39
    const jitterX = ((seed & 255) / 255 - .5) * 26
    const jitterY = (((seed >>> 8) & 255) / 255 - .5) * 26
    return { ...node, x:WIDTH / 2 + Math.cos(angle) * radius + jitterX, y:HEIGHT / 2 + Math.sin(angle) * radius + jitterY, vx:0, vy:0 }
  })
  const indexById = new Map(points.map((point, index) => [point.id, index]))
  const links = edges.flatMap((edge) => {
    const source = indexById.get(edge.source)
    const target = indexById.get(edge.target)
    return source === undefined || target === undefined ? [] : [{ source, target, edge }]
  })

  for (let tick = 0; tick < 240; tick += 1) {
    const cooling = 1 - tick / 300
    const forceX = new Float32Array(points.length)
    const forceY = new Float32Array(points.length)
    for (let first = 0; first < points.length; first += 1) {
      for (let second = first + 1; second < points.length; second += 1) {
        const dx = points[first].x - points[second].x
        const dy = points[first].y - points[second].y
        const distance = Math.max(1, Math.hypot(dx, dy))
        const overlap = NODE_RADIUS * 2 + 9 - distance
        const repulsion = 13500 / (distance * distance) + Math.max(0, overlap) * .12
        const fx = dx / distance * repulsion
        const fy = dy / distance * repulsion
        forceX[first] += fx
        forceY[first] += fy
        forceX[second] -= fx
        forceY[second] -= fy
      }
    }
    links.forEach(({ source, target, edge }) => {
      const a = points[source]
      const b = points[target]
      const dx = b.x - a.x
      const dy = b.y - a.y
      const distance = Math.max(1, Math.hypot(dx, dy))
      const strength = Math.max(0, Math.min(1, (edge.lift - 1) / 2))
      const preferredDistance = 164 - strength * 76
      const pull = (distance - preferredDistance) * (.009 + strength * .004)
      forceX[source] += dx / distance * pull
      forceY[source] += dy / distance * pull
      forceX[target] -= dx / distance * pull
      forceY[target] -= dy / distance * pull
    })
    points.forEach((point, index) => {
      const centerX = (WIDTH / 2 - point.x) * .0009
      const centerY = (HEIGHT / 2 - point.y) * .0009
      point.vx = (point.vx + (forceX[index] + centerX) * cooling) * .78
      point.vy = (point.vy + (forceY[index] + centerY) * cooling) * .78
      point.x = Math.max(36, Math.min(WIDTH - 36, point.x + point.vx))
      point.y = Math.max(36, Math.min(HEIGHT - 36, point.y + point.vy))
    })
  }
  return Object.fromEntries(points.map((point) => {
    const placed = { ...point }
    delete placed.vx
    delete placed.vy
    return [point.id, placed]
  }))
}

function formatPercent(value) {
  return (value * 100).toFixed(1) + '%'
}

export default function ProductNetwork() {
  const [graph, setGraph] = useState(null)
  const [error, setError] = useState('')
  const [positionState, setPositionState] = useState(null)
  const [selected, setSelected] = useState(null)
  const [selectedEdge, setSelectedEdge] = useState(null)
  const [hovered, setHovered] = useState(null)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All categories')
  const [minimumLift, setMinimumLift] = useState(1)
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x:0, y:0 })
  const [dragging, setDragging] = useState(false)
  const svgRef = useRef(null)
  const wrapRef = useRef(null)
  const dragRef = useRef(null)
  const ignoreClick = useRef(false)

  useEffect(() => {
    let current = true
    getProductNetwork({ products })
      .then((response) => {
        if (!current) return
        setGraph(response)
      })
      .catch(() => {
        if (!current) return
        setError('The product network could not be loaded. Try again in a moment.')
        setGraph(null)
      })
    return () => { current = false }
  }, [])

  const initialPositions = useMemo(() => graph ? createForceLayout(graph.nodes, graph.edges) : {}, [graph])
  const positions = positionState?.graph === graph ? positionState.positions : initialPositions
  const loading = !graph && !error
  const edges = graph?.edges || EMPTY_EDGES
  const nodes = graph?.nodes || EMPTY_NODES
  const filteredEdges = useMemo(() => edges.filter((edge) => edge.lift >= minimumLift), [edges, minimumLift])
  const degree = useMemo(() => {
    const counts = {}
    filteredEdges.forEach((edge) => {
      counts[edge.source] = (counts[edge.source] || 0) + 1
      counts[edge.target] = (counts[edge.target] || 0) + 1
    })
    return counts
  }, [filteredEdges])
  const relatedIds = useMemo(() => new Set(selected ? filteredEdges.filter((edge) => edge.source === selected || edge.target === selected).flatMap((edge) => [edge.source, edge.target]) : []), [selected, filteredEdges])
  const normalizedQuery = query.trim().toLowerCase()
  const matchingNodes = nodes.filter((node) => {
    const categoryMatches = category === 'All categories' || node.category === category
    const searchMatches = !normalizedQuery || node.label.toLowerCase().includes(normalizedQuery)
    return categoryMatches && searchMatches
  })
  const visibleNodeIds = useMemo(() => new Set(filteredEdges.flatMap((edge) => [edge.source, edge.target])), [filteredEdges])
  const selection = selected ? positions[selected] : null
  const selectedLinks = selection ? filteredEdges.filter((edge) => edge.source === selected || edge.target === selected).sort((a, b) => b.lift - a.lift) : []
  const relation = selectedEdge ? edges.find((edge) => edge.key === selectedEdge) : null
  const productMap = Object.fromEntries(nodes.map((product) => [product.id, product]))
  const dataset = { name: graph?.datasetName || 'Active dataset' }

  const reset = () => {
    setPositionState(null)
    setSelected(null)
    setSelectedEdge(null)
    setHovered(null)
    setQuery('')
    setCategory('All categories')
    setMinimumLift(1)
    setZoom(1)
    setPan({ x:0, y:0 })
  }
  const toScenePoint = (event) => {
    const svg = svgRef.current
    if (!svg) return { x:0, y:0 }
    const point = svg.createSVGPoint()
    point.x = event.clientX
    point.y = event.clientY
    const local = point.matrixTransform(svg.getScreenCTM().inverse())
    return { x:(local.x - pan.x - WIDTH / 2) / zoom + WIDTH / 2, y:(local.y - pan.y - HEIGHT / 2) / zoom + HEIGHT / 2 }
  }
  const pointerDown = (event) => {
    const node = event.target.closest('.association-node')
    const edge = event.target.closest('.association-edge')
    if (edge) return
    svgRef.current?.setPointerCapture(event.pointerId)
    if (node) {
      dragRef.current = { type:'node', id:node.dataset.id, startX:event.clientX, startY:event.clientY, moved:false }
      return
    }
    dragRef.current = { type:'pan', startX:event.clientX, startY:event.clientY, startPan:pan, moved:false }
    setDragging(true)
  }
  const pointerMove = (event) => {
    if (!dragRef.current) return
    const drag = dragRef.current
    const deltaX = event.clientX - drag.startX
    const deltaY = event.clientY - drag.startY
    if (Math.hypot(deltaX, deltaY) > 4) drag.moved = true
    if (drag.type === 'pan') {
      const rect = svgRef.current?.getBoundingClientRect()
      const scaleX = rect?.width ? WIDTH / rect.width : 1
      const scaleY = rect?.height ? HEIGHT / rect.height : 1
      setPan({ x:drag.startPan.x + deltaX * scaleX, y:drag.startPan.y + deltaY * scaleY })
      return
    }
    const point = toScenePoint(event)
    setPositionState((current) => {
      const currentPositions = current?.graph === graph ? current.positions : initialPositions
      return { graph, positions:{ ...currentPositions, [drag.id]: { ...currentPositions[drag.id], x:point.x, y:point.y } } }
    })
  }
  const pointerUp = () => {
    if (dragRef.current?.moved) ignoreClick.current = true
    dragRef.current = null
    setDragging(false)
  }
  const chooseNode = (id) => {
    if (ignoreClick.current) {
      ignoreClick.current = false
      return
    }
    setSelected((current) => current === id ? null : id)
    setSelectedEdge(null)
  }
  const showHover = (type, id, event) => {
    const rect = wrapRef.current?.getBoundingClientRect()
    if (!rect) return
    const left = Math.max(10, Math.min(rect.width - 258, event.clientX - rect.left + 14))
    const top = Math.max(10, Math.min(rect.height - 124, event.clientY - rect.top + 14))
    setHovered({ type, id, left, top })
  }
  const hoverNode = hovered?.type === 'node' ? positions[hovered.id] : null
  const hoverLinks = hoverNode ? edges.filter((edge) => edge.source === hoverNode.id || edge.target === hoverNode.id).sort((a, b) => b.lift - a.lift) : []
  const hoverEdge = hovered?.type === 'edge' ? edges.find((edge) => edge.key === hovered.id) : null
  const hoverA = hoverEdge ? productMap[hoverEdge.source] : null
  const hoverB = hoverEdge ? productMap[hoverEdge.target] : null

  return <>
    <PageHeading
      eyebrow="PRODUCT RELATIONSHIPS"
      title="See what moves together."
      description="Explore connected products and the associations found in the saved market basket analysis."
      action={<div className="association-heading-tools">
        <span className="association-dataset"><span>Active dataset</span><strong>{dataset.name}</strong></span>
        <label className="network-search"><Search size={17}/><input aria-label="Find a product" placeholder={'Search ' + nodes.length + ' connected products'} value={query} onChange={(event) => setQuery(event.target.value)}/>{query && <button type="button" aria-label="Clear product search" onClick={() => setQuery('')}>×</button>}</label>
      </div>}
    />
    <div className="demo-notice association-demo-notice"><Network size={17}/><span>{dataset.name} · {graph?.transactionCount || 0} transactions</span><Badge tone="bronze">Saved analysis</Badge><span className="network-data-count">{nodes.length} connected products · {edges.length} associations</span></div>

    {loading && <div className="association-page-state" role="status">Arranging product relationships…</div>}
    {error && <div className="association-page-state is-error" role="alert">{error}</div>}
    {!loading && !error && graph?.analysisAvailable && edges.length > 0 && <div className="association-layout">
      <Panel title="Product association network" eyebrow="INTERACTIVE 2D FORCE LAYOUT" className="association-panel" action={<div className="association-toolbar">
        <button type="button" aria-label="Zoom out" title="Zoom out" onClick={() => setZoom((value) => Math.max(.55, value - .15))}><ZoomOut size={17}/></button>
        <span>{Math.round(zoom * 100)}%</span>
        <button type="button" aria-label="Zoom in" title="Zoom in" onClick={() => setZoom((value) => Math.min(2.8, value + .15))}><ZoomIn size={17}/></button>
        <button type="button" aria-label="Fit graph to screen" title="Fit graph to screen" onClick={() => { setZoom(.94); setPan({ x:0, y:0 }) }}><Maximize2 size={16}/></button>
        <button type="button" aria-label="Reset graph layout" title="Reset graph layout and filters" onClick={reset}><RotateCcw size={17}/></button>
      </div>}>
        <div className="association-controls">
          <label className="association-select"><span>Category</span><select aria-label="Filter by category" value={category} onChange={(event) => setCategory(event.target.value)}>{categoryOptions.map((value) => <option key={value}>{value}</option>)}</select></label>
          <label className="association-threshold"><span>Minimum lift <strong>{minimumLift.toFixed(1)}×</strong></span><input aria-label="Minimum lift threshold" type="range" min="1" max="12" step=".5" value={minimumLift} onChange={(event) => setMinimumLift(Number(event.target.value))}/><small>Higher lift shows stronger product relationships</small></label>
          <span className="association-count">{matchingNodes.length} products <i/> {filteredEdges.length} relationships</span>
        </div>
        <div className="association-canvas-wrap" ref={wrapRef}>
          <svg ref={svgRef} className={'association-canvas' + (dragging ? ' is-dragging' : '')} viewBox={'0 0 ' + WIDTH + ' ' + HEIGHT} preserveAspectRatio="xMidYMid meet" role="application" aria-label="Interactive product association network" onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={pointerUp} onPointerLeave={() => setHovered(null)} onWheel={(event) => { event.preventDefault(); setZoom((value) => Math.min(2.8, Math.max(.55, value + (event.deltaY < 0 ? .08 : -.08)))) }}>
            <g transform={'translate(' + (pan.x + WIDTH / 2) + ' ' + (pan.y + HEIGHT / 2) + ') scale(' + zoom + ') translate(' + (-WIDTH / 2) + ' ' + (-HEIGHT / 2) + ')'}>
              {filteredEdges.map((edge) => {
                const a = positions[edge.source]
                const b = positions[edge.target]
                if (!a || !b) return null
                const selectedLink = selected === edge.source || selected === edge.target
                const searchLink = !normalizedQuery || a.label.toLowerCase().includes(normalizedQuery) || b.label.toLowerCase().includes(normalizedQuery)
                const categoryLink = category === 'All categories' || a.category === category || b.category === category
                const dimmed = (selected && !selectedLink) || !searchLink || !categoryLink
                const strength = Math.max(0, Math.min(1, (edge.lift - 1) / 2))
                return <g key={edge.key} className={'association-edge' + (dimmed ? ' is-dimmed' : '') + (selectedEdge === edge.key ? ' is-selected' : '')} onClick={() => { setSelectedEdge(edge.key); setSelected(null) }} onPointerEnter={(event) => showHover('edge', edge.key, event)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setSelectedEdge(edge.key); setSelected(null) } }} tabIndex="0" role="button" aria-label={productMap[edge.source].label + ' with ' + productMap[edge.target].label + ', support ' + formatPercent(edge.support) + ', confidence ' + formatPercent(edge.confidence) + ', lift ' + edge.lift.toFixed(2)} aria-pressed={selectedEdge === edge.key}>
                  <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#a77a4e" strokeWidth={.75 + strength * 2.2} strokeOpacity={.17 + strength * .59}/>
                  <line className="association-edge-hit" x1={a.x} y1={a.y} x2={b.x} y2={b.y}/>
                </g>
              })}
              {nodes.map((node) => {
                const point = positions[node.id]
                if (!point) return null
                const connected = relatedIds.has(node.id)
                const matches = (!normalizedQuery || node.label.toLowerCase().includes(normalizedQuery)) && (category === 'All categories' || node.category === category)
                const muted = !matches || !visibleNodeIds.has(node.id) || (selected && node.id !== selected && !connected)
                const labelVisible = selected === node.id || (!!normalizedQuery && matches)
                return <g key={node.id} data-id={node.id} className={'association-node' + (selected === node.id ? ' is-selected' : '') + (connected ? ' is-connected' : '') + (muted ? ' is-muted' : '') + (labelVisible ? ' shows-label' : '')} transform={'translate(' + point.x + ' ' + point.y + ')'} onPointerEnter={(event) => showHover('node', node.id, event)} onClick={() => chooseNode(node.id)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); chooseNode(node.id) } }} tabIndex="0" role="button" aria-label={node.label + ', ' + node.category + ', ' + (degree[node.id] || 0) + ' visible relationships'} aria-pressed={selected === node.id}>
                  <circle className="association-node-shadow" r={NODE_RADIUS + 1}/>
                  <circle className="association-node-disc" r={NODE_RADIUS} fill={node.tint} stroke={node.categoryColor}/>
                  <text className="association-node-emoji" y="1">{node.emoji}</text>
                  <text className="association-node-label" y={NODE_RADIUS + 18}>{node.label}</text>
                  <title>{node.label} · {node.category}</title>
                </g>
              })}
            </g>
          </svg>
          {hovered && <div className="association-tooltip" style={{ left:hovered.left, top:hovered.top }}>
            {hovered.type === 'node' && hoverNode && <><span>{hoverNode.category}</span><strong>{hoverNode.label}</strong><p>{hoverLinks.length} associations · strongest pairing {hoverLinks[0] ? 'lift ' + hoverLinks[0].lift.toFixed(2) + '×' : 'none above threshold'}</p></>}
            {hoverEdge && hoverA && hoverB && <><span>ASSOCIATION PAIR</span><strong>{hoverA.emoji} {hoverA.label} <i>with</i> {hoverB.emoji} {hoverB.label}</strong><p>Support {formatPercent(hoverEdge.support)} · Confidence {formatPercent(hoverEdge.confidence)} · Lift {hoverEdge.lift.toFixed(2)}×</p></>}
          </div>}
          {matchingNodes.length === 0 && <div className="association-no-match">No products match these filters. Try another search or category.</div>}
          <span className="association-canvas-hint">Drag a product to reposition · drag open space to pan · scroll to zoom · select a node to trace pairings</span>
        </div>
        <div className="association-legend">
          <span><i className="legend-node"/>Product · ring color indicates category</span>
          <span><i className="legend-edge weak"/>Lower lift</span>
          <span><i className="legend-edge strong"/>Higher lift</span>
          <span><i className="legend-selected"/>Selected product and direct pairings</span>
        </div>
      </Panel>

      <aside className="association-inspector">
        {selection ? <Panel title={selection.label} eyebrow="SELECTED PRODUCT" className="association-detail-panel">
          <div className="association-selected-product"><span style={{ '--node-tint':selection.tint, '--node-accent':selection.categoryColor }}>{selection.emoji}</span><div><strong>{selection.category}</strong><small>{selectedLinks.length} relationships above the current lift threshold</small></div></div>
          <div className="association-pair-list"><span>STRONGEST ASSOCIATIONS</span>
            {selectedLinks.length ? selectedLinks.slice(0, 7).map((edge) => {
              const other = productMap[edge.source === selected ? edge.target : edge.source]
              return <button type="button" key={edge.key} onClick={() => { setSelected(other.id); setSelectedEdge(null) }}><i>{other.emoji}</i><strong>{other.label}</strong><small>{edge.lift.toFixed(2)}× lift</small><ArrowRight size={15}/></button>
            }) : <p>No pairings pass the current lift threshold.</p>}
          </div>
          <button type="button" className="association-clear" onClick={() => setSelected(null)}>Clear selection <ArrowRight size={15}/></button>
        </Panel> : relation ? <Panel title="Association details" eyebrow="SELECTED RELATIONSHIP" className="association-detail-panel">
          <div className="association-relation-heading"><span>{productMap[relation.source]?.emoji}</span><strong>{productMap[relation.source]?.label}</strong><ArrowRight size={15}/><span>{productMap[relation.target]?.emoji}</span><strong>{productMap[relation.target]?.label}</strong></div>
          <div className="association-metric-grid"><div><span>Support</span><strong>{formatPercent(relation.support)}</strong></div><div><span>Confidence</span><strong>{formatPercent(relation.confidence)}</strong></div><div><span>Lift</span><strong>{relation.lift.toFixed(2)}×</strong></div></div>
          <p className="association-detail-copy">This association comes from the saved analysis for {dataset.name}. Select a product node to explore its other direct pairings.</p>
          <button type="button" className="association-clear" onClick={() => setSelectedEdge(null)}>Clear relationship <ArrowRight size={15}/></button>
        </Panel> : <Panel title="Explore the pairings" eyebrow="READING THE NETWORK" className="association-detail-panel">
          <p className="association-help-copy">Each line represents a product association returned by the backend. Select a product to highlight its direct partners and inspect the saved metrics.</p>
          <div className="association-reading-key"><span><i className="legend-node"/>Product node</span><p>Ring color gives a quiet category cue; node size stays consistent for easier comparison.</p></div>
          <div className="association-reading-key"><span><i className="legend-selected"/>Direct pairing</span><p>Lift sets the line weight and visibility. Raise the threshold to focus on stronger relationships.</p></div>
          <Badge tone="bronze"><CircleHelp size={13}/> Active saved analysis</Badge>
        </Panel>}
        <Panel title="Graph controls" eyebrow="INTERACTION GUIDE" className="association-controls-panel">
          <div className="association-control-help"><span>Zoom</span><p>Scroll over the graph or use + / − controls.</p></div>
          <div className="association-control-help"><span>Pan</span><p>Drag open canvas space to move the network.</p></div>
          <div className="association-control-help"><span>Reposition</span><p>Drag a node to arrange your view.</p></div>
        </Panel>
      </aside>
    </div>}
    {!loading && !error && graph && !graph.analysisAvailable && <div className="association-empty-state"><div><Network size={23}/></div><span className="panel-eyebrow">NO COMPLETED ANALYSIS</span><h2>Run an analysis to explore product relationships.</h2><p>{dataset.name} has no saved analysis yet. Configure a run for the active dataset to see its product associations here.</p><a href="/app/setup">Open Analysis Setup <ArrowRight size={16}/></a></div>}
  </>
}
