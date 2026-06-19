import { useEffect, useRef, useState } from 'react'
import './BirdTypeComposition.css'
import {
  BIRD_TYPES,
  birdGroupCompositionByPlace,
  birdTypeSummary,
  locationById,
} from '../data/realData'
import { commonBirdCards } from '../data/commonBirds'
import locationSpecies from '../data/locationSpecies.json'

const R = 62
const STROKE = 22
const C = 2 * Math.PI * R
const GROUP_ORDER = ['songbird', 'wading', 'waterfowl', 'landbird', 'climbing', 'raptor']

const CLASSIFICATION_ROWS = [
  { birdType: 'waterfowl', label: '游禽', orders: ['雁形目', '䴙䴘目', '鹤形目'] },
  { birdType: 'landbird', label: '陆禽', orders: ['鸡形目', '鸽形目'] },
  { birdType: 'raptor', label: '猛禽', orders: ['鹰形目', '隼形目', '鸮形目'] },
  { birdType: 'wading', label: '涉禽', orders: ['鹈形目', '鹳形目', '鸻形目', '鹤形目'] },
  { birdType: 'climbing', label: '攀禽', orders: ['佛法僧目', '啄木鸟目', '鹃形目'] },
  { birdType: 'songbird', label: '鸣禽', orders: ['雀形目'] },
]

const GROUP_META = {
  songbird: {
    label: '鸣禽',
    description: '鸣禽多见于林地、公园、校园和城市绿地，是杭州日常观鸟中最容易形成稳定观察样本的类群。',
  },
  wading: {
    label: '涉禽',
    description: '涉禽偏好浅水、滩涂和湿地边缘，适合在西溪、钱塘江沿岸、湘湖等水岸空间观察。',
  },
  waterfowl: {
    label: '游禽',
    description: '游禽主要活动在湖泊、河道与湿地水面，冬季和迁徙季更容易形成集中记录。',
  },
  landbird: {
    label: '陆禽',
    description: '陆禽常在地面或低矮植被活动，适合结合校园、公园和林缘空间观察。',
  },
  climbing: {
    label: '攀禽',
    description: '攀禽依附树木、水岸或林缘结构活动，通常需要在植物园、林地和湿地边缘耐心寻找。',
  },
  raptor: {
    label: '猛禽',
    description: '猛禽记录较少，常出现在山地、开阔水岸或迁徙通道上空，是进阶观察对象。',
  },
}

const getCompositionRows = (placeId) => {
  const composition = birdGroupCompositionByPlace[placeId || 'all'] || birdGroupCompositionByPlace.all
  return GROUP_ORDER.map((birdType) => ({
    bird_type: birdType,
    label: GROUP_META[birdType]?.label || BIRD_TYPES[birdType]?.label || birdType,
    percentage: composition[birdType] || 0,
    description:
      GROUP_META[birdType]?.description ||
      birdTypeSummary.find((item) => item.bird_type === birdType)?.description ||
      '',
  }))
}

