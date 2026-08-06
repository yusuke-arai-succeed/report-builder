import { v4 as uuid } from 'uuid'
import type { ImageAsset } from './types'

// Stand-ins for real Box project folders until the actual Box integration is wired up.
export const DEMO_PROJECTS = [
  '〇〇ビル定期点検',
  '△△工場改修工事',
  '□□マンション大規模修繕',
  'サンプル案件A',
  'サンプル案件B',
]

const IMAGE_WIDTH = 720
const IMAGE_HEIGHT = 510

function hashString(s: string): number {
  let h = 0
  for (let i = 0; i < s.length; i++) {
    h = (Math.imul(h, 31) + s.charCodeAt(i)) >>> 0
  }
  return h
}

// Deterministic PRNG so the same project always shows the same "photos".
function mulberry32(seed: number) {
  let s = seed
  return function random() {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function drawDemoImage(canvas: HTMLCanvasElement, projectName: string, index: number) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const w = canvas.width
  const h = canvas.height
  const rand = mulberry32(hashString(`${projectName}#${index}`))
  const hue = Math.floor(rand() * 360)

  const grad = ctx.createLinearGradient(0, 0, w, h)
  grad.addColorStop(0, `hsl(${hue}, 50%, 42%)`)
  grad.addColorStop(1, `hsl(${(hue + 45) % 360}, 55%, 26%)`)
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, w, h)

  const shapeCount = 2 + Math.floor(rand() * 3)
  for (let i = 0; i < shapeCount; i++) {
    ctx.fillStyle = `hsla(${(hue + 180) % 360}, 60%, 75%, 0.3)`
    if (rand() < 0.5) {
      const rw = 40 + rand() * w * 0.35
      const rh = 40 + rand() * h * 0.35
      ctx.fillRect(rand() * w, rand() * h, rw, rh)
    } else {
      ctx.beginPath()
      ctx.arc(rand() * w, rand() * h, 25 + rand() * 70, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  ctx.fillStyle = 'rgba(0,0,0,0.4)'
  ctx.fillRect(0, h - 44, w, 44)
  ctx.fillStyle = '#fff'
  ctx.font = 'bold 22px sans-serif'
  ctx.textBaseline = 'middle'
  ctx.fillText(`No.${index + 1}`, 14, h - 22)
}

export function generateDemoImages(projectName: string, count: number): ImageAsset[] {
  const canvas = document.createElement('canvas')
  canvas.width = IMAGE_WIDTH
  canvas.height = IMAGE_HEIGHT
  const images: ImageAsset[] = []
  for (let i = 0; i < count; i++) {
    drawDemoImage(canvas, projectName, i)
    images.push({
      id: uuid(),
      name: `${projectName}_${String(i + 1).padStart(2, '0')}.jpg`,
      src: canvas.toDataURL('image/jpeg', 0.82),
    })
  }
  return images
}
