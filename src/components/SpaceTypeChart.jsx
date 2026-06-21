import { useEffect, useRef, useState } from 'react'
import './SpaceTypeChart.css'
import Tooltip from './Tooltip'
import {
  SPACE_TYPES,
  spaceTypeSummary,
  mapBubbles,
  RARITY_COLORS,
  RARITY_LABELS,
} from '../data/realData'
import { formatNumber } from '../utils/scales'

const _sortedSummary = [...spaceTypeSummary].sort((a, b) => b.record_count - a.record_count)
const maxRecord = Math.max(..._sortedSummary.map((d) => d.record_count))
const maxSpecies = Math.max(..._sortedSummary.map((d) => d.species_count))

export default function SpaceTypeChart({ state, actions }) {
  const [entered, setEntered] = useState(false)
  const [tip, setTip] = useState({ visible: false, x: 0, y: 0, d: null })
  const [showStandards, setShowStandards] = useState(false)
  const standardCardRef = useRef(null)
  const standardTriggerRef = useRef(null)

  useEffect(() => {
    const t = setTimeout(() => setEntered(true), 80)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    if (!showStandards) return undefined

    const closeOnOutsideClick = (event) => {
      if (standardCardRef.current?.contains(event.target)) return
      if (standardTriggerRef.current?.contains(event.target)) return
      setShowStandards(false)
    }

    document.addEventListener('pointerdown', closeOnOutsideClick)
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick)
  }, [showStandards])

  const active = state.selectedSpaceType
  const hovered = state.hoveredSpaceType

  const repLocsFor = (type) =>
    mapBubbles
      .filter((b) => b.dominant_space_type === type)
      .map((b) => b.location_name)
      .slice(0, 3)

  return (
    <section className="space-chart" onMouseMove={(e) => setTip((t) => (t.visible ? { ...t, x: e.clientX, y: e.clientY } : t))}>
      <div className="ig-head">
        <div className="section-title-deco">
          <h3 className="ig-head__title">空间类型比较</h3>
          <span aria-hidden="true">Space Type Comparison</span>
        </div>
        <div className="space-chart__head-actions">
          <button
            ref={standardTriggerRef}
            className="bird-comp__standard-trigger"
            type="button"
            aria-expanded={showStandards}
            onClick={() => setShowStandards((open) => !open)}
          >
            <span className="bird-comp__standard-icon" aria-hidden="true">?</span>
            <span>分类标准是什么</span>
          </button>
        <div className="ig-legend">
          <span><i className="sw" style={{ background: 'var(--chart-record)' }} />记录数</span>
          <span className="ig-legend__rarity">
            物种数
            {RARITY_COLORS.map((c, i) => (
              <i key={i} className="sw" style={{ background: c }} title={RARITY_LABELS[i + 1]} />
            ))}
          </span>
        </div>
        </div>
      </div>
      {showStandards && (
        <div className="bird-comp__popover-layer space-chart__popover-layer">
          <aside
            ref={standardCardRef}
            className="bird-standard-card"
            role="dialog"
            aria-label="空间类型分类标准说明"
          >
            <button
              className="bird-standard-card__close"
              type="button"
              aria-label="关闭分类标准说明"
              onClick={() => setShowStandards(false)}
            >
              ×
            </button>
            <div className="bird-standard-card__intro">
              <h4>分类标准是什么</h4>
              <p>
                本模块将杭州观鸟地点按 ESA WorldCover 2021 卫星遥感土地覆盖数据分为林地、草地、农田、建成区、裸地/稀疏植被、水体六类空间类型，
                比较不同空间类型下的观鸟记录数与物种丰富度。
              </p>
            </div>
            <div className="bird-standard-card__note">
              <h5>数据说明</h5>
              <p>数据根据观鸟记录获得，表达观鸟者的观测活跃度与物种丰富度，不代表严谨的鸟类分布与数量。</p>
            </div>
            <div className="bird-standard-index" aria-label="空间类型与说明">
              {spaceTypeSummary.map((d) => {
                const st = SPACE_TYPES[d.space_type]
                return (
                  <div className="bird-standard-index__row" key={d.space_type}>
                    <span
                      className="bird-standard-index__group"
                      style={{ '--group-color': st?.color || '#7EA94E', '--group-bg': st?.bg || '#F1F7E7' }}
                    >
                      {d.label}
                    </span>
                  </div>
                )
              })}
            </div>
          </aside>
        </div>
      )}
      <div className="ig-axis-note"><span>← 记录数</span><span>物种数 →</span></div>

      <div className="space-rows">
        {_sortedSummary.map((d) => {
          const isActive = active === d.space_type
          const isHover = hovered === d.space_type
          const dim = (active && !isActive) || (hovered && !isHover && !isActive)
          const leftW = (d.record_count / maxRecord) * 100
          const rightW = (d.species_count / maxSpecies) * 100
          const rarities = [d.rarity_1_count, d.rarity_2_count, d.rarity_3_count, d.rarity_4_count, d.rarity_5_count]
          const rTotal = rarities.reduce((a, b) => a + b, 0) || 1
          return (
            <div
              key={d.space_type}
              className={`space-row ${isActive ? 'is-active' : ''} ${dim ? 'is-dim' : ''}`}
              onMouseEnter={(e) => {
                actions.hover('SpaceType', d.space_type)
                setTip({ visible: true, x: e.clientX, y: e.clientY, d })
              }}
              onMouseLeave={() => {
                actions.hover('SpaceType', null)
                setTip((t) => ({ ...t, visible: false }))
              }}
              onClick={() => actions.select('SpaceType', isActive ? null : d.space_type)}
            >
              <div className="space-row__side left">
                <span className="space-row__val num">{formatNumber(d.record_count)}</span>
                <div className="bar-track left">
                  <div className="bar record" style={{ width: entered ? `${leftW}%` : '0%' }} />
                </div>
              </div>
              <div className="space-row__label">{d.label}</div>
              <div className="space-row__side right">
                <div className="bar-track right">
                  <div className="bar species" style={{ width: entered ? `${rightW}%` : '0%' }}>
                    {rarities.map((rc, i) => (
                      <span key={i} style={{ width: `${(rc / rTotal) * 100}%`, background: RARITY_COLORS[i] }} />
                    ))}
                  </div>
                </div>
                <span className="space-row__val num">{d.species_count}</span>
              </div>
            </div>
          )
        })}
      </div>

      <Tooltip visible={tip.visible} x={tip.x} y={tip.y}>
        {tip.d && (
          <>
            <div className="bw-tooltip__title">{tip.d.label}</div>
            <div className="bw-tooltip__row"><span>记录数</span><strong>{formatNumber(tip.d.record_count)}</strong></div>
            <div className="bw-tooltip__row"><span>物种数</span><strong>{tip.d.species_count}</strong></div>
            <div className="bw-tooltip__row"><span>代表地点</span><strong>{repLocsFor(tip.d.space_type).join('、') || '—'}</strong></div>
          </>
        )}
      </Tooltip>
    </section>
  )
}
