/**
 * mockData.js
 * ------------------------------------------------------------------
 * 动态模拟数据（demo 阶段占位用）。
 * 所有动态数据字段使用下划线命名（snake_case），
 * 与 统计结果/ 下 JSON 文件的字段格式保持一致，
 * 方便将来一步替换为 import 导入。
 *
 * 静态设计 token 已拆分至 designTokens.js，本文件重新导出以
 * 保持对组件的向后兼容（组件统一从 './mockData' 导入）。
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

/* ==================== 地图气泡：杭州典型观鸟地点 ==================== */
export const mapBubbles = [
  {
    location_id: 'xixi',
    location_name: '西溪湿地',
    longitude: 120.07,
    latitude: 30.27,
    record_count: 4200,
    species_count: 168,
    best_months: [11, 12, 1, 3],
    dominant_space_type: 'wetland',
    dominant_bird_type: 'wading',
    is_recommended: false,
    representative_species: ['egret', 'night_heron', 'little_grebe', 'moorhen'],
  },
  {
    location_id: 'westlake',
    location_name: '西湖',
    longitude: 120.15,
    latitude: 30.24,
    record_count: 3800,
    species_count: 142,
    best_months: [12, 1, 2, 4],
    dominant_space_type: 'water',
    dominant_bird_type: 'waterfowl',
    is_recommended: false,
    representative_species: ['mallard', 'little_grebe', 'kingfisher', 'blackbird'],
  },
  {
    location_id: 'qiantang',
    location_name: '钱塘江沿岸',
    longitude: 120.22,
    latitude: 30.19,
    record_count: 2100,
    species_count: 96,
    best_months: [10, 11, 4, 5],
    dominant_space_type: 'water',
    dominant_bird_type: 'wading',
    is_recommended: false,
    representative_species: ['grey_heron', 'egret', 'mallard'],
  },
  {
    location_id: 'botanical',
    location_name: '杭州植物园',
    longitude: 120.13,
    latitude: 30.25,
    record_count: 2600,
    species_count: 124,
    best_months: [4, 5, 10, 11],
    dominant_space_type: 'park',
    dominant_bird_type: 'songbird',
    is_recommended: true,
    representative_species: ['light_vented_bulbul', 'blackbird', 'spotted_dove', 'kingfisher'],
  },
  {
    location_id: 'jiuxi',
    location_name: '九溪龙井',
    longitude: 120.11,
    latitude: 30.19,
    record_count: 1500,
    species_count: 108,
    best_months: [4, 5, 6, 10],
    dominant_space_type: 'forest',
    dominant_bird_type: 'songbird',
    is_recommended: false,
    representative_species: ['light_vented_bulbul', 'blackbird', 'spotted_dove'],
  },
  {
    location_id: 'banshan',
    location_name: '半山国家森林公园',
    longitude: 120.18,
    latitude: 30.38,
    record_count: 1200,
    species_count: 92,
    best_months: [3, 4, 9, 10],
    dominant_space_type: 'forest',
    dominant_bird_type: 'raptor',
    is_recommended: false,
    representative_species: ['light_vented_bulbul', 'spotted_dove', 'blackbird'],
  },
  {
    location_id: 'zju',
    location_name: '浙大紫金港校园',
    longitude: 120.08,
    latitude: 30.30,
    record_count: 1900,
    species_count: 86,
    best_months: [3, 4, 5, 11],
    dominant_space_type: 'campus',
    dominant_bird_type: 'songbird',
    is_recommended: true,
    representative_species: ['light_vented_bulbul', 'tree_sparrow', 'spotted_dove', 'blackbird'],
  },
  {
    location_id: 'canal',
    location_name: '运河沿线',
    longitude: 120.14,
    latitude: 30.33,
    record_count: 1400,
    species_count: 74,
    best_months: [11, 12, 1, 5],
    dominant_space_type: 'built_up',
    dominant_bird_type: 'songbird',
    is_recommended: false,
    representative_species: ['tree_sparrow', 'spotted_dove', 'night_heron'],
  },
  {
    location_id: 'xianghu',
    location_name: '湘湖',
    longitude: 120.20,
    latitude: 30.15,
    record_count: 2300,
    species_count: 118,
    best_months: [11, 12, 1, 2],
    dominant_space_type: 'wetland',
    dominant_bird_type: 'waterfowl',
    is_recommended: false,
    representative_species: ['mallard', 'little_grebe', 'moorhen', 'pond_heron'],
  },
  {
    location_id: 'citypark',
    location_name: '城市公园',
    longitude: 120.19,
    latitude: 30.27,
    record_count: 1700,
    species_count: 68,
    best_months: [4, 5, 6, 9],
    dominant_space_type: 'park',
    dominant_bird_type: 'songbird',
    is_recommended: false,
    representative_species: ['tree_sparrow', 'spotted_dove', 'light_vented_bulbul', 'blackbird'],
  },
]

