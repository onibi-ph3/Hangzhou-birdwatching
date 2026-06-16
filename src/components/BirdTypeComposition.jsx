import './BirdTypeComposition.css'
import { birdTypeSummary, BIRD_TYPES, speciesById } from '../data/mockData'

const R = 62
const STROKE = 22
const C = 2 * Math.PI * R

export default function BirdTypeComposition({ state, actions }) {
  const active = state.selectedBirdType || state.hoveredBirdType
  const activeData = active ? birdTypeSummary.find((d) => d.bird_type === active) : null

  let acc = 0
  const arcs = birdTypeSummary.map((d) => {
    const len = (d.percentage / 100) * C
    const a = { ...d, dash: len, offset: acc }
    acc += len
    return a
  })

  const enter = (t) => actions.hover('BirdType', t)
  const leave = () => actions.hover('BirdType', null)
  const click = (t) => actions.select('BirdType', state.selectedBirdType === t ? null : t)

  return (
    <section className="bird-comp">
      <div className="ig-head">
        <h3 className="ig-head__title">鸟类功能群组成</h3>
        <span className="bird-comp__hint">hover / click 联动地图</span>
      </div>

      <div className="bird-comp__body">
        <svg viewBox="0 0 160 160" className="donut" role="img" aria-label="鸟类功能群组成">
          <g transform="translate(80,80) rotate(-90)">
            {arcs.map((a) => {
              const isActive = active === a.bird_type
              const dim = active && !isActive
              return (
                <circle
                  key={a.bird_type}
                  r={R}
                  fill="none"
                  stroke={BIRD_TYPES[a.bird_type].color}
                  strokeWidth={isActive ? STROKE + 5 : STROKE}
                  strokeDasharray={`${a.dash} ${C - a.dash}`}
                  strokeDashoffset={-a.offset}
                  opacity={dim ? 0.3 : 1}
                  style={{ transition: 'opacity .25s ease, stroke-width .25s ease', cursor: 'pointer' }}
                  onMouseEnter={() => enter(a.bird_type)}
                  onMouseLeave={leave}
                  onClick={() => click(a.bird_type)}
                />
              )
            })}
          </g>
          <text x="80" y="76" textAnchor="middle" className="donut__num num">{activeData ? `${activeData.percentage}%` : '7'}</text>
          <text x="80" y="92" textAnchor="middle" className="donut__lbl">{activeData ? activeData.label : '功能群'}</text>
        </svg>

        <ul className="bird-comp__legend">
          {birdTypeSummary.map((d) => {
            const isActive = active === d.bird_type
            const locked = state.selectedBirdType === d.bird_type
            return (
              <li
                key={d.bird_type}
                className={`bclg ${isActive ? 'is-active' : ''} ${locked ? 'is-locked' : ''}`}
                onMouseEnter={() => enter(d.bird_type)}
                onMouseLeave={leave}
                onClick={() => click(d.bird_type)}
              >
                <span className="bclg__sw" style={{ background: BIRD_TYPES[d.bird_type].color }} />
                <span className="bclg__name">{d.label}</span>
                <span className="bclg__bar"><span style={{ width: `${d.percentage * 2.2}%`, background: BIRD_TYPES[d.bird_type].color }} /></span>
                <span className="bclg__pct num">{d.percentage}%</span>
              </li>
            )
          })}
        </ul>
      </div>

      <p className="bird-comp__desc">
        {activeData ? (
          <>
            <strong>{activeData.label}：</strong>{activeData.description}
            {activeData.representative_species.length > 0 && (
              <span className="bird-comp__reps">
                {activeData.representative_species.map((id) => (
                  <button key={id} onClick={() => actions.select('Species', id)}>
                    {speciesById[id]?.icon} {speciesById[id]?.chinese_name}
                  </button>
                ))}
              </span>
            )}
          </>
        ) : (
          '不同功能群对应不同城市空间：涉禽、游禽偏好湿地水体，鸣禽与城市常见鸟广布绿地建成区。'
        )}
      </p>
    </section>
  )
}
