import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { A4_HEIGHT, A4_WIDTH } from '../constants'
import type { Page } from '../types'
import { PageSheet } from './PageSheet'

const THUMB_SCALE = 0.28

export function PageThumbnail({
  page,
  index,
  totalPages,
  projectName,
  reportTitle,
  canDelete,
  onOpen,
  onDelete,
}: {
  page: Page
  index: number
  totalPages: number
  projectName: string
  reportTitle: string
  canDelete: boolean
  onOpen: () => void
  onDelete: () => void
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: `page:${page.id}`,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div ref={setNodeRef} style={style} className={`page-thumb${isDragging ? ' page-thumb-dragging' : ''}`}>
      <div className="page-thumb-bar">
        <button type="button" className="page-thumb-drag" {...listeners} {...attributes} title="ドラッグして並び替え">
          ⠿ ページ {index + 1}
        </button>
        <button
          type="button"
          className="page-thumb-delete"
          onClick={onDelete}
          disabled={!canDelete}
          title="ページを削除"
        >
          削除
        </button>
      </div>
      <div
        className="page-thumb-viewport"
        style={{ width: A4_WIDTH * THUMB_SCALE, height: A4_HEIGHT * THUMB_SCALE }}
        onClick={onOpen}
      >
        <div className="page-thumb-scale" style={{ transform: `scale(${THUMB_SCALE})` }}>
          <PageSheet
            page={page}
            pageNumber={index + 1}
            totalPages={totalPages}
            projectName={projectName}
            reportTitle={reportTitle}
            interactive
            compact
          />
        </div>
      </div>
    </div>
  )
}
