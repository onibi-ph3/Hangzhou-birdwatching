import { mapBubbles, SPACE_TYPES } from './realData'

export const PLACE_TYPE_COLORS = {
  tree_cover: '#7EA94E',
  grassland: '#A8C76A',
  cropland: '#C9A84A',
  built_up: '#9BA89A',
  bare: '#B8A88A',
  water: '#6AABB8',
}

export const recommendedPlaces = mapBubbles.map((place) => ({
  id: place.location_id,
  name: place.location_name,
  type: place.dominant_space_type,
  typeLabel: SPACE_TYPES[place.dominant_space_type]?.label || place.dominant_space_type,
  lng: place.longitude,
  lat: place.latitude,
  recordCount: place.record_count,
  speciesCount: place.species_count,
  isRecommended: place.is_recommended,
  bestMonths: place.best_months,
  raw: place,
}))

export const recommendedPlaceById = recommendedPlaces.reduce((acc, place) => {
  acc[place.id] = place
  return acc
}, {})
