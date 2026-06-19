const birdCardImageModules = import.meta.glob('../imports/Birdcards/*.{png,jpg,jpeg,webp}', {
  eager: true,
  import: 'default',
  query: '?url',
})

import speciesObservationStats from './species_observation_stats.json'

const birdImageByName = Object.fromEntries(
  Object.entries(birdCardImageModules).map(([path, src]) => {
    const fileName = decodeURIComponent(path.split('/').pop() || '')
    return [fileName.replace(/\.[^.]+$/, ''), src]
  })
)

const GROUP_TO_TYPE = {
  涉禽: 'wading',
  游禽: 'waterfowl',
  鸣禽: 'songbird',
  猛禽: 'raptor',
  陆禽: 'landbird',
  攀禽: 'climbing',
}

const FALLBACK_MONTHS_BY_TYPE = {
  songbird: [3, 4, 5, 10],
  landbird: [3, 4, 5, 6],
  wading: [4, 5, 9, 10],
  waterfowl: [11, 12, 1, 2],
  climbing: [5, 6, 9, 10],
  raptor: [3, 4, 9, 10],
}

const normalizeMonths = (months) =>
  Array.isArray(months) ? months.map(Number).filter((month) => month >= 1 && month <= 12) : []

const getBinomial = (value) => {
  const match = String(value || '').match(/^([A-Z][a-z-]+)\s+([a-z-]+)/)
  return match ? `${match[1]} ${match[2]}` : value
}

const getFallbackMonths = (bird, birdType) => normalizeMonths(bird.bestMonths).length
  ? normalizeMonths(bird.bestMonths)
  : FALLBACK_MONTHS_BY_TYPE[birdType] || FALLBACK_MONTHS_BY_TYPE.songbird

const buildRealStats = (bird, birdType) => {
  const fallbackBestMonths = getFallbackMonths(bird, birdType)
  const speciesKey = getBinomial(bird.scientificName)
  const observedStats = speciesObservationStats[speciesKey]

  if (observedStats) {
    const locationStats = Object.fromEntries(
      Object.entries(observedStats.locationStats || {}).map(([locationId, row]) => [
        locationId,
        {
          ...row,
          recordCountSource: 'real-observation-records',
          bestMonthsSource: 'real-observation-records',
        },
      ])
    )

    return {
      totalRecordCount: observedStats.totalRecordCount,
      totalRecordCountExact: true,
      topLocations: observedStats.topLocations || [],
      bestMonths: normalizeMonths(observedStats.bestMonths).length ? observedStats.bestMonths : fallbackBestMonths,
      locationStats,
      fallbackBestMonths,
      fallbackRecordCount: bird.records,
      fallbackPlaces: bird.places || [],
      statsSource: 'real',
      topLocationsSource: 'real-observation-records',
      bestMonthsSource: normalizeMonths(observedStats.bestMonths).length
        ? 'real-observation-records'
        : 'fallback-commonBirds-bestMonths',
      recordCountSource: 'real-observation-records',
    }
  }

  return {
    totalRecordCount: Number.isFinite(bird.records) ? bird.records : 0,
    totalRecordCountExact: false,
    topLocations: [],
    bestMonths: fallbackBestMonths,
    locationStats: {},
    fallbackBestMonths,
    fallbackRecordCount: bird.records,
    fallbackPlaces: bird.places || [],
    statsSource: 'fallback',
    topLocationsSource: 'none',
    bestMonthsSource: 'fallback-commonBirds-bestMonths',
    recordCountSource: 'fallback-commonBirds-records',
  }
}

