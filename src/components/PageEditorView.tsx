import type { Annotation, Page } from '../types'
import { PageSheet } from './PageSheet'

export function PageEditorView({
  page,
  pageIndex,
  totalPages,
  projectName,
  reportTitle,
  onPrev,
  onNext,
  onAddPage,
  onDeletePage,
  onUpdateComment,
  onAddAnnotation,
  onDeleteAnnotation,
  onRemoveImage,
}: {
  page: Page
  pageIndex: number
  totalPages: number
  projectName: string
  reportTitle: string
  onPrev: () => void
  onNext: () => void
  onAddPage: () => void
  onDeletePage: () => void
  onUpdateComment: (slotId: string, comment: string) => void
  onAddAnnotation: (slotId: string, a: Annotation) => void
  onDeleteAnnotation: (slotId: string, id: string) => void
  onRemoveImage: (slotId: string) => void
}) {
  return (
    <div className="page-editor-view">
      <div className="page-nav">
        <button type="button" onClick={onPrev} disabled={pageIndex === 0}>
          ← 前のページ
        </button>
        <span className="page-nav-label">
          ページ {pageIndex + 1} / {totalPages}
        </span>
        <button type="button" onClick={onNext} disabled={pageIndex === totalPages - 1}>
          次のページ →
        </button>
        <button type="button" onClick={onAddPage} className="page-nav-add">
          + ページ追加
        </button>
        <button type="button" onClick={onDeletePage} disabled={totalPages <= 1} className="page-nav-delete">
          このページを削除
        </button>
      </div>
      <div className="page-sheet-scroll">
        <PageSheet
          page={page}
          pageNumber={pageIndex + 1}
          totalPages={totalPages}
          projectName={projectName}
          reportTitle={reportTitle}
          onUpdateComment={onUpdateComment}
          onAddAnnotation={onAddAnnotation}
          onDeleteAnnotation={onDeleteAnnotation}
          onRemoveImage={onRemoveImage}
        />
      </div>
    </div>
  )
}
