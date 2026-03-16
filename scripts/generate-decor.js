const fs = require('fs')
const path = require('path')

const dir = path.join(__dirname, '..', 'public', 'decor')
if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })

const svgs = {
  'fern.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300" fill="white">
  <path d="M100 290 Q100 250 100 10" stroke="white" stroke-width="2.5" fill="none"/>
  ${Array.from({ length: 10 }, (_, i) => {
    const y = 30 + i * 25
    const spread = 20 + i * 3
    const len = 25 + (10 - i) * 3
    return `<ellipse cx="${100 - spread}" cy="${y}" rx="${len}" ry="5" transform="rotate(${-20 + i * 2}, ${100 - spread}, ${y})"/>
    <ellipse cx="${100 + spread}" cy="${y}" rx="${len}" ry="5" transform="rotate(${20 - i * 2}, ${100 + spread}, ${y})"/>`
  }).join('\n  ')}
</svg>`,

  'leaf-large.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 220" fill="white">
  <path d="M100 210 Q100 200 100 110
           M100 110 C60 100 20 80 15 40 C20 55 50 65 100 110
           M100 110 C140 100 180 80 185 40 C180 55 150 65 100 110
           M100 110 C70 90 30 100 10 80 C35 85 65 80 100 110
           M100 110 C130 90 170 100 190 80 C165 85 135 80 100 110
           M100 110 C80 70 40 50 25 15 C45 40 70 55 100 110
           M100 110 C120 70 160 50 175 15 C155 40 130 55 100 110"/>
  <path d="M100 110 C60 100 20 80 15 40 C20 55 50 65 100 110 Z" fill="white"/>
  <path d="M100 110 C140 100 180 80 185 40 C180 55 150 65 100 110 Z" fill="white"/>
  <path d="M100 110 C70 90 30 100 10 80 C35 85 65 80 100 110 Z" fill="white"/>
  <path d="M100 110 C130 90 170 100 190 80 C165 85 135 80 100 110 Z" fill="white"/>
  <path d="M100 110 C80 70 40 50 25 15 C45 40 70 55 100 110 Z" fill="white"/>
  <path d="M100 110 C120 70 160 50 175 15 C155 40 130 55 100 110 Z" fill="white"/>
  <line x1="100" y1="210" x2="100" y2="15" stroke="white" stroke-width="2.5" fill="none"/>
</svg>`,

  'leaf-simple.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 200" fill="white">
  <path d="M60 190 Q60 170 60 20 Q20 60 15 100 Q10 150 60 190 Z"/>
  <path d="M60 190 Q60 170 60 20 Q100 60 105 100 Q110 150 60 190 Z"/>
  <line x1="60" y1="190" x2="60" y2="20" stroke="rgba(0,0,0,0.15)" stroke-width="1.5"/>
</svg>`,

  'branch.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round">
  <path d="M20 180 Q60 140 100 100 Q130 70 170 30"/>
  <path d="M70 135 Q50 115 35 90"/>
  <path d="M100 100 Q120 110 145 105"/>
  <path d="M125 72 Q110 50 95 35"/>
  <path d="M145 52 Q160 60 175 55"/>
  <path d="M55 155 Q40 150 25 155"/>
</svg>`,

  'feather.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 250" fill="white">
  <path d="M40 240 Q40 230 42 10
           Q30 20 20 50 Q12 80 15 120 Q18 160 30 200 Q35 220 40 240 Z"/>
  <path d="M40 240 Q40 230 42 10
           Q52 20 60 50 Q65 80 63 120 Q58 160 48 200 Q43 220 40 240 Z"/>
  <line x1="40" y1="240" x2="42" y2="10" stroke="rgba(0,0,0,0.1)" stroke-width="1"/>
</svg>`,

  'seed-pod.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 130" fill="white">
  <circle cx="50" cy="60" r="22"/>
  <line x1="50" y1="82" x2="50" y2="120" stroke="white" stroke-width="2.5"/>
  <line x1="50" y1="40" x2="40" y2="20" stroke="white" stroke-width="2"/>
  <line x1="50" y1="40" x2="60" y2="18" stroke="white" stroke-width="2"/>
  <line x1="50" y1="40" x2="50" y2="12" stroke="white" stroke-width="2"/>
  <line x1="50" y1="42" x2="35" y2="28" stroke="white" stroke-width="1.5"/>
</svg>`,
}

for (const [filename, content] of Object.entries(svgs)) {
  const filePath = path.join(dir, filename)
  fs.writeFileSync(filePath, content.trim())
  console.log(`  ✓ ${filePath}`)
}

console.log('\n✅ All botanical decor SVGs generated.')
