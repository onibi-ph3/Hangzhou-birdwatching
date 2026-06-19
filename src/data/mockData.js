/**
 * mockData.js
 * ------------------------------------------------------------------
 * 本阶段全部使用 mock data 占位，方便后续替换为真实 CSV/JSON。
 * 所有字段命名与中期文档 / 设计方案保持一致，真实数据接入时
 * 只需替换本文件导出的数据结构即可，组件无需改动。
 *
 * 注意：数据表达的是公开观测记录反映出的“观鸟机会”与“记录活跃度”，
 * 不等同于鸟类真实数量、种群密度或栖息地偏好。
 * ------------------------------------------------------------------
 */

/* ---------------------------------------------------------------- *
 * 空间类型定义（space_type）
 * ---------------------------------------------------------------- */
export const DATA_COLORS = {
  primary: '#7EA94E',
  primaryDeep: '#5F8838',
  primarySoft: '#DDEBC8',
  primaryPale: '#F1F7E7',

  record: '#68AFCB',
  species: '#7EA94E',
  track: '#DDEBC8',

  water: '#B9DDE5',
  green: '#DDEBC8',
  forest: '#CFE3B5',
  urban: '#D8DDD2',
  mapLine: '#D6DCCC',

  accent: '#E58A9D',
  accentWarm: '#D9A84A',
}

export const SPACE_TYPES = {
  wetland: { label: '湿地', color: '#CFE6B8', bg: '#EEF7E4' },
  water: { label: '水体', color: '#B9DDE5', bg: '#EDF7F9' },
  forest: { label: '森林 / 林地', color: '#B8D99B', bg: '#EEF7E6' },
  park: { label: '公园', color: '#DDEBC8', bg: '#F3F8EA' },
  campus: { label: '校园', color: '#D8DDD2', bg: '#F3F5EF' },
  grassland: { label: '草地', color: '#C9E6A9', bg: '#F1F8E8' },
  built_up: { label: '建成区', color: '#C9D0C5', bg: '#F0F2ED' },
  other_urban: { label: '其他城市空间', color: '#D3D8CF', bg: '#F4F5F1' },
}

/* ---------------------------------------------------------------- *
 * 鸟类生态类群颜色定义（birdGroupStyle）
 * ---------------------------------------------------------------- */
export const birdGroupStyle = {
  游禽: {
    color: '#4FA6A0',
    bg: '#DDF1EC',
    icon: '/icons/duck.svg',
  },
  涉禽: {
    color: '#5E96C8',
    bg: '#E1EEF8',
    icon: '/icons/egret.svg',
  },
  陆禽: {
    color: '#D9A84A',
    bg: '#F7EBC9',
    icon: '/icons/landbird.svg',
  },
  猛禽: {
    color: '#D86F58',
    bg: '#F6DCD4',
    icon: '/icons/raptor.svg',
  },
  攀禽: {
    color: '#8C7CC7',
    bg: '#E9E4F6',
    icon: '/icons/woodpecker.svg',
  },
  鸣禽: {
    color: '#7EA94E',
    bg: '#E5F0D4',
    icon: '/icons/songbird.svg',
  },
  城市常见鸟: {
    color: '#6F9B4A',
    bg: '#E7F0D8',
    icon: '/icons/songbird.svg',
  },
}

/* ---------------------------------------------------------------- *
 * 观鸟类型定义（bird_type）
 * 参考《中国常见鸟类观察图鉴》按“目”映射的观鸟类型
 * ---------------------------------------------------------------- */
export const BIRD_TYPES = {
  wading: { label: '涉禽', ...birdGroupStyle.涉禽 },
  waterfowl: { label: '游禽', ...birdGroupStyle.游禽 },
  songbird: { label: '鸣禽', ...birdGroupStyle.鸣禽 },
  raptor: { label: '猛禽', ...birdGroupStyle.猛禽 },
  landbird: { label: '陆禽', ...birdGroupStyle.陆禽 },
  climbing: { label: '攀禽', ...birdGroupStyle.攀禽 },
  urban: { label: '城市常见鸟', ...birdGroupStyle.城市常见鸟 },
}

