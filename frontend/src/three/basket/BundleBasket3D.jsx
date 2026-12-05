import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { useEffect, useMemo, useRef } from 'react'
import { Quaternion, Vector2, Vector3 } from 'three'

const colors = {
  wicker: '#a77a4e', wickerLight: '#c29a70', wickerDark: '#765137', bronze: '#b39069',
  linen: '#e8d9c6', glass: '#727d60', olive: '#697452', tomato: '#ad5942', tomatoDark: '#844638',
  bread: '#c69460', crumb: '#e8c99f', cheese: '#e9d7ad', label: '#f3e9da', espresso: '#493326', leaf: '#77815e',
}

function WickerStrand({ angle }) {
  const { position, quaternion, length } = useMemo(() => {
    const lower = new Vector3(Math.cos(angle) * .9, .2, Math.sin(angle) * .65)
    const upper = new Vector3(Math.cos(angle) * 1.12, .76, Math.sin(angle) * .8)
    const delta = upper.clone().sub(lower)
    return {
      position: lower.add(upper).multiplyScalar(.5),
      quaternion: new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), delta.clone().normalize()),
      length: delta.length(),
    }
  }, [angle])
  return <mesh position={position} quaternion={quaternion} castShadow receiveShadow><cylinderGeometry args={[.022, .028, length, 7]}/><meshStandardMaterial color={Math.round(angle * 20) % 3 === 0 ? colors.wickerLight : colors.wicker} roughness={.82}/></mesh>
}

