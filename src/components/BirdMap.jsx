import { useEffect, useMemo, useState } from 'react'
import { geoMercator, geoPath } from 'd3'
import './BirdMap.css'
import { speciesById } from '../data/realData'
import { BIRD_TYPES } from '../data/designTokens'
import { PLACE_TYPE_COLORS, recommendedPlaceById, recommendedPlaces } from '../data/recommendedPlaces'
import { getLocationState } from '../utils/filters'
import { formatNumber, sqrtScale } from '../utils/scales'

const VB_W = 1000
const VB_H = 780
const MAP_PADDING = 28
const ZOOM_SCALE = 2
const ZOOM_ANCHOR_X = 0.4
const ZOOM_ANCHOR_Y = 0.48
const VISIBLE_SPACE_TYPES = ['forest', 'wetland']
const MONTHS = Array.from({ length: 12 }, (_, index) => index + 1)

const SPACE_TYPE_STYLE = {
  forest: {
    fill: '#7EA94E',
    fillOpacity: 0.25,
    stroke: 'rgba(95,136,56,0.22)',
  },
  water: {
    fill: '#B9DDE5',
    fillOpacity: 0.48,
    stroke: 'rgba(122,174,188,0.3)',
  },
  wetland: {
    fill: '#CFE6B8',
    fillOpacity: 0.42,
    stroke: 'rgba(141,174,117,0.3)',
  },
}

const getPlaceTip = (place) => {
  const pct = place.raw?.functional_group_pct
  if (!pct) return '适合观察杭州城市鸟类'
  const groups = Object.entries(pct)
    .map(([k, v]) => ({ label: BIRD_TYPES[k]?.label || k, pct: v }))
    .sort((a, b) => b.pct - a.pct)
  const top = groups.filter((g) => g.pct >= 8)
  if (top.length === 0) return '适合观察杭州城市鸟类'
  if (top.length === 1) return `以${top[0].label}为主（${top[0].pct.toFixed(1)}%）`
  const main = top[0]
  const rest = top.slice(1).map((g) => `${g.label}（${g.pct.toFixed(1)}%）`).join('、')
  return `以${main.label}为主（${main.pct.toFixed(1)}%），${rest}亦较常见`
}

const maxPlaceRecord = Math.max(...recommendedPlaces.map((place) => place.recordCount))
const maxPlaceSpecies = Math.max(...recommendedPlaces.map((place) => place.speciesCount))
const placeRadius = sqrtScale([0, maxPlaceRecord], [8, 24])
const speciesRadius = sqrtScale([0, maxPlaceSpecies], [8, 24])

const clamp = (value, min, max) => Math.max(min, Math.min(max, value))

const parseBestMonths = (value) => {
  if (Array.isArray(value)) return value.map(Number).filter((month) => month >= 1 && month <= 12)
  if (typeof value !== 'string') return []

  return value
    .replace(/月/g, '')
    .split(/[·\-、,，\s]+/)
    .map((item) => Number(item.trim()))
    .filter((month) => month >= 1 && month <= 12)
}

const getRepresentativeBirdNames = (place) =>
  (place.raw?.representative_species || [])
    .map((id) => speciesById[id]?.chinese_name)
    .filter(Boolean)
    .slice(0, 3)

const rewindBoundaryForD3 = (geojson) => ({
  ...geojson,
  features: geojson.features.map((feature) => ({
    ...feature,
    geometry: {
      ...feature.geometry,
      coordinates: feature.geometry.coordinates.map((polygon) =>
        polygon.map((ring) => [...ring].reverse())
      ),
    },
  })),
})

