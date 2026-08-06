import { useDraggable, useDroppable } from '@dnd-kit/core'
import { useRef } from 'react'
import type { ImageAsset } from '../types'

function PoolItem({ image }: { image: ImageAsset }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `pool:${image.id}`,
    data: { type: 'pool', image },
  })

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className="pool-item"
      style={{ opacity: isDragging ? 0.3 : 1 }}
      title={image.name}
    >
      <img src={image.src} alt={image.name} draggable={false} />
      <span className="pool-item-name">{image.name}</span>
    </div>
  )
}

export function ImagePool({
  images,
  onUpload,
  onOpenBoxPicker,
}: {
  images: ImageAsset[]
  onUpload: (files: FileList) => void
  onOpenBoxPicker: () => void
}) {
  const { setNodeRef, isOver } = useDroppable({ id: 'pool-dropzone' })
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <div className={`image-pool${isOver ? ' pool-over' : ''}`} ref={setNodeRef}>
      <div className="pool-header">
        <h2>画像プール</h2>
        <button type="button" onClick={() => inputRef.current?.click()}>
          + 画像を追加
        </button>
        <button type="button" className="pool-box-btn" onClick={onOpenBoxPicker}>
          Boxから選択(デモ)
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => {
            if (e.target.files?.length) onUpload(e.target.files)
            e.target.value = ''
          }}
        />
      </div>
      <p className="pool-hint">画像をページの枠にドラッグ＆ドロップで配置できます。ここへ戻すと配置を解除します。</p>
      <div className="pool-list">
        {images.length === 0 && <p className="pool-empty">未配置の画像はありません</p>}
        {images.map((img) => (
          <PoolItem key={img.id} image={img} />
        ))}
      </div>
    </div>
  )
}