export const SEASONS = {
  spring: {
    label: '春季',
    color: '#7EA94E',
    bg: 'rgba(126, 169, 78, 0.18)',
    note: '迁徙与繁殖开始',
  },
  summer: {
    label: '夏季',
    color: '#4FA6A0',
    bg: 'rgba(79, 166, 160, 0.18)',
    note: '城市常见鸟活跃',
  },
  autumn: {
    label: '秋季',
    color: '#D9A84A',
    bg: 'rgba(217, 168, 74, 0.18)',
    note: '迁徙经过',
  },
  winter: {
    label: '冬季',
    color: '#6F8FBF',
    bg: 'rgba(111, 143, 191, 0.20)',
    note: '水鸟更值得关注',
  },
}

export const monthToSeason = (m) => {
  if ([3, 4, 5].includes(m)) return 'spring'
  if ([6, 7, 8].includes(m)) return 'summer'
  if ([9, 10, 11].includes(m)) return 'autumn'
  return 'winter'
}

export const MONTH_COLORS = {
  1: SEASONS.winter.color,
  2: SEASONS.winter.color,
  3: SEASONS.spring.color,
  4: SEASONS.spring.color,
  5: SEASONS.spring.color,
  6: SEASONS.summer.color,
  7: SEASONS.summer.color,
  8: SEASONS.summer.color,
  9: SEASONS.autumn.color,
  10: SEASONS.autumn.color,
  11: SEASONS.autumn.color,
  12: SEASONS.winter.color,
}

export const getMonthColor = (month) => MONTH_COLORS[month] || SEASONS.spring.color
export const getSeasonColor = (season) => SEASONS[season]?.color || DATA_COLORS.primary
export const getSeasonBg = (season) => SEASONS[season]?.bg || DATA_COLORS.primaryPale

/* ---------------------------------------------------------------- *
 * 1. mapBubbles —— 杭州典型观鸟地点
 *    x / y 为地图区域内百分比坐标（0-100），demo 阶段地图定位以此为准。
 *    longitude / latitude 保留以便后续接入真实地图。
 * ---------------------------------------------------------------- */
export const mapBubbles = [
  {
    location_id: 'xixi',
    location_name: '西溪湿地',
    longitude: 120.07,
    latitude: 30.27,
    x: 21,
    y: 40,
    record_count: 4200,
    species_count: 168,
    best_months: [11, 12, 1, 3],
    dominant_space_type: 'wetland',
    dominant_bird_type: 'wading',
    is_recommended: true,
    representative_species: ['egret', 'night_heron', 'little_grebe', 'moorhen'],
  },
  {
    location_id: 'westlake',
    location_name: '西湖',
    longitude: 120.15,
    latitude: 30.24,
    x: 45,
    y: 53,
    record_count: 3800,
    species_count: 142,
    best_months: [12, 1, 2, 4],
    dominant_space_type: 'water',
    dominant_bird_type: 'waterfowl',
    is_recommended: true,
    representative_species: ['mallard', 'little_grebe', 'kingfisher', 'blackbird'],
  },
  {
    location_id: 'qiantang',
    location_name: '钱塘江沿岸',
    longitude: 120.22,
    latitude: 30.19,
    x: 64,
    y: 72,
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
    x: 37,
    y: 46,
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
    x: 40,
    y: 66,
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
    x: 58,
    y: 17,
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
    x: 29,
    y: 30,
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
    x: 50,
    y: 23,
    record_count: 1400,
    species_count: 74,
    best_months: [11, 12, 1, 5],
    dominant_space_type: 'built_up',
    dominant_bird_type: 'urban',
    is_recommended: false,
    representative_species: ['tree_sparrow', 'spotted_dove', 'night_heron'],
  },
  {
    location_id: 'xianghu',
    location_name: '湘湖',
    longitude: 120.20,
    latitude: 30.15,
    x: 30,
    y: 86,
    record_count: 2300,
    species_count: 118,
    best_months: [11, 12, 1, 2],
    dominant_space_type: 'wetland',
    dominant_bird_type: 'waterfowl',
    is_recommended: true,
    representative_species: ['mallard', 'little_grebe', 'moorhen', 'pond_heron'],
  },
  {
    location_id: 'citypark',
    location_name: '城市公园',
    longitude: 120.19,
    latitude: 30.27,
    x: 71,
    y: 46,
    record_count: 1700,
    species_count: 68,
    best_months: [4, 5, 6, 9],
    dominant_space_type: 'park',
    dominant_bird_type: 'urban',
    is_recommended: false,
    representative_species: ['tree_sparrow', 'spotted_dove', 'light_vented_bulbul', 'blackbird'],
  },
]

