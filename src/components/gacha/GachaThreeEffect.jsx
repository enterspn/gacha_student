import { useEffect, useRef } from 'react'
import * as THREE from 'three'

/**
 * เอฟเฟกต์ Three.js ตอนสุ่ม — วงอนุภาคหมุน + เรืองแสง
 * @param {{ rarity: number, active: boolean }} props
 */
export default function GachaThreeEffect({ rarity = 3, active = true }) {
  const containerRef = useRef(null)
  const sceneRef = useRef(null)

  useEffect(() => {
    if (!active || !containerRef.current) return

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 1000)
    camera.position.z = 5
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio))
    const size = Math.min(320, window.innerWidth)
    renderer.setSize(size, size)
    containerRef.current.innerHTML = ''
    containerRef.current.appendChild(renderer.domElement)

    const color = rarity === 5 ? 0xff3333 : rarity === 4 ? 0xaa44ff : 0x00ccff
    const particles = []
    const geometry = new THREE.BufferGeometry()
    const count = 120
    const positions = new Float32Array(count * 3)

    for (let i = 0; i < count; i++) {
      const r = 1.2 + Math.random() * 0.8
      const theta = (i / count) * Math.PI * 2
      positions[i * 3] = Math.cos(theta) * r
      positions[i * 3 + 1] = Math.sin(theta) * r
      positions[i * 3 + 2] = (Math.random() - 0.5) * 0.5
    }
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    const material = new THREE.PointsMaterial({
      size: 0.08,
      color,
      transparent: true,
      opacity: 0.9,
      sizeAttenuation: true,
    })
    const points = new THREE.Points(geometry, material)
    scene.add(points)
    sceneRef.current = { scene, points, start: Date.now() }

    let frameId
    const animate = () => {
      frameId = requestAnimationFrame(animate)
      const t = (Date.now() - sceneRef.current.start) / 1000
      if (t > 3) {
        renderer.dispose()
        if (containerRef.current?.contains(renderer.domElement)) containerRef.current.removeChild(renderer.domElement)
        cancelAnimationFrame(frameId)
        return
      }
      points.rotation.z = t * 2
      points.rotation.y = t * 0.5
      const s = 0.8 + Math.sin(t * 3) * 0.2
      points.scale.set(s, s, s)
      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(frameId)
      renderer.dispose()
      geometry.dispose()
      material.dispose()
      if (containerRef.current?.contains(renderer.domElement)) containerRef.current.removeChild(renderer.domElement)
    }
  }, [active, rarity])

  if (!active) return null
  return (
    <div
      ref={containerRef}
      className="absolute inset-0 flex items-center justify-center pointer-events-none"
      style={{ minHeight: 200 }}
    />
  )
}
