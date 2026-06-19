import './RecommendedPlaces.css'
import { recommendedPlaces, PLACE_TYPE_COLORS } from '../data/recommendedPlaces'
import { getRecommended } from '../utils/filters'
import { formatNumber, linearScale } from '../utils/scales'

const top = getRecommended(
  recommendedPlaces.map((place) => ({
    ...place.raw,
    place,
  })),
  6
).map((item) => item.place)

const maxRec = Math.max(...top.map((place) => place.recordCount))
const barScale = linearScale([0, maxRec], [0, 100])

export default function RecommendedPlaces({ state, actions }) {
  return (
    <section className="rec-places">
      <div className="ig-head">
        <div className="section-title-deco">
          <h3 className="ig-head__title">推荐观鸟地点</h3>
          <span aria-hidden="true">Recommended Spots</span>
        </div>
        <span className="rec-places__hint">点击定位地图</span>
      </div>

      <ol className="rec-rows">
        {top.map((place, index) => {
          const active = state.selectedLocation === place.id
          const focus = active || state.hoveredLocation === place.id
          return (
            <li
              key={place.id}
              className={`rec-row ${focus ? 'is-focus' : ''}`}
              onMouseEnter={() => actions.hover('Location', place.id)}
              onMouseLeave={() => actions.hover('Location', null)}
              onClick={() => actions.select('Location', active ? null : place.id)}
            >
              <span className="rec-row__rank num">{String(index + 1).padStart(2, '0')}</span>
              <span
                className="rec-row__dot"
                style={{ '--place-color': PLACE_TYPE_COLORS[place.type] }}
                aria-hidden
              />
              <span className="rec-row__name">{place.name}</span>
              <span className="rec-row__type">{place.typeLabel}</span>
              <span className="rec-row__bar">
                <span className="rec-row__bar-fill" style={{ width: `${barScale(place.recordCount)}%` }} />
              </span>
              <span className="rec-row__rec num">{formatNumber(place.recordCount)}</span>
              <span className="rec-row__sp num">{place.speciesCount}种</span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
