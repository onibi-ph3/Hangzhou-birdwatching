import { useCallback, useEffect, useMemo, useState } from 'react'
import './App.css'

import Header from './components/Header'
import PageTitle from './components/PageTitle'
import ScrollSection from './components/ScrollSection'
import BirdMap from './components/BirdMap'
import SpaceTypeChart from './components/SpaceTypeChart'
import RecommendedPlaces from './components/RecommendedPlaces'
import BirdTypeComposition from './components/BirdTypeComposition'
import CommonBirdMatrix from './components/CommonBirdMatrix'
import Page3 from './components/Page3'

const INITIAL = {
  activePage: 1,
  hoveredLocation: null,
  selectedLocation: null,
  selectedPlaceId: null,
  selectedBirdGroup: null,
  hoveredSpaceType: null,
  selectedSpaceType: null,
  hoveredBirdType: null,
  selectedBirdType: null,
  hoveredSpecies: null,
  selectedSpecies: null,
}

const PAGES = {
  1: {
    index: '01',
    title: '去哪里观鸟？',
    en: 'Where to Watch Birds',
    intro: ['基于公开观测记录，探索杭州不同城市空间中的观鸟机会。', '气泡大小表示观测记录数，颜色表示物种丰富度。'],
  },
  2: {
    index: '02',
    title: '可以看到哪些鸟？',
    en: 'What Birds Can You See',
    intro: ['从鸟类生态群和常见鸟矩阵理解杭州观鸟体验。', '不同类型的鸟对应不同空间，也形成不同的观看线索。'],
  },
  3: {
    index: '03',
    title: '什么时候更容易看到鸟？',
    en: 'When to Watch Birds',
    intro: ['将一年中的记录数、物种数、季节变化与地点差异放在同一画布中。', '帮助理解杭州观鸟的时间节奏。'],
  },
}

export default function App() {
  const [state, setState] = useState(INITIAL)
  const [mapEntered, setMapEntered] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setMapEntered(true), 120)
    return () => clearTimeout(t)
  }, [])

  const patch = useCallback((p) => setState((s) => ({ ...s, ...p })), [])

  const actions = useMemo(
    () => ({
      setPage: (activePage) => setState((s) => (s.activePage === activePage ? s : { ...s, activePage })),
      // hover：仅临时高亮
      hover: (kind, value) => patch({ ['hovered' + kind]: value }),
      // select：锁定。地点与物种互斥，空间类型 / 功能群独立
      select: (kind, value) =>
        setState((s) => {
          const next = { ...s, ['selected' + kind]: value }
          if (kind === 'Location' && value) {
            next.selectedSpecies = null
            if (s.activePage === 2) next.selectedPlaceId = value
          }
          if (kind === 'PlaceId') {
            next.selectedPlaceId = value
            next.selectedLocation = value
            next.selectedSpecies = null
          }
          if (kind === 'BirdGroup') {
            next.selectedBirdGroup = value
            next.selectedSpecies = null
          }
          if (kind === 'Species' && value) next.selectedLocation = null
          if (kind === 'Species' && value) {
            next.selectedBirdType = null
            next.hoveredBirdType = null
          }
          if (kind === 'BirdType' && value) {
            next.selectedSpecies = null
            next.hoveredSpecies = null
          }
          return next
        }),
    }),
    [patch]
  )

  const onGeoPage1 = useCallback(() => actions.setPage(1), [actions])
  const onGeoPage2 = useCallback(() => actions.setPage(2), [actions])
  const onPage3 = useCallback(() => actions.setPage(3), [actions])
  const onHeaderPage = useCallback(
    (page) => {
      actions.setPage(page)
      const target =
        page === 3
          ? document.querySelector('.page3')
          : document.querySelector(`.scroll-section[data-scene="${page}"]`)
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    },
    [actions]
  )

  const titleData = PAGES[state.activePage === 3 ? 2 : state.activePage]

  return (
    <div className="app">
      <Header activePage={state.activePage} onSelectPage={onHeaderPage} />

      {/* 整页吸附滚动容器：Page1 / Page2 / Page3 / Footer 各为独立 section */}
      <main className="snap">
        {/* Page 1 + Page 2 共享同一张地图 */}
        <div className={`geo ${state.activePage === 3 ? 'is-faded' : ''}`}>
          <div className="geo__scroll">
            <ScrollSection scene={1} onActive={onGeoPage1} className="geo-sec">
              <div className="geo-sec__inner geo-sec__inner--space">
                <SpaceTypeChart state={state} actions={actions} />
              </div>
              <div className="geo-sec__inner geo-sec__inner--rec">
                <RecommendedPlaces state={state} actions={actions} />
              </div>
            </ScrollSection>

            <ScrollSection scene={2} onActive={onGeoPage2} className="geo-sec">
              <div className="geo-sec__inner">
                <BirdTypeComposition state={state} actions={actions} />
              </div>
              <div className="geo-sec__inner">
                <CommonBirdMatrix state={state} actions={actions} active={state.activePage === 2} />
              </div>
            </ScrollSection>
          </div>

          <div className="geo__map right-panel">
            <div className="geo__title section-intro" key={titleData.index}>
              <PageTitle {...titleData} />
            </div>
            <div className="map-section">
              <div className="map-wrapper">
                <BirdMap state={state} actions={actions} entered={mapEntered} />
              </div>
            </div>
          </div>
        </div>

        {/* Page 3：固定标题 + 4 段图表分屏滚动叙事，无地图 */}
        <Page3 title={PAGES[3]} active={state.activePage === 3} onActive={onPage3} />

        <footer className="app__footer">
          <div className="app__footer-inner">
            <p>杭州观鸟手册 · Hangzhou Birdwatching Handbook — 数据可视化课程项目</p>
            <p className="app__footer-note">
              原始观测记录通过 <a href="https://www.gbif.org" target="_blank" rel="noopener noreferrer">GBIF</a>（Global Biodiversity Information Facility）获取<br />
              学名与中文学名对照通过 <a href="https://www.npmjs.com/package/@niaoyouji/chinese-bird-name-bridge" target="_blank" rel="noopener noreferrer">@niaoyouji/chinese-bird-name-bridge v0.1.0-alpha.3</a> 调用 IOC World Bird List 15.1 + 郑光美《中国鸟类分类与分布名录》第 4 版（1,508 种中国常见鸟种多语言对齐数据）获得<br />
              地点空间类型通过 xxx 获得
            </p>
            <p className="app__footer-note">
              数据根据观鸟记录获得，表达观鸟者的观测活跃度与物种丰富度，不代表严谨的鸟类分布与数量。
            </p>
          </div>
        </footer>
      </main>
    </div>
  )
}
