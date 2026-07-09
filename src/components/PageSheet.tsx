import { forwardRef } from 'react'
import type { Annotation, Page } from '../types'
import { SLOTS_PER_PAGE } from '../types'
import { A4_HEIGHT, A4_WIDTH } from '../constants'
import { Slot } from './Slot'

export const PageSheet = forwardRef<
  HTMLDivElement,
  {
    page: Page
    pageNumber: number
    totalPages: number
    projectName: string
    reportTitle: string
    interactive?: boolean
    compact?: boolean
    onUpdateComment?: (slotId: string, comment: string) => void
    onAddAnnotation?: (slotId: string, a: Annotation) => void
    onDeleteAnnotation?: (slotId: string, id: string) => void
    onRemoveImage?: (slotId: string) => void
  }
>(function PageSheet(
  {
    page,
    pageNumber,
    totalPages,
    projectName,
    reportTitle,
    interactive = true,
    compact = false,
    onUpdateComment,
    onAddAnnotation,
    onDeleteAnnotation,
    onRemoveImage,
  },
  ref,
) {
  return (
    <div className="page-sheet" style={{ width: A4_WIDTH, height: A4_HEIGHT }} ref={ref}>
      <div className="page-sheet-header">
        <div className="page-sheet-heading">
          {projectName && <div className="page-sheet-project">{projectName}</div>}
          <span className="page-sheet-title">{reportTitle}</span>
        </div>
        <span className="page-sheet-number">
          {pageNumber} / {totalPages}
        </span>
      </div>
      <div className="page-grid">
        {page.slots.map((slot, i) => (
          <Slot
            key={slot.id}
            pageId={page.id}
            slot={slot}
            serialNumber={(pageNumber - 1) * SLOTS_PER_PAGE + i + 1}
            interactive={interactive}
            compact={compact}
            onUpdateComment={(c) => onUpdateComment?.(slot.id, c)}
            onAddAnnotation={(a) => onAddAnnotation?.(slot.id, a)}
            onDeleteAnnotation={(id) => onDeleteAnnotation?.(slot.id, id)}
            onRemoveImage={() => onRemoveImage?.(slot.id)}
          />
        ))}
      </div>
    </div>
  )
})