/* ==================== 空间类型汇总（含稀有度等级） ==================== */
export const spaceTypeSummary = [
  { space_type: 'wetland', label: '湿地', record_count: 6500, species_count: 196, rarity_1_count: 120, rarity_2_count: 42, rarity_3_count: 22, rarity_4_count: 9, rarity_5_count: 3 },
  { space_type: 'water', label: '水体', record_count: 5900, species_count: 158, rarity_1_count: 98, rarity_2_count: 34, rarity_3_count: 16, rarity_4_count: 7, rarity_5_count: 3 },
  { space_type: 'forest', label: '森林 / 林地', record_count: 2700, species_count: 142, rarity_1_count: 84, rarity_2_count: 36, rarity_3_count: 14, rarity_4_count: 6, rarity_5_count: 2 },
  { space_type: 'park', label: '公园', record_count: 4300, species_count: 132, rarity_1_count: 92, rarity_2_count: 26, rarity_3_count: 10, rarity_4_count: 3, rarity_5_count: 1 },
  { space_type: 'campus', label: '校园', record_count: 1900, species_count: 86, rarity_1_count: 64, rarity_2_count: 14, rarity_3_count: 6, rarity_4_count: 2, rarity_5_count: 0 },
  { space_type: 'grassland', label: '草地', record_count: 900, species_count: 58, rarity_1_count: 40, rarity_2_count: 12, rarity_3_count: 4, rarity_4_count: 2, rarity_5_count: 0 },
  { space_type: 'built_up', label: '建成区', record_count: 2400, species_count: 64, rarity_1_count: 52, rarity_2_count: 8, rarity_3_count: 3, rarity_4_count: 1, rarity_5_count: 0 },
  { space_type: 'other_urban', label: '其他城市空间', record_count: 1100, species_count: 48, rarity_1_count: 38, rarity_2_count: 7, rarity_3_count: 2, rarity_4_count: 1, rarity_5_count: 0 },
]

