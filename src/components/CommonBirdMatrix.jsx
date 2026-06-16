import { useState } from 'react'
import './CommonBirdMatrix.css'
import Tooltip from './Tooltip'
import {
  speciesCards,
  locationById,
  BIRD_TYPES,
  RARITY_LABELS,
} from '../data/mockData'
import { formatNumber } from '../utils/scales'

export default function CommonBirdMatrix({ state, actions }) {
  const [tip, setTip] = useState({ visible: false, x: 0, y: 0, s: null })

  const enter = (s, e) => {
    actions.hover('Species', s.species_id)
    setTip({ visible: true, x: e.clientX, y: e.clientY, s })
  }
  const move = (e) => setTip((t) => (t.visible ? { ...t, x: e.clientX, y: e.clientY } : t))
  const leave = () => {
    actions.hover('Species', null)
    setTip((t) => ({ ...t, visible: false }))
  }

  return (
    <section className="bird-matrix" onMouseMove={move}>
      <div className="ig-head">
        <h3 className="ig-head__title">常见鸟类矩阵</h3>
        <span className="bird-matrix__hint">hover 高亮地图 · click 选中</span>
      </div>

      <div className="matrix-grid">
        {speciesCards.map((s) => {
          const focus = state.selectedSpecies === s.species_id || state.hoveredSpecies === s.species_id
          const dimByType =
            (state.selectedBirdType || state.hoveredBirdType) &&
            s.bird_type !== (state.selectedBirdType || state.hoveredBirdType)
          return (
            <button
              key={s.species_id}
              className={`matrix-cell ${focus ? 'is-focus' : ''} ${dimByType ? 'is-dim' : ''}`}
              onMouseEnter={(e) => enter(s, e)}
              onMouseLeave={leave}
              onClick={() => actions.select('Species', state.selectedSpecies === s.species_id ? null : s.species_id)}
            >
              <span className="matrix-cell__icon">{s.icon}</span>
              <span className="matrix-cell__name">{s.chinese_name}</span>
              <span className="matrix-cell__type" style={{ color: BIRD_TYPES[s.bird_type]?.color }}>
                {BIRD_TYPES[s.bird_type]?.label}
              </span>
            </button>
          )
        })}
      </div>

      <Tooltip visible={tip.visible} x={tip.x} y={tip.y}>
        {tip.s && (
          <>
            <div className="bw-tooltip__title">{tip.s.icon} {tip.s.chinese_name}</div>
            <div className="bw-tooltip__sci">{tip.s.scientific_name}</div>
            <div className="bw-tooltip__row"><span>类型</span><strong>{BIRD_TYPES[tip.s.bird_type]?.label}</strong></div>
            <div className="bw-tooltip__row"><span>常见地点</span><strong>{tip.s.main_locations.map((id) => locationById[id]?.location_name).join('、')}</strong></div>
            <div className="bw-tooltip__row"><span>常见月份</span><strong>{tip.s.best_months.join('·')} 月</strong></div>
            <div className="bw-tooltip__row"><span>珍稀等级</span><strong>{tip.s.tag} · {RARITY_LABELS[tip.s.rarity_level]}</strong></div>
            <div className="bw-tooltip__row"><span>记录数</span><strong>{formatNumber(tip.s.record_count)}</strong></div>
          </>
        )}
      </Tooltip>
    </section>
  )
}
