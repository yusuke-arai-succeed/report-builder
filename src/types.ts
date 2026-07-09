export type ShapeType = 'circle' | 'rect'

export interface Annotation {
  id: string
  type: ShapeType
  // all coordinates are stored as fractions (0-1) of the image box so they
  // stay correct regardless of the rendered size (editor vs. PDF export)
  x: number
  y: number
  w: number
  h: number
  color: string
}

export interface ImageAsset {
  id: string
  name: string
  src: string
}

export interface Slot {
  id: string
  image: ImageAsset | null
  comment: string
  annotations: Annotation[]
}

export interface Page {
  id: string
  slots: Slot[]
}

export interface Report {
  projectName: string
  title: string
  pages: Page[]
}

export const SLOTS_PER_PAGE = 6

export const ANNOTATION_COLORS = ['#e53935', '#1e88e5', '#43a047', '#fb8c00', '#000000']