/* ==================== 月度汇总 ==================== */
export const monthlySummary = [
  { month: 1, record_count: 3512, species_count: 194, highlight: '越冬水鸟数量稳定', season: 'winter', residence_types: { 留鸟: 2433, 夏候鸟: 17, 冬候鸟: 927, 旅鸟: 110 }, functional_groups: { 鸣禽: 2172, 涉禽: 417, 游禽: 574, 猛禽: 75, 攀禽: 111, 陆禽: 163 } },
  { month: 2, record_count: 2153, species_count: 164, highlight: '冬候鸟仍可观察', season: 'winter', residence_types: { 留鸟: 1590, 夏候鸟: 16, 冬候鸟: 491, 旅鸟: 53 }, functional_groups: { 鸣禽: 1432, 涉禽: 250, 游禽: 253, 猛禽: 44, 攀禽: 61, 陆禽: 113 } },
  { month: 3, record_count: 6324, species_count: 221, highlight: '春季迁徙开始', season: 'spring', residence_types: { 留鸟: 4519, 夏候鸟: 216, 冬候鸟: 1232, 旅鸟: 332 }, functional_groups: { 鸣禽: 4306, 涉禽: 719, 游禽: 623, 猛禽: 118, 攀禽: 187, 陆禽: 371 } },
  { month: 4, record_count: 7303, species_count: 281, highlight: '迁徙高峰、繁殖启动', season: 'spring', residence_types: { 留鸟: 4194, 夏候鸟: 1392, 冬候鸟: 691, 旅鸟: 954 }, functional_groups: { 鸣禽: 4562, 涉禽: 1503, 游禽: 476, 猛禽: 130, 攀禽: 262, 陆禽: 370 } },
  { month: 5, record_count: 6311, species_count: 266, highlight: '繁殖季鸣禽活跃', season: 'spring', residence_types: { 留鸟: 3845, 夏候鸟: 1767, 冬候鸟: 120, 旅鸟: 513 }, functional_groups: { 鸣禽: 4136, 涉禽: 730, 游禽: 384, 猛禽: 142, 攀禽: 620, 陆禽: 299 } },
  { month: 6, record_count: 3208, species_count: 184, highlight: '鸣禽为主', season: 'summer', residence_types: { 留鸟: 2263, 夏候鸟: 773, 冬候鸟: 23, 旅鸟: 121 }, functional_groups: { 鸣禽: 1969, 涉禽: 515, 游禽: 198, 猛禽: 51, 攀禽: 295, 陆禽: 180 } },
  { month: 7, record_count: 3459, species_count: 172, highlight: '夏季记录相对平稳', season: 'summer', residence_types: { 留鸟: 2373, 夏候鸟: 846, 冬候鸟: 47, 旅鸟: 176 }, functional_groups: { 鸣禽: 2518, 涉禽: 321, 游禽: 114, 猛禽: 154, 攀禽: 174, 陆禽: 178 } },
  { month: 8, record_count: 3499, species_count: 190, highlight: '高温期活动减少', season: 'summer', residence_types: { 留鸟: 2623, 夏候鸟: 655, 冬候鸟: 26, 旅鸟: 180 }, functional_groups: { 鸣禽: 2160, 涉禽: 639, 游禽: 185, 猛禽: 88, 攀禽: 205, 陆禽: 222 } },
  { month: 9, record_count: 4927, species_count: 208, highlight: '秋季迁徙经过', season: 'autumn', residence_types: { 留鸟: 3484, 夏候鸟: 838, 冬候鸟: 52, 旅鸟: 521 }, functional_groups: { 鸣禽: 2746, 涉禽: 1198, 游禽: 317, 猛禽: 155, 攀禽: 194, 陆禽: 317 } },
  { month: 10, record_count: 6671, species_count: 245, highlight: '秋迁高峰', season: 'autumn', residence_types: { 留鸟: 4261, 夏候鸟: 312, 冬候鸟: 1099, 旅鸟: 977 }, functional_groups: { 鸣禽: 3990, 涉禽: 1041, 游禽: 726, 猛禽: 339, 攀禽: 226, 陆禽: 349 } },
  { month: 11, record_count: 11531, species_count: 237, highlight: '冬候鸟陆续抵达', season: 'autumn', residence_types: { 留鸟: 7226, 夏候鸟: 93, 冬候鸟: 3416, 旅鸟: 762 }, functional_groups: { 鸣禽: 6905, 涉禽: 1632, 游禽: 1743, 猛禽: 348, 攀禽: 340, 陆禽: 563 } },
  { month: 12, record_count: 8045, species_count: 221, highlight: '越冬水鸟集中', season: 'winter', residence_types: { 留鸟: 5238, 夏候鸟: 59, 冬候鸟: 2403, 旅鸟: 310 }, functional_groups: { 鸣禽: 5069, 涉禽: 991, 游禽: 1204, 猛禽: 202, 攀禽: 230, 陆禽: 349 } },
]