/* ---------------------------------------------------------------- *
 * 2. spaceTypeSummary —— 各空间类型汇总（含珍稀等级分布）
 * ---------------------------------------------------------------- */
export const spaceTypeSummary = [
  {
    space_type: 'wetland',
    label: '湿地',
    record_count: 6500,
    species_count: 196,
    rarity_1_count: 120,
    rarity_2_count: 42,
    rarity_3_count: 22,
    rarity_4_count: 9,
    rarity_5_count: 3,
  },
  {
    space_type: 'water',
    label: '水体',
    record_count: 5900,
    species_count: 158,
    rarity_1_count: 98,
    rarity_2_count: 34,
    rarity_3_count: 16,
    rarity_4_count: 7,
    rarity_5_count: 3,
  },
  {
    space_type: 'forest',
    label: '森林 / 林地',
    record_count: 2700,
    species_count: 142,
    rarity_1_count: 84,
    rarity_2_count: 36,
    rarity_3_count: 14,
    rarity_4_count: 6,
    rarity_5_count: 2,
  },
  {
    space_type: 'park',
    label: '公园',
    record_count: 4300,
    species_count: 132,
    rarity_1_count: 92,
    rarity_2_count: 26,
    rarity_3_count: 10,
    rarity_4_count: 3,
    rarity_5_count: 1,
  },
  {
    space_type: 'campus',
    label: '校园',
    record_count: 1900,
    species_count: 86,
    rarity_1_count: 64,
    rarity_2_count: 14,
    rarity_3_count: 6,
    rarity_4_count: 2,
    rarity_5_count: 0,
  },
  {
    space_type: 'grassland',
    label: '草地',
    record_count: 900,
    species_count: 58,
    rarity_1_count: 40,
    rarity_2_count: 12,
    rarity_3_count: 4,
    rarity_4_count: 2,
    rarity_5_count: 0,
  },
  {
    space_type: 'built_up',
    label: '建成区',
    record_count: 2400,
    species_count: 64,
    rarity_1_count: 52,
    rarity_2_count: 8,
    rarity_3_count: 3,
    rarity_4_count: 1,
    rarity_5_count: 0,
  },
  {
    space_type: 'other_urban',
    label: '其他城市空间',
    record_count: 1100,
    species_count: 48,
    rarity_1_count: 38,
    rarity_2_count: 7,
    rarity_3_count: 2,
    rarity_4_count: 1,
    rarity_5_count: 0,
  },
]

/* ---------------------------------------------------------------- *
 * 3. monthlySummary —— 全年 1-12 月观测汇总
 * ---------------------------------------------------------------- */
