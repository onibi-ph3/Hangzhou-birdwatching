import { useEffect, useMemo, useRef, useState } from 'react'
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
const BASE_VIEW_BOX = { x: 0, y: 0, width: VB_W, height: VB_H }
const publicDataUrl = (fileName) => `${import.meta.env.BASE_URL}data/${fileName}`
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
const minPlaceRecord = Math.min(...recommendedPlaces.map((place) => place.recordCount))
const minPlaceSpecies = Math.min(...recommendedPlaces.map((place) => place.speciesCount))
const placeRadius = sqrtScale([0, maxPlaceRecord], [8, 24])
const speciesRadius = sqrtScale([0, maxPlaceSpecies], [8, 24])

const clamp = (value, min, max) => Math.max(min, Math.min(max, value))

const easeOutCubic = (t) => 1 - (1 - t) ** 3

const lerp = (a, b, t) => a + (b - a) * t

const getFocusedViewBox = (point) => {
  const zoomWidth = VB_W / ZOOM_SCALE
  const zoomHeight = VB_H / ZOOM_SCALE
  return {
    x: clamp(point.x - zoomWidth * ZOOM_ANCHOR_X, 0, VB_W - zoomWidth),
    y: clamp(point.y - zoomHeight * ZOOM_ANCHOR_Y, 0, VB_H - zoomHeight),
    width: zoomWidth,
    height: zoomHeight,
  }
}

const getMarkerSize = (value, minValue, maxValue) => {
  const minSize = 24
  const maxSize = 46
  if (maxValue === minValue) return (minSize + maxSize) / 2
  const t = clamp((value - minValue) / (maxValue - minValue), 0, 1)
  return minSize + Math.sqrt(t) * (maxSize - minSize)
}

const distance = (a, b) => Math.hypot(a.screenX - b.screenX, a.screenY - b.screenY)

const projectToScreen = (place, viewBox, svgSize) => ({
  screenX: ((place.x - viewBox.x) / viewBox.width) * svgSize.width,
  screenY: ((place.y - viewBox.y) / viewBox.height) * svgSize.height,
})

