import { useEffect, useState } from 'react'
import { DEMO_PROJECTS, generateDemoImages } from '../demoImages'
import type { ImageAsset } from '../types'

const DEMO_IMAGE_COUNT = 30

export function BoxPickerModal({
  onImport,
  onClose,
}: {
  onImport: (images: ImageAsset[], projectName: string) => void
  onClose: () => void
}) {
  const [projectName, setProjectName] = useState('')
  const [loading, setLoading] = useState(false)
  const [images, setImages] = useState<ImageAsset[] | null>(null)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [previewImage, setPreviewImage] = useState<ImageAsset | null>(null)

  useEffect(() => {
    if (!projectName) {
      setImages(null)
      setSelectedIds(new Set())
      return
    }
    setLoading(true)
    setImages(null)
    setSelectedIds(new Set())
    // Defer one tick so the "読み込み中" state actually paints before the
    // (synchronous, canvas-based) demo image generation runs.
    const timer = window.setTimeout(() => {
      setImages(generateDemoImages(projectName, DEMO_IMAGE_COUNT))
      setLoading(false)
    }, 30)
    return () => window.clearTimeout(timer)
  }, [projectName])

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        if (previewImage) setPreviewImage(null)
        else onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [previewImage, onClose])

  function toggleSelect(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function handleImport() {
    if (!images || selectedIds.size === 0) return
    onImport(
      images.filter((img) => selectedIds.has(img.id)),
      projectName,
    )
  }

  return (
    <div className="box-picker-overlay">
      <div className="box-picker-header">
        <h2>Box連携(デモ) — 画像を選択</h2>
        <button type="button" className="box-picker-close" onClick={onClose} title="閉じる">
          ×
        </button>
      </div>

      <div className="box-picker-toolbar">
        <label className="box-picker-project-label">
          案件名
          <select value={projectName} onChange={(e) => setProjectName(e.target.value)}>
            <option value="">フォルダを選択してください</option>
            {DEMO_PROJECTS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>
        {images && <span className="box-picker-count">{selectedIds.size} / {images.length} 枚選択中</span>}
        <div className="box-picker-actions">
          <button type="button" onClick={onClose}>
            キャンセル
          </button>
          <button type="button" className="box-picker-import" onClick={handleImport} disabled={selectedIds.size === 0}>
            選択した画像を取り込む{selectedIds.size > 0 ? `(${selectedIds.size})` : ''}
          </button>
        </div>
      </div>

      <div className="box-picker-body">
        {!projectName && (
          <p className="box-picker-hint">
            案件名を選択すると、Boxフォルダ内の画像一覧を表示します(現在はデモ画像です)。
          </p>
        )}
        {loading && <p className="box-picker-hint">読み込み中…</p>}
        {images && !loading && (
          <div className="box-picker-grid">
            {images.map((img) => (
              <div
                key={img.id}
                className={`box-picker-item${selectedIds.has(img.id) ? ' selected' : ''}`}
                onClick={() => toggleSelect(img.id)}
                onDoubleClick={() => setPreviewImage(img)}
              >
                <img src={img.src} alt={img.name} draggable={false} />
                <span className="box-picker-item-name">{img.name}</span>
                <span className="box-picker-check">✓</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {previewImage && (
        <div className="box-picker-lightbox" onClick={() => setPreviewImage(null)}>
          <img src={previewImage.src} alt={previewImage.name} />
          <div className="box-picker-lightbox-name">{previewImage.name}</div>
          <button type="button" className="box-picker-lightbox-close" onClick={() => setPreviewImage(null)}>
            ×
          </button>
        </div>
      )}
    </div>
  )
}