export default function BirdTypeComposition({ state, actions }) {
  const [hoveredGroup, setHoveredGroup] = useState(null)
  const [showStandards, setShowStandards] = useState(false)
  const standardCardRef = useRef(null)
  const standardTriggerRef = useRef(null)
  const samplePlaceId = state.selectedPlaceId || null
  const sampleName = samplePlaceId ? locationById[samplePlaceId]?.location_name : '全杭州'
  const rows = getCompositionRows(samplePlaceId)
  const active = hoveredGroup || state.selectedBirdGroup
  const activeData = active ? rows.find((item) => item.bird_type === active) : null
  const defaultMajor = rows.reduce((best, item) => (item.percentage > best.percentage ? item : best), rows[0])
  const descData = activeData || defaultMajor
  const chipBirds = commonBirdCards
    .filter((bird) => {
      const typeFilter = active ? bird.bird_type === active : bird.bird_type === descData.bird_type
      const locFilter = !samplePlaceId || (locationSpecies[samplePlaceId] || []).includes(bird.chinese_name)
      return typeFilter && locFilter
    })
    .sort((a, b) => b.record_count - a.record_count)
    .slice(0, 4)

  let acc = 0
  const arcs = rows.map((item) => {
    const len = (item.percentage / 100) * C
    const arc = { ...item, dash: len, offset: acc }
    acc += len
    return arc
  })

  const clickGroup = (birdType) => {
    actions.select('BirdGroup', state.selectedBirdGroup === birdType ? null : birdType)
  }

  const resetSample = () => {
    actions.select('PlaceId', null)
    actions.select('BirdGroup', null)
  }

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

  return (
    <section className="bird-comp">
      <div className="ig-head">
        <div className="section-title-deco">
          <h3 className="ig-head__title">鸟类生态类群组成</h3>
          <span aria-hidden="true">Bird Groups</span>
        </div>
        <div className="bird-comp__head-actions">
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
          <span className="bird-comp__sample">观察样本｜{sampleName}</span>
          {(samplePlaceId || state.selectedBirdGroup) && (
            <button className="bird-comp__reset" type="button" onClick={resetSample}>
              返回全杭州
            </button>
          )}
        </div>
      </div>

      {showStandards && (
        <div className="bird-comp__popover-layer">
          <aside
            ref={standardCardRef}
            className="bird-standard-card"
            role="dialog"
            aria-label="鸟类生态类群分类标准说明"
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
                本网站面向观鸟场景设计，因此采用更便于识别与记忆的生态类群分类方式，而非严格按照鸟类系统发育顺序展开。这样更方便用户从观鸟体验出发，快速理解不同鸟类的栖息环境与观察线索。
              </p>
            </div>
            <div className="bird-standard-card__note">
              <h5>分类依据</h5>
              <p>分类依据参考《生活观察图鉴·中国常见鸟类观察》中的常见鸟类分类方法，并结合网站内容进行整理。</p>
            </div>
            <div className="bird-standard-index" aria-label="生态类群与目的对应关系">
              {CLASSIFICATION_ROWS.map((row) => (
                <div className="bird-standard-index__row" key={row.birdType}>
                  <span
                    className="bird-standard-index__group"
                    style={{
                      '--group-color': BIRD_TYPES[row.birdType]?.color || '#7EA94E',
                      '--group-bg': BIRD_TYPES[row.birdType]?.bg || '#E5F0D4',
                    }}
                  >
                    {row.label}
                  </span>
                  <span className="bird-standard-index__orders">
                    {row.orders.map((order) => (
                      <span className="bird-standard-index__pill" key={order}>
                        {order}
                      </span>
                    ))}
                  </span>
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}

      <div className="bird-comp__body">
        <svg viewBox="0 0 160 160" className="donut" role="img" aria-label="鸟类生态类群组成">
          <g transform="translate(80,80) rotate(-90)">
            {arcs.map((arc) => {
              const isActive = active === arc.bird_type
              const dim = active && !isActive
              return (
                <circle
                  key={arc.bird_type}
                  r={R}
                  fill="none"
                  stroke={BIRD_TYPES[arc.bird_type]?.color || '#7EA94E'}
                  strokeWidth={isActive ? STROKE + 5 : STROKE}
                  strokeDasharray={`${arc.dash} ${C - arc.dash}`}
                  strokeDashoffset={-arc.offset}
                  opacity={dim ? 0.28 : 1}
                  style={{ transition: 'opacity .25s ease, stroke-width .25s ease', cursor: 'pointer' }}
                  onMouseEnter={() => setHoveredGroup(arc.bird_type)}
                  onMouseLeave={() => setHoveredGroup(null)}
                  onClick={() => clickGroup(arc.bird_type)}
                />
              )
            })}
          </g>
          <text x="80" y="76" textAnchor="middle" className="donut__num num">
            {activeData ? `${activeData.percentage}%` : `${defaultMajor.percentage}%`}
          </text>
          <text x="80" y="92" textAnchor="middle" className="donut__lbl">
            {activeData ? activeData.label : defaultMajor.label}
          </text>
        </svg>

        <ul className="bird-comp__legend">
          {rows.map((item) => {
            const isActive = active === item.bird_type
            const locked = state.selectedBirdGroup === item.bird_type
            return (
              <li
                key={item.bird_type}
                className={`bclg ${isActive ? 'is-active' : ''} ${locked ? 'is-locked' : ''}`}
                onMouseEnter={() => setHoveredGroup(item.bird_type)}
                onMouseLeave={() => setHoveredGroup(null)}
                onClick={() => clickGroup(item.bird_type)}
              >
                <span className="bclg__sw" style={{ background: BIRD_TYPES[item.bird_type]?.color }} />
                <span className="bclg__name">{item.label}</span>
                <span className="bclg__bar">
                  <span style={{ width: `${item.percentage * 2.2}%`, background: BIRD_TYPES[item.bird_type]?.color }} />
                </span>
                <span className="bclg__pct num">{item.percentage}%</span>
              </li>
            )
          })}
        </ul>
      </div>

      <p className="bird-comp__desc">
        <strong>{descData.label}：</strong>
        {descData.description}
        {chipBirds.length > 0 && (
          <span className="bird-comp__reps">
            {chipBirds.map((bird) => (
              <button key={bird.species_id} onClick={() => actions.select('Species', bird.species_id)}>
                {bird.image && (
                  <span className="bird-chip-icon" aria-hidden="true">
                    <img src={bird.image} alt="" />
                  </span>
                )}
                <span className="bird-name">{bird.chinese_name}</span>
              </button>
            ))}
          </span>
        )}
      </p>
    </section>
  )
}
