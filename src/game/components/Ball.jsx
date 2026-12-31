import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { BALL } from '../constants'

export function Ball({ ballRef }) {
  const inner = useRef()
  const shadow = useRef()

  const texture = useMemo(() => {
    const w = 512
    const h = 256
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#f6f8fc'
    ctx.fillRect(0, 0, w, h)
    // classic panel layout
    const panels = [
      [70, 60], [200, 40], [330, 60], [450, 50],
      [120, 160], [260, 140], [400, 165],
      [40, 220], [190, 230], [340, 225], [480, 215],
    ]
    const radius = 24
    ctx.fillStyle = '#14264a'
    for (const [px, py] of panels) {
      ctx.beginPath()
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2
        const x = px + Math.cos(a) * radius
        const y = py + Math.sin(a) * radius
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.closePath()
      ctx.fill()
      ctx.strokeStyle = '#f5c518'
      ctx.lineWidth = 2
      ctx.stroke()
    }
    // accent seams + Liga Oriental yellow stripes
    ctx.strokeStyle = 'rgba(20,38,74,0.28)'
    ctx.lineWidth = 2
    for (let i = 0; i < 8; i++) {
      ctx.beginPath()
      ctx.moveTo(i * 64, 0)
      ctx.lineTo(i * 64 + 20, h)
      ctx.stroke()
    }
    ctx.strokeStyle = '#f5c518'
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.moveTo(0, h * 0.5)
    ctx.lineTo(w, h * 0.5)
    ctx.stroke()
    ctx.fillStyle = '#0f2e63'
    ctx.beginPath()
    ctx.arc(w * 0.5, h * 0.5, 26, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#f5c518'
    ctx.lineWidth = 3
    ctx.stroke()
    ctx.fillStyle = '#f5c518'
    ctx.font = 'bold 17px "Segoe UI", Arial, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('LO', w * 0.5, h * 0.5 + 1)
    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 4
    return tex
  }, [])

  useFrame((_, delta) => {
    if (!ballRef.current || !inner.current) return
    const vx = Number(ballRef.current.userData.vx) || 0
    const vz = Number(ballRef.current.userData.vz) || 0
    const spin = Number(ballRef.current.userData.spin) || 0
    const dt = Math.min(delta, 0.05)
    inner.current.rotation.x += (vz * 0.035 + spin * 0.06) * dt * 60
    inner.current.rotation.z -= vx * 0.035 * dt * 60
    inner.current.rotation.y += spin * dt * 6
    const h = ballRef.current.position.y
    const s = 1 + Math.max(0, h - BALL.radius) * 0.3
    if (shadow.current) {
      shadow.current.position.y = -h + 0.02
      shadow.current.scale.set(s, s, s)
      shadow.current.material.opacity = Math.max(0.05, 0.28 - Math.max(0, h - BALL.radius) * 0.06)
    }
  })

  return (
    <group ref={ballRef} position={[0, BALL.radius, 0]}>
      <mesh ref={inner} castShadow>
        <sphereGeometry args={[BALL.radius, 32, 24]} />
        <meshStandardMaterial map={texture} roughness={0.35} metalness={0.12} />
      </mesh>
      <mesh ref={shadow} rotation-x={-Math.PI / 2} position={[0, -BALL.radius + 0.02, 0]}>
        <circleGeometry args={[BALL.radius * 0.9, 24]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.28} />
      </mesh>
    </group>
  )
}
