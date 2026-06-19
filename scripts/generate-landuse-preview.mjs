import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const BOUNDARY_FILE = path.join(ROOT, 'src/data/hangzhou_boundary.geojson')
const SPACE_FILE = path.join(ROOT, 'src/data/hangzhou_space_types.geojson')
const OUT_FILE = path.join(ROOT, 'public/maps/hangzhou_landuse_preview_light.svg')

const WIDTH = 1000
const HEIGHT = 780
const PADDING = 34
const SIMPLIFY_EPSILON = 1.6
const MIN_RING_AREA = 6
const DRAW_ORDER = ['other_urban', 'built_up', 'grassland', 'campus', 'park', 'forest', 'water', 'wetland']

const SPACE_TYPE_STYLE = {
  wetland: { fill: '#CFE6B8', stroke: '#8DAE75', opacity: 0.82 },
  water: { fill: '#B9DDE5', stroke: '#7AAEBC', opacity: 0.88 },
  forest: { fill: '#7EA94E', stroke: '#5F8838', opacity: 0.72 },
  park: { fill: '#DDEBC8', stroke: '#A9C487', opacity: 0.86 },
  campus: { fill: '#D8DDD2', stroke: '#AAB5A5', opacity: 0.82 },
  grassland: { fill: '#C9E6A9', stroke: '#9EC77A', opacity: 0.84 },
  built_up: { fill: '#C9D0C5', stroke: '#9FA99D', opacity: 0.72 },
  other_urban: { fill: '#F3F2EC', stroke: '#D4D2C8', opacity: 0.9 },
}

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'))
const boundary = readJson(BOUNDARY_FILE)
const spaceTypes = readJson(SPACE_FILE)

const collectPoints = (coords, out = []) => {
  if (typeof coords?.[0] === 'number') out.push(coords)
  else coords?.forEach((child) => collectPoints(child, out))
  return out
}

const boundaryPoints = collectPoints(boundary.features[0].geometry.coordinates)
const minLon = Math.min(...boundaryPoints.map((p) => p[0]))
const maxLon = Math.max(...boundaryPoints.map((p) => p[0]))
const minLat = Math.min(...boundaryPoints.map((p) => p[1]))
const maxLat = Math.max(...boundaryPoints.map((p) => p[1]))
const midLat = ((minLat + maxLat) / 2) * Math.PI / 180
const cosLat = Math.cos(midLat)
const projectedWidth = (maxLon - minLon) * cosLat
const projectedHeight = maxLat - minLat
const scale = Math.min((WIDTH - PADDING * 2) / projectedWidth, (HEIGHT - PADDING * 2) / projectedHeight)
const offsetX = (WIDTH - projectedWidth * scale) / 2
const offsetY = (HEIGHT - projectedHeight * scale) / 2

const project = ([lon, lat]) => [
  offsetX + (lon - minLon) * cosLat * scale,
  offsetY + (maxLat - lat) * scale,
]

const round = (n) => Number(n).toFixed(2).replace(/\.?0+$/, '')
const pointDistanceToSegment = (p, a, b) => {
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  if (dx === 0 && dy === 0) return Math.hypot(p[0] - a[0], p[1] - a[1])
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)))
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy))
}

const simplifyLine = (points, epsilon) => {
  if (points.length <= 3) return points

  let maxDistance = 0
  let index = 0
  const first = points[0]
  const last = points[points.length - 1]

  for (let i = 1; i < points.length - 1; i += 1) {
    const distance = pointDistanceToSegment(points[i], first, last)
    if (distance > maxDistance) {
      index = i
      maxDistance = distance
    }
  }

  if (maxDistance <= epsilon) return [first, last]

  const left = simplifyLine(points.slice(0, index + 1), epsilon)
  const right = simplifyLine(points.slice(index), epsilon)
  return left.slice(0, -1).concat(right)
}

const signedArea = (points) => {
  let sum = 0
  for (let i = 0; i < points.length; i += 1) {
    const a = points[i]
    const b = points[(i + 1) % points.length]
    sum += a[0] * b[1] - b[0] * a[1]
  }
  return sum / 2
}

const geometryToRings = (geometry) => {
  if (!geometry) return []
  if (geometry.type === 'Polygon') return geometry.coordinates
  if (geometry.type === 'MultiPolygon') return geometry.coordinates.flat()
  return []
}

const ringToPath = (ring) => {
  const projected = ring
    .map((point) => project(point))
    .filter(Boolean)

  if (projected.length < 4 || Math.abs(signedArea(projected)) < MIN_RING_AREA) return ''

  const closed = projected[0][0] === projected.at(-1)[0] && projected[0][1] === projected.at(-1)[1]
    ? projected
    : projected.concat([projected[0]])
  const simplified = simplifyLine(closed, SIMPLIFY_EPSILON)

  if (simplified.length < 4) return ''

  return `M${simplified.map(([x, y]) => `${round(x)},${round(y)}`).join('L')}Z`
}

const featureToPath = (feature) =>
  geometryToRings(feature.geometry)
    .map(ringToPath)
    .filter(Boolean)
    .join('')

const spacePaths = [...spaceTypes.features]
  .sort((a, b) => DRAW_ORDER.indexOf(a.properties?.space_type) - DRAW_ORDER.indexOf(b.properties?.space_type))
  .map((feature) => {
    const spaceType = feature.properties?.space_type
    const style = SPACE_TYPE_STYLE[spaceType] || SPACE_TYPE_STYLE.other_urban
    const d = featureToPath(feature)
    if (!d) return ''
    return `<path class="space-type space-type-${spaceType}" d="${d}" fill="${style.fill}" fill-opacity="${style.opacity}" stroke="${style.stroke}" stroke-opacity="0.42" stroke-width="0.7" vector-effect="non-scaling-stroke"/>`
  })
  .filter(Boolean)
  .join('\n    ')

const boundaryPath = boundary.features.map(featureToPath).filter(Boolean).join('')

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img" aria-label="杭州空间类型地图">
  <rect width="${WIDTH}" height="${HEIGHT}" fill="none"/>
  <g fill-rule="evenodd">
    ${spacePaths}
    <path class="hangzhou-boundary" d="${boundaryPath}" fill="none" stroke="#D6DCCC" stroke-width="1.35" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
  </g>
</svg>
`

fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true })
fs.writeFileSync(OUT_FILE, svg)
console.log(`Generated ${path.relative(ROOT, OUT_FILE)} (${Buffer.byteLength(svg)} bytes)`)
