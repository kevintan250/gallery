const sharp = require('sharp')
const fs = require('fs')
const path = require('path')

const CYAN_DEEP = '#1a3a5c'
const CYAN_SHADES = ['#1a3a5c', '#1e4268', '#224a74', '#163252', '#1d3e62']
const CANVAS_SHADES = ['#2a4a6c', '#1e3e5e', '#243f60', '#2d5070', '#1b3555', '#234565']

function svgPlaceholder(width, height, bgColor, text, textSize = 32) {
  return Buffer.from(`<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <rect width="100%" height="100%" fill="${bgColor}"/>
    <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle"
          font-family="sans-serif" font-size="${textSize}" fill="rgba(255,255,255,0.5)">${text}</text>
  </svg>`)
}

async function generateImage(filePath, width, height, bgColor, text, textSize) {
  const dir = path.dirname(filePath)
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
  const svg = svgPlaceholder(width, height, bgColor, text, textSize)
  await sharp(svg).jpeg({ quality: 85 }).toFile(filePath)
  console.log(`  ✓ ${filePath}`)
}

async function main() {
  console.log('Generating placeholder images...\n')

  // Main placeholder
  await generateImage('public/photos/placeholder.jpg', 600, 450, CYAN_DEEP, 'PHOTO', 48)

  // Collection placeholders
  const collections = ['coastal', 'forest']
  for (const name of collections) {
    const label = name.toUpperCase()

    // Film strip frames (320×240)
    for (let i = 1; i <= 4; i++) {
      await generateImage(
        `public/photos/${name}/strip-${i}.jpg`,
        320, 240,
        CYAN_SHADES[i % CYAN_SHADES.length],
        `${label} ${i}`, 24
      )
    }

    // Canvas images (1200×900)
    for (let i = 1; i <= 6; i++) {
      const num = String(i).padStart(2, '0')
      await generateImage(
        `public/photos/${name}/${num}.jpg`,
        1200, 900,
        CANVAS_SHADES[i - 1],
        `${label} ${num}`, 40
      )
    }
  }

  console.log('\n✅ All placeholder images generated.')
}

main().catch(console.error)
