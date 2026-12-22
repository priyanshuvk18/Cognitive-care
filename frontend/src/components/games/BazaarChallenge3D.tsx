import { useEffect, useMemo, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Html, OrbitControls } from '@react-three/drei'
import { ShoppingBag, Undo2, Wallet } from 'lucide-react'
import { BAZAAR_ITEMS, type BazaarItem } from '../../lib/game-assets'
import type { GameSessionChallenge } from '../../types/cognitive'
import { WebGLErrorBoundary } from './WebGLErrorBoundary'

interface BazaarChallenge3DProps {
  session: GameSessionChallenge
  busy: boolean
  onSubmit: (answer: number[]) => void
}

function StallMesh({
  item,
  inPreviewList,
  selectedCount,
  disabled,
  onPick,
}: {
  item: BazaarItem
  inPreviewList: boolean
  selectedCount: number
  disabled: boolean
  onPick: (id: number) => void
}) {
  return (
    <group
      position={item.position}
      onClick={e => {
        e.stopPropagation()
        if (!disabled) onPick(item.id)
      }}
    >
      {inPreviewList && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
          <ringGeometry args={[0.92, 1.15, 28]} />
          <meshStandardMaterial color="#facc15" emissive="#d97706" emissiveIntensity={1.1} />
        </mesh>
      )}

      {/* Wooden stall table */}
      <mesh position={[0, 0.4, 0]} castShadow>
        <boxGeometry args={[1.3, 0.8, 0.9]} />
        <meshStandardMaterial color="#92400e" />
      </mesh>
      {/* Stall poles */}
      <mesh position={[-0.58, 1.0, -0.38]}>
        <cylinderGeometry args={[0.05, 0.05, 1.2, 8]} />
        <meshStandardMaterial color="#78350f" />
      </mesh>
      <mesh position={[0.58, 1.0, -0.38]}>
        <cylinderGeometry args={[0.05, 0.05, 1.2, 8]} />
        <meshStandardMaterial color="#78350f" />
      </mesh>
      {/* Colorful awning */}
      <mesh position={[0, 1.55, 0]} rotation={[0.16, 0, 0]} castShadow>
        <boxGeometry args={[1.55, 0.14, 1.15]} />
        <meshStandardMaterial color={item.stallColor} />
      </mesh>
      {/* Goods display */}
      <mesh position={[0, 0.95, 0]} castShadow>
        <dodecahedronGeometry args={[0.28, 0]} />
        <meshStandardMaterial color={item.itemColor} />
      </mesh>

      <Html position={[0, 2.05, 0]} center distanceFactor={13}>
        <div
          className={`landmark-label ${inPreviewList ? 'highlighted' : ''} ${
            selectedCount > 0 ? 'visited' : ''
          }`}
        >
          <span>{item.emoji} {item.name}</span>
          <small className="stall-price">₹{item.price}</small>
          {selectedCount > 0 && <span className="tour-badge visited">{selectedCount}</span>}
        </div>
      </Html>
    </group>
  )
}

