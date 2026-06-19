/**
 * realData.js
 * ------------------------------------------------------------------
 * 真实数据源，从同目录下的 JSON 文件直接导入。
 * 导出接口与 mockData.js 完全一致，组件只需将 import 路径
 *   '../data/mockData' → '../data/realData'
 * 即可切换为真实数据，无需修改组件代码。
 *
 * 如需回退到 mock 数据，改回 import 路径即可，互不干扰。
 * ------------------------------------------------------------------
 */

/* ==================== 重新导出静态设计 token ==================== */
export {
  DATA_COLORS,
  SPACE_TYPES,
  birdGroupStyle,
  BIRD_TYPES,
  SEASONS,
  monthToSeason,
  MONTH_COLORS,
  getMonthColor,
  getSeasonColor,
  getSeasonBg,
  RARITY_COLORS,
  RARITY_LABELS,
} from './designTokens'

/* ==================== 地图气泡：杭州 49 个观鸟地点 ==================== */
import _mapBubbles from './map_bubbles.json'

export const mapBubbles = _mapBubbles

/* ==================== 空间类型汇总（含稀有度等级） ==================== */
import _spaceTypeSummary from './space_type_summary.json'

export const spaceTypeSummary = _spaceTypeSummary

/* ==================== 月度汇总 ==================== */
import _monthlySummary from './monthly_summary.json'

export const monthlySummary = _monthlySummary

/* ==================== 观鸟类型组成（功能群汇总） ==================== */
import _functionalGroupSummary from './functional_group_summary.json'

export const birdTypeSummary = _functionalGroupSummary.map((group) => ({
  bird_type: group.bird_type,
  label: group.label,
  percentage_species: group.percentage_species,
  description: group.description,
  representative_species: group.representative_species,
}))

/* ==================== 各地点功能群组成 ==================== */
import _birdGroupCompositionByPlace from './bird_group_composition_by_place.json'

export const birdGroupCompositionByPlace = _birdGroupCompositionByPlace

/* ==================== 地点索引 ==================== */
import _locationById from './location_by_id.json'

export const locationById = _locationById

/* ==================== 地点月度趋势 ==================== */
import _locationSummary from './location_summary.json'

const locationIdMap = {}
for (const loc of mapBubbles) {
  locationIdMap[loc.location_name] = loc.location_id
}

export const locationMonthlyTrend = _locationSummary.reduce((acc, loc) => {
  const lid = locationIdMap[loc.locality]
  if (lid) {
    acc[lid] = loc.monthly
  }
  return acc
}, {})

/* ==================== 鸟种卡 ==================== */
/**
 * speciesCards 留空（无 CSV 级别的鸟种独立数据文件）。
 * speciesById 从 map_bubbles 的 representative_species（中文名）自动构建，
 * 使 BirdMap 的 getRepresentativeBirdNames 能正常返回中文鸟名。
 *
 * 注意：真实数据的 representative_species 直接存中文名（如 "白鹭"），
 * 而 mock 数据用英文 ID（如 "egret"）。speciesById 以中文名为键，
 * 对真实数据模式刚好匹配。
 */
export const speciesCards = []

const _allSpeciesNames = new Set()
for (const loc of _mapBubbles) {
  for (const name of loc.representative_species || []) {
    _allSpeciesNames.add(name)
  }
}
const _speciesById = {}
for (const name of _allSpeciesNames) {
  _speciesById[name] = { chinese_name: name }
}
export const speciesById = _speciesById
