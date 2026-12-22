import { useEffect, useMemo, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Html, OrbitControls } from '@react-three/drei'
import { Compass, Eye, Undo2 } from 'lucide-react'
import { VILLAGE_LANDMARKS, type VillageLandmark } from '../../lib/game-assets'
import type { GameSessionChallenge } from '../../types/cognitive'
import { WebGLErrorBoundary } from './WebGLErrorBoundary'

interface VillageExplorer3DProps {
  session: GameSessionChallenge
  busy: boolean
  onSubmit: (answer: number[]) => void
}

function LandmarkMesh({
  landmark,
  isHighlighted,
  tourNumber,
  selectedOrder,
  disabled,
  onSelect,
}: {
  landmark: VillageLandmark
  isHighlighted: boolean
  tourNumber: number | null
  selectedOrder: number | null
  disabled: boolean
  onSelect: (id: number) => void
}) {
  return (
    <group
      position={landmark.position}
      onClick={e => {
        e.stopPropagation()
        if (!disabled) onSelect(landmark.id)
      }}
    >
      {/* Glowing spatial beacon ring */}
      {(isHighlighted || selectedOrder !== null) && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
          <ringGeometry args={[0.92, 1.18, 32]} />
          <meshStandardMaterial
            color={isHighlighted ? '#facc15' : '#22c55e'}
            emissive={isHighlighted ? '#f59e0b' : '#16a34a'}
            emissiveIntensity={1.2}
          />
        </mesh>
      )}

      {/* Landmark 3D geometry by type */}
      {landmark.shape === 'temple' && (
        <group>
          <mesh position={[0, 0.5, 0]} castShadow>
            <boxGeometry args={[1.2, 1.0, 1.2]} />
            <meshStandardMaterial color={landmark.wallColor} />
          </mesh>
          <mesh position={[0, 1.45, 0]} castShadow>
            <coneGeometry args={[0.95, 1.2, 4]} />
            <meshStandardMaterial color={landmark.roofColor} />
          </mesh>
        </group>
      )}

      {landmark.shape === 'well' && (
        <group>
          <mesh position={[0, 0.35, 0]} castShadow>
            <cylinderGeometry args={[0.78, 0.85, 0.7, 16]} />
            <meshStandardMaterial color={landmark.wallColor} />
          </mesh>
          <mesh position={[0, 0.72, 0]}>
            <cylinderGeometry args={[0.56, 0.56, 0.08, 16]} />
            <meshStandardMaterial color={landmark.roofColor} />
          </mesh>
        </group>
      )}

      {(landmark.shape === 'tree' || landmark.shape === 'grove') && (
        <group>
          <mesh position={[0, 0.55, 0]} castShadow>
            <cylinderGeometry args={[0.18, 0.28, 1.1, 10]} />
            <meshStandardMaterial color={landmark.wallColor} />
          </mesh>
          <mesh position={[0, 1.35, 0]} castShadow>
            <sphereGeometry args={[0.78, 16, 16]} />
            <meshStandardMaterial color={landmark.roofColor} />
          </mesh>
        </group>
      )}

      {landmark.shape === 'bridge' && (
        <group>
          <mesh position={[0, 0.25, 0]} castShadow>
            <boxGeometry args={[1.45, 0.32, 0.8]} />
            <meshStandardMaterial color={landmark.wallColor} />
          </mesh>
          <mesh position={[-0.6, 0.52, 0]}>
            <boxGeometry args={[0.15, 0.32, 0.82]} />
            <meshStandardMaterial color={landmark.roofColor} />
          </mesh>
          <mesh position={[0.6, 0.52, 0]}>
            <boxGeometry args={[0.15, 0.32, 0.82]} />
            <meshStandardMaterial color={landmark.roofColor} />
          </mesh>
        </group>
      )}

      {(landmark.shape === 'house' ||
        landmark.shape === 'stall' ||
        landmark.shape === 'school' ||
        landmark.shape === 'mill') && (
        <group>
          <mesh position={[0, 0.45, 0]} castShadow>
            <boxGeometry args={[1.15, 0.9, 1.0]} />
            <meshStandardMaterial color={landmark.wallColor} />
          </mesh>
          <mesh position={[0, 1.12, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[0.92, 0.6, 4]} />
            <meshStandardMaterial color={landmark.roofColor} />
          </mesh>
        </group>
      )}

      <Html position={[0, 2.05, 0]} center distanceFactor={13}>
        <div
          className={`landmark-label ${isHighlighted ? 'highlighted' : ''} ${
            selectedOrder !== null ? 'visited' : ''
          }`}
        >
          {tourNumber !== null && <span className="tour-badge">{tourNumber}</span>}
          {selectedOrder !== null && <span className="tour-badge visited">{selectedOrder}</span>}
          <span>{landmark.emoji} {landmark.name}</span>
        </div>
      </Html>
    </group>
  )
}