/* ==================== 观鸟类型组成（字段与统计结果 JSON 一致） ==================== */
export const birdTypeSummary = [
  {
    bird_type: 'songbird',
    label: '鸣禽',
    percentage_species: 38,
    description: '雀形目为主，城市绿地、林地最常见的一类，鸣声丰富。',
    representative_species: ['light_vented_bulbul', 'blackbird', 'tree_sparrow'],
  },
  {
    bird_type: 'wading',
    label: '涉禽',
    percentage_species: 18,
    description: '鹭类、秧鸡类等，多见于湿地与水体边缘的浅水带。',
    representative_species: ['egret', 'night_heron', 'grey_heron', 'pond_heron'],
  },
  {
    bird_type: 'waterfowl',
    label: '游禽',
    percentage_species: 16,
    description: '雁鸭类、鸊鷉类等，冬季水面上最值得关注的类群。',
    representative_species: ['mallard', 'little_grebe', 'moorhen'],
  },
  {
    bird_type: 'landbird',
    label: '陆禽',
    percentage_species: 7,
    description: '鸽形目等地面活动较多的类群。',
    representative_species: ['spotted_dove'],
  },
  {
    bird_type: 'climbing',
    label: '攀禽',
    percentage_species: 4,
    description: '啄木鸟、翠鸟等，多依附树木或水岸活动。',
    representative_species: ['kingfisher'],
  },
  {
    bird_type: 'raptor',
    label: '猛禽',
    percentage_species: 3,
    description: '鹰隼类等，记录较少但迁徙季在山林上空可见。',
    representative_species: [],
  },
]

/* ==================== 鸟种卡 ==================== */
export const speciesCards = [
  { species_id: 'egret', chinese_name: '白鹭', scientific_name: 'Egretta garzetta', bird_type: 'wading', record_count: 1280, main_locations: ['xixi', 'qiantang', 'westlake'], best_months: [4, 5, 9, 10], rarity_level: 1, tag: '常见', icon: '🦢' },
  { species_id: 'night_heron', chinese_name: '夜鹭', scientific_name: 'Nycticorax nycticorax', bird_type: 'wading', record_count: 860, main_locations: ['xixi', 'canal', 'westlake'], best_months: [4, 5, 6, 9], rarity_level: 2, tag: '常见', icon: '🐦‍⬛' },
  { species_id: 'little_grebe', chinese_name: '小䴙䴘', scientific_name: 'Tachybaptus ruficollis', bird_type: 'waterfowl', record_count: 740, main_locations: ['westlake', 'xixi', 'xianghu'], best_months: [11, 12, 1, 2], rarity_level: 2, tag: '特色', icon: '🦆' },
  { species_id: 'mallard', chinese_name: '绿头鸭', scientific_name: 'Anas platyrhynchos', bird_type: 'waterfowl', record_count: 980, main_locations: ['westlake', 'xianghu', 'qiantang'], best_months: [12, 1, 2, 3], rarity_level: 1, tag: '常见', icon: '🦆' },
  { species_id: 'kingfisher', chinese_name: '普通翠鸟', scientific_name: 'Alcedo atthis', bird_type: 'climbing', record_count: 620, main_locations: ['westlake', 'botanical', 'xixi'], best_months: [5, 6, 9, 10], rarity_level: 2, tag: '特色', icon: '🐦' },
  { species_id: 'light_vented_bulbul', chinese_name: '白头鹎', scientific_name: 'Pycnonotus sinensis', bird_type: 'songbird', record_count: 1520, main_locations: ['botanical', 'zju', 'jiuxi'], best_months: [3, 4, 5, 10], rarity_level: 1, tag: '常见', icon: '🐦' },
  { species_id: 'spotted_dove', chinese_name: '珠颈斑鸠', scientific_name: 'Spilopelia chinensis', bird_type: 'landbird', record_count: 1340, main_locations: ['zju', 'citypark', 'canal'], best_months: [3, 4, 5, 6], rarity_level: 1, tag: '常见', icon: '🕊️' },
  { species_id: 'tree_sparrow', chinese_name: '麻雀', scientific_name: 'Passer montanus', bird_type: 'songbird', record_count: 1680, main_locations: ['canal', 'citypark', 'zju'], best_months: [1, 4, 7, 10], rarity_level: 1, tag: '常见', icon: '🐤' },
  { species_id: 'blackbird', chinese_name: '乌鸫', scientific_name: 'Turdus mandarinus', bird_type: 'songbird', record_count: 1120, main_locations: ['botanical', 'jiuxi', 'westlake'], best_months: [3, 4, 5, 11], rarity_level: 1, tag: '常见', icon: '🐦‍⬛' },
  { species_id: 'grey_heron', chinese_name: '苍鹭', scientific_name: 'Ardea cinerea', bird_type: 'wading', record_count: 520, main_locations: ['qiantang', 'xixi', 'xianghu'], best_months: [10, 11, 12, 1], rarity_level: 3, tag: '特色', icon: '🦩' },
  { species_id: 'pond_heron', chinese_name: '池鹭', scientific_name: 'Ardeola bacchus', bird_type: 'wading', record_count: 690, main_locations: ['xixi', 'xianghu', 'westlake'], best_months: [4, 5, 6, 7], rarity_level: 2, tag: '常见', icon: '🐦' },
  { species_id: 'moorhen', chinese_name: '黑水鸡', scientific_name: 'Gallinula chloropus', bird_type: 'waterfowl', record_count: 580, main_locations: ['xixi', 'xianghu', 'westlake'], best_months: [4, 5, 6, 9], rarity_level: 2, tag: '特色', icon: '🐦‍⬛' },
]