export const monthlySummary = [
  { month: 1, record_count: 2600, species_count: 132, highlight: '越冬水鸟数量稳定', season: 'winter' },
  { month: 2, record_count: 2300, species_count: 124, highlight: '冬候鸟仍可观察', season: 'winter' },
  { month: 3, record_count: 3100, species_count: 158, highlight: '春季迁徙开始', season: 'spring' },
  { month: 4, record_count: 3800, species_count: 186, highlight: '迁徙高峰、繁殖启动', season: 'spring' },
  { month: 5, record_count: 3400, species_count: 172, highlight: '繁殖季鸣禽活跃', season: 'spring' },
  { month: 6, record_count: 2400, species_count: 128, highlight: '城市常见鸟为主', season: 'summer' },
  { month: 7, record_count: 1900, species_count: 104, highlight: '夏季记录相对平稳', season: 'summer' },
  { month: 8, record_count: 1800, species_count: 98, highlight: '高温期活动减少', season: 'summer' },
  { month: 9, record_count: 2900, species_count: 152, highlight: '秋季迁徙经过', season: 'autumn' },
  { month: 10, record_count: 3600, species_count: 178, highlight: '秋迁高峰', season: 'autumn' },
  { month: 11, record_count: 3300, species_count: 164, highlight: '冬候鸟陆续抵达', season: 'autumn' },
  { month: 12, record_count: 2800, species_count: 140, highlight: '越冬水鸟集中', season: 'winter' },
]

/* ---------------------------------------------------------------- *
 * 4. birdTypeSummary —— 观鸟类型组成
 * ---------------------------------------------------------------- */
export const birdTypeSummary = [
  {
    bird_type: 'songbird',
    label: '鸣禽',
    percentage: 38,
    description: '雀形目为主，城市绿地、林地最常见的一类，鸣声丰富。',
    representative_species: ['light_vented_bulbul', 'blackbird', 'tree_sparrow'],
  },
  {
    bird_type: 'wading',
    label: '涉禽',
    percentage: 18,
    description: '鹭类、秧鸡类等，多见于湿地与水体边缘的浅水带。',
    representative_species: ['egret', 'night_heron', 'grey_heron', 'pond_heron'],
  },
  {
    bird_type: 'waterfowl',
    label: '游禽',
    percentage: 16,
    description: '雁鸭类、鸊鷉类等，冬季水面上最值得关注的类群。',
    representative_species: ['mallard', 'little_grebe', 'moorhen'],
  },
  {
    bird_type: 'urban',
    label: '城市常见鸟',
    percentage: 14,
    description: '高度适应城市环境的常见种，新手最先认识的鸟。',
    representative_species: ['tree_sparrow', 'spotted_dove', 'blackbird'],
  },
  {
    bird_type: 'landbird',
    label: '陆禽',
    percentage: 7,
    description: '鸽形目等地面活动较多的类群。',
    representative_species: ['spotted_dove'],
  },
  {
    bird_type: 'climbing',
    label: '攀禽',
    percentage: 4,
    description: '啄木鸟、翠鸟等，多依附树木或水岸活动。',
    representative_species: ['kingfisher'],
  },
  {
    bird_type: 'raptor',
    label: '猛禽',
    percentage: 3,
    description: '鹰隼类等，记录较少但迁徙季在山林上空可见。',
    representative_species: [],
  },
]

/* ---------------------------------------------------------------- *
 * 5. speciesCards —— 杭州常见 / 特色鸟种
 * ---------------------------------------------------------------- */