function Basket() {
  const strands = useMemo(() => Array.from({ length: 38 }, (_, index) => index / 38 * Math.PI * 2), [])
  return <group>
    <mesh position={[0, .12, 0]} castShadow receiveShadow><cylinderGeometry args={[.94, .9, .16, 48]}/><meshStandardMaterial color={colors.wickerDark} roughness={.8}/></mesh>
    <mesh position={[0, .215, 0]} receiveShadow><cylinderGeometry args={[.91, .91, .035, 48]}/><meshStandardMaterial color={colors.linen} roughness={.97}/></mesh>
    {strands.map((angle) => <WickerStrand key={angle} angle={angle}/>)}
    {[.26, .37, .49, .61, .73, .8].map((height, index) => {
      const progress = (height - .2) / .56
      const rx = .9 + progress * .22
      const rz = .65 + progress * .15
      return <mesh key={height} position={[0, height, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[rx, rz, 1]} castShadow><torusGeometry args={[1, index === 5 ? .047 : .021, 7, 64]}/><meshStandardMaterial color={index % 2 ? colors.wickerLight : colors.wickerDark} roughness={.78}/></mesh>
    })}
    <group position={[0, .83, -.61]}>
      <mesh castShadow><torusGeometry args={[.63, .043, 8, 56, Math.PI]}/><meshStandardMaterial color={colors.wickerDark} roughness={.72}/></mesh>
      <mesh position={[0, -.03, .015]}><torusGeometry args={[.63, .014, 6, 56, Math.PI]}/><meshStandardMaterial color={colors.bronze} roughness={.67}/></mesh>
    </group>
  </group>
}

function Bread({ sourdough = false }) {
  return <group rotation={[0, 0, -.08]}>
    <mesh position={[0, .27, 0]} scale={sourdough ? [.42, .28, .31] : [.46, .22, .25]} castShadow receiveShadow><sphereGeometry args={[1, 36, 26]}/><meshStandardMaterial color={colors.bread} roughness={.92}/></mesh>
    {[-.2, -.04, .12, .27].map((x) => <mesh key={x} position={[x, sourdough ? .47 : .39, .02]} rotation={[0, 0, -.5]}><boxGeometry args={[.025, .15, .19]}/><meshStandardMaterial color={colors.crumb} roughness={1}/></mesh>)}
  </group>
}

function OliveBottle() {
  const profile = useMemo(() => [new Vector2(.13, 0), new Vector2(.2, .04), new Vector2(.21, .12), new Vector2(.2, .42), new Vector2(.17, .5), new Vector2(.1, .59), new Vector2(.085, .75), new Vector2(.1, .77)], [])
  return <group>
    <mesh position={[0, 0, 0]} castShadow><latheGeometry args={[profile, 32]}/><meshPhysicalMaterial color={colors.glass} roughness={.35} metalness={.03} clearcoat={.16}/></mesh>
    <mesh position={[0, .37, .005]}><cylinderGeometry args={[.092, .092, .035, 24]}/><meshStandardMaterial color={colors.label} roughness={.92}/></mesh>
    <mesh position={[0, .81, 0]}><cylinderGeometry args={[.087, .087, .075, 20]}/><meshStandardMaterial color={colors.espresso} roughness={.55}/></mesh>
    <mesh position={[0, .32, .205]}><boxGeometry args={[.2, .21, .012]}/><meshStandardMaterial color={colors.label} roughness={.9}/></mesh>
  </group>
}

function Tomato() {
  return <group>
    {[-.12, .11].map((x, index) => <group key={x} position={[x, .18, index ? .04 : -.06]}>
      <mesh scale={[.22, .19, .2]} castShadow><sphereGeometry args={[1, 28, 20]}/><meshStandardMaterial color={index ? colors.tomatoDark : colors.tomato} roughness={.65}/></mesh>
      <mesh position={[0, .18, 0]} rotation={[0, .25, .1]}><coneGeometry args={[.075, .05, 5]}/><meshStandardMaterial color={colors.leaf} roughness={.92}/></mesh>
    </group>)}
  </group>
}

function Cheese() {
  return <group rotation={[0, .2, 0]}>
    <mesh position={[0, .16, 0]} rotation={[0, Math.PI / 4, 0]} castShadow><cylinderGeometry args={[.29, .4, .3, 3, 1]}/><meshStandardMaterial color={colors.cheese} roughness={.8}/></mesh>
    {[[-.1, .29, .1], [.12, .25, -.06], [.03, .32, .13]].map(([x, y, z], index) => <mesh key={index} position={[x, y, z]}><sphereGeometry args={[.035, 12, 10]}/><meshStandardMaterial color="#d0b886" roughness={.9}/></mesh>)}
  </group>
}

function Carton({ name }) {
  const isMilk = name.toLowerCase().includes('milk')
  return <group>
    <mesh position={[0, .31, 0]} castShadow><boxGeometry args={[.42, .61, .34]}/><meshStandardMaterial color={isMilk ? '#f4eddf' : colors.label} roughness={.78}/></mesh>
    <mesh position={[0, .65, 0]} rotation={[0, 0, Math.PI / 4]}><coneGeometry args={[.17, .14, 4]}/><meshStandardMaterial color={isMilk ? '#e4d3b7' : colors.wickerLight} roughness={.82}/></mesh>
    <mesh position={[0, .31, .175]}><boxGeometry args={[.27, .22, .012]}/><meshStandardMaterial color={isMilk ? colors.leaf : colors.wickerDark} roughness={.88}/></mesh>
  </group>
}

function CoffeeJar() {
  return <group>
    <mesh position={[0, .29, 0]} castShadow><cylinderGeometry args={[.22, .24, .55, 28]}/><meshStandardMaterial color={colors.espresso} roughness={.42}/></mesh>
    <mesh position={[0, .59, 0]}><cylinderGeometry args={[.2, .21, .08, 28]}/><meshStandardMaterial color={colors.wickerDark} roughness={.48}/></mesh>
    <mesh position={[0, .37, .235]}><boxGeometry args={[.29, .2, .012]}/><meshStandardMaterial color={colors.label} roughness={.92}/></mesh>
    <mesh position={[0, .37, .245]}><boxGeometry args={[.11, .06, .014]}/><meshStandardMaterial color={colors.olive} roughness={.9}/></mesh>
  </group>
}

function GranolaPouch() {
  return <group>
    <mesh position={[0, .3, 0]} scale={[.24, .34, .16]} castShadow><sphereGeometry args={[1, 28, 20]}/><meshStandardMaterial color="#c4a274" roughness={.86}/></mesh>
    <mesh position={[0, .61, 0]} rotation={[0, 0, Math.PI / 4]}><boxGeometry args={[.17, .11, .15]}/><meshStandardMaterial color="#9a7853" roughness={.84}/></mesh>
    <mesh position={[0, .32, .165]}><boxGeometry args={[.24, .18, .012]}/><meshStandardMaterial color={colors.label} roughness={.9}/></mesh>
    <mesh position={[0, .33, .175]}><boxGeometry args={[.12, .045, .014]}/><meshStandardMaterial color={colors.wickerDark} roughness={.9}/></mesh>
  </group>
}

function Pear() {
  return <group>
    <mesh position={[0, .21, 0]} scale={[.2, .22, .19]} castShadow><sphereGeometry args={[1, 30, 22]}/><meshStandardMaterial color="#9c9b70" roughness={.78}/></mesh>
    <mesh position={[0, .4, 0]} scale={[.12, .14, .12]} castShadow><sphereGeometry args={[1, 24, 18]}/><meshStandardMaterial color="#9c9b70" roughness={.78}/></mesh>
    <mesh position={[0, .53, 0]} rotation={[0, 0, -.2]}><cylinderGeometry args={[.018, .024, .1, 8]}/><meshStandardMaterial color={colors.wickerDark}/></mesh>
  </group>
}

function Product({ name, position, rotation = 0 }) {
  const lower = name.toLowerCase()
  let visual
  if (lower.includes('olive oil')) visual = <OliveBottle/>
  else if (lower.includes('tomato')) visual = <Tomato/>
  else if (lower.includes('sourdough') || lower.includes('bread') || lower.includes('baguette')) visual = <Bread sourdough={lower.includes('sourdough')}/>
  else if (lower.includes('parmesan') || lower.includes('cheese') || lower.includes('brie')) visual = <Cheese/>
  else if (lower.includes('pear') || lower.includes('apple')) visual = <Pear/>
  else if (lower.includes('coffee')) visual = <CoffeeJar/>
  else if (lower.includes('granola')) visual = <GranolaPouch/>
  else visual = <Carton name={name}/>
  return <group position={position} rotation={[0, rotation, 0]}>{visual}</group>
}

function Scene({ products }) {
  const controls = useRef(null)
  const productPositions = useMemo(() => {
    const spots = [[-.48, .25, -.35], [.48, .25, -.35], [-.48, .25, .08], [.48, .25, .08], [0, .25, -.1]]
    return products.slice(0, 5).map((name, index) => ({ name, position: spots[index], rotation: (index % 2 ? 1 : -1) * .18 + index * .12, key: name + '-' + index }))
  }, [products])
  useEffect(() => {
    const reset = () => {
      if (!controls.current) return
      controls.current.target.set(0, .68, 0)
      controls.current.object.position.set(3.65, 4.35, 5.5)
      controls.current.update()
    }
    window.addEventListener('retailiq:bundle-reset-view', reset)
    return () => window.removeEventListener('retailiq:bundle-reset-view', reset)
  }, [])
  return <>
    <color attach="background" args={['#f1e7da']}/><fog attach="fog" args={['#f1e7da', 10, 24]}/>
    <ambientLight intensity={1.25} color="#fff6eb"/><hemisphereLight args={['#fff8ee', '#79634d', .8]}/>
    <directionalLight position={[-4, 7, 5]} intensity={2.2} castShadow shadow-mapSize={[1536, 1536]} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-bias={-.00015}/>
    <pointLight position={[2, 3, 1]} intensity={.45} color="#edc38d"/>
    <mesh position={[0, -.03, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[2.1, 64]}/><shadowMaterial color="#654a32" transparent opacity={.17}/></mesh>
    <mesh position={[0, .02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[1.55, 64]}/><meshStandardMaterial color="#e9ddcd" roughness={.95}/></mesh>
    <group scale={1.08}><Basket/>{productPositions.map(({ name, position, rotation, key }) => <Product key={key} name={name} position={position} rotation={rotation}/>)}</group>
    <OrbitControls ref={controls} makeDefault target={[0, .68, 0]} minDistance={4.6} maxDistance={8.5} minPolarAngle={.45} maxPolarAngle={1.42} enablePan enableDamping dampingFactor={.08} rotateSpeed={.62}/>
  </>
}

export default function BundleBasket3D({ products = [] }) {
  return <Canvas shadows dpr={[1, 1.5]} camera={{ position: [3.65, 4.35, 5.5], fov: 28, near: .1, far: 40 }} gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }} fallback={<div className="bundle-3d-fallback">3D basket preview is unavailable on this device.</div>}><Scene products={products}/></Canvas>
}
