import './RecommendedPlaces.css'
import { mapBubbles, SPACE_TYPES } from '../data/mockData'
import { getRecommended } from '../utils/filters'
import { formatNumber, linearScale } from '../utils/scales'

const top = getRecommended(mapBubbles, 6)
const maxRec = Math.max(...top.map((d) => d.record_count))
const barScale = linearScale([0, maxRec], [0, 100])

export default function RecommendedPlaces({ state, actions }) {
  return (
    <section className="rec-places">
      <div className="ig-head">
        <h3 className="ig-head__title">推荐观鸟地点</h3>
        <span className="rec-places__hint">点击定位地图</span>
      </div>

      <ol className="rec-rows">
        {top.map((loc, i) => {
          const active = state.selectedLocation === loc.location_id
          const focus = active || state.hoveredLocation === loc.location_id
          return (
            <li
              key={loc.location_id}
              className={`rec-row ${focus ? 'is-focus' : ''}`}
              onMouseEnter={() => actions.hover('Location', loc.location_id)}
              onMouseLeave={() => actions.hover('Location', null)}
              onClick={() => actions.select('Location', active ? null : loc.location_id)}
            >
              <span className="rec-row__rank num">{String(i + 1).padStart(2, '0')}</span>
              <span className="rec-row__dot" aria-hidden />
              <span className="rec-row__name">{loc.location_name}</span>
              <span className="rec-row__type">{SPACE_TYPES[loc.dominant_space_type].label}</span>
              <span className="rec-row__bar">
                <span className="rec-row__bar-fill" style={{ width: `${barScale(loc.record_count)}%` }} />
              </span>
              <span className="rec-row__rec num">{formatNumber(loc.record_count)}</span>
              <span className="rec-row__sp num">{loc.species_count}种</span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
