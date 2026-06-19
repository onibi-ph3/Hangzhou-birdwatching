import { useEffect, useMemo, useRef, useState } from 'react'
import './CommonBirdMatrix.css'
import Tooltip from './Tooltip'
import { locationById } from '../data/mockData'
import { commonBirdCards } from '../data/commonBirds'
import { formatNumber } from '../utils/scales'

const parseCommonMonths = (value) => {
  if (Array.isArray(value)) return value.filter((month) => month >= 1 && month <= 12)
  if (!value) return []

  return String(value)
    .replace(/月/g, '')
    .split(/[·\-、,，\s]+/)
    .map((month) => Number(month))
    .filter((month) => month >= 1 && month <= 12)
}

function MiniMonthBar({ months }) {
  const parsedMonths = parseCommonMonths(months)
  const activeMonths = new Set(parsedMonths)

  return (
    <div className="bird-tooltip-monthbar-wrap" aria-label={`常见月份：${parsedMonths.join('、')}月`}>
      <div className="bird-tooltip-monthbar">
        {Array.from({ length: 12 }, (_, index) => {
          const month = index + 1
          return (
            <span
              key={month}
              className={`bird-tooltip-month ${activeMonths.has(month) ? 'is-active' : ''}`}
              title={`${month}月`}
            />
          )
        })}
      </div>
      <div className="bird-tooltip-monthbar-labels" aria-hidden="true">
        {Array.from({ length: 12 }, (_, index) => {
          const month = index + 1
          return <span key={month}>{[1, 6, 12].includes(month) ? month : ''}</span>
        })}
      </div>
    </div>
  )
}

