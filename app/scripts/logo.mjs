// Builds every raster/vector icon from public/logo/mark.svg (the Daftar mark: open book + pen nib).
// Run: node app/scripts/logo.mjs   (needs sharp, already a dev dependency)
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import sharp from 'sharp'

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'public')
const markSvg = readFileSync(join(root, 'logo', 'mark.svg'), 'utf8')
const inner = markSvg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')
// on the leather tile the big sparkle would vanish (it is the same brown), so it turns cream there
const tileInner = inner.replace('fill="#8A5A24"/>\n  <path d="M467', 'fill="#F3E3B8"/>\n  <path d="M467')

// the app-icon tile: warm leather square, the mark centred (scale = share of the tile the mark fills)
function tile({ scale, round }) {
  const size = 1024
  const w = size * scale
  const h = w * (825 / 810)
  const x = (size - w) / 2
  const y = (size - h) / 2 - size * 0.01
  const rx = round ? size * 0.225 : 0
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}">
  <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#AE752F"/><stop offset="1" stop-color="#8A5620"/></linearGradient></defs>
  <rect width="${size}" height="${size}" rx="${rx}" fill="url(#g)"/>
  <g transform="translate(${x} ${y}) scale(${w / 810})">${tileInner}</g>
</svg>`
}

// favicon / small icon: just the nib on a cream disc (the mark is too fine at 16 px)
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="#E8D3A5"/><path d="M19 14h26c0 11-1 18-3 26L32 54 22 40c-2-8-3-15-3-26Z" fill="#2B1D14"/><circle cx="32" cy="30" r="3.4" fill="#E8D3A5"/><path d="M32 33v19" stroke="#E8D3A5" stroke-width="2" stroke-linecap="round"/></svg>`
writeFileSync(join(root, 'favicon.svg'), favicon)
writeFileSync(join(root, 'logo', 'app-icon.svg'), tile({ scale: 0.7, round: true }))

const png = (svg, size, file) => sharp(Buffer.from(svg), { density: 300 }).resize(size, size).png().toFile(join(root, file))
await png(tile({ scale: 0.7, round: true }), 192, 'icons/icon-192.png')
await png(tile({ scale: 0.7, round: true }), 512, 'icons/icon-512.png')
await png(tile({ scale: 0.56, round: false }), 512, 'icons/icon-maskable-512.png')
await png(tile({ scale: 0.7, round: false }), 180, 'icons/apple-touch-icon.png')
await png(favicon, 32, 'icons/favicon-32.png')
console.log('icons written')
