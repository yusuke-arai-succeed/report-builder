import { SortableContext, rectSortingStrategy } from '@dnd-kit/sortable'
import type { Page } from '../types'
import { PageThumbnail } from './PageThumbnail'

export function OverviewView({
  pages,
  projectName,
  reportTitle,
  onOpenPage,
  onAddPage,
  onDeletePage,
}: {
  pages: Page[]
  projectName: string
  reportTitle: string
  onOpenPage: (index: number) => void
  onAddPage: () => void
  onDeletePage: (pageId: string) => void
}) {
  return (
    <div className="overview-view">
      <SortableContext items={pages.map((p) => `page:${p.id}`)} strategy={rectSortingStrategy}>
        <div className="overview-grid">
          {pages.map((page, i) => (
            <PageThumbnail
              key={page.id}
              page={page}
              index={i}
              totalPages={pages.length}
              projectName={projectName}
              reportTitle={reportTitle}
              canDelete={pages.length > 1}
              onOpen={() => onOpenPage(i)}
              onDelete={() => onDeletePage(page.id)}
            />
          ))}
          <button type="button" className="overview-add-page" onClick={onAddPage}>
            + ページを追加
          </button>
        </div>
      </SortableContext>
    </div>
  )
}
