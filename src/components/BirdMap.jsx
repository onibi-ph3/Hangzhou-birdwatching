import { useMemo, useState } from 'react'
import './BirdMap.css'
import Tooltip from './Tooltip'
import {
  mapBubbles,
  rawObservationPoints,
  speciesById,
  SPACE_TYPES,
} from '../data/mockData'
import { sqrtScale, colorScale, extent, formatNumber } from '../utils/scales'
import { getLocationState } from '../utils/filters'

const VB_W = 1000
const VB_H = 780

export default function BirdMap({ state, actions, entered }) {
  const [tip, setTip] = useState({ visible: false, x: 0, y: 0, loc: null })

  const sizeScale = useMemo(() => {
    const dom = extent(mapBubbles, (d) => d.record_count)
    return sqrtScale(dom, [13, 46])
  }, [])
  const fillScale = useMemo(() => {
    const dom = extent(mapBubbles, (d) => d.species_count)
    return colorScale(dom, ['#B8E0DC', '#2C7DA0'])
  }, [])

  const selected = state.selectedLocation
    ? mapBubbles.find((b) => b.location_id === state.selectedLocation)
    : null

  const onEnter = (loc, e) => {
    actions.hover('Location', loc.location_id)
    setTip({ visible: true, x: e.clientX, y: e.clientY, loc })
  }
  const onMove = (e) => setTip((t) => (t.visible ? { ...t, x: e.clientX, y: e.clientY } : t))
  const onLeave = () => {
    actions.hover('Location', null)
    setTip((t) => ({ ...t, visible: false }))
  }

  return (
    <div className={`bird-map ${entered ? 'is-entered' : ''}`} onMouseMove={onMove}>
      <svg
        className="bird-map__svg"
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="杭州鸟类观测地图"
      >
        <rect x="0" y="0" width={VB_W} height={VB_H} fill="transparent" onClick={() => actions.select('Location', null)} />

        <MapBackdrop />

        {/* 原始观测点背景 */}
        <g className="raw-points" pointerEvents="none">
          {rawObservationPoints.map((p, i) => (
            <circle
              key={i}
              cx={(p.x / 100) * VB_W}
              cy={(p.y / 100) * VB_H}
              r={1.6}
              fill="#3A423D"
              opacity={0.28}
              className="raw-dot"
              style={{ animationDelay: `${0.2 + (i % 30) * 0.012}s` }}
            />
          ))}
        </g>

        {/* 聚合气泡 */}
        {mapBubbles.map((loc, i) => {
          const { dimmed, highlighted, isFocus } = getLocationState(loc, state, speciesById)
          const r = sizeScale(loc.record_count)
          const cx = (loc.x / 100) * VB_W
          const cy = (loc.y / 100) * VB_H
          const showLabel = loc.is_recommended || isFocus
          return (
            <g
              key={loc.location_id}
              className={`bubble ${dimmed ? 'is-dimmed' : ''} ${highlighted ? 'is-hi' : ''}`}
              transform={`translate(${cx},${cy})`}
              style={{ animationDelay: `${0.5 + i * 0.07}s` }}
              onMouseEnter={(e) => onEnter(loc, e)}
              onMouseLeave={onLeave}
              onClick={(e) => {
                e.stopPropagation()
                actions.select('Location', state.selectedLocation === loc.location_id ? null : loc.location_id)
              }}
            >
              {loc.is_recommended && (
                <circle className="bubble__rec" r={r + 5} fill="none" stroke="#D9963E" strokeWidth="1.6" />
              )}
              <circle
                className="bubble__core"
                r={isFocus ? r * 1.16 : r}
                fill={fillScale(loc.species_count)}
                fillOpacity={0.82}
                stroke="#fff"
                strokeWidth="1.4"
              />
              {showLabel && (
                <text className="bubble__label" y={-r - 8} textAnchor="middle">
                  {loc.location_name}
                </text>
              )}
            </g>
          )
        })}
      </svg>

      <MapLegend />

      {/* 选中地点的轻量注释浮层 */}
      {selected && (
        <LocationAnnotation loc={selected} onClose={() => actions.select('Location', null)} />
      )}

      <Tooltip visible={tip.visible} x={tip.x} y={tip.y}>
        {tip.loc && (
          <>
            <div className="bw-tooltip__title">{tip.loc.location_name}</div>
            <div className="bw-tooltip__row"><span>记录数</span><strong>{formatNumber(tip.loc.record_count)}</strong></div>
            <div className="bw-tooltip__row"><span>物种数</span><strong>{tip.loc.species_count}</strong></div>
            <div className="bw-tooltip__row"><span>主要空间</span><strong>{SPACE_TYPES[tip.loc.dominant_space_type].label}</strong></div>
            <div className="bw-tooltip__row"><span>推荐月份</span><strong>{tip.loc.best_months.join('·')} 月</strong></div>
            <div className="bw-tooltip__row">
              <span>代表鸟</span>
              <strong>{tip.loc.representative_species.slice(0, 3).map((id) => speciesById[id]?.chinese_name).join('、')}</strong>
            </div>
          </>
        )}
      </Tooltip>
    </div>
  )
}

