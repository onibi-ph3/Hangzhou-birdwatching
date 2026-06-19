/**
 * designTokens.js
 * ------------------------------------------------------------------
 * 设计系统静态 token：颜色、标签、季节定义、稀有度色板。
 * 纯静态，不与真实数据耦合，数据更新时无需修改此文件。
 * ------------------------------------------------------------------
 */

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

export const birdGroupStyle = {
  游禽: { color: '#4FA6A0', bg: '#DDF1EC', icon: '/icons/duck.svg' },
  涉禽: { color: '#5E96C8', bg: '#E1EEF8', icon: '/icons/egret.svg' },
  陆禽: { color: '#D9A84A', bg: '#F7EBC9', icon: '/icons/landbird.svg' },
  猛禽: { color: '#D86F58', bg: '#F6DCD4', icon: '/icons/raptor.svg' },
  攀禽: { color: '#8C7CC7', bg: '#E9E4F6', icon: '/icons/woodpecker.svg' },
  鸣禽: { color: '#7EA94E', bg: '#E5F0D4', icon: '/icons/songbird.svg' },
}

export const BIRD_TYPES = {
  wading: { label: '涉禽', ...birdGroupStyle.涉禽 },
  waterfowl: { label: '游禽', ...birdGroupStyle.游禽 },
  songbird: { label: '鸣禽', ...birdGroupStyle.鸣禽 },
  raptor: { label: '猛禽', ...birdGroupStyle.猛禽 },
  landbird: { label: '陆禽', ...birdGroupStyle.陆禽 },
  climbing: { label: '攀禽', ...birdGroupStyle.攀禽 },
}

export const SEASONS = {
  spring: { label: '春季', color: '#7EA94E', bg: 'rgba(126, 169, 78, 0.18)', note: '迁徙与繁殖开始' },
  summer: { label: '夏季', color: '#4FA6A0', bg: 'rgba(79, 166, 160, 0.18)', note: '城市常见鸟活跃' },
  autumn: { label: '秋季', color: '#D9A84A', bg: 'rgba(217, 168, 74, 0.18)', note: '迁徙经过' },
  winter: { label: '冬季', color: '#6F8FBF', bg: 'rgba(111, 143, 191, 0.20)', note: '水鸟更值得关注' },
}

export const monthToSeason = (m) => {
  if ([3, 4, 5].includes(m)) return 'spring'
  if ([6, 7, 8].includes(m)) return 'summer'
  if ([9, 10, 11].includes(m)) return 'autumn'
  return 'winter'
}

export const MONTH_COLORS = {
  1: SEASONS.winter.color,  2: SEASONS.winter.color,  3: SEASONS.spring.color,
  4: SEASONS.spring.color,  5: SEASONS.spring.color,  6: SEASONS.summer.color,
  7: SEASONS.summer.color,  8: SEASONS.summer.color,  9: SEASONS.autumn.color,
  10: SEASONS.autumn.color, 11: SEASONS.autumn.color, 12: SEASONS.winter.color,
}

export const getMonthColor = (month) => MONTH_COLORS[month] || SEASONS.spring.color
export const getSeasonColor = (season) => SEASONS[season]?.color || DATA_COLORS.primary
export const getSeasonBg = (season) => SEASONS[season]?.bg || DATA_COLORS.primaryPale

export const RARITY_COLORS = ['#DDEBC8', '#B8D99B', '#7EA94E', '#5F8838', '#2F5F2D']
export const RARITY_LABELS = { 1: '常见', 2: '较常见', 3: '少见', 4: '稀少', 5: '罕见' }
