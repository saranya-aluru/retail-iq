import { Suspense, useEffect, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { ContactShadows, OrbitControls, useGLTF } from '@react-three/drei'
import modelUrl from '../../assets/supermarket/model/retailiq-supermarket.glb?url'

function SupermarketModel() {
  const { scene } = useGLTF(modelUrl)

  useEffect(() => {
    scene.traverse((object) => {
      if (!object.isMesh) return
      object.castShadow = true
      object.receiveShadow = true
      if (object.material) {
        const materials = Array.isArray(object.material) ? object.material : [object.material]
        materials.forEach((material) => { material.needsUpdate = true })
      }
    })
  }, [scene])

  return <primitive object={scene} dispose={null} />
}

export default function SupermarketScene({ autoRotate }) {
  const controlsRef = useRef(null)

  useEffect(() => {
    const reset = () => {
      const controls = controlsRef.current
      if (!controls) return
      controls.target.set(0, 2.35, 0)
      controls.object.position.set(7.6, 7.45, 15.5)
      controls.object.zoom = 1
      controls.object.updateProjectionMatrix()
      controls.update()
    }
    window.addEventListener('retailiq:reset-view', reset)
    return () => window.removeEventListener('retailiq:reset-view', reset)
  }, [])

  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      camera={{ position: [7.6, 7.45, 15.5], fov: 31, near: 0.1, far: 100 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: false }}
      fallback={<div className="scene-loading">Interactive 3D is unavailable on this device.</div>}
      onCreated={({ gl }) => {
        gl.setClearColor('#f7ede2', 0)
        gl.outputColorSpace = 'srgb'
        gl.toneMappingExposure = 1
      }}
    >
      <color attach="background" args={['#f7ede2']} />
      <fog attach="fog" args={['#f7ede2', 20, 42]} />
      <ambientLight intensity={1.35} color="#fff4e7" />
      <hemisphereLight args={['#fff5e8', '#917357', 1.2]} />
      <directionalLight
        position={[-5, 9, 7]}
        intensity={2.8}
        color="#fff0d9"
        castShadow
        shadow-mapSize={[1536, 1536]}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-7}
        shadow-bias={-0.0003}
      />
      <directionalLight position={[5, 5, -4]} intensity={1.1} color="#efc48f" />
      <pointLight position={[0, 4, 2.4]} intensity={0.9} color="#ffca80" distance={12} />
      <Suspense fallback={null}><SupermarketModel /></Suspense>
      <ContactShadows position={[0, -0.02, 0]} opacity={0.28} scale={12} blur={2.4} far={6} color="#533b27" resolution={512} />
      <OrbitControls
        ref={controlsRef}
        makeDefault
        target={[0, 2.35, 0]}
        minDistance={9.5}
        maxDistance={21.5}
        minPolarAngle={0.55}
        maxPolarAngle={1.45}
        enablePan
        panSpeed={0.62}
        rotateSpeed={0.62}
        zoomSpeed={0.72}
        autoRotate={autoRotate}
        autoRotateSpeed={0.55}
      />
    </Canvas>
  )
}

useGLTF.preload(modelUrl)
