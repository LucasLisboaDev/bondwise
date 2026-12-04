import { STYLE_HEX, STYLES, type AttachmentStyle } from '@/lib/attachment'

type StoryInput = {
  style: AttachmentStyle
  title: string
  tagline: string
  traits: string[]
  anxiety: number
  avoidance: number
}

const WIDTH = 1080
const HEIGHT = 1920

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(' ')
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const next = line ? `${line} ${word}` : word
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line)
      line = word
    } else {
      line = next
    }
  }
  if (line) lines.push(line)
  return lines
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

/**
 * Draws a 1080x1920 story card, the size Instagram and WhatsApp stories use.
 * Only public parts of the profile go on it: the style, its tagline, traits and the map.
 */
export async function renderStoryImage(input: StoryInput): Promise<Blob> {
  await document.fonts.ready
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas is not available')

  const hex = STYLE_HEX[input.style]
  const display = '"Fraunces Variable", Georgia, serif'
  const sans = '"Plus Jakarta Sans Variable", system-ui, sans-serif'

  ctx.fillStyle = '#f7f5f2'
  ctx.fillRect(0, 0, WIDTH, HEIGHT)

  const glow = ctx.createRadialGradient(780, 380, 40, 780, 380, 760)
  glow.addColorStop(0, hex.tint)
  glow.addColorStop(1, 'rgba(247,245,242,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, WIDTH, HEIGHT)

  // Orb in the style colour.
  const orb = ctx.createRadialGradient(700, 330, 20, 760, 400, 230)
  orb.addColorStop(0, '#ffffff')
  orb.addColorStop(0.45, hex.color)
  orb.addColorStop(1, hex.deep)
  ctx.fillStyle = orb
  ctx.beginPath()
  ctx.arc(780, 400, 220, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#1b1a23'
  ctx.font = `600 44px ${display}`
  ctx.fillText('bondwise', 96, 150)

  ctx.fillStyle = '#6b6878'
  ctx.font = `500 40px ${sans}`
  ctx.fillText('My attachment style is', 96, 760)

  ctx.fillStyle = '#1b1a23'
  ctx.font = `500 180px ${display}`
  ctx.fillText(input.title, 88, 930)

  ctx.font = `500 48px ${sans}`
  ctx.fillStyle = '#3a3846'
  let y = 1030
  for (const line of wrap(ctx, input.tagline, WIDTH - 192)) {
    ctx.fillText(line, 96, y)
    y += 66
  }

  // Trait pills.
  y += 40
  ctx.font = `600 38px ${sans}`
  for (const trait of input.traits.slice(0, 3)) {
    const width = ctx.measureText(trait).width + 72
    ctx.fillStyle = '#ffffff'
    roundRect(ctx, 96, y, width, 84, 42)
    ctx.fill()
    ctx.fillStyle = hex.color
    ctx.beginPath()
    ctx.arc(96 + 34, y + 42, 9, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#1b1a23'
    ctx.fillText(trait, 96 + 54, y + 55)
    y += 108
  }

  // Mini map.
  const mapSize = 300
  const mapX = WIDTH - 96 - mapSize
  const mapY = HEIGHT - 150 - mapSize
  ctx.fillStyle = '#ffffff'
  roundRect(ctx, mapX - 12, mapY - 12, mapSize + 24, mapSize + 24, 40)
  ctx.fill()
  const order: AttachmentStyle[] = ['anxious', 'disorganized', 'secure', 'avoidant']
  order.forEach((style, index) => {
    const cx = mapX + (index % 2) * (mapSize / 2 + 3)
    const cy = mapY + Math.floor(index / 2) * (mapSize / 2 + 3)
    ctx.fillStyle = style === input.style ? STYLE_HEX[style].tint : '#efece7'
    roundRect(ctx, cx, cy, mapSize / 2 - 3, mapSize / 2 - 3, 18)
    ctx.fill()
  })
  const dotX = mapX + 12 + (Math.min(10, input.avoidance) / 10) * (mapSize - 24)
  const dotY = mapY + 12 + (1 - Math.min(10, input.anxiety) / 10) * (mapSize - 24)
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.arc(dotX, dotY, 24, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = hex.color
  ctx.beginPath()
  ctx.arc(dotX, dotY, 16, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#6b6878'
  ctx.font = `500 34px ${sans}`
  ctx.fillText('Find yours in a 3 minute', 96, HEIGHT - 260)
  ctx.fillText('voice chat on Bondwise.', 96, HEIGHT - 212)
  ctx.fillStyle = '#1b1a23'
  ctx.font = `600 34px ${sans}`
  ctx.fillText(STYLES[input.style].gift, 96, HEIGHT - 150)

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Could not draw image'))), 'image/png'),
  )
}