export default function CommonBirdMatrix({ state, actions, active = true }) {
  const [hoveredBirdId, setHoveredBirdId] = useState(null)
  const [pinnedBirdId, setPinnedBirdId] = useState(null)
  const [tipPos, setTipPos] = useState({ x: 0, y: 0 })
  const cardRefs = useRef({})
  const matrixColumns = 5
  const samplePlaceId = state.selectedPlaceId || null
  const selectedBirdGroup = state.selectedBirdGroup || null
  const visibleBirds = useMemo(
    () =>
      commonBirdCards
        .filter((bird) => !samplePlaceId || bird.places.includes(samplePlaceId))
        .filter((bird) => !selectedBirdGroup || bird.bird_type === selectedBirdGroup)
        .sort((a, b) => b.record_count - a.record_count)
        .slice(0, 20),
    [samplePlaceId, selectedBirdGroup]
  )
  const emptySlots = (matrixColumns - (visibleBirds.length % matrixColumns)) % matrixColumns
  const activeBirdId = pinnedBirdId || hoveredBirdId
  const activeBird = visibleBirds.find((bird) => bird.species_id === activeBirdId)
  const sampleName = samplePlaceId ? locationById[samplePlaceId]?.location_name : '全杭州'

  const setTipFromElement = (element) => {
    if (!element) return
    const rect = element.getBoundingClientRect()
    setTipPos({ x: rect.right, y: rect.top })
  }

  useEffect(() => {
    if (active) return
    setPinnedBirdId(null)
    setHoveredBirdId(null)
    setTipPos({ x: 0, y: 0 })
    actions.hover('Species', null)
    actions.select('Species', null)
  }, [active, actions])

  useEffect(() => {
    if (!pinnedBirdId) return
    if (visibleBirds.some((bird) => bird.species_id === pinnedBirdId)) return
    setPinnedBirdId(null)
    setHoveredBirdId(null)
    actions.select('Species', null)
  }, [actions, pinnedBirdId, visibleBirds])

  useEffect(() => {
    if (state.selectedSpecies === pinnedBirdId) return

    if (!state.selectedSpecies) {
      setPinnedBirdId(null)
      setHoveredBirdId(null)
      setTipPos({ x: 0, y: 0 })
      return
    }

    const nextBird = visibleBirds.find((bird) => bird.species_id === state.selectedSpecies)
    if (!nextBird) return

    setHoveredBirdId(null)
    setPinnedBirdId(state.selectedSpecies)
    requestAnimationFrame(() => setTipFromElement(cardRefs.current[state.selectedSpecies]))
  }, [state.selectedSpecies, pinnedBirdId, visibleBirds])

  const enter = (bird, event) => {
    if (pinnedBirdId) return
    setHoveredBirdId(bird.species_id)
    actions.hover('Species', bird.species_id)
    setTipPos({ x: event.clientX, y: event.clientY })
  }

  const move = (event) => {
    if (!pinnedBirdId && hoveredBirdId) setTipPos({ x: event.clientX, y: event.clientY })
  }

  const leave = () => {
    if (pinnedBirdId) return
    setHoveredBirdId(null)
    actions.hover('Species', null)
  }

  const click = (bird, event) => {
    const nextPinnedId = pinnedBirdId === bird.species_id ? null : bird.species_id
    setTipFromElement(event.currentTarget)
    setHoveredBirdId(null)
    setPinnedBirdId(nextPinnedId)
    actions.select('Species', nextPinnedId)

    if (!nextPinnedId) actions.hover('Species', null)
  }

  const handleMatrixScroll = () => {
    if (!pinnedBirdId) return
    requestAnimationFrame(() => setTipFromElement(cardRefs.current[pinnedBirdId]))
  }

  return (
    <section className="bird-matrix" onMouseMove={move}>
      <div className="ig-head">
        <div className="section-title-deco">
          <h3 className="ig-head__title">常见鸟类矩阵</h3>
          <span aria-hidden="true">Common Birds</span>
        </div>
        <span className="bird-matrix__hint">
          {sampleName} · {selectedBirdGroup ? '已按类群筛选' : '代表鸟'}
        </span>
      </div>

      <div className="bird-matrix-scroll-wrap">
        <div className="bird-matrix-scroll" onScroll={handleMatrixScroll}>
          <div className="matrix-grid">
            {visibleBirds.map((bird, index) => {
              const selected = pinnedBirdId === bird.species_id
              const hovered = hoveredBirdId === bird.species_id || state.hoveredSpecies === bird.species_id
              const focus = selected || hovered
              return (
                <button
                  key={bird.species_id}
                  ref={(node) => {
                    if (node) cardRefs.current[bird.species_id] = node
                    else delete cardRefs.current[bird.species_id]
                  }}
                  className={`matrix-cell bird-card ${focus ? 'is-focus' : ''} ${
                    selected ? 'is-selected selected' : ''
                  }`}
                  onMouseEnter={(event) => enter(bird, event)}
                  onMouseLeave={leave}
                  onClick={(event) => click(bird, event)}
                >
                  <span className="matrix-cell__index bird-card-index">{String(index + 1).padStart(2, '0')}</span>
                  {bird.image ? (
                    <img className="matrix-cell__photo" src={bird.image} alt={bird.chinese_name} />
                  ) : (
                    <span className="matrix-cell__icon">{bird.icon}</span>
                  )}
                  <span className="matrix-cell__name">{bird.chinese_name}</span>
                </button>
              )
            })}
            {visibleBirds.length === 0 && (
              <div className="matrix-empty-note">当前样本下暂无该类群代表鸟</div>
            )}
            {Array.from({ length: emptySlots }).map((_, index) => (
              <div key={`matrix-empty-${index}`} className="matrix-cell matrix-cell--empty" aria-hidden="true" />
            ))}
          </div>
        </div>
      </div>

      <Tooltip visible={Boolean(activeBird)} x={tipPos.x} y={tipPos.y}>
        {activeBird && (
          <>
            <div className="bw-tooltip__meta">
              <div className="bw-tooltip__type">{activeBird.group}</div>
            </div>
            <div className="bw-tooltip__header">
              <div className="bw-tooltip__title">{activeBird.chinese_name}</div>
              <div className="bw-tooltip__sci">{activeBird.scientific_name}</div>
            </div>
            <div className="bw-tooltip__row">
              <span>分类目</span>
              <strong>{activeBird.order}</strong>
            </div>
            <div className="bw-tooltip__row">
              <span>常见地点</span>
              <strong>{activeBird.places.map((id) => locationById[id]?.location_name).filter(Boolean).join('、')}</strong>
            </div>
            <div className="bw-tooltip__row">
              <span>常见月份</span>
              <strong>
                <MiniMonthBar months={activeBird.best_months} />
              </strong>
            </div>
            <div className="bw-tooltip__row">
              <span>记录数</span>
              <strong>{formatNumber(activeBird.record_count)}</strong>
            </div>
          </>
        )}
      </Tooltip>
    </section>
  )
}