function LocationAnnotation({ loc, onClose }) {
  const reps = loc.representative_species.slice(0, 3).map((id) => speciesById[id]?.chinese_name).filter(Boolean)
  // 右上/左上自动避让：靠右的点把卡片放左侧
  const onRight = loc.x > 58
  return (
    <div
      className="map-annot"
      style={{
        left: `${loc.x}%`,
        top: `${loc.y}%`,
        transform: `translate(${onRight ? 'calc(-100% - 16px)' : '16px'}, -50%)`,
      }}
    >
      <button className="map-annot__close" onClick={onClose} aria-label="关闭">×</button>
      <div className="map-annot__name">{loc.location_name}</div>
      <div className="map-annot__tag">{SPACE_TYPES[loc.dominant_space_type].label}{loc.is_recommended ? ' · 推荐' : ''}</div>
      <div className="map-annot__stats">
        <span><b className="num">{formatNumber(loc.record_count)}</b>记录</span>
        <span><b className="num">{loc.species_count}</b>物种</span>
      </div>
      <div className="map-annot__row">推荐月份 · {loc.best_months.join(' · ')} 月</div>
      <div className="map-annot__row">代表鸟 · {reps.join('、')}</div>
    </div>
  )
}

function MapBackdrop() {
  return (
    <g className="map-backdrop" pointerEvents="none">
      <path
        d="M250,70 C360,40 520,52 640,90 C760,128 860,160 905,260 C940,338 905,430 870,520 C835,612 760,690 640,712 C520,734 380,720 290,672 C205,628 130,560 110,470 C92,386 120,300 150,220 C176,150 190,92 250,70 Z"
        fill="#FFFFFF"
        stroke="#D6D8D4"
        strokeWidth="1.4"
      />
      <path d="M300,520 C360,470 460,470 520,520 C560,560 540,640 470,660 C400,678 320,640 300,580 Z" fill="#DDEAD8" opacity="0.9" />
      <path d="M520,120 C600,100 680,130 700,200 C712,250 670,300 600,300 C540,300 500,250 500,190 C500,160 500,135 520,120 Z" fill="#DDEAD8" opacity="0.8" />
      <path d="M260,250 C320,230 380,260 380,320 C380,370 330,392 280,380 C236,370 220,310 240,278 Z" fill="#DDEAD8" opacity="0.75" />
      <ellipse cx="450" cy="410" rx="80" ry="64" fill="#BFDCEB" opacity="0.92" />
      <path d="M150,260 C210,250 250,290 240,340 C232,380 180,392 150,360 C126,335 122,288 150,260 Z" fill="#BFDCEB" opacity="0.7" />
      <path d="M560,570 C650,530 760,550 885,510 C845,570 765,648 665,680 C605,698 545,668 545,618 C545,596 548,580 560,570 Z" fill="#BFDCEB" opacity="0.82" />
      <path d="M420,175 C470,205 520,225 560,265" fill="none" stroke="#BFDCEB" strokeWidth="9" strokeLinecap="round" opacity="0.7" />
    </g>
  )
}

function MapLegend() {
  return (
    <div className="map-legend">
      <div className="map-legend__row">
        <span className="map-legend__dots"><i className="d s" /><i className="d m" /><i className="d l" /></span>
        <span>记录数（气泡大小）</span>
      </div>
      <div className="map-legend__row">
        <span className="map-legend__ramp" />
        <span>物种数（颜色）</span>
      </div>
      <div className="map-legend__row">
        <span className="map-legend__rec" />
        <span>推荐观鸟地点</span>
      </div>
      <div className="map-legend__row">
        <span className="map-legend__raw" />
        <span>原始观测记录</span>
      </div>
    </div>
  )
}