export function BazaarChallenge3D({ session, busy, onSubmit }: BazaarChallenge3DProps) {
  const [preview, setPreview] = useState(true)
  const [secondsLeft, setSecondsLeft] = useState(session.previewSeconds)
  const [basket, setBasket] = useState<number[]>([])

  // Real rupee budget computed from the exact shopping list plus modest planning margin.
  const exactCost = useMemo(
    () => session.challenge.reduce((sum, id) => sum + (BAZAAR_ITEMS[id]?.price ?? 0), 0),
    [session.challenge]
  )
  const budget = exactCost + 30

  const spent = useMemo(
    () => basket.reduce((sum, id) => sum + (BAZAAR_ITEMS[id]?.price ?? 0), 0),
    [basket]
  )
  const remaining = budget - spent

  const previewSet = useMemo(() => new Set(session.challenge), [session.challenge])
  const countMap = useMemo(() => {
    const map = new Map<number, number>()
    basket.forEach(id => map.set(id, (map.get(id) ?? 0) + 1))
    return map
  }, [basket])

  useEffect(() => {
    if (!preview) return
    const timer = window.setTimeout(() => {
      setSecondsLeft(s => {
        if (s <= 1) {
          setPreview(false)
          return 0
        }
        return s - 1
      })
    }, 1000)
    return () => window.clearTimeout(timer)
  }, [preview, secondsLeft])

  function handlePick(id: number) {
    if (preview || busy || basket.length >= session.challenge.length) return
    setBasket(prev => [...prev, id])
  }

  return (
    <div className="game-stage">
      <div className="inline-stats">
        <span className="pill pill-accent">
          <Wallet size={14} /> Budget: ₹{budget} (Left: ₹{remaining})
        </span>
        <span className="pill">
          <ShoppingBag size={14} /> Basket: {basket.length}/{session.challenge.length}
        </span>
        {preview && <span className="pill">Memorize list · {secondsLeft}s</span>}
      </div>

      {remaining < 0 && (
        <p className="error-banner" role="alert">
          Over budget by ₹{Math.abs(remaining)}! Undo expensive items to stay within ₹{budget}.
        </p>
      )}

      <h2>
        {preview
          ? 'Memorize Your Bazaar Shopping List'
          : 'Visit Stalls & Collect Your Items in Order'}
      </h2>
      <p>
        {preview
          ? 'Remember every item and plan your rupee budget carefully before the stalls open.'
          : 'Click stalls in the 3D marketplace or use the stall buttons below.'}
      </p>

      {preview && (
        <div className="route-preview-chips">
          {session.challenge.map((id, idx) => {
            const item = BAZAAR_ITEMS[id]
            return (
              <span className="pill pill-accent" key={idx}>
                {idx + 1}. {item.emoji} {item.name} (₹{item.price})
              </span>
            )
          })}
        </div>
      )}

      <div className="canvas-frame" aria-label="Interactive 3D Indian bazaar marketplace">
        <WebGLErrorBoundary
          fallback={
            <div className="webgl-fallback">
              <p>3D marketplace unavailable in this browser. Use the stall buttons below to shop!</p>
            </div>
          }
        >
          <Canvas shadows camera={{ position: [0, 8.2, 11.2], fov: 46 }}>
            <color attach="background" args={['#ffedd5']} />
            <ambientLight intensity={0.8} />
            <directionalLight position={[5, 11, 7]} intensity={1.1} castShadow />

            <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[18, 16]} />
              <meshStandardMaterial color="#f5e6d3" />
            </mesh>
            {/* Central bazaar carpet runner */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0.3]}>
              <planeGeometry args={[2.2, 9.5]} />
              <meshStandardMaterial color="#b91c1c" />
            </mesh>

            {BAZAAR_ITEMS.map(item => (
              <StallMesh
                key={item.id}
                item={item}
                inPreviewList={preview && previewSet.has(item.id)}
                selectedCount={countMap.get(item.id) ?? 0}
                disabled={preview || busy}
                onPick={handlePick}
              />
            ))}

            <OrbitControls enablePan={false} minDistance={6} maxDistance={18} maxPolarAngle={Math.PI / 2.25} />
          </Canvas>
        </WebGLErrorBoundary>
      </div>

      {preview ? (
        <button type="button" className="secondary" onClick={() => setPreview(false)}>
          Start Shopping
        </button>
      ) : (
        <>
          <div className="sequence-compact">
            {session.challenge.map((_, i) => {
              const id = basket[i]
              const item = id !== undefined ? BAZAAR_ITEMS[id] : null
              return (
                <span className={`pill ${item ? 'pill-accent' : ''}`} key={i}>
                  {i + 1}. {item ? `${item.emoji} ${item.name} (₹${item.price})` : '?'}
                </span>
              )
            })}
          </div>

          <div className="quick-pick-grid">
            {BAZAAR_ITEMS.map(item => (
              <button
                type="button"
                key={item.id}
                className="secondary quick-pick-btn"
                disabled={busy || basket.length >= session.challenge.length}
                onClick={() => handlePick(item.id)}
              >
                <span aria-hidden="true">{item.emoji}</span>
                <span>{item.name}</span>
                <small>₹{item.price}</small>
              </button>
            ))}
          </div>

          <div className="actions">
            <button
              type="button"
              className="secondary"
              disabled={busy || basket.length === 0}
              onClick={() => setBasket(prev => prev.slice(0, -1))}
            >
              <span className="btn-inline"><Undo2 size={16} /> Remove Last</span>
            </button>
            <button
              type="button"
              disabled={busy || basket.length !== session.challenge.length}
              onClick={() => onSubmit(basket)}
            >
              {busy ? 'Completing...' : 'Complete Shopping'}
            </button>
          </div>
        </>
      )}
    </div>
  )
}