export const commonBirds = [
  {
    rank: 1,
    name: '白头鹎',
    scientificName: 'Pycnonotus sinensis',
    order: '雀形目',
    records: 2126,
    group: '鸣禽',
    places: ['botanical', 'zju', 'jiuxi', 'citypark'],
    bestMonths: [3, 4, 5, 10],
  },
  {
    rank: 2,
    name: '珠颈斑鸠',
    scientificName: 'Spilopelia chinensis',
    order: '鸽形目',
    records: 1732,
    group: '陆禽',
    places: ['zju', 'citypark', 'canal'],
    bestMonths: [3, 4, 5, 6],
  },
  {
    rank: 3,
    name: '大山雀',
    scientificName: 'Parus cinereus',
    order: '雀形目',
    records: 1536,
    group: '鸣禽',
    places: ['botanical', 'jiuxi', 'banshan', 'zju'],
    bestMonths: [3, 4, 5, 10],
  },
  {
    rank: 4,
    name: '乌鸫',
    scientificName: 'Turdus mandarinus',
    order: '雀形目',
    records: 1531,
    group: '鸣禽',
    places: ['botanical', 'jiuxi', 'westlake', 'zju'],
    bestMonths: [3, 4, 5, 11],
  },
  {
    rank: 5,
    name: '白鹭',
    scientificName: 'Egretta garzetta',
    order: '鹈形目',
    records: 1510,
    group: '涉禽',
    places: ['xixi', 'qiantang', 'westlake', 'xianghu'],
    bestMonths: [4, 5, 9, 10],
  },
  {
    rank: 6,
    name: '白鹡鸰',
    scientificName: 'Motacilla alba',
    order: '雀形目',
    records: 1382,
    group: '鸣禽',
    places: ['canal', 'qiantang', 'westlake', 'citypark'],
    bestMonths: [3, 4, 9, 10],
  },
  {
    rank: 7,
    name: '小䴙䴘',
    scientificName: 'Tachybaptus ruficollis',
    order: '䴙䴘目',
    records: 1377,
    group: '游禽',
    places: ['xixi', 'westlake', 'xianghu'],
    bestMonths: [11, 12, 1, 2],
  },
  {
    rank: 8,
    name: '鹊鸲',
    scientificName: 'Copsychus saularis',
    order: '雀形目',
    records: 1354,
    group: '鸣禽',
    places: ['botanical', 'zju', 'citypark'],
    bestMonths: [4, 5, 6, 9],
  },
  {
    rank: 9,
    name: '斑嘴鸭',
    scientificName: 'Anas zonorhyncha',
    order: '雁形目',
    records: 1334,
    group: '游禽',
    places: ['westlake', 'xianghu', 'qiantang', 'xixi'],
    bestMonths: [12, 1, 2, 3],
  },
  {
    rank: 10,
    name: '黑水鸡',
    scientificName: 'Gallinula chloropus',
    order: '鹤形目',
    records: 1306,
    group: '游禽',
    places: ['xixi', 'xianghu', 'westlake'],
    bestMonths: [4, 5, 6, 9],
  },
  {
    rank: 11,
    name: '红头长尾山雀',
    scientificName: 'Aegithalos concinnus',
    order: '雀形目',
    records: 1235,
    group: '鸣禽',
    places: ['botanical', 'jiuxi', 'banshan'],
    bestMonths: [3, 4, 11, 12],
  },
  {
    rank: 12,
    name: '喜鹊',
    scientificName: 'Pica serica',
    order: '雀形目',
    records: 1200,
    group: '鸣禽',
    places: ['citypark', 'canal', 'zju', 'westlake'],
    bestMonths: [1, 4, 7, 10],
  },
  {
    rank: 13,
    name: '棕背伯劳',
    scientificName: 'Lanius schach',
    order: '雀形目',
    records: 1158,
    group: '鸣禽',
    places: ['zju', 'citypark', 'banshan'],
    bestMonths: [3, 4, 9, 10],
  },
  {
    rank: 14,
    name: '麻雀',
    scientificName: 'Passer montanus',
    order: '雀形目',
    records: 1100,
    group: '鸣禽',
    places: ['canal', 'citypark', 'zju'],
    bestMonths: [1, 4, 7, 10],
  },
  {
    rank: 15,
    name: '棕头鸦雀',
    scientificName: 'Sinosuthora webbiana',
    order: '雀形目',
    records: 1095,
    group: '鸣禽',
    places: ['botanical', 'jiuxi', 'banshan'],
    bestMonths: [3, 4, 5, 11],
    imageName: '棕头山雀',
  },
  {
    rank: 16,
    name: '夜鹭',
    scientificName: 'Nycticorax nycticorax',
    order: '鹈形目',
    records: 1029,
    group: '涉禽',
    places: ['xixi', 'canal', 'westlake', 'xianghu'],
    bestMonths: [4, 5, 6, 9],
  },
  {
    rank: 17,
    name: '北红尾鸲',
    scientificName: 'Phoenicurus auroreus',
    order: '雀形目',
    records: 943,
    group: '鸣禽',
    places: ['botanical', 'jiuxi', 'zju'],
    bestMonths: [11, 12, 1, 2],
  },
  {
    rank: 18,
    name: '八哥',
    scientificName: 'Acridotheres cristatellus',
    order: '雀形目',
    records: 936,
    group: '鸣禽',
    places: ['citypark', 'canal', 'zju'],
    bestMonths: [3, 4, 5, 9],
  },
  {
    rank: 19,
    name: '栗背短脚鹎',
    scientificName: 'Hemixos castanonotus',
    order: '雀形目',
    records: 922,
    group: '鸣禽',
    places: ['jiuxi', 'botanical', 'banshan'],
    bestMonths: [4, 5, 10, 11],
  },
  {
    rank: 20,
    name: '暗绿绣眼鸟',
    scientificName: 'Zosterops simplex',
    order: '雀形目',
    records: 868,
    group: '鸣禽',
    places: ['botanical', 'zju', 'citypark'],
    bestMonths: [3, 4, 5, 10],
  },
]