export const speciesCards = [
  {
    species_id: 'egret',
    chinese_name: '白鹭',
    scientific_name: 'Egretta garzetta',
    bird_type: 'wading',
    record_count: 1280,
    main_locations: ['xixi', 'qiantang', 'westlake'],
    best_months: [4, 5, 9, 10],
    rarity_level: 1,
    tag: '常见',
    icon: '🦢',
  },
  {
    species_id: 'night_heron',
    chinese_name: '夜鹭',
    scientific_name: 'Nycticorax nycticorax',
    bird_type: 'wading',
    record_count: 860,
    main_locations: ['xixi', 'canal', 'westlake'],
    best_months: [4, 5, 6, 9],
    rarity_level: 2,
    tag: '常见',
    icon: '🐦‍⬛',
  },
  {
    species_id: 'little_grebe',
    chinese_name: '小䴙䴘',
    scientific_name: 'Tachybaptus ruficollis',
    bird_type: 'waterfowl',
    record_count: 740,
    main_locations: ['westlake', 'xixi', 'xianghu'],
    best_months: [11, 12, 1, 2],
    rarity_level: 2,
    tag: '特色',
    icon: '🦆',
  },
  {
    species_id: 'mallard',
    chinese_name: '绿头鸭',
    scientific_name: 'Anas platyrhynchos',
    bird_type: 'waterfowl',
    record_count: 980,
    main_locations: ['westlake', 'xianghu', 'qiantang'],
    best_months: [12, 1, 2, 3],
    rarity_level: 1,
    tag: '常见',
    icon: '🦆',
  },
  {
    species_id: 'kingfisher',
    chinese_name: '普通翠鸟',
    scientific_name: 'Alcedo atthis',
    bird_type: 'climbing',
    record_count: 620,
    main_locations: ['westlake', 'botanical', 'xixi'],
    best_months: [5, 6, 9, 10],
    rarity_level: 2,
    tag: '特色',
    icon: '🐦',
  },
  {
    species_id: 'light_vented_bulbul',
    chinese_name: '白头鹎',
    scientific_name: 'Pycnonotus sinensis',
    bird_type: 'songbird',
    record_count: 1520,
    main_locations: ['botanical', 'zju', 'jiuxi'],
    best_months: [3, 4, 5, 10],
    rarity_level: 1,
    tag: '常见',
    icon: '🐦',
  },
  {
    species_id: 'spotted_dove',
    chinese_name: '珠颈斑鸠',
    scientific_name: 'Spilopelia chinensis',
    bird_type: 'landbird',
    record_count: 1340,
    main_locations: ['zju', 'citypark', 'canal'],
    best_months: [3, 4, 5, 6],
    rarity_level: 1,
    tag: '常见',
    icon: '🕊️',
  },
  {
    species_id: 'tree_sparrow',
    chinese_name: '麻雀',
    scientific_name: 'Passer montanus',
    bird_type: 'urban',
    record_count: 1680,
    main_locations: ['canal', 'citypark', 'zju'],
    best_months: [1, 4, 7, 10],
    rarity_level: 1,
    tag: '常见',
    icon: '🐤',
  },
  {
    species_id: 'blackbird',
    chinese_name: '乌鸫',
    scientific_name: 'Turdus mandarinus',
    bird_type: 'songbird',
    record_count: 1120,
    main_locations: ['botanical', 'jiuxi', 'westlake'],
    best_months: [3, 4, 5, 11],
    rarity_level: 1,
    tag: '常见',
    icon: '🐦‍⬛',
  },
  {
    species_id: 'grey_heron',
    chinese_name: '苍鹭',
    scientific_name: 'Ardea cinerea',
    bird_type: 'wading',
    record_count: 520,
    main_locations: ['qiantang', 'xixi', 'xianghu'],
    best_months: [10, 11, 12, 1],
    rarity_level: 3,
    tag: '特色',
    icon: '🦩',
  },
  {
    species_id: 'pond_heron',
    chinese_name: '池鹭',
    scientific_name: 'Ardeola bacchus',
    bird_type: 'wading',
    record_count: 690,
    main_locations: ['xixi', 'xianghu', 'westlake'],
    best_months: [4, 5, 6, 7],
    rarity_level: 2,
    tag: '常见',
    icon: '🐦',
  },
  {
    species_id: 'moorhen',
    chinese_name: '黑水鸡',
    scientific_name: 'Gallinula chloropus',
    bird_type: 'waterfowl',
    record_count: 580,
    main_locations: ['xixi', 'xianghu', 'westlake'],
    best_months: [4, 5, 6, 9],
    rarity_level: 2,
    tag: '特色',
    icon: '🐦‍⬛',
  },
]

/* ---------------------------------------------------------------- *
 * 6. locationMonthlyTrend —— 各地点的月度趋势（用于地点详情小折线图）
 *    为 demo 简便，基于地点 best_months 程序化生成一条平滑曲线。
 * ---------------------------------------------------------------- */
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

