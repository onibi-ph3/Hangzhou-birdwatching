import { mapBubbles, SPACE_TYPES } from './realData'

export const PLACE_TYPE_COLORS = {
  wetland: '#8FBF75',
  water: '#7BAFA6',
  forest: '#79A85E',
  park: '#A7BE67',
  campus: '#9BAA84',
  grassland: '#B6C875',
  built_up: '#A8B0A0',
  other_urban: '#B8BFAF',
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