const getBirdImage = (bird) => birdImageByName[bird.imageName || bird.name]

export const commonBirdCards = commonBirds.map((bird) => {
  const birdType = GROUP_TO_TYPE[bird.group] || 'songbird'
  const realStats = buildRealStats(bird, birdType)

  return {
    species_id: `top20_${bird.rank}_${bird.name}`,
    chinese_name: bird.name,
    scientific_name: bird.scientificName,
    order: bird.order,
    group: bird.group,
    places: realStats.topLocations.map((place) => place.id),
    topLocations: realStats.topLocations,
    bird_type: birdType,
    record_count: realStats.totalRecordCount,
    totalRecordCount: realStats.totalRecordCount,
    totalRecordCountExact: realStats.totalRecordCountExact,
    main_locations: realStats.topLocations.map((place) => place.id),
    best_months: realStats.bestMonths,
    locationStats: realStats.locationStats,
    fallbackBestMonths: realStats.fallbackBestMonths,
    fallbackRecordCount: realStats.fallbackRecordCount,
    fallbackPlaces: realStats.fallbackPlaces,
    statsSource: realStats.statsSource,
    topLocationsSource: realStats.topLocationsSource,
    bestMonthsSource: realStats.bestMonthsSource,
    recordCountSource: realStats.recordCountSource,
    rarity_level: 1,
    tag: '常见',
    icon: '',
    image: getBirdImage(bird),
  }
})

if (import.meta.env.DEV) {
  console.table(
    commonBirdCards.slice(0, 10).map((bird) => ({
      name: bird.chinese_name,
      totalRecordCount: bird.totalRecordCount,
      topLocations: bird.topLocations.map((place) => place.name).join('、') || '暂无地点统计',
      bestMonths: bird.best_months.join('、'),
      statsSource: bird.statsSource,
      topLocationsSource: bird.topLocationsSource,
      bestMonthsSource: bird.bestMonthsSource,
      recordCountSource: bird.recordCountSource,
    }))
  )
}
