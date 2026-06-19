import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { csvParse } from 'd3-dsv'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')
const sourceCsv = path.resolve(rootDir, '..', '板块一数据交付', 'bird_points_with_space_and_rarity.csv')
const mapBubblesPath = path.resolve(rootDir, 'src', 'data', 'map_bubbles.json')
const outputPath = path.resolve(rootDir, 'src', 'data', 'species_observation_stats.json')

const getBinomial = (value) => {
  const normalized = String(value || '').replace(/^"|"$/g, '').trim()
  const match = normalized.match(/^([A-Z][a-z-]+)\s+([a-z-]+)/)
  return match ? `${match[1]} ${match[2]}` : normalized
}

const cleanLocalityName = (value) =>
  String(value || '')
    .replace(/^\uFEFF/, '')
    .replace(/\s*\([^)]*\)\s*/g, '')
    .replace(/\s+/g, ' ')
    .trim()

const toNumber = (value, fallback = 0) => {
  const number = Number(value)
  return Number.isFinite(number) ? number : fallback
}

const getTopMonths = (monthlyCounts, limit = 4) =>
  Object.entries(monthlyCounts)
    .map(([month, recordCount]) => ({ month: Number(month), recordCount }))
    .filter(({ month, recordCount }) => month >= 1 && month <= 12 && recordCount > 0)
    .sort((a, b) => b.recordCount - a.recordCount || a.month - b.month)
    .slice(0, limit)
    .map(({ month }) => month)
    .sort((a, b) => a - b)

const mapBubbles = JSON.parse(fs.readFileSync(mapBubblesPath, 'utf8'))
const locationIdByName = new Map(mapBubbles.map((place) => [cleanLocalityName(place.location_name), place.location_id]))

const csvText = fs.readFileSync(sourceCsv, 'utf8').replace(/^\uFEFF/, '')
const rows = csvParse(csvText)
const speciesStats = {}

for (const row of rows) {
  if (row.taxonRank && row.taxonRank !== 'SPECIES') continue

  const speciesKey = getBinomial(row.matched_name || row.scientificName)
  if (!speciesKey) continue

  const month = toNumber(row.month)
  if (month < 1 || month > 12) continue

  const localityName = cleanLocalityName(row.locality)
  if (!localityName) continue

  const locationId = locationIdByName.get(localityName) || `locality:${localityName}`
  const stats = speciesStats[speciesKey] || {
    speciesKey,
    totalRecordCount: 0,
    monthlyRecordCounts: {},
    locationStats: {},
  }

  stats.totalRecordCount += 1
  stats.monthlyRecordCounts[month] = (stats.monthlyRecordCounts[month] || 0) + 1

  const locationStats = stats.locationStats[locationId] || {
    id: locationId,
    name: localityName,
    recordCount: 0,
    monthlyRecordCounts: {},
  }
  locationStats.recordCount += 1
  locationStats.monthlyRecordCounts[month] = (locationStats.monthlyRecordCounts[month] || 0) + 1
  stats.locationStats[locationId] = locationStats
  speciesStats[speciesKey] = stats
}

for (const stats of Object.values(speciesStats)) {
  const locationEntries = Object.values(stats.locationStats)
    .map((location) => ({
      ...location,
      bestMonths: getTopMonths(location.monthlyRecordCounts),
    }))
    .sort((a, b) => b.recordCount - a.recordCount || a.name.localeCompare(b.name, 'zh-Hans-CN'))

  stats.topLocations = locationEntries.slice(0, 3).map(({ id, name, recordCount, bestMonths }) => ({
    id,
    name,
    recordCount,
    bestMonths,
  }))
  stats.bestMonths = getTopMonths(stats.monthlyRecordCounts)
  stats.locationStats = Object.fromEntries(locationEntries.map((location) => [location.id, location]))
}

fs.writeFileSync(outputPath, `${JSON.stringify(speciesStats, null, 2)}\n`, 'utf8')
console.log(`Generated ${path.relative(rootDir, outputPath)} for ${Object.keys(speciesStats).length} species.`)
