/**
 * filters.js —— 根据全局 state 计算地点在地图上的视觉状态。
 * 新版本不含月份/季节筛选（时间维度已独立到 Page 3 的时间 dashboard），
 * 仅处理空间类型、鸟类功能群、单物种、以及 hover/select 的联动高亮。
 */

export function getLocationState(loc, state, speciesById) {
  const {
    hoveredLocation,
    selectedLocation,
    hoveredSpaceType,
    selectedSpaceType,
    hoveredBirdType,
    selectedBirdType,
    hoveredSpecies,
    selectedSpecies,
  } = state

  const spaceType = selectedSpaceType || hoveredSpaceType
  const birdType = selectedBirdType || hoveredBirdType
  const species = selectedSpecies || hoveredSpecies
  const focusLoc = selectedLocation || hoveredLocation

  let matches = true
  let hasCriteria = false

  if (spaceType) {
    hasCriteria = true
    matches = matches && loc.dominant_space_type === spaceType
  }
  if (birdType) {
    hasCriteria = true
    matches = matches && loc.dominant_bird_type === birdType
  }
  if (species && speciesById) {
    hasCriteria = true
    const sp = speciesById[species]
    matches = matches && !!sp && sp.main_locations.includes(loc.location_id)
  }

  const isFocus = focusLoc === loc.location_id
  const isSelected = selectedLocation === loc.location_id

  let dimmed = false
  let highlighted = false

  if (hasCriteria) {
    dimmed = !matches
    highlighted = matches
  }
  if (focusLoc) {
    // 单点聚焦时，其余降透明
    if (!isFocus && !highlighted) dimmed = true
    if (isFocus) {
      highlighted = true
      dimmed = false
    }
  }

  return { matches, dimmed, highlighted, isSelected, isFocus }
}

/** 推荐地点 Top N（优先 is_recommended，再按 record_count） */
export function getRecommended(bubbles, n = 6) {
  return [...bubbles]
    .sort((a, b) => {
      if (a.is_recommended !== b.is_recommended) return a.is_recommended ? -1 : 1
      return b.record_count - a.record_count
    })
    .slice(0, n)
}
