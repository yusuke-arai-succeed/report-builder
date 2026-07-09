import { useDraggable, useDroppable } from '@dnd-kit/core'
import { useState } from 'react'
import { ANNOTATION_COLORS } from '../types'
import type { Annotation, ShapeType, Slot as SlotModel } from '../types'
import { AnnotationLayer } from './AnnotationLayer'

export function Slot({
  pageId,
  slot,
  serialNumber,
  interactive = true,
  compact = false,
  onUpdateComment,
  onAddAnnotation,
  onDeleteAnnotation,
  onRemoveImage,
}: {
  pageId: string
  slot: SlotModel
  serialNumber: number
  interactive?: boolean
  compact?: boolean
  onUpdateComment?: (comment: string) => void
  onAddAnnotation?: (a: Annotation) => void
  onDeleteAnnotation?: (id: string) => void
  onRemoveImage?: () => void
}) {
  // Non-interactive (PDF export) copies of a page render with the same pageId/slotId as
  // the live editable page. Give them a distinct dnd-kit id so they never collide with
  // the live page's draggable/droppable registration.
  const dndId = interactive ? `slot:${pageId}:${slot.id}` : `static-slot:${pageId}:${slot.id}`
  const drop = useDroppable({ id: dndId, disabled: !interactive })
  const drag = useDraggable({ id: dndId, data: { type: 'slot' }, disabled: !interactive || !slot.image })

  const [annotating, setAnnotating] = useState(false)
  const [tool, setTool] = useState<ShapeType>('rect')
  const [color, setColor] = useState(ANNOTATION_COLORS[0])

  const isOver = interactive && drop.isOver
  const isDragging = interactive && drag.isDragging
  // In compact mode (overview thumbnails) drag-and-drop stays fully active, but the
  // per-slot editing chrome (toolbar/handle/remove button) is hidden for space, so the
  // whole image becomes the drag activator instead of a dedicated handle icon.
  const showControls = interactive && !compact
  const compactDragProps = compact ? { ...drag.listeners, ...drag.attributes } : {}

  return (
    <div
      ref={interactive ? drop.setNodeRef : undefined}
      className={`slot${isOver ? ' slot-over' : ''}${slot.image ? '' : ' slot-empty'}${isDragging ? ' slot-dragging' : ''}`}
    >
      <span className="slot-index">No.{serialNumber}</span>
      {slot.image ? (
        <div
          className="slot-image-wrap"
          ref={interactive ? drag.setNodeRef : undefined}
          {...compactDragProps}
        >
          <img src={slot.image.src} alt={slot.image.name} draggable={false} />
          <AnnotationLayer
            annotations={slot.annotations}
            editable={showControls && annotating}
            tool={tool}
            color={color}
            onAdd={(a) => onAddAnnotation?.(a)}
            onDelete={(id) => onDeleteAnnotation?.(id)}
          />
          {showControls && (
            <>
              <button
                type="button"
                className="drag-handle"
                {...drag.listeners}
                {...drag.attributes}
                title="ドラッグして並び替え"
              >
                ⠿
              </button>
              <button type="button" className="slot-remove" onClick={onRemoveImage} title="画像をプールへ戻す">
                🗑
              </button>
            </>
          )}
        </div>
      ) : (
        <div className="slot-placeholder">{interactive ? 'ここに画像をドラッグ' : '空き'}</div>
      )}
      {showControls && slot.image && (
        <div className="slot-toolbar">
          <button type="button" className={annotating ? 'active' : ''} onClick={() => setAnnotating((v) => !v)}>
            {annotating ? '注釈: 完了' : '注釈を追加'}
          </button>
          {annotating && (
            <>
              <div className="tool-group">
                <button
                  type="button"
                  className={tool === 'rect' ? 'active' : ''}
                  onClick={() => setTool('rect')}
                  title="四角"
                >
                  ▭
                </button>
                <button
                  type="button"
                  className={tool === 'circle' ? 'active' : ''}
                  onClick={() => setTool('circle')}
                  title="丸"
                >
                  ◯
                </button>
              </div>
              <div className="color-group">
                {ANNOTATION_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`color-swatch${color === c ? ' active' : ''}`}
                    style={{ background: c }}
                    onClick={() => setColor(c)}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      )}
      {showControls ? (
        <textarea
          className="slot-comment"
          placeholder="コメントを入力"
          value={slot.comment}
          onChange={(e) => onUpdateComment?.(e.target.value)}
          disabled={!slot.image}
        />
      ) : (
        slot.comment && <div className="slot-comment slot-comment-static">{slot.comment}</div>
      )}
    </div>
  )
}