export default function BirdMap({ state, actions, entered }) {
  const isBirdPage = state?.activePage === 2
  const [boundary, setBoundary] = useState(null)
  const [spaceTypes, setSpaceTypes] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [isZoomed, setIsZoomed] = useState(false)

  useEffect(() => {
    if (isBirdPage && state?.selectedPlaceId) setIsZoomed(true)
    else if (!isBirdPage && state?.selectedLocation) setIsZoomed(true)
    else setIsZoomed(false)
  }, [isBirdPage, state?.selectedLocation, state?.selectedPlaceId])

  useEffect(() => {
    let cancelled = false

    Promise.all([
      fetch('/data/hangzhou_boundary.geojson').then((res) => {
        if (!res.ok) throw new Error(`Boundary fetch failed: ${res.status}`)
        return res.json()
      }),
      fetch('/data/hangzhou_space_types.geojson').then((res) => {
        if (!res.ok) throw new Error(`Space types fetch failed: ${res.status}`)
        return res.json()
      }),
    ])
      .then(([boundaryData, spaceTypeData]) => {
        if (!cancelled) {
          setBoundary(boundaryData)
          setSpaceTypes(spaceTypeData)
        }
      })
      .catch((error) => {
        if (!cancelled) setLoadError(error.message)
        console.warn('Failed to load Hangzhou map GeoJSON', error)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const mapData = useMemo(() => {
    if (!boundary?.features?.length) return { boundary: [], spaceTypes: [], places: [] }

    const displayBoundary = rewindBoundaryForD3(boundary)
    const projection = geoMercator().fitExtent(
      [
        [MAP_PADDING, MAP_PADDING],
        [VB_W - MAP_PADDING, VB_H - MAP_PADDING],
      ],
      displayBoundary
    )
    const path = geoPath(projection)

    const boundaryPaths = displayBoundary.features
      .map((feature, index) => ({
        id: `boundary-${index}`,
        d: path(feature),
      }))
      .filter((feature) => feature.d)

    const spaceTypePaths = (spaceTypes?.features || [])
      .filter((feature) => VISIBLE_SPACE_TYPES.includes(feature.properties?.space_type))
      .map((feature, index) => {
        const spaceType = feature.properties.space_type
        const d = path(feature)
        return d
          ? {
              id: `${spaceType}-${index}`,
              d,
              spaceType,
              style: SPACE_TYPE_STYLE[spaceType],
            }
          : null
      })
      .filter(Boolean)

    const places = recommendedPlaces
      .map((place) => {
        const point = projection([place.lng, place.lat])
        if (!point) return null
        const focusPlaceId = isBirdPage ? state?.selectedPlaceId || state?.hoveredLocation : null
        const isPage2Focus = focusPlaceId === place.id
        const isPage2Selected = state?.selectedPlaceId === place.id
        return {
          ...place,
          x: point[0],
          y: point[1],
          r: isBirdPage ? speciesRadius(place.speciesCount) : placeRadius(place.recordCount),
          color: PLACE_TYPE_COLORS[place.type] || '#7EA94E',
          visualState: isBirdPage
            ? {
                dimmed: Boolean(state?.selectedPlaceId && !isPage2Selected),
                highlighted: isPage2Focus,
                isSelected: isPage2Selected,
                isFocus: isPage2Focus,
              }
            : getLocationState(place.raw, state, speciesById),
        }
      })
      .filter(Boolean)

    return { boundary: boundaryPaths, spaceTypes: spaceTypePaths, places }
  }, [boundary, isBirdPage, spaceTypes, state])

  const selectedId = isBirdPage ? state?.selectedPlaceId : state?.selectedLocation
  const selectedPlace = selectedId ? recommendedPlaceById[selectedId] : null
  const hoveredPlace = state?.hoveredLocation ? recommendedPlaceById[state.hoveredLocation] : null
  const activePlace = selectedPlace || hoveredPlace
  const selectedPoint = selectedPlace ? mapData.places.find((place) => place.id === selectedPlace.id) : null
  const activePoint = activePlace ? mapData.places.find((place) => place.id === activePlace.id) : null
  const shouldZoom = Boolean(isZoomed && selectedPoint)
  const zoomWidth = VB_W / ZOOM_SCALE
  const zoomHeight = VB_H / ZOOM_SCALE
  const zoomX = shouldZoom ? clamp(selectedPoint.x - zoomWidth * ZOOM_ANCHOR_X, 0, VB_W - zoomWidth) : 0
  const zoomY = shouldZoom ? clamp(selectedPoint.y - zoomHeight * ZOOM_ANCHOR_Y, 0, VB_H - zoomHeight) : 0
  const currentViewBox = shouldZoom
    ? `${zoomX} ${zoomY} ${zoomWidth} ${zoomHeight}`
    : `0 0 ${VB_W} ${VB_H}`
  const activeMonths = activePoint ? parseBestMonths(activePoint.bestMonths) : []
  const activeBirdNames = activePoint ? getRepresentativeBirdNames(activePoint) : []
  const legendMetric = isBirdPage ? '物种数' : '观测记录数'
  const legendNote = isBirdPage ? '气泡越大，地点记录到的鸟种越多' : '气泡越大，公开观测记录越多'

  const resetMapView = () => {
    setIsZoomed(false)
    if (isBirdPage) {
      actions?.select('PlaceId', null)
      actions?.select('BirdGroup', null)
    }
  }

  return (
    <div className={`bird-map ${entered ? 'is-entered' : ''} ${shouldZoom ? 'is-zoomed' : ''}`}>
      <div className="bird-map__canvas">
        {shouldZoom && (
          <button className="map-reset" type="button" onClick={resetMapView}>
            {isBirdPage ? '返回全杭州' : '返回全图'}
          </button>
        )}

        <svg
          className="bird-map__svg"
          viewBox={currentViewBox}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label="杭州鸟类观测地图"
        >
          <g className="map-layer">
            {mapData.spaceTypes.map((feature) => (
              <path
                key={feature.id}
                className={`map-space-type map-space-type--${feature.spaceType}`}
                d={feature.d}
                fill={feature.style.fill}
                fillOpacity={feature.style.fillOpacity}
                stroke={feature.style.stroke}
              />
            ))}

            {mapData.boundary.map((feature) => (
              <path key={feature.id} className="map-boundary" d={feature.d} />
            ))}

            <g className="place-layer">
              {mapData.places.map((place, index) => {
                const { dimmed, highlighted, isSelected, isFocus } = place.visualState
                const iconScale = place.r * 0.55
                return (
                  <g
                    key={place.id}
                    className={`map-place ${dimmed ? 'is-dimmed' : ''} ${
                      highlighted || isFocus ? 'is-hi' : ''
                    } ${isSelected ? 'is-selected' : ''}`}
                    style={{ '--place-color': place.color, animationDelay: `${index * 45}ms` }}
                    transform={`translate(${place.x},${place.y})`}
                    onMouseEnter={() => actions?.hover('Location', place.id)}
                    onMouseLeave={() => actions?.hover('Location', null)}
                    onClick={() => actions?.select(isBirdPage ? 'PlaceId' : 'Location', isSelected ? null : place.id)}
                    role="button"
                    tabIndex="0"
                    aria-label={`${place.name}, ${place.recordCount} records, ${place.speciesCount} species`}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        actions?.select(isBirdPage ? 'PlaceId' : 'Location', isSelected ? null : place.id)
                      }
                    }}
                  >
                    <circle className="map-place__halo" r={place.r + 8} />
                    <g className="map-place__pin" transform={`scale(${isSelected ? iconScale * 1.16 : iconScale})`}>
                      <path
                        className="map-place__pin-body"
                        d="M0 0 C-0.85 -0.88 -1.22 -1.52 -1.22 -2.18 C-1.22 -3.02 -0.68 -3.64 0 -3.64 C0.68 -3.64 1.22 -3.02 1.22 -2.18 C1.22 -1.52 0.85 -0.88 0 0 Z"
                      />
                      <circle className="map-place__pin-hole" cx="0" cy="-2.25" r="0.36" />
                    </g>
                  </g>
                )
              })}
            </g>

            {/* 悬浮标签层——置于最顶层，避免被其他元素遮挡 */}
            <g className="map-labels-layer">
              {mapData.places.map((place) => {
                const { dimmed, highlighted, isSelected, isFocus } = place.visualState
                if (!highlighted && !isFocus) return null
                return (
                  <text
                    key={`label-${place.id}`}
                    className="map-place__label"
                    x={place.x}
                    y={place.y - (place.r + 22)}
                    textAnchor="middle"
                  >
                    {place.name}
                  </text>
                )
              })}
            </g>
          </g>

          {!boundary && !loadError && (
            <text x={VB_W / 2} y={VB_H / 2} textAnchor="middle" className="map-status-message">
              地图加载中
            </text>
          )}
          {loadError && (
            <text x={VB_W / 2} y={VB_H / 2} textAnchor="middle" className="map-status-message">
              地图加载失败
            </text>
          )}
        </svg>

        {activePoint && (
          <aside className="map-annot">
            <button
              className="map-annot__close"
              type="button"
              onClick={() => actions?.select(isBirdPage ? 'PlaceId' : 'Location', null)}
            >
              x
            </button>
            <div className="map-annot__name">{activePoint.name}</div>
            <div className="map-annot__tag">{activePoint.typeLabel}</div>
            <div className="map-annot__stats">
              <span>
                <b>{formatNumber(activePoint.recordCount)}</b>记录
              </span>
              <span>
                <b>{activePoint.speciesCount}</b>物种
              </span>
            </div>
            <div className="map-annot__row map-annot__month-row">
              <span>推荐月份</span>
              <div className="place-month" aria-label={`推荐月份：${activeMonths.join('、')}月`}>
                <div className="place-month-bar">
                  {MONTHS.map((month) => (
                    <span
                      key={month}
                      className={`place-month-dot ${activeMonths.includes(month) ? 'is-active' : ''}`}
                    />
                  ))}
                </div>
                <div className="place-month-labels">
                  <span>1</span>
                  <span>6</span>
                  <span>12</span>
                </div>
              </div>
            </div>
            {activeBirdNames.length > 0 && (
              <div className="map-annot__row">代表鸟 · {activeBirdNames.join('、')}</div>
            )}
            <div className="map-annot__tip">{getPlaceTip(activePoint)}</div>
          </aside>
        )}
      </div>

      <div className="map-legend" aria-hidden="true">
        <span className="map-legend__title">{legendMetric}</span>
        <span className="map-legend__bubble-set">
          <span className="map-legend__bubble-item">
            <i className="map-legend__bubble s" />
            小
          </span>
          <span className="map-legend__bubble-item">
            <i className="map-legend__bubble m" />
            中
          </span>
          <span className="map-legend__bubble-item">
            <i className="map-legend__bubble l" />
            大
          </span>
        </span>
        <span className="map-legend__note">{legendNote}，颜色辅助表示空间类型</span>
      </div>
    </div>
  )
}
