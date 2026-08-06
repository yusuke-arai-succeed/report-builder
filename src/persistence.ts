import { v4 as uuid } from 'uuid'
import type { AppState } from './state'

const AUTOSAVE_KEY = 'reportBuilder.autosave.v1'
const PROJECTS_KEY = 'reportBuilder.savedProjects.v1'
const AUTH_KEY = 'reportBuilder.auth.v1'

export function isLoggedIn(): boolean {
  try {
    return localStorage.getItem(AUTH_KEY) === '1'
  } catch {
    return false
  }
}

export function setLoggedIn(value: boolean) {
  try {
    if (value) localStorage.setItem(AUTH_KEY, '1')
    else localStorage.removeItem(AUTH_KEY)
  } catch {
    // storage unavailable - login state just won't persist across reloads
  }
}

export interface SavedProjectMeta {
  id: string
  projectName: string
  savedAt: string
}

interface SavedProjectRecord extends SavedProjectMeta {
  state: AppState
}

export function loadAutosave(): AppState | null {
  try {
    const raw = localStorage.getItem(AUTOSAVE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as AppState
  } catch {
    return null
  }
}

export function saveAutosave(state: AppState) {
  try {
    localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(state))
  } catch {
    // storage full or unavailable - autosave is best-effort, ignore
  }
}

function readProjects(): SavedProjectRecord[] {
  try {
    const raw = localStorage.getItem(PROJECTS_KEY)
    if (!raw) return []
    return JSON.parse(raw) as SavedProjectRecord[]
  } catch {
    return []
  }
}

function writeProjects(records: SavedProjectRecord[]) {
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(records))
}

export function listSavedProjects(): SavedProjectMeta[] {
  return readProjects()
    .map(({ id, projectName, savedAt }) => ({ id, projectName, savedAt }))
    .sort((a, b) => b.savedAt.localeCompare(a.savedAt))
}

// Saving overwrites any existing save with the same project name, so re-saving
// the same project updates it in place instead of piling up duplicates.
export function saveProject(state: AppState): SavedProjectMeta {
  const records = readProjects()
  const projectName = state.report.projectName.trim()
  const existingIndex = records.findIndex((r) => r.projectName === projectName)
  const record: SavedProjectRecord = {
    id: existingIndex >= 0 ? records[existingIndex].id : uuid(),
    projectName,
    savedAt: new Date().toISOString(),
    state,
  }
  if (existingIndex >= 0) {
    records[existingIndex] = record
  } else {
    records.push(record)
  }
  writeProjects(records)
  return { id: record.id, projectName: record.projectName, savedAt: record.savedAt }
}

export function loadProject(id: string): AppState | null {
  const record = readProjects().find((r) => r.id === id)
  return record ? record.state : null
}

export function deleteProject(id: string) {
  writeProjects(readProjects().filter((r) => r.id !== id))
}
