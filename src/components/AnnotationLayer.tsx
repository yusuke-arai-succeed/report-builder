import { useRef, useState } from 'react'
import { v4 as uuid } from 'uuid'
import type { Annotation, ShapeType } from '../types'

interface DrawState {
  x0: number
  y0: number
  x1: number
  y1: number
}

export function AnnotationLayer({
  annotations,
  editable,
  tool,
  color,
  onAdd,
  onDelete,
}: {
  annotations: Annotation[]
  editable: boolean
  tool: ShapeType
  color: string
  onAdd: (a: Annotation) => void
  onDelete: (id: string) => void
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [draft, setDraft] = useState<DrawState | null>(null)

  function toFraction(clientX: number, clientY: number) {
    const rect = containerRef.current!.getBoundingClientRect()
    const x = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width))
    const y = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height))
    return { x, y }
  }

  function handlePointerDown(e: React.PointerEvent) {
    if (!editable) return
    e.stopPropagation()
    e.preventDefault()
    const { x, y } = toFraction(e.clientX, e.clientY)
    try {
      ;(e.target as Element).setPointerCapture(e.pointerId)
    } catch {
      // no active native pointer session to capture (e.g. programmatic events); safe to ignore
    }
    setDraft({ x0: x, y0: y, x1: x, y1: y })
  }

  function handlePointerMove(e: React.PointerEvent) {
    if (!draft) return
    const { x, y } = toFraction(e.clientX, e.clientY)
    setDraft({ ...draft, x1: x, y1: y })
  }

  function handlePointerUp() {
    if (!draft) return
    const x = Math.min(draft.x0, draft.x1)
    const y = Math.min(draft.y0, draft.y1)
    const w = Math.abs(draft.x1 - draft.x0)
    const h = Math.abs(draft.y1 - draft.y0)
    setDraft(null)
    if (w < 0.02 || h < 0.02) return
    onAdd({ id: uuid(), type: tool, x, y, w, h, color })
  }

  const draftRect = draft
    ? {
        x: Math.min(draft.x0, draft.x1),
        y: Math.min(draft.y0, draft.y1),
        w: Math.abs(draft.x1 - draft.x0),
        h: Math.abs(draft.y1 - draft.y0),
      }
    : null

  return (
    <div
      ref={containerRef}
      className={`annotation-layer${editable ? ' annotation-editable' : ''}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      {annotations.map((a) => (
        <div
          key={a.id}
          className={`annotation-shape shape-${a.type}`}
          style={{
            left: `${a.x * 100}%`,
            top: `${a.y * 100}%`,
            width: `${a.w * 100}%`,
            height: `${a.h * 100}%`,
            borderColor: a.color,
          }}
        >
          {editable && (
            <button
              type="button"
              className="annotation-delete"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation()
                onDelete(a.id)
              }}
            >
              ×
            </button>
          )}
        </div>
      ))}
      {draftRect && (
        <div
          className={`annotation-shape shape-${tool} annotation-draft`}
          style={{
            left: `${draftRect.x * 100}%`,
            top: `${draftRect.y * 100}%`,
            width: `${draftRect.w * 100}%`,
            height: `${draftRect.h * 100}%`,
            borderColor: color,
          }}
        />
      )}
    </div>
  )
}