export function VillageExplorer3D({ session, busy, onSubmit }: VillageExplorer3DProps) {
  const [preview, setPreview] = useState(true)
  const [secondsLeft, setSecondsLeft] = useState(session.previewSeconds)
  const [answer, setAnswer] = useState<number[]>([])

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

  const tourMap = useMemo(() => {
    const map = new Map<number, number[]>()
    session.challenge.forEach((id, idx) => {
      const list = map.get(id) ?? []
      list.push(idx + 1)
      map.set(id, list)
    })
    return map
  }, [session.challenge])

  const selectedMap = useMemo(() => {
    const map = new Map<number, number>()
    answer.forEach((id, idx) => {
      if (!map.has(id)) map.set(id, idx + 1)
    })
    return map
  }, [answer])

  function handleSelect(id: number) {
    if (preview || busy || answer.length >= session.challenge.length) return
    setAnswer(prev => [...prev, id])
  }

  return (
    <div className="game-stage">
      <div className="inline-stats">
        <span className="pill pill-accent">
          <Compass size={14} /> {preview ? `Memorize route · ${secondsLeft}s` : 'Recall route order'}
        </span>
        <span className="pill">
          Selected: {answer.length}/{session.challenge.length}
        </span>
      </div>

      <h2>
        {preview
          ? 'Explore & Remember the Village Route'
          : 'Click the Landmarks in the Exact Visited Order'}
      </h2>
      <p>
        {preview
          ? 'Drag to orbit the 3D village. Follow the glowing golden landmarks in numbered order.'
          : 'Click landmarks directly in the 3D village or use the landmark buttons below.'}
      </p>

      {preview && (
        <div className="route-preview-chips">
          {session.challenge.map((id, idx) => {
            const lm = VILLAGE_LANDMARKS[id]
            return (
              <span className="pill pill-accent" key={idx}>
                {idx + 1}. {lm.emoji} {lm.name}
              </span>
            )
          })}
        </div>
      )}

      <div className="canvas-frame" aria-label="Interactive 3D Indian village">
        <WebGLErrorBoundary
          fallback={
            <div className="webgl-fallback">
              <p>3D preview unavailable in this browser. Use the landmark buttons below to play!</p>
            </div>
          }
        >
          <Canvas shadows camera={{ position: [0, 8.5, 11.5], fov: 46 }}>
            <color attach="background" args={['#dbeafe']} />
            <ambientLight intensity={0.75} />
            <directionalLight position={[6, 12, 8]} intensity={1.1} castShadow />

            {/* Village ground & central sandy courtyard */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <circleGeometry args={[9.5, 48]} />
              <meshStandardMaterial color="#86efac" />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0.2]} receiveShadow>
              <circleGeometry args={[2.9, 32]} />
              <meshStandardMaterial color="#fde68a" />
            </mesh>

            {VILLAGE_LANDMARKS.map(lm => {
              const tourStops = tourMap.get(lm.id)
              return (
                <LandmarkMesh
                  key={lm.id}
                  landmark={lm}
                  isHighlighted={preview && Boolean(tourStops)}
                  tourNumber={preview && tourStops ? tourStops[0] : null}
                  selectedOrder={!preview ? (selectedMap.get(lm.id) ?? null) : null}
                  disabled={preview || busy}
                  onSelect={handleSelect}
                />
              )
            })}

            <OrbitControls enablePan={false} minDistance={6} maxDistance={18} maxPolarAngle={Math.PI / 2.25} />
          </Canvas>
        </WebGLErrorBoundary>
      </div>

      {preview ? (
        <button type="button" className="secondary" onClick={() => setPreview(false)}>
          <span className="btn-inline"><Eye size={16} /> I remember the route</span>
        </button>
      ) : (
        <>
          <div className="sequence-compact">
            {session.challenge.map((_, i) => {
              const id = answer[i]
              const lm = id !== undefined ? VILLAGE_LANDMARKS[id] : null
              return (
                <span className={`pill ${lm ? 'pill-accent' : ''}`} key={i}>
                  {i + 1}. {lm ? `${lm.emoji} ${lm.name}` : '?'}
                </span>
              )
            })}
          </div>

          <div className="quick-pick-grid">
            {VILLAGE_LANDMARKS.map(lm => (
              <button
                type="button"
                key={lm.id}
                className="secondary quick-pick-btn"
                disabled={busy || answer.length >= session.challenge.length}
                onClick={() => handleSelect(lm.id)}
              >
                <span aria-hidden="true">{lm.emoji}</span>
                <span>{lm.name}</span>
              </button>
            ))}
          </div>

          <div className="actions">
            <button
              type="button"
              className="secondary"
              disabled={busy || answer.length === 0}
              onClick={() => setAnswer(prev => prev.slice(0, -1))}
            >
              <span className="btn-inline"><Undo2 size={16} /> Undo</span>
            </button>
            <button
              type="button"
              disabled={busy || answer.length !== session.challenge.length}
              onClick={() => onSubmit(answer)}
            >
              {busy ? 'Submitting...' : 'Submit Village Route'}
            </button>
          </div>
        </>
      )}
    </div>
  )
}