const buildOverlapGroups = (places, viewBox, svgSize, threshold = 24) => {
  if (!places.length) return { groups: [], placeToGroup: {} }

  const screenPlaces = places.map((place) => ({
    ...place,
    ...projectToScreen(place, viewBox, svgSize),
  }))
  const parent = screenPlaces.map((_, index) => index)
  const find = (index) => {
    if (parent[index] !== index) parent[index] = find(parent[index])
    return parent[index]
  }
  const union = (a, b) => {
    const rootA = find(a)
    const rootB = find(b)
    if (rootA !== rootB) parent[rootB] = rootA
  }

  for (let i = 0; i < screenPlaces.length; i += 1) {
    for (let j = i + 1; j < screenPlaces.length; j += 1) {
      if (distance(screenPlaces[i], screenPlaces[j]) < threshold) union(i, j)
    }
  }

  const grouped = new Map()
  screenPlaces.forEach((place, index) => {
    const root = find(index)
    if (!grouped.has(root)) grouped.set(root, [])
    grouped.get(root).push(place)
  })

  const groups = Array.from(grouped.values())
    .filter((groupPlaces) => groupPlaces.length > 1)
    .map((groupPlaces) => {
      const sortedPlaces = [...groupPlaces].sort((a, b) => b.speciesCount - a.speciesCount)
      return {
        id: sortedPlaces.map((place) => place.id).sort().join('|'),
        places: sortedPlaces,
        x: groupPlaces.reduce((sum, place) => sum + place.x, 0) / groupPlaces.length,
        y: groupPlaces.reduce((sum, place) => sum + place.y, 0) / groupPlaces.length,
        screenX: groupPlaces.reduce((sum, place) => sum + place.screenX, 0) / groupPlaces.length,
        screenY: groupPlaces.reduce((sum, place) => sum + place.screenY, 0) / groupPlaces.length,
      }
    })

  const placeToGroup = groups.reduce((acc, group) => {
    group.places.forEach((place) => {
      acc[place.id] = group
    })
    return acc
  }, {})

  return { groups, placeToGroup }
}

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
  const svgRef = useRef(null)
  const overlapPickerRef = useRef(null)
  const animationFrameRef = useRef(null)
  const currentViewBoxRef = useRef(BASE_VIEW_BOX)
  const annotTimerRef = useRef(null)
  const [boundary, setBoundary] = useState(null)
  const [spaceTypes, setSpaceTypes] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [isZoomed, setIsZoomed] = useState(false)
  const [isAnimating, setIsAnimating] = useState(false)
  const [svgSize, setSvgSize] = useState({ width: VB_W, height: VB_H })
  const [overlapPicker, setOverlapPicker] = useState(null)
  const [currentViewBox, setCurrentViewBox] = useState(BASE_VIEW_BOX)
  const [showAnnot, setShowAnnot] = useState(true)

  const animateViewBox = (toViewBox, duration = 650, onComplete) => {
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current)

    const fromViewBox = currentViewBoxRef.current
    const start = performance.now()
    setIsAnimating(true)

    const frame = (now) => {
      const progress = Math.min((now - start) / duration, 1)
      const eased = easeOutCubic(progress)
      const next = {
        x: lerp(fromViewBox.x, toViewBox.x, eased),
        y: lerp(fromViewBox.y, toViewBox.y, eased),
        width: lerp(fromViewBox.width, toViewBox.width, eased),
        height: lerp(fromViewBox.height, toViewBox.height, eased),
      }

      currentViewBoxRef.current = next
      setCurrentViewBox(next)

      if (progress < 1) {
        animationFrameRef.current = requestAnimationFrame(frame)
        return
      }

      currentViewBoxRef.current = toViewBox
      setCurrentViewBox(toViewBox)
      setIsAnimating(false)
      animationFrameRef.current = null
      onComplete?.()
    }

    animationFrameRef.current = requestAnimationFrame(frame)
  }

  useEffect(() => {
    if (!svgRef.current) return undefined

    const updateSize = () => {
      const rect = svgRef.current.getBoundingClientRect()
      if (rect.width > 0 && rect.height > 0) {
        setSvgSize({ width: rect.width, height: rect.height })
      }
    }

    updateSize()
    const observer = new ResizeObserver(updateSize)
    observer.observe(svgRef.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    currentViewBoxRef.current = currentViewBox
  }, [currentViewBox])

  useEffect(
    () => () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current)
      if (annotTimerRef.current) clearTimeout(annotTimerRef.current)
    },
    []
  )

  useEffect(() => {
    if (!overlapPicker) return undefined

    const closeOnOutsideClick = (event) => {
      if (overlapPickerRef.current?.contains(event.target)) return
      if (event.target.closest?.('.map-overlap-badge')) return
      setOverlapPicker(null)
    }

    document.addEventListener('pointerdown', closeOnOutsideClick)
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick)
  }, [overlapPicker])

  useEffect(() => {
    if (isBirdPage && state?.selectedPlaceId) setIsZoomed(true)
    else if (!isBirdPage && state?.selectedLocation) setIsZoomed(true)
    else setIsZoomed(false)
  }, [isBirdPage, state?.selectedLocation, state?.selectedPlaceId])

  useEffect(() => {
    let cancelled = false

    Promise.all([
      fetch(publicDataUrl('hangzhou_boundary.geojson')).then((res) => {
        if (!res.ok) throw new Error(`Boundary fetch failed: ${res.status}`)
        return res.json()
      }),
      fetch(publicDataUrl('hangzhou_space_types.geojson')).then((res) => {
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
  const shouldZoom = Boolean(isZoomed || isAnimating || selectedPoint)
  const currentViewBoxValue = `${currentViewBox.x} ${currentViewBox.y} ${currentViewBox.width} ${currentViewBox.height}`
  const viewBoxMetrics = currentViewBox
  const overlapData = useMemo(
    () => buildOverlapGroups(mapData.places, viewBoxMetrics, svgSize),
    [mapData.places, svgSize, viewBoxMetrics.x, viewBoxMetrics.y, viewBoxMetrics.width, viewBoxMetrics.height]
  )
  const markerPlaces = useMemo(
    () =>
      mapData.places.map((place) => ({
        ...place,
        ...projectToScreen(place, viewBoxMetrics, svgSize),
        markerSize: Math.round(
          isBirdPage
            ? getMarkerSize(place.speciesCount, minPlaceSpecies, maxPlaceSpecies)
            : getMarkerSize(place.recordCount, minPlaceRecord, maxPlaceRecord)
        ),
      })),
    [isBirdPage, mapData.places, svgSize, viewBoxMetrics.x, viewBoxMetrics.y, viewBoxMetrics.width, viewBoxMetrics.height]
  )
  const activeMarker = activePlace ? markerPlaces.find((place) => place.id === activePlace.id) : null
  const cardPlacement = activeMarker?.screenX > svgSize.width * 0.62 ? 'left-bottom' : 'right-bottom'
  const activeMonths = activePoint ? parseBestMonths(activePoint.bestMonths) : []
  const activeBirdNames = activePoint ? getRepresentativeBirdNames(activePoint) : []
  const legendMetric = isBirdPage ? '物种数' : '观测记录数'
  const legendNote = isBirdPage ? '气泡越大，地点记录到的鸟种越多' : '气泡越大，公开观测记录越多'

  useEffect(() => {
    if (!selectedPoint) {
      if (currentViewBoxRef.current.width !== VB_W || currentViewBoxRef.current.height !== VB_H) {
        setShowAnnot(false)
        animateViewBox(BASE_VIEW_BOX, 650, () => {
          setIsZoomed(false)
          setShowAnnot(true)
        })
      }
      return undefined
    }

    setIsZoomed(true)
    setShowAnnot(false)
    if (annotTimerRef.current) clearTimeout(annotTimerRef.current)
    annotTimerRef.current = setTimeout(() => setShowAnnot(true), 160)
    animateViewBox(getFocusedViewBox(selectedPoint), 650)

    return () => {
      if (annotTimerRef.current) clearTimeout(annotTimerRef.current)
    }
  }, [selectedPoint?.id, selectedPoint?.x, selectedPoint?.y])

  const resetMapView = () => {
    setOverlapPicker(null)
    setShowAnnot(false)
    animateViewBox(BASE_VIEW_BOX, 650, () => {
      setIsZoomed(false)
      setShowAnnot(true)
      if (isBirdPage) {
        actions?.select('PlaceId', null)
        actions?.select('BirdGroup', null)
      } else {
        actions?.select('Location', null)
      }
    })
  }

  const openOverlapPicker = (group) => {
    actions?.hover('Location', null)
    setOverlapPicker({
      id: group.id,
      places: group.places.map((place) => place.id),
    })
  }

  const selectPlace = (placeId) => {
    setOverlapPicker(null)
    actions?.select(isBirdPage ? 'PlaceId' : 'Location', placeId)
  }

  const handlePlaceClick = (event, place) => {
    event.stopPropagation()
    selectPlace(place.id)
  }

  const handlePlaceKeyDown = (event, place) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    selectPlace(place.id)
  }

  const pickerPlaces = overlapPicker
    ? overlapPicker.places.map((placeId) => markerPlaces.find((place) => place.id === placeId)).filter(Boolean)
    : []

  return (
    <div className={`bird-map ${entered ? 'is-entered' : ''} ${shouldZoom ? 'is-zoomed' : ''}`}>
      <div className="bird-map__canvas" onClick={() => setOverlapPicker(null)}>
        {shouldZoom && (
          <button className="map-reset" type="button" onClick={resetMapView}>
            {isBirdPage ? '返回全杭州' : '返回全图'}
          </button>
        )}

        <svg
          ref={svgRef}
          className="bird-map__svg"
          viewBox={currentViewBoxValue}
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
                    onClick={(event) => handlePlaceClick(event, place)}
                    role="button"
                    tabIndex="0"
                    aria-label={`${place.name}, ${place.recordCount} records, ${place.speciesCount} species`}
                    onKeyDown={(event) => handlePlaceKeyDown(event, place)}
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

            <g className="map-overlap-layer">
              {overlapData.groups.map((group) => (
                <g
                  key={group.id}
                  className={`map-overlap-badge ${overlapPicker?.id === group.id ? 'is-open' : ''}`}
                  transform={`translate(${group.x + 18},${group.y - 18})`}
                  role="button"
                  tabIndex="0"
                  aria-label={`附近地点 ${group.places.length} 个`}
                  onClick={(event) => {
                    event.stopPropagation()
                    openOverlapPicker(group)
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      openOverlapPicker(group)
                    }
                  }}
                >
                  <circle r="11" />
                  <text textAnchor="middle" y="4">
                    {group.places.length}
                  </text>
                </g>
              ))}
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

        <div className="marker-overlay-layer" aria-hidden={false}>
          {overlapData.groups.map((group) => (
            <button
              key={group.id}
              className={`map-overlap-badge ${overlapPicker?.id === group.id ? 'is-open' : ''}`}
              type="button"
              aria-label={`附近地点 ${group.places.length} 个`}
              style={{
                left: `${group.screenX}px`,
                top: `${group.screenY}px`,
              }}
              onClick={(event) => {
                event.stopPropagation()
                openOverlapPicker(group)
              }}
            >
              {group.places.length}
            </button>
          ))}

          {markerPlaces.map((place, index) => {
            const { dimmed, highlighted, isSelected, isFocus } = place.visualState
            return (
              <button
                key={place.id}
                className={`map-place ${dimmed ? 'is-dimmed' : ''} ${
                  highlighted || isFocus ? 'is-hi' : ''
                } ${isSelected ? 'is-selected' : ''}`}
                type="button"
                style={{
                  '--place-color': place.color,
                  '--marker-size': `${place.markerSize}px`,
                  animationDelay: `${index * 45}ms`,
                  left: `${place.screenX}px`,
                  top: `${place.screenY}px`,
                }}
                onMouseEnter={() => actions?.hover('Location', place.id)}
                onMouseLeave={() => actions?.hover('Location', null)}
                onClick={(event) => handlePlaceClick(event, place)}
                onKeyDown={(event) => handlePlaceKeyDown(event, place)}
                aria-label={`${place.name}, ${place.recordCount} records, ${place.speciesCount} species`}
              >
                <span className="map-place__halo" aria-hidden="true" />
                <svg className="map-place__pin" viewBox="-1.4 -3.9 2.8 4.1" aria-hidden="true">
                  <path
                    className="map-place__pin-body"
                    d="M0 0 C-0.85 -0.88 -1.22 -1.52 -1.22 -2.18 C-1.22 -3.02 -0.68 -3.64 0 -3.64 C0.68 -3.64 1.22 -3.02 1.22 -2.18 C1.22 -1.52 0.85 -0.88 0 0 Z"
                  />
                  <circle className="map-place__pin-hole" cx="0" cy="-2.25" r="0.36" />
                </svg>
              </button>
            )
          })}

          {markerPlaces.map((place) => {
            const { highlighted, isFocus } = place.visualState
            if (!highlighted && !isFocus) return null
            return (
              <div
                key={`label-${place.id}`}
                className="map-place__label"
                style={{
                  left: `${place.screenX}px`,
                  top: `${place.screenY - place.markerSize - 6}px`,
                }}
              >
                {place.name}
              </div>
            )
          })}
        </div>

        {pickerPlaces.length > 1 && (
          <aside ref={overlapPickerRef} className="map-overlap-picker" onClick={(event) => event.stopPropagation()}>
            <div className="map-overlap-picker__head">
              <div className="map-overlap-picker__title">附近地点</div>
              <button
                className="map-overlap-picker__close"
                type="button"
                aria-label="关闭附近地点列表"
                onClick={() => setOverlapPicker(null)}
              >
                ×
              </button>
            </div>
            <div className="map-overlap-picker__list">
              {pickerPlaces.map((place) => {
                const isSelected = selectedId === place.id
                return (
                  <button
                    key={place.id}
                    className={`map-overlap-picker__item ${isSelected ? 'is-selected' : ''}`}
                    type="button"
                    onClick={() => selectPlace(place.id)}
                  >
                    <span className="map-overlap-picker__name">{place.name}</span>
                    <span className="map-overlap-picker__type">{place.typeLabel}</span>
                    <span className="map-overlap-picker__stats">
                      {formatNumber(place.recordCount)} 记录 · {place.speciesCount} 物种
                    </span>
                  </button>
                )
              })}
            </div>
          </aside>
        )}

        {activePoint && (
          <aside
            className={`map-annot map-annot--${cardPlacement} ${
              selectedPlace && !showAnnot ? 'is-entering' : 'is-visible'
            }`}
            onClick={(event) => event.stopPropagation()}
          >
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
