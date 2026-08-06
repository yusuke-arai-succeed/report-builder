import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { arrayMove } from '@dnd-kit/sortable'
import { useEffect, useMemo, useReducer, useRef, useState } from 'react'
import './App.css'
import { BoxPickerModal } from './components/BoxPickerModal'
import { ImagePool } from './components/ImagePool'
import { LoginScreen } from './components/LoginScreen'
import { OverviewView } from './components/OverviewView'
import { PageEditorView } from './components/PageEditorView'
import { PageSheet } from './components/PageSheet'
import { Toolbar } from './components/Toolbar'
import { createEmptyReport } from './factory'
import { exportPagesToPdf } from './pdfExport'
import {
  deleteProject,
  isLoggedIn,
  listSavedProjects,
  loadAutosave,
  loadProject,
  saveAutosave,
  saveProject,
  setLoggedIn,
  type SavedProjectMeta,
} from './persistence'
import { fileToImageAsset, reducer } from './state'
import type { AppState } from './state'

type SlotRef = { pageId: string; slotId: string }

function parseSlotDndId(id: string): SlotRef {
  const [, pageId, slotId] = id.split(':')
  return { pageId, slotId }
}

export default function App() {
  const [state, dispatch] = useReducer(
    reducer,
    undefined,
    (): AppState => loadAutosave() ?? { report: createEmptyReport(), pool: [] },
  )
  const [view, setView] = useState<'page' | 'overview'>('page')
  const [pageIndex, setPageIndex] = useState(0)
  const [exporting, setExporting] = useState(false)
  const [dragImageSrc, setDragImageSrc] = useState<string | null>(null)
  const [savedProjects, setSavedProjects] = useState<SavedProjectMeta[]>(() => listSavedProjects())
  const [saveMessage, setSaveMessage] = useState<string | null>(null)
  const [showBoxPicker, setShowBoxPicker] = useState(false)
  const [authed, setAuthed] = useState(() => isLoggedIn())
  const exportRefs = useRef<Array<HTMLDivElement | null>>([])
  const autosaveTimer = useRef<number | undefined>(undefined)
  const saveMessageTimer = useRef<number | undefined>(undefined)

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }))

  const currentPageIndex = Math.min(pageIndex, state.report.pages.length - 1)
  const currentPage = state.report.pages[currentPageIndex]

  // Autosave debounced shortly after any change, so a browser refresh never loses work.
  useEffect(() => {
    if (autosaveTimer.current) window.clearTimeout(autosaveTimer.current)
    autosaveTimer.current = window.setTimeout(() => saveAutosave(state), 400)
    return () => {
      if (autosaveTimer.current) window.clearTimeout(autosaveTimer.current)
    }
  }, [state])

  function handleUpload(files: FileList) {
    Promise.all(Array.from(files).map(fileToImageAsset)).then((images) => {
      dispatch({ type: 'ADD_IMAGES', images })
    })
  }

  function handleDragStart(event: DragStartEvent) {
    const data = event.active.data.current as { type?: string; image?: { src: string } } | undefined
    if (data?.type === 'pool' && data.image) {
      setDragImageSrc(data.image.src)
    } else if (data?.type === 'slot') {
      const { pageId, slotId } = parseSlotDndId(String(event.active.id))
      const page = state.report.pages.find((p) => p.id === pageId)
      const slot = page?.slots.find((s) => s.id === slotId)
      setDragImageSrc(slot?.image?.src ?? null)
    } else {
      setDragImageSrc(null)
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    setDragImageSrc(null)
    const { active, over } = event
    if (!over) return
    const activeId = String(active.id)
    const overId = String(over.id)
    if (activeId === overId) return

    if (activeId.startsWith('pool:')) {
      const data = active.data.current as { image?: { id: string; name: string; src: string } } | undefined
      if (!data?.image) return
      if (overId.startsWith('slot:')) {
        dispatch({ type: 'PLACE_IMAGE', target: parseSlotDndId(overId), image: data.image })
      }
      return
    }

    if (activeId.startsWith('slot:')) {
      if (overId === 'pool-dropzone') {
        dispatch({ type: 'REMOVE_IMAGE_FROM_SLOT', target: parseSlotDndId(activeId) })
      } else if (overId.startsWith('slot:')) {
        dispatch({ type: 'SWAP_SLOTS', a: parseSlotDndId(activeId), b: parseSlotDndId(overId) })
      }
      return
    }

    if (activeId.startsWith('page:') && overId.startsWith('page:')) {
      const ids = state.report.pages.map((p) => `page:${p.id}`)
      const oldIndex = ids.indexOf(activeId)
      const newIndex = ids.indexOf(overId)
      if (oldIndex === -1 || newIndex === -1) return
      const newOrder = arrayMove(ids, oldIndex, newIndex).map((id) => id.slice('page:'.length))
      dispatch({ type: 'REORDER_PAGES', order: newOrder })
    }
  }

  function goToPage(index: number) {
    setPageIndex(index)
    setView('page')
  }

  function addPage() {
    dispatch({ type: 'ADD_PAGE' })
  }

  function deletePage(pageId: string) {
    const idx = state.report.pages.findIndex((p) => p.id === pageId)
    dispatch({ type: 'DELETE_PAGE', pageId })
    if (idx <= currentPageIndex) setPageIndex((i) => Math.max(0, i - 1))
  }

  async function handleExportPdf() {
    setExporting(true)
    setView('page')
    try {
      await new Promise((r) => requestAnimationFrame(r))
      const elements = exportRefs.current.filter((el): el is HTMLDivElement => !!el)
      await exportPagesToPdf(elements, state.report.title)
    } finally {
      setExporting(false)
    }
  }

  function handleSaveProject() {
    const meta = saveProject(state)
    setSavedProjects(listSavedProjects())
    if (saveMessageTimer.current) window.clearTimeout(saveMessageTimer.current)
    setSaveMessage(`「${meta.projectName || '無題'}」を保存しました`)
    saveMessageTimer.current = window.setTimeout(() => setSaveMessage(null), 2500)
  }

  function handleOpenProject(id: string) {
    const loaded = loadProject(id)
    if (!loaded) return
    dispatch({ type: 'LOAD_STATE', state: loaded })
    setPageIndex(0)
    setView('page')
  }

  function handleDeleteProject(id: string) {
    deleteProject(id)
    setSavedProjects(listSavedProjects())
  }

  function handleLogout() {
    setLoggedIn(false)
    setAuthed(false)
  }

  const totalPages = state.report.pages.length

  const exportLayerPages = useMemo(() => state.report.pages, [state.report.pages])

  if (!authed) {
    return (
      <LoginScreen
        onSuccess={() => {
          setLoggedIn(true)
          setAuthed(true)
        }}
      />
    )
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="app-shell">
        <Toolbar
          projectName={state.report.projectName}
          title={state.report.title}
          view={view}
          exporting={exporting}
          savedProjects={savedProjects}
          saveMessage={saveMessage}
          onProjectNameChange={(projectName) => dispatch({ type: 'SET_PROJECT_NAME', projectName })}
          onTitleChange={(title) => dispatch({ type: 'SET_TITLE', title })}
          onViewChange={setView}
          onExportPdf={handleExportPdf}
          onSaveProject={handleSaveProject}
          onOpenProject={handleOpenProject}
          onDeleteProject={handleDeleteProject}
          onLogout={handleLogout}
        />
        <div className="app-body">
          <ImagePool images={state.pool} onUpload={handleUpload} onOpenBoxPicker={() => setShowBoxPicker(true)} />
          <div className="app-main">
            {view === 'page' ? (
              <PageEditorView
                page={currentPage}
                pageIndex={currentPageIndex}
                totalPages={totalPages}
                projectName={state.report.projectName}
                reportTitle={state.report.title}
                onPrev={() => setPageIndex((i) => Math.max(0, i - 1))}
                onNext={() => setPageIndex((i) => Math.min(totalPages - 1, i + 1))}
                onAddPage={addPage}
                onDeletePage={() => deletePage(currentPage.id)}
                onUpdateComment={(slotId, comment) =>
                  dispatch({ type: 'UPDATE_COMMENT', target: { pageId: currentPage.id, slotId }, comment })
                }
                onAddAnnotation={(slotId, a) =>
                  dispatch({ type: 'ADD_ANNOTATION', target: { pageId: currentPage.id, slotId }, annotation: a })
                }
                onDeleteAnnotation={(slotId, id) =>
                  dispatch({ type: 'DELETE_ANNOTATION', target: { pageId: currentPage.id, slotId }, annotationId: id })
                }
                onRemoveImage={(slotId) =>
                  dispatch({ type: 'REMOVE_IMAGE_FROM_SLOT', target: { pageId: currentPage.id, slotId } })
                }
              />
            ) : (
              <OverviewView
                pages={state.report.pages}
                projectName={state.report.projectName}
                reportTitle={state.report.title}
                onOpenPage={goToPage}
                onAddPage={addPage}
                onDeletePage={deletePage}
              />
            )}
          </div>
        </div>
      </div>

      <div className="export-layer" aria-hidden="true">
        {exportLayerPages.map((page, i) => (
          <PageSheet
            key={page.id}
            ref={(el) => {
              exportRefs.current[i] = el
            }}
            page={page}
            pageNumber={i + 1}
            totalPages={exportLayerPages.length}
            projectName={state.report.projectName}
            reportTitle={state.report.title}
            interactive={false}
          />
        ))}
      </div>

      <DragOverlay>{dragImageSrc ? <img src={dragImageSrc} className="drag-overlay-img" alt="" /> : null}</DragOverlay>

      {showBoxPicker && (
        <BoxPickerModal
          onClose={() => setShowBoxPicker(false)}
          onImport={(images, projectName) => {
            dispatch({ type: 'ADD_IMAGES', images })
            dispatch({ type: 'SET_PROJECT_NAME', projectName })
            setShowBoxPicker(false)
          }}
        />
      )}
    </DndContext>
  )
}