/* ==================== 地点月度趋势 ==================== */
const buildMonthlyTrend = (loc) => {
  const base = loc.record_count / 12
  return Array.from({ length: 12 }, (_, i) => {
    const month = i + 1
    const isBest = loc.best_months.includes(month)
    const near = loc.best_months.some((m) => Math.abs(m - month) === 1 || Math.abs(m - month) === 11)
    const factor = isBest ? 2.0 : near ? 1.35 : 0.7
    return {
      month,
      record_count: Math.round(base * factor),
      species_count: Math.round((loc.species_count / 12) * factor),
    }
  })
}

export const locationMonthlyTrend = mapBubbles.reduce((acc, loc) => {
  acc[loc.location_id] = buildMonthlyTrend(loc)
  return acc
}, {})

/* ==================== 索引 ==================== */
export const locationById = mapBubbles.reduce((acc, l) => {
  acc[l.location_id] = l
  return acc
}, {})

export const speciesById = speciesCards.reduce((acc, s) => {
  acc[s.species_id] = s
  return acc
}, {})

export const birdGroupCompositionByPlace = {
  all: { songbird: 38, wading: 18, waterfowl: 16, landbird: 7, climbing: 4, raptor: 3 },
  xixi: { songbird: 24, wading: 28, waterfowl: 24, landbird: 6, climbing: 5, raptor: 5 },
  westlake: { songbird: 27, wading: 16, waterfowl: 26, landbird: 5, climbing: 4, raptor: 2 },
  qiantang: { songbird: 20, wading: 34, waterfowl: 24, landbird: 5, climbing: 2, raptor: 7 },
  botanical: { songbird: 58, wading: 7, waterfowl: 5, landbird: 9, climbing: 6, raptor: 2 },
  jiuxi: { songbird: 55, wading: 5, waterfowl: 4, landbird: 12, climbing: 8, raptor: 8 },
  banshan: { songbird: 47, wading: 5, waterfowl: 4, landbird: 12, climbing: 8, raptor: 15 },
  zju: { songbird: 48, wading: 6, waterfowl: 8, landbird: 7, climbing: 3, raptor: 2 },
  canal: { songbird: 30, wading: 16, waterfowl: 18, landbird: 5, climbing: 3, raptor: 2 },
  xianghu: { songbird: 23, wading: 25, waterfowl: 30, landbird: 5, climbing: 4, raptor: 4 },
  citypark: { songbird: 36, wading: 8, waterfowl: 8, landbird: 8, climbing: 4, raptor: 2 },
}

/* 注：rawObservationPoints 原用于地图背景散点，依赖计算后的 x/y 坐标，
   而 mapBubbles 仅有经纬度，该数据从未被组件引用，已移除。 */
