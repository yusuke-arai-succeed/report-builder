import { v4 as uuid } from 'uuid'
import { SLOTS_PER_PAGE, type Page, type Report, type Slot } from './types'

export function createEmptySlot(): Slot {
  return { id: uuid(), image: null, comment: '', annotations: [] }
}

export function createEmptyPage(): Page {
  return { id: uuid(), slots: Array.from({ length: SLOTS_PER_PAGE }, createEmptySlot) }
}

export function createEmptyReport(): Report {
  return { projectName: '', title: '報告書', pages: [createEmptyPage()] }
}
