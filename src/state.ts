import { v4 as uuid } from 'uuid'
import { createEmptyPage } from './factory'
import type { Annotation, ImageAsset, Report } from './types'

export interface AppState {
  report: Report
  pool: ImageAsset[]
}

type SlotRef = { pageId: string; slotId: string }

export type Action =
  | { type: 'ADD_IMAGES'; images: ImageAsset[] }
  | { type: 'PLACE_IMAGE'; target: SlotRef; image: ImageAsset }
  | { type: 'SWAP_SLOTS'; a: SlotRef; b: SlotRef }
  | { type: 'REMOVE_IMAGE_FROM_SLOT'; target: SlotRef }
  | { type: 'UPDATE_COMMENT'; target: SlotRef; comment: string }
  | { type: 'ADD_ANNOTATION'; target: SlotRef; annotation: Annotation }
  | { type: 'DELETE_ANNOTATION'; target: SlotRef; annotationId: string }
  | { type: 'ADD_PAGE' }
  | { type: 'DELETE_PAGE'; pageId: string }
  | { type: 'REORDER_PAGES'; order: string[] }
  | { type: 'SET_TITLE'; title: string }
  | { type: 'SET_PROJECT_NAME'; projectName: string }
  | { type: 'LOAD_STATE'; state: AppState }

function findSlot(report: Report, ref: SlotRef) {
  const page = report.pages.find((p) => p.id === ref.pageId)
  const slot = page?.slots.find((s) => s.id === ref.slotId)
  return { page, slot }
}

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'ADD_IMAGES':
      return { ...state, pool: [...state.pool, ...action.images] }

    case 'PLACE_IMAGE': {
      const report = structuredClone(state.report)
      const pool = state.pool.filter((img) => img.id !== action.image.id)
      const pageIndex = report.pages.findIndex((p) => p.id === action.target.pageId)
      if (pageIndex === -1) return state
      const targetSlot = report.pages[pageIndex].slots.find((s) => s.id === action.target.slotId)
      if (!targetSlot) return state

      if (!targetSlot.image) {
        targetSlot.image = action.image
        targetSlot.comment = ''
        targetSlot.annotations = []
        return { report, pool }
      }

      // Target slot is already occupied: insert the new image at that exact position
      // and shift every slot from there to the end of the document back by one,
      // rather than swapping. If the very last slot in the document is also occupied,
      // grow the report with a new page first so nothing falls off the end.
      let flatSlots = report.pages.flatMap((p) => p.slots)
      if (flatSlots[flatSlots.length - 1].image) {
        const newPage = createEmptyPage()
        report.pages.push(newPage)
        flatSlots = [...flatSlots, ...newPage.slots]
      }
      const targetFlatIndex = flatSlots.findIndex((s) => s.id === action.target.slotId)
      for (let i = flatSlots.length - 1; i > targetFlatIndex; i--) {
        flatSlots[i].image = flatSlots[i - 1].image
        flatSlots[i].comment = flatSlots[i - 1].comment
        flatSlots[i].annotations = flatSlots[i - 1].annotations
      }
      flatSlots[targetFlatIndex].image = action.image
      flatSlots[targetFlatIndex].comment = ''
      flatSlots[targetFlatIndex].annotations = []
      return { report, pool }
    }

    case 'SWAP_SLOTS': {
      const report = structuredClone(state.report)
      const { slot: slotA } = findSlot(report, action.a)
      const { slot: slotB } = findSlot(report, action.b)
      if (!slotA || !slotB || slotA === slotB) return state
      const tmp = { image: slotA.image, comment: slotA.comment, annotations: slotA.annotations }
      slotA.image = slotB.image
      slotA.comment = slotB.comment
      slotA.annotations = slotB.annotations
      slotB.image = tmp.image
      slotB.comment = tmp.comment
      slotB.annotations = tmp.annotations
      return { ...state, report }
    }

    case 'REMOVE_IMAGE_FROM_SLOT': {
      const report = structuredClone(state.report)
      const { slot } = findSlot(report, action.target)
      if (!slot || !slot.image) return state
      const pool = [slot.image, ...state.pool]
      slot.image = null
      slot.comment = ''
      slot.annotations = []
      return { report, pool }
    }

    case 'UPDATE_COMMENT': {
      const report = structuredClone(state.report)
      const { slot } = findSlot(report, action.target)
      if (!slot) return state
      slot.comment = action.comment
      return { ...state, report }
    }

    case 'ADD_ANNOTATION': {
      const report = structuredClone(state.report)
      const { slot } = findSlot(report, action.target)
      if (!slot) return state
      slot.annotations.push(action.annotation)
      return { ...state, report }
    }

    case 'DELETE_ANNOTATION': {
      const report = structuredClone(state.report)
      const { slot } = findSlot(report, action.target)
      if (!slot) return state
      slot.annotations = slot.annotations.filter((a) => a.id !== action.annotationId)
      return { ...state, report }
    }

    case 'ADD_PAGE': {
      const report = structuredClone(state.report)
      report.pages.push(createEmptyPage())
      return { ...state, report }
    }

    case 'DELETE_PAGE': {
      const report = structuredClone(state.report)
      if (report.pages.length <= 1) return state
      let pool = state.pool
      const page = report.pages.find((p) => p.id === action.pageId)
      if (page) {
        const images = page.slots.map((s) => s.image).filter((i): i is ImageAsset => !!i)
        pool = [...images, ...pool]
      }
      report.pages = report.pages.filter((p) => p.id !== action.pageId)
      return { report, pool }
    }

    case 'REORDER_PAGES': {
      const report = structuredClone(state.report)
      const byId = new Map(report.pages.map((p) => [p.id, p]))
      report.pages = action.order.map((id) => byId.get(id)!).filter(Boolean)
      return { ...state, report }
    }

    case 'SET_TITLE':
      return { ...state, report: { ...state.report, title: action.title } }

    case 'SET_PROJECT_NAME':
      return { ...state, report: { ...state.report, projectName: action.projectName } }

    case 'LOAD_STATE':
      return action.state

    default:
      return state
  }
}

export function fileToImageAsset(file: File): Promise<ImageAsset> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve({ id: uuid(), name: file.name, src: reader.result as string })
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}