/* ---------------------------------------------------------------- *
 * 便捷查找索引
 * ---------------------------------------------------------------- */
export const locationById = mapBubbles.reduce((acc, l) => {
  acc[l.location_id] = l
  return acc
}, {})

export const birdGroupCompositionByPlace = {
  all: {
    songbird: 38,
    wading: 18,
    waterfowl: 16,
    urban: 14,
    landbird: 7,
    climbing: 4,
    raptor: 3,
  },
  xixi: {
    songbird: 24,
    wading: 28,
    waterfowl: 24,
    urban: 8,
    landbird: 6,
    climbing: 5,
    raptor: 5,
  },
  westlake: {
    songbird: 27,
    wading: 16,
    waterfowl: 26,
    urban: 20,
    landbird: 5,
    climbing: 4,
    raptor: 2,
  },
  qiantang: {
    songbird: 20,
    wading: 34,
    waterfowl: 24,
    urban: 8,
    landbird: 5,
    climbing: 2,
    raptor: 7,
  },
  botanical: {
    songbird: 58,
    wading: 7,
    waterfowl: 5,
    urban: 13,
    landbird: 9,
    climbing: 6,
    raptor: 2,
  },
  jiuxi: {
    songbird: 55,
    wading: 5,
    waterfowl: 4,
    urban: 8,
    landbird: 12,
    climbing: 8,
    raptor: 8,
  },
  banshan: {
    songbird: 47,
    wading: 5,
    waterfowl: 4,
    urban: 9,
    landbird: 12,
    climbing: 8,
    raptor: 15,
  },
  zju: {
    songbird: 48,
    wading: 6,
    waterfowl: 8,
    urban: 26,
    landbird: 7,
    climbing: 3,
    raptor: 2,
  },
  canal: {
    songbird: 30,
    wading: 16,
    waterfowl: 18,
    urban: 26,
    landbird: 5,
    climbing: 3,
    raptor: 2,
  },
  xianghu: {
    songbird: 23,
    wading: 25,
    waterfowl: 30,
    urban: 9,
    landbird: 5,
    climbing: 4,
    raptor: 4,
  },
  citypark: {
    songbird: 36,
    wading: 8,
    waterfowl: 8,
    urban: 34,
    landbird: 8,
    climbing: 4,
    raptor: 2,
  },
}

export const speciesById = speciesCards.reduce((acc, s) => {
  acc[s.species_id] = s
  return acc
}, {})

/* ---------------------------------------------------------------- *
 * 7. rawObservationPoints —— 地图底层的原始观测点背景（占位）
 *    用确定性伪随机生成，围绕聚合地点成簇 + 全城零散分布。
 * ---------------------------------------------------------------- */
const mulberry32 = (seed) => () => {
  let t = (seed += 0x6d2b79f5)
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

export const rawObservationPoints = (() => {
  const rng = mulberry32(42)
  const pts = []
  // 成簇：每个聚合地点周围撒一圈
  mapBubbles.forEach((loc) => {
    const n = Math.round(8 + (loc.record_count / 4500) * 16)
    for (let i = 0; i < n; i++) {
      const ang = rng() * Math.PI * 2
      const rad = rng() * 7
      pts.push({
        x: loc.x + Math.cos(ang) * rad,
        y: loc.y + Math.sin(ang) * rad * 0.8,
        location_id: loc.location_id,
      })
    }
  })
  // 零散：全城随机
  for (let i = 0; i < 70; i++) {
    pts.push({ x: 8 + rng() * 84, y: 8 + rng() * 84, location_id: null })
  }
  return pts.filter((p) => p.x > 3 && p.x < 97 && p.y > 3 && p.y < 97)
})()

export const RARITY_COLORS = [
  '#DDEBC8',
  '#B8D99B',
  '#7EA94E',
  '#5F8838',
  '#2F5F2D',
]

export const RARITY_LABELS = {
  1: '常见',
  2: '较常见',
  3: '少见',
  4: '稀少',
  5: '罕见',
}
