import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const BOUNDARY_FILE = path.join(ROOT, 'src/data/hangzhou_boundary.geojson')
const SPACE_FILE = path.join(ROOT, 'src/data/hangzhou_space_types.geojson')
const OUT_DIR = path.join(ROOT, 'public/data')
const OUT_BOUNDARY = path.join(OUT_DIR, 'hangzhou_boundary.geojson')
const OUT_SPACE = path.join(OUT_DIR, 'hangzhou_space_types.geojson')

const WIDTH = 1000
const HEIGHT = 780
const PADDING = 34
const SIMPLIFY_EPSILON = 1.6
const MIN_RING_AREA = 6

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'))

const collectPoints = (coords, out = []) => {
  if (typeof coords?.[0] === 'number') out.push(coords)
  else coords?.forEach((child) => collectPoints(child, out))
  return out
}

const boundary = readJson(BOUNDARY_FILE)
const spaceTypes = readJson(SPACE_FILE)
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

const roundCoord = ([lon, lat]) => [
  Number(lon.toFixed(6)),
  Number(lat.toFixed(6)),
]

const sameCoord = (a, b) => a?.[0] === b?.[0] && a?.[1] === b?.[1]

const pointDistanceToSegment = (p, a, b) => {
  const dx = b.xy[0] - a.xy[0]
  const dy = b.xy[1] - a.xy[1]
  if (dx === 0 && dy === 0) return Math.hypot(p.xy[0] - a.xy[0], p.xy[1] - a.xy[1])
  const t = Math.max(
    0,
    Math.min(1, ((p.xy[0] - a.xy[0]) * dx + (p.xy[1] - a.xy[1]) * dy) / (dx * dx + dy * dy))
  )
  return Math.hypot(p.xy[0] - (a.xy[0] + t * dx), p.xy[1] - (a.xy[1] + t * dy))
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

const simplifyRing = (ring) => {
  const projected = ring.map((coord) => ({ coord: roundCoord(coord), xy: project(coord) }))
  if (projected.length < 4 || Math.abs(signedArea(projected.map((p) => p.xy))) < MIN_RING_AREA) return null

  const closed = sameCoord(projected[0].coord, projected.at(-1).coord)
    ? projected
    : projected.concat([{ ...projected[0] }])
  const simplified = simplifyLine(closed, SIMPLIFY_EPSILON)
  const coords = simplified.map((p) => p.coord)

  if (coords.length < 4) return null
  if (!sameCoord(coords[0], coords.at(-1))) coords.push(coords[0])
  return coords
}

const simplifyGeometry = (geometry) => {
  if (!geometry) return null

  if (geometry.type === 'Polygon') {
    const rings = geometry.coordinates.map(simplifyRing).filter(Boolean)
    return rings.length ? { type: 'Polygon', coordinates: rings } : null
  }

  if (geometry.type === 'MultiPolygon') {
    const polygons = geometry.coordinates
      .map((polygon) => polygon.map(simplifyRing).filter(Boolean))
      .filter((polygon) => polygon.length)
    return polygons.length ? { type: 'MultiPolygon', coordinates: polygons } : null
  }

  return geometry
}

const simplifyFeature = (feature) => {
  const geometry = simplifyGeometry(feature.geometry)
  if (!geometry) return null

  return {
    type: 'Feature',
    properties: {
      space_type: feature.properties?.space_type,
    },
    geometry,
  }
}

const simplifiedSpaceTypes = {
  type: 'FeatureCollection',
  features: spaceTypes.features.map(simplifyFeature).filter(Boolean),
}

fs.mkdirSync(OUT_DIR, { recursive: true })
fs.copyFileSync(BOUNDARY_FILE, OUT_BOUNDARY)
fs.writeFileSync(OUT_SPACE, JSON.stringify(simplifiedSpaceTypes))

console.log(`Wrote ${path.relative(ROOT, OUT_BOUNDARY)} (${fs.statSync(OUT_BOUNDARY).size} bytes)`)
console.log(`Wrote ${path.relative(ROOT, OUT_SPACE)} (${fs.statSync(OUT_SPACE).size} bytes)`)
