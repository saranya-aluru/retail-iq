import { useEffect, useRef } from 'react'
import groceryAtlas from '../../assets/imagery/floating-grocery-atlas.png'

const spritePositions = {
  pear: '0% 0%',
  oil: '100% 0%',
  bread: '0% 100%',
  tomato: '100% 100%',
}

export default function FloatingGroceries({ className = '', items = ['pear'] }) {
  const layerRef = useRef(null)

  useEffect(() => {
    const layer = layerRef.current
    const section = layer?.parentElement
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!layer || !section || motionPreference.matches) return undefined

    let frame = 0
    const updateParallax = () => {
      frame = 0
      if (motionPreference.matches) {
        layer.style.setProperty('--parallax-shift', '0px')
        return
      }
      if (window.innerWidth <= 760) return
      const bounds = section.getBoundingClientRect()
      const progress = Math.min(1, Math.max(0, (window.innerHeight - bounds.top) / (window.innerHeight + bounds.height)))
      layer.style.setProperty('--parallax-shift', `${(progress - 0.5) * -30}px`)
    }
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(updateParallax)
    }
    updateParallax()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    motionPreference.addEventListener('change', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      motionPreference.removeEventListener('change', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div ref={layerRef} className={`floating-groceries ${className}`} aria-hidden="true">
      {items.map((item, index) => <span key={`${item}-${index}`} className={`floating-grocery floating-grocery--${item}`} style={{ '--sprite-position': spritePositions[item], '--float-delay': `${index * -1.8}s`, backgroundImage: `url(${groceryAtlas})` }} />)}
    </div>
  )
}
