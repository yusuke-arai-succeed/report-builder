import { useState } from 'react'
import type { SavedProjectMeta } from '../persistence'

function formatSavedAt(iso: string) {
  const d = new Date(iso)
  return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

export function Toolbar({
  projectName,
  title,
  view,
  exporting,
  savedProjects,
  saveMessage,
  onProjectNameChange,
  onTitleChange,
  onViewChange,
  onExportPdf,
  onSaveProject,
  onOpenProject,
  onDeleteProject,
  onLogout,
}: {
  projectName: string
  title: string
  view: 'page' | 'overview'
  exporting: boolean
  savedProjects: SavedProjectMeta[]
  saveMessage: string | null
  onProjectNameChange: (projectName: string) => void
  onTitleChange: (title: string) => void
  onViewChange: (view: 'page' | 'overview') => void
  onExportPdf: () => void
  onSaveProject: () => void
  onOpenProject: (id: string) => void
  onDeleteProject: (id: string) => void
  onLogout: () => void
}) {
  const [showSaved, setShowSaved] = useState(false)

  return (
    <div className="toolbar">
      <input
        className="project-name-input"
        value={projectName}
        onChange={(e) => onProjectNameChange(e.target.value)}
        placeholder="案件名"
      />
      <input
        className="report-title-input"
        value={title}
        onChange={(e) => onTitleChange(e.target.value)}
        placeholder="報告書タイトル"
      />
      <div className="save-menu">
        <button type="button" onClick={onSaveProject} className="save-btn">
          保存
        </button>
        <button type="button" onClick={() => setShowSaved((v) => !v)} className="open-btn">
          開く ▾
        </button>
        {saveMessage && <span className="save-message">{saveMessage}</span>}
        {showSaved && (
          <div className="saved-panel">
            {savedProjects.length === 0 && <p className="saved-empty">保存された案件はありません</p>}
            {savedProjects.map((p) => (
              <div key={p.id} className="saved-item">
                <button
                  type="button"
                  className="saved-item-open"
                  onClick={() => {
                    onOpenProject(p.id)
                    setShowSaved(false)
                  }}
                >
                  <span className="saved-item-name">{p.projectName || '(無題)'}</span>
                  <span className="saved-item-date">{formatSavedAt(p.savedAt)}</span>
                </button>
                <button
                  type="button"
                  className="saved-item-delete"
                  onClick={() => onDeleteProject(p.id)}
                  title="削除"
                >
                  削除
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="view-toggle">
        <button type="button" className={view === 'page' ? 'active' : ''} onClick={() => onViewChange('page')}>
          ページ表示
        </button>
        <button
          type="button"
          className={view === 'overview' ? 'active' : ''}
          onClick={() => onViewChange('overview')}
        >
          全体表示
        </button>
      </div>
      <button type="button" className="export-btn" onClick={onExportPdf} disabled={exporting}>
        {exporting ? 'PDF作成中…' : 'PDFを出力'}
      </button>
      <button type="button" className="logout-btn" onClick={onLogout} title="ログアウト">
        ログアウト
      </button>
    </div>
  )
}
