import { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'
import { sankey as d3sankey, sankeyLinkHorizontal } from 'd3-sankey'
import './TimeDashboard.css'
import { MONTH_COLORS, SEASONS, monthToSeason } from '../data/realData'
import {
  M, RR, SS, BIRDS_BY_M, dRose, dDual, WEEKLY, dStack, dPara, dChord, CHORD_NAMES,
  dGuild, GUILD_COLORS, dHeatData, ADV, seN,
  LOCATION_COLORS, SEASON_COLORS, RESIDENCE_COLORS,
  sankeyData,
} from '../data/timeDashboardData'
import paperTexture from '../imports/UI/background.png'

/**
 * TimeDashboard —— Page 3「什么时候更容易看到鸟」
 * 7 个可交互图表：
 *  1 全年观鸟日历（双玫瑰）   2 记录数 vs 物种（双折线 / 双日历）
 *  3 季节构成（堆叠柱 / 桑基） 4 鸟种×月份热力矩阵（居留型筛选 + 联动侧栏）
 *  5 地点节律（平行坐标 + 筛选 / 和弦） 6 功能群季节性（堆叠面积流）
 *  7 最佳观鸟月份推荐（月份活页 + 高频鸟种词云）
 * 数据与交互逻辑保持一致，仅重排为同一页 dashboard 并改为本站白底青蓝绿配色。
 */

/* ===== 配色：按数据含义引用全站 token / birdGroupStyle ===== */
const C_RECORD = 'var(--chart-record)'
const C_SPECIES = 'var(--chart-species)'
const C_ACCENT = 'var(--accent)'
const C_INK = 'var(--ink)'
const C_SOFT = 'var(--ink-soft)'
const C_FAINT = 'var(--ink-faint)'
const C_GRID = 'var(--line)'
const C_PAPER = 'var(--paper)'
const C_BG_ALT = 'var(--bg-alt)'
const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim()
const sC = (i) => MONTH_COLORS[i + 1]

export default function TimeDashboard({ active = false, step = 1 }) {
  const refs = {
    c1r: useRef(null), c1s: useRef(null),
    c2: useRef(null),
    c3: useRef(null), c3leg: useRef(null),
    c4: useRef(null), s4: useRef(null),
    c5: useRef(null),
    c6: useRef(null),
    c7: useRef(null),
    tip: useRef(null),
  }

  const [sw2, setSw2] = useState('dual')
  const [sw3, setSw3] = useState('stack')
  const [sw5, setSw5] = useState('parallel')
  const [ht, setHt] = useState('all')
  const paraActive = useRef({ xixi: true, xihu: true, qiantang: true, liangzhu: true })

  /* ---- tooltip ---- */
  const show = (ev, html) => {
    const t = d3.select(refs.tip.current)
    t.style('opacity', 1).html(html).style('left', ev.clientX + 12 + 'px').style('top', ev.clientY - 12 + 'px')
  }
  const moveTip = (ev) => d3.select(refs.tip.current).style('left', ev.clientX + 12 + 'px').style('top', ev.clientY - 12 + 'px')
  const hide = () => d3.select(refs.tip.current).style('opacity', 0)
  const W = (ref, fb = 480) => (ref.current ? ref.current.getBoundingClientRect().width || fb : fb)

  /* =================== THEME 1 =================== */
  const renderRose = (ref, key, rings) => {
    const c = d3.select(ref.current); c.selectAll('*').remove()
    const w = W(ref), H = 290, cx = w / 2, cy = H / 2 + 6, maxR = Math.min(w, H) / 2 - 46
    const svg = c.append('svg').attr('width', w).attr('height', H)
    const rs = d3.scaleLinear().domain([0, d3.max(dRose, (d) => d[key])]).range([0, maxR])
    const pie = d3.pie().value(1).sort(null).startAngle(-Math.PI / 2).endAngle(-Math.PI / 2 + Math.PI * 2)
    const arcs = pie(dRose)
    rings.forEach((v) => {
      svg.append('circle').attr('cx', cx).attr('cy', cy).attr('r', rs(v)).attr('fill', 'none').attr('stroke', C_GRID).attr('stroke-dasharray', '3,3')
      svg.append('text').attr('x', cx + 5).attr('y', cy - rs(v) + 4).style('font-size', '9px').style('fill', C_FAINT).text(v)
    })
    const g = svg.append('g').attr('transform', `translate(${cx},${cy})`)
    g.selectAll('path').data(arcs).enter().append('path')
      .attr('fill', (d) => sC(d.data.i)).attr('stroke', C_PAPER).attr('stroke-width', 1.5).attr('opacity', 0.85)
      .transition().duration(750).delay((d, i) => i * 45).ease(d3.easeCubicOut)
      .attrTween('d', function (d) { const it = d3.interpolate(0, rs(d.data[key])); return (t) => d3.arc().innerRadius(0).outerRadius(it(t)).startAngle(d.startAngle).endAngle(d.endAngle)() })
    g.selectAll('path').on('mouseover', function (ev, d) { d3.select(this).attr('opacity', 1).attr('stroke', C_INK).attr('stroke-width', 2.5); show(ev, `<strong>${d.data.m} (${seN[d.data.i]})</strong><br>记录数:${d.data.r} 物种数:${d.data.s}<br>代表鸟:${d.data.b.join('、')}`) })
      .on('mousemove', moveTip).on('mouseout', function () { d3.select(this).attr('opacity', 0.85).attr('stroke', C_PAPER).attr('stroke-width', 1.5); hide() })
    g.selectAll('.rl').data(arcs).enter().append('text').attr('transform', (d) => { const a = (d.startAngle + d.endAngle) / 2; const r = rs(d.data[key]) + 16; return `translate(${Math.cos(a - Math.PI / 2) * r},${Math.sin(a - Math.PI / 2) * r})` }).attr('text-anchor', 'middle').attr('dy', '.35em').style('font-size', '10px').style('font-weight', '600').style('fill', C_SOFT).text((d) => d.data.m.replace('月', ''))
  }
  const r1 = () => { renderRose(refs.c1r, 'r', [100, 200, 300, 400, 500]); renderRose(refs.c1s, 's', [50, 70, 90, 110, 130]) }

  /* =================== THEME 2 =================== */
  const r2 = (type) => {
    const c = d3.select(refs.c2.current); c.selectAll('*').remove()
    const w = W(refs.c2)
    if (type === 'dual') renderDual(c, w); else renderDualCal(c, w)
  }
  function renderDual(c, w) {
    const H = 240, m = { top: 18, right: 140, bottom: 28, left: 42 }
    const iw = w - m.left - m.right, ih = H - m.top - m.bottom
    const svg = c.append('svg').attr('width', w).attr('height', H)
    const g = svg.append('g').attr('transform', `translate(${m.left},${m.top})`)
    const x = d3.scalePoint().domain(M).range([0, iw])
    const y = d3.scaleLinear().domain([0, d3.max(dDual, (d) => d.r)]).nice().range([ih, 0])
    const y2 = d3.scaleLinear().domain([0, d3.max(dDual, (d) => d.s)]).nice().range([ih, 0])
    g.selectAll('.gl').data(y.ticks(5)).enter().append('line').attr('stroke', C_GRID).attr('stroke-dasharray', '2,2').attr('x1', 0).attr('x2', iw).attr('y1', (d) => y(d)).attr('y2', (d) => y(d))
    g.append('path').datum(dDual).attr('d', d3.area().x((d) => x(d.m)).y0((d) => y2(d.s)).y1((d) => y(d.r)).curve(d3.curveMonotoneX)).attr('fill', C_RECORD).attr('opacity', 0.12)
    g.append('path').datum(dDual).attr('d', d3.line().x((d) => x(d.m)).y((d) => y(d.r)).curve(d3.curveMonotoneX)).attr('fill', 'none').attr('stroke', C_RECORD).attr('stroke-width', 2.4)
    g.selectAll('.dr').data(dDual).enter().append('circle').attr('cx', (d) => x(d.m)).attr('cy', (d) => y(d.r)).attr('r', 3.5).attr('fill', C_PAPER).attr('stroke', C_RECORD).attr('stroke-width', 2).on('mouseover', function (ev, d) { d3.select(this).attr('r', 5.5); show(ev, `<strong>${d.m}</strong><br>记录数:${d.r}`) }).on('mousemove', moveTip).on('mouseout', function () { d3.select(this).attr('r', 3.5); hide() })
    g.append('path').datum(dDual).attr('d', d3.line().x((d) => x(d.m)).y((d) => y2(d.s)).curve(d3.curveMonotoneX)).attr('fill', 'none').attr('stroke', C_SPECIES).attr('stroke-width', 2).attr('stroke-dasharray', '5,4')
    g.selectAll('.ds').data(dDual).enter().append('circle').attr('cx', (d) => x(d.m)).attr('cy', (d) => y2(d.s)).attr('r', 3.5).attr('fill', C_PAPER).attr('stroke', C_SPECIES).attr('stroke-width', 2).on('mouseover', function (ev, d) { d3.select(this).attr('r', 5.5); show(ev, `<strong>${d.m}</strong><br>物种数:${d.s}`) }).on('mousemove', moveTip).on('mouseout', function () { d3.select(this).attr('r', 3.5); hide() })
    g.append('g').attr('transform', `translate(0,${ih})`).call(d3.axisBottom(x).tickSize(0)).select('.domain').remove()
    g.append('g').call(d3.axisLeft(y).ticks(5).tickSize(0)).select('.domain').remove()
    g.append('g').attr('transform', `translate(${iw},0)`).call(d3.axisRight(y2).ticks(5).tickSize(0)).select('.domain').remove()
    g.selectAll('.tick text').style('font-size', '10px').style('fill', C_FAINT)
    const leg = g.append('g').attr('transform', `translate(${iw + 60},14)`)
    leg.append('line').attr('x2', 20).attr('stroke', C_RECORD).attr('stroke-width', 2.4); leg.append('text').attr('x', 26).attr('y', 4).style('font-size', '11px').style('fill', C_SOFT).text('记录数')
    leg.append('line').attr('y1', 18).attr('y2', 18).attr('x2', 20).attr('stroke', C_SPECIES).attr('stroke-width', 2).attr('stroke-dasharray', '5,4'); leg.append('text').attr('x', 26).attr('y', 22).style('font-size', '11px').style('fill', C_SOFT).text('物种数')
  }
  function renderDualCal(c, w) {
    const cell = 22, pad = 3, rows = 5, gap = 38
    const calH = rows * (cell + pad) + 22, H = calH * 2 + gap + 24
    const svg = c.append('svg').attr('width', w).attr('height', H)
    const allRec = WEEKLY.flatMap(m => m.map(w => w.r))
    const allSpe = WEEKLY.flatMap(m => m.map(w => w.s))
    const cR = d3.scaleSequential(d3.interpolateRgb(cssVar('--paper'), cssVar('--chart-record'))).domain([0, d3.max(allRec)])
    const cS = d3.scaleSequential(d3.interpolateRgb(cssVar('--paper'), cssVar('--chart-species'))).domain([0, d3.max(allSpe)])
    const drawCal = (gy, label, key, scale, unit) => {
      const g = svg.append('g').attr('transform', `translate(48,${gy})`)
      g.append('text').attr('x', -40).attr('y', -10).style('font-size', '11px').style('fill', C_SOFT).style('font-weight', '700').text(label)
      M.forEach((m, mi) => {
        g.append('text').attr('x', mi * (cell + pad) + cell / 2).attr('y', -6).attr('text-anchor', 'middle').style('font-size', '9px').style('fill', C_FAINT).style('font-weight', '700').text(mi + 1)
        for (let wi = 0; wi < 5; wi++) {
          const v = WEEKLY[mi][wi][key]
          g.append('rect').attr('x', mi * (cell + pad)).attr('y', wi * (cell + pad)).attr('width', cell).attr('height', cell).attr('rx', 3).attr('fill', scale(v || 0))
            .on('mouseover', (ev) => show(ev, `<strong>${m} 第${wi + 1}周</strong><br>${v} ${unit}`)).on('mousemove', moveTip).on('mouseout', hide)
        }
      })
    }
    drawCal(34, '记录数', 'r', cR, '频次')
    drawCal(34 + calH + gap, '鸟种数', 's', cS, '种')
  }

  /* =================== THEME 3 =================== */
  const r3 = (type) => {
    const c = d3.select(refs.c3.current); c.selectAll('*').remove()
    d3.select(refs.c3leg.current).selectAll('*').remove()
    const w = W(refs.c3)
    if (type === 'stack') renderStack(c, w); else renderSankey(c, w)
  }
  function renderStack(c, w) {
    const H = 240, m = { top: 16, right: 16, bottom: 30, left: 40 }
    const iw = w - m.left - m.right, ih = H - m.top - m.bottom
    const svg = c.append('svg').attr('width', w).attr('height', H)
    const g = svg.append('g').attr('transform', `translate(${m.left},${m.top})`)
    const x = d3.scaleBand().domain(M).range([0, iw]).padding(0.3)
    const keys = ['留鸟', '夏候鸟', '冬候鸟', '旅鸟']
    const y = d3.scaleLinear().domain([0, d3.max(dStack, (d) => keys.reduce((s, k) => s + d[k], 0))]).nice().range([ih, 0])
    const color = d3.scaleOrdinal()
      .domain(keys)
      .range(keys.map((k) => RESIDENCE_COLORS[k]))
    const series = d3.stack().keys(keys)(dStack)
    g.selectAll('.gl').data(y.ticks(5)).enter().append('line').attr('stroke', C_GRID).attr('stroke-dasharray', '3,3').attr('x1', 0).attr('x2', iw).attr('y1', (d) => y(d)).attr('y2', (d) => y(d))
    series.forEach((s, si) => {
      g.selectAll('.b' + si).data(s).enter().append('rect')
        .attr('x', (d) => x(d.data.m)).attr('y', ih).attr('width', x.bandwidth()).attr('height', 0).attr('fill', color(s.key)).attr('rx', 2).style('cursor', 'pointer')
        .on('mouseover', function (ev, d) { const total = keys.reduce((sum, k) => sum + d.data[k], 0); const rows = keys.map((k) => `<span>${k}</span> <b>${d.data[k]}</b>`).join('<br>'); show(ev, `<strong>${d.data.m}</strong><br>${rows}<br>总计 ${total}`) })
        .on('mousemove', moveTip).on('mouseout', hide)
        .transition().duration(650).delay(si * 150).ease(d3.easeCubicOut).attr('y', (d) => y(d[1])).attr('height', (d) => y(d[0]) - y(d[1]))
    })
    g.append('g').attr('transform', `translate(0,${ih})`).call(d3.axisBottom(x).tickSize(0)).select('.domain').remove()
    g.append('g').call(d3.axisLeft(y).ticks(5).tickSize(0)).select('.domain').remove()
    g.selectAll('.tick text').style('font-size', '10px').style('fill', C_FAINT)
    const leg = d3.select(refs.c3leg.current)
    keys.forEach((k) => { const it = leg.append('span'); it.append('i').style('background', color(k)); it.append('em').text(k) })
  }
  function renderSankey(c, w) {
    const H = 280
    const svg = c.append('svg').attr('width', w).attr('height', H)

    const sk = d3sankey()
      .nodeWidth(16)
      .nodePadding(12)
      .extent([[30, 14], [w - 30, H - 14]])

    // 数据来源：monthly_summary.json residence_types 按季节均值计算
    const { nodes, links } = sk(sankeyData)

    const getNodeColor = (node) => {
      return SEASON_COLORS[node.name] || RESIDENCE_COLORS[node.name] || C_SOFT
    }

    const getLinkColor = (link) => {
      return RESIDENCE_COLORS[link.target.name] || C_SOFT
    }

    svg.append('g')
      .attr('class', 'sankey-links')
      .selectAll('path')
      .data(links)
      .enter()
      .append('path')
      .attr('fill', 'none')
      .attr('d', sankeyLinkHorizontal())
      .attr('stroke', (d) => getLinkColor(d))
      .attr('stroke-width', (d) => Math.max(1, d.width))
      .attr('stroke-opacity', 0.32)
      .style('mix-blend-mode', 'multiply')
      .on('mouseover', function (ev, d) {
        d3.select(this).attr('stroke-opacity', 0.58)
        show(ev, `<strong>${d.source.name} → ${d.target.name}</strong><br>${d.value} 频次`)
      })
      .on('mousemove', moveTip)
      .on('mouseout', function () {
        d3.select(this).attr('stroke-opacity', 0.32)
        hide()
      })

    svg.append('g')
      .attr('class', 'sankey-nodes')
      .selectAll('rect')
      .data(nodes)
      .enter()
      .append('rect')
      .attr('x', (d) => d.x0)
      .attr('y', (d) => d.y0)
      .attr('width', (d) => d.x1 - d.x0)
      .attr('height', (d) => Math.max(1, d.y1 - d.y0))
      .attr('fill', (d) => getNodeColor(d))
      .attr('rx', 3)
      .on('mouseover', (ev, d) => {
        show(ev, `<strong>${d.name}</strong><br>总计 ${d.value}`)
      })
      .on('mousemove', moveTip)
      .on('mouseout', hide)

    svg.append('g')
      .attr('class', 'sankey-labels')
      .selectAll('text')
      .data(nodes)
      .enter()
      .append('text')
      .attr('x', (d) => (d.x0 < w / 2 ? d.x1 + 8 : d.x0 - 8))
      .attr('y', (d) => (d.y0 + d.y1) / 2)
      .attr('dy', '0.35em')
      .attr('text-anchor', (d) => (d.x0 < w / 2 ? 'start' : 'end'))
      .style('font-size', '12px')
      .style('fill', C_SOFT)
      .style('font-weight', '600')
      .text((d) => d.name)
  }

  /* =================== THEME 4 =================== */
  const r4 = (filter) => {
    const c = d3.select(refs.c4.current); c.selectAll('*').remove()
    renderHeat(c, filter)
  }
  function renderHeat(c, filter) {
    const cell = 16, m = { left: 78, right: 16, top: 44, bottom: 30 }
    const filtered = filter === 'all' ? dHeatData : dHeatData.filter((d) => d.type === filter)
    const cols = 36, iw = cell * cols, ih = cell * filtered.length, H = m.top + ih + m.bottom
    const svg = c.append('svg').attr('width', Math.max(W(refs.c4), m.left + iw + m.right)).attr('height', H)
    const g = svg.append('g').attr('transform', `translate(${m.left},${m.top})`)
    const side = d3.select(refs.s4.current)
    const seCol = M.map((_, mi) => MONTH_COLORS[mi + 1])
    seCol.forEach((col, mi) => g.append('rect').attr('x', mi * cell * 3).attr('y', -18).attr('width', cell * 3).attr('height', 4).attr('fill', col))
    M.forEach((mo, mi) => g.append('text').attr('x', mi * cell * 3 + cell * 1.5).attr('y', -5).attr('text-anchor', 'middle').style('font-size', '9px').style('fill', C_FAINT).style('font-weight', '600').text(mi + 1))
    for (let mi = 0; mi < 12; mi++) g.append('rect').attr('x', mi * cell * 3).attr('y', -22).attr('width', cell * 3).attr('height', 24).attr('fill', 'transparent').style('cursor', 'pointer').on('mouseover', () => monthDetail(mi, filtered, side))
    const allVals = filtered.map((d) => d.vals).flat()
    const maxV = allVals.length ? d3.max(allVals) : 0
    const color = d3.scaleLinear()
      .domain([0, maxV * 0.2, maxV * 0.55, maxV])
      .range(['#F8FAF4', '#D4EDE4', '#79B9B2', '#176B7A'])
      .clamp(true)
    const dec = ['上', '中', '下']
    filtered.forEach((bird, bi) => {
      bird.vals.forEach((v, ci) => {
        const mi = Math.floor(ci / 3), di = ci % 3
        g.append('rect').attr('class', 'heatmap-cell').attr('x', ci * cell).attr('y', bi * cell).attr('width', cell).attr('height', cell).attr('fill', color(v)).style('cursor', 'pointer')
          .on('mouseover', (ev) => { show(ev, `<strong>${bird.name}</strong><br>${M[mi]}${dec[di]}旬<br>出现频次:${v}`); birdDetail(bird, side, mi) }).on('mousemove', moveTip).on('mouseout', hide)
      })
    })
    filtered.forEach((bird, bi) => g.append('text').attr('x', -8).attr('y', bi * cell + cell / 2 + 3).attr('text-anchor', 'end').style('font-size', '10px').style('fill', C_SOFT).style('cursor', 'pointer').text(bird.name).on('mouseover', () => birdDetail(bird, side)))
  }
  function birdDetail(bird, side) {
    side.selectAll('*').remove()
    const w = 188, h = 110, m = { top: 10, right: 8, bottom: 20, left: 24 }
    const iw = w - m.left - m.right, ih = h - m.top - m.bottom
    const title = side.append('div').attr('class', 'td-side-title')
    title.append('span').text(bird.name)
    title.append('span').attr('class', 'td-side-tag').text(bird.type)
    const monthly = bird.vals.reduce((a, v, ci) => { const mi = Math.floor(ci / 3); a[mi] = (a[mi] || 0) + v; return a }, [])
    const total = monthly.reduce((s, v) => s + v, 0), peak = monthly.indexOf(d3.max(monthly))
    side.append('div').attr('class', 'td-side-stat').html(`全年 <b>${total}</b> · 峰值 <b>${M[peak]}</b>`)
    const svg = side.append('svg').attr('width', w).attr('height', h)
    const g = svg.append('g').attr('transform', `translate(${m.left},${m.top})`)
    const x = d3.scalePoint().domain(M).range([0, iw]), y = d3.scaleLinear().domain([0, d3.max(monthly)]).nice().range([ih, 0])
    g.append('path').datum(monthly).attr('d', d3.area().x((d, i) => x(M[i])).y0(ih).y1((d) => y(d)).curve(d3.curveMonotoneX)).attr('fill', C_RECORD).attr('opacity', 0.16)
    g.append('path').datum(monthly).attr('d', d3.line().x((d, i) => x(M[i])).y((d) => y(d)).curve(d3.curveMonotoneX)).attr('fill', 'none').attr('stroke', C_RECORD).attr('stroke-width', 2)
    g.append('circle').attr('cx', x(M[peak])).attr('cy', y(monthly[peak])).attr('r', 3.5).attr('fill', C_ACCENT)
    g.append('g').attr('transform', `translate(0,${ih})`).call(d3.axisBottom(x).tickValues(['1月', '4月', '7月', '10月']).tickSize(0)).select('.domain').remove()
    g.selectAll('.tick text').style('font-size', '8px').style('fill', C_FAINT)
  }
  function monthDetail(mi, filtered, side) {
    side.selectAll('*').remove()
    const w = 188
    const title = side.append('div').attr('class', 'td-side-title')
    title.append('span').text(M[mi] + ' · ' + seN[mi] + '季')
    const seasonKey = monthToSeason(mi + 1)
    title.append('span').attr('class', 'td-side-tag').style('background', SEASONS[seasonKey].bg).style('color', SEASONS[seasonKey].color).text(seN[mi] + '季')
    const scores = filtered.map((d) => ({ name: d.name, score: d.vals[mi * 3] + d.vals[mi * 3 + 1] + d.vals[mi * 3 + 2] })).sort((a, b) => b.score - a.score).slice(0, 8).filter((d) => d.score > 0)
    if (!scores.length) { side.append('div').attr('class', 'td-side-stat').text('该月无记录'); return }
    side.append('div').attr('class', 'td-side-sub').text('当月高频鸟种')
    const barH = 16, gap = 5, m = { left: 50, right: 20, top: 4 }
    const svg = side.append('svg').attr('width', w).attr('height', scores.length * (barH + gap) + m.top)
    const g = svg.append('g').attr('transform', `translate(${m.left},${m.top})`)
    const x = d3.scaleLinear().domain([0, d3.max(scores, (d) => d.score)]).range([0, w - m.left - m.right])
    scores.forEach((d, i) => {
      const y = i * (barH + gap)
      g.append('text').attr('x', -6).attr('y', y + barH / 2 + 3).attr('text-anchor', 'end').style('font-size', '9px').style('fill', C_SOFT).text(d.name)
      g.append('rect').attr('x', 0).attr('y', y + 2).attr('width', x(d.score)).attr('height', barH - 4).attr('fill', C_RECORD).attr('opacity', 0.82).attr('rx', 1)
      g.append('text').attr('x', x(d.score) + 4).attr('y', y + barH / 2 + 3).style('font-size', '8px').style('fill', C_FAINT).text(d.score)
    })
  }

  /* =================== THEME 5 =================== */
  const r5 = (type) => {
    const c = d3.select(refs.c5.current); c.selectAll('*').remove()
    const w = W(refs.c5)
    if (type === 'parallel') renderParallel(c, w); else renderChord(c, w)
  }
  function renderParallel(c, w) {
    const mainH = 200, filterH = 78, gap = 14, m = { top: 18, right: 18, bottom: 8, left: 46 }
    const svg = c.append('svg').attr('width', w).attr('height', mainH + filterH + gap)
    const defs = svg.append('defs')
    const cardPattern = defs
      .append('pattern')
      .attr('id', 'td-location-card-paper')
      .attr('patternUnits', 'objectBoundingBox')
      .attr('patternContentUnits', 'objectBoundingBox')
      .attr('width', 1)
      .attr('height', 1)
    cardPattern.append('rect').attr('width', 1).attr('height', 1).attr('fill', '#FFFDF5')
    cardPattern
      .append('image')
      .attr('href', paperTexture)
      .attr('x', 0)
      .attr('y', 0)
      .attr('width', 1)
      .attr('height', 1)
      .attr('preserveAspectRatio', 'xMidYMid slice')
      .attr('opacity', 0.24)
    const g = svg.append('g').attr('transform', `translate(${m.left},${m.top})`)
    const iw = w - m.left - m.right, ih = mainH - m.top - m.bottom
    const active = paraActive.current
    const locs = Object.keys(dPara).filter((k) => active[k]).map((k) => ({ key: k, ...dPara[k] }))
    const maxV = locs.length ? d3.max(locs, (d) => d3.max(d.v)) : 1
    const xStep = iw / 11, yS = d3.scaleLinear().domain([0, maxV]).range([ih, 0])
    M.forEach((mo, i) => g.append('text').attr('x', i * xStep).attr('y', -6).attr('text-anchor', 'middle').style('font-size', '8px').style('fill', C_FAINT).style('font-weight', '700').text(i + 1))
    for (let i = 0; i < 12; i++) g.append('line').attr('x1', i * xStep).attr('x2', i * xStep).attr('y1', 0).attr('y2', ih).attr('stroke', C_GRID)
    if (!locs.length) g.append('text').attr('x', iw / 2).attr('y', ih / 2).attr('text-anchor', 'middle').style('font-size', '12px').style('fill', C_FAINT).text('请至少选择一个地点')
    locs.forEach((loc, li) => {
      const pts = loc.v.map((v, i) => ({ x: i * xStep, y: yS(v), val: v, m: M[i] }))
      const line = d3.line().x((d) => d.x).y((d) => d.y).curve(d3.curveMonotoneX)
      const path = g.append('path').datum(pts.map((p) => ({ ...p, y: ih }))).attr('d', line).attr('fill', 'none').attr('stroke', loc.c).attr('stroke-width', 2.4).attr('opacity', 0)
      path.transition().duration(850).delay(li * 90).ease(d3.easeCubicOut).attr('d', line(pts)).attr('opacity', 0.85)
      g.selectAll('.pd' + loc.key).data(pts).enter().append('circle').attr('cx', (d) => d.x).attr('cy', ih).attr('r', 0).attr('fill', C_PAPER).attr('stroke', loc.c).attr('stroke-width', 1.8).style('cursor', 'pointer')
        .on('mouseover', function (ev, d) { d3.select(this).attr('r', 5); show(ev, `<strong>${loc.n}</strong><br>${d.m}: ${d.val} 频次`) }).on('mousemove', moveTip).on('mouseout', function () { d3.select(this).attr('r', 3); hide() })
        .transition().duration(550).delay((d, i) => li * 90 + i * 26 + 320).ease(d3.easeBackOut).attr('cy', (d) => d.y).attr('r', 3)
    })
    // 地点筛选小卡片
    const fg = svg.append('g').attr('transform', `translate(${m.left},${mainH + gap})`)
    const keys = Object.keys(dPara), cardW = (iw - (keys.length - 1) * 8) / keys.length
    keys.forEach((k, ki) => {
      const loc = dPara[k], cx = ki * (cardW + 8), on = active[k]
      fg.append('rect').attr('x', cx).attr('y', 0).attr('width', cardW).attr('height', filterH - 8).attr('rx', 5).attr('fill', 'url(#td-location-card-paper)').attr('stroke', on ? loc.c : C_GRID).attr('stroke-width', on ? 1.6 : 1)
      fg.append('rect').attr('x', cx + 2).attr('y', 2).attr('width', cardW - 4).attr('height', 3).attr('rx', 1.5).attr('fill', loc.c).attr('opacity', on ? 1 : 0.25)
      fg.append('text').attr('x', cx + cardW / 2).attr('y', 17).attr('text-anchor', 'middle').style('font-size', '10px').style('font-weight', '600').style('fill', on ? C_INK : C_FAINT).text(loc.n)
      const sY = d3.scaleLinear().domain([0, d3.max(loc.v)]).range([26, 2]), sX = d3.scalePoint().domain(d3.range(12)).range([8, cardW - 8])
      const sg = fg.append('g').attr('transform', `translate(${cx},24)`)
      const sLine = d3.line().x((d, i) => sX(i)).y((d) => sY(d)).curve(d3.curveMonotoneX)
      sg.append('path').datum(loc.v).attr('d', sLine).attr('fill', 'none').attr('stroke', on ? loc.c : C_FAINT).attr('stroke-width', on ? 1.5 : 1).attr('stroke-dasharray', on ? 'none' : '2,2').attr('opacity', on ? 0.85 : 1)
      fg.append('rect').attr('x', cx).attr('y', 0).attr('width', cardW).attr('height', filterH - 8).attr('fill', 'transparent').style('cursor', 'pointer').on('click', () => { paraActive.current = { ...active, [k]: !active[k] }; r5('parallel') })
    })
  }
  function renderChord(c, w) {
    const H = 300, r = Math.min(w, H) / 2 - 28
    const svg = c.append('svg').attr('width', w).attr('height', H)
    const g = svg.append('g').attr('transform', `translate(${w / 2},${H / 2})`)
    const chords = d3.chord().padAngle(0.06).sortSubgroups(d3.descending)(dChord)
    const arc = d3.arc().innerRadius(r).outerRadius(r + 14), ribbon = d3.ribbon().radius(r)
    const color = d3.scaleOrdinal().domain([0, 1, 2, 3]).range(Object.values(LOCATION_COLORS))
    g.append('g').selectAll('path').data(chords).enter().append('path').attr('d', ribbon).attr('fill', (d) => color(d.source.index)).attr('opacity', 0.7).attr('stroke', C_PAPER).attr('stroke-width', 0.5)
      .on('mouseover', (ev, d) => show(ev, `<strong>${CHORD_NAMES[d.source.index]} ↔ ${CHORD_NAMES[d.target.index]}</strong><br>相似度:${d.source.value.toFixed(1)}%`)).on('mousemove', moveTip).on('mouseout', hide)
    const grp = g.append('g').selectAll('g').data(chords.groups).enter().append('g')
    grp.append('path').attr('d', arc).attr('fill', (d) => color(d.index)).attr('stroke', C_PAPER).attr('stroke-width', 1.2)
    grp.append('text').attr('dy', '.35em').attr('transform', (d) => { const ang = (d.startAngle + d.endAngle) / 2; return `rotate(${(ang * 180 / Math.PI - 90)})translate(${r + 18})${ang > Math.PI ? 'rotate(180)' : ''}` }).attr('text-anchor', (d) => ((d.startAngle + d.endAngle) / 2 > Math.PI ? 'end' : 'start')).style('font-size', '11px').style('fill', C_SOFT).style('font-weight', '600').text((d) => CHORD_NAMES[d.index])
  }

  /* =================== THEME 6 =================== */
  const r6 = () => {
    const c = d3.select(refs.c6.current); c.selectAll('*').remove()
    const w = W(refs.c6)
    const H = 240, m = { top: 16, right: 96, bottom: 30, left: 40 }
    const iw = w - m.left - m.right, ih = H - m.top - m.bottom
    const svg = c.append('svg').attr('width', w).attr('height', H)
    const g = svg.append('g').attr('transform', `translate(${m.left},${m.top})`)
    const keys = ['游禽', '涉禽', '陆禽', '猛禽', '攀禽', '鸣禽']
    const color = d3.scaleOrdinal().domain(keys).range(keys.map((k) => GUILD_COLORS[k]))
    const series = d3.stack().keys(keys)(dGuild)
    const x = d3.scalePoint().domain(M).range([0, iw])
    const y = d3.scaleLinear().domain([0, d3.max(series, (s) => d3.max(s, (d) => d[1]))]).nice().range([ih, 0])
    g.selectAll('.gl').data(y.ticks(5)).enter().append('line').attr('stroke', C_GRID).attr('stroke-dasharray', '3,3').attr('x1', 0).attr('x2', iw).attr('y1', (d) => y(d)).attr('y2', (d) => y(d))
    const area = d3.area().x((d) => x(d.data.m)).y0((d) => y(d[0])).y1((d) => y(d[1])).curve(d3.curveMonotoneX)
    const guide = g.append('line').attr('stroke', C_FAINT).attr('stroke-dasharray', '3,3').attr('y1', 0).attr('y2', ih).style('opacity', 0)
    g.selectAll('.sp').data(series).enter().append('path')
      .attr('d', (d) => area(d.map((p) => { const c2 = Object.assign(Object.create(Object.getPrototypeOf(p)), p); c2[0] = 0; c2[1] = 0; return c2 }))).attr('fill', (d) => color(d.key)).attr('opacity', 0).style('cursor', 'pointer')
      .each(function () { this.__final = d3.select(this) })
      .transition().duration(800).delay((d, i) => i * 120).ease(d3.easeCubicOut).attr('d', (d) => area(d)).attr('opacity', 0.85)
    g.selectAll('path').on('mouseover', function (ev, d) { if (!d || !d.key) return; d3.select(this).attr('opacity', 0.98).attr('stroke', C_INK).attr('stroke-width', 0.8); guide.style('opacity', 1); tipArea(ev, d) }).on('mousemove', function (ev, d) { if (!d || !d.key) return; tipArea(ev, d) }).on('mouseout', function () { d3.select(this).attr('opacity', 0.85).attr('stroke', 'none'); guide.style('opacity', 0); hide() })
    function tipArea(ev, d) {
      const [mx] = d3.pointer(ev, g.node())
      let mi = Math.max(0, Math.min(11, Math.round((mx / iw) * 11)))
      const val = d[mi][1] - d[mi][0]
      const monthTotal = series.reduce((s, ss) => s + (ss[mi][1] - ss[mi][0]), 0)
      const pct = monthTotal ? ((val / monthTotal) * 100).toFixed(1) : '0.0'
      show(ev, `<strong>${d.key}</strong><br>${M[mi]} ${val} 频次<br>当月占比 <b>${pct}%</b>`)
      guide.attr('x1', x(M[mi])).attr('x2', x(M[mi]))
    }
    g.append('g').attr('transform', `translate(0,${ih})`).call(d3.axisBottom(x).tickSize(0)).select('.domain').remove()
    g.append('g').call(d3.axisLeft(y).ticks(5).tickSize(0)).select('.domain').remove()
    g.selectAll('.tick text').style('font-size', '10px').style('fill', C_FAINT)
    const leg = g.append('g').attr('transform', `translate(${iw + 14},10)`)
    keys.forEach((k, i) => { leg.append('rect').attr('y', i * 20).attr('width', 11).attr('height', 11).attr('fill', color(k)).attr('rx', 2); leg.append('text').attr('x', 16).attr('y', i * 20 + 9).style('font-size', '10px').style('fill', C_SOFT).text(k) })
  }

  /* =================== THEME 7 =================== */
  const r7 = () => {
    const c = d3.select(refs.c7.current); c.selectAll('*').remove()
    const seasonCls = ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter']
    const locKeys = Object.keys(dPara)
    const wrap = c.append('div').attr('class', 'm7-wrap')
    const tabs = wrap.append('div').attr('class', 'm7-tabs')
    const content = wrap.append('div').attr('class', 'm7-content')
    let activeMi = 3
    const renderContent = (mi) => {
      const m = M[mi], sCol = MONTH_COLORS[mi + 1]
      const recs = locKeys.map((k) => ({ ...dPara[k], v: dPara[k].v[mi], s: dPara[k].s[mi] })).sort((a, b) => b.v - a.v)
      content.attr('class', 'm7-content'); void content.node().offsetWidth
      content.style('border-top', '3px solid ' + sCol)
      content.selectAll('*').remove()
      content.append('h3').html(`<span class="m7-dot" style="background:${sCol}"></span>${m} · ${seN[mi]}季观鸟指南`)
      const body = content.append('div').attr('class', 'm7-body')
      // 词云
      const scores = dHeatData.map((d) => ({ name: d.name, score: d.vals[mi * 3] + d.vals[mi * 3 + 1] + d.vals[mi * 3 + 2] })).sort((a, b) => b.score - a.score).slice(0, 8)
      const cBox = body.append('div').attr('class', 'm7-cloud')
      cBox.append('h5').text('当月高频鸟种')
      const cSvg = cBox.append('svg').attr('width', 200).attr('height', 150)
      const cg = cSvg.append('g').attr('transform', 'translate(100,75)')
      const mx = scores[0].score
      const wordColors = [C_RECORD, C_SPECIES, C_ACCENT, C_INK]
      const words = scores.map((w, i) => ({ text: w.name, score: w.score, size: 11 + Math.round((w.score / mx) * 13), rotate: (i % 5 === 1 || i % 5 === 3) ? 90 : 0, color: wordColors[Math.floor(i / 2) % wordColors.length] })).sort((a, b) => b.size - a.size)
      words.forEach((d) => { const rw = d.text.length * d.size * 0.95, rh = d.size * 1.3; d.boxW = (d.rotate ? rh : rw) + 2; d.boxH = (d.rotate ? rw : rh) + 2 })
      const placed = []
      words.forEach((word) => {
        let angle = Math.random() * Math.PI * 2, radius = 0, px = 0, py = 0, found = false
        for (let it = 0; it < 1200; it++) {
          const x = radius * Math.cos(angle), y = radius * Math.sin(angle)
          if (Math.abs(x) + word.boxW / 2 > 96 || Math.abs(y) + word.boxH / 2 > 70) { angle += 0.45; radius += 2.6 * 0.45 / (2 * Math.PI); continue }
          let ov = false
          for (const p of placed) { if (Math.abs(x - p.x) < (word.boxW + p.boxW) / 2 + 1.5 && Math.abs(y - p.y) < (word.boxH + p.boxH) / 2 + 1.5) { ov = true; break } }
          if (!ov) { px = x; py = y; found = true; break }
          angle += 0.45; radius += 2.6 * 0.45 / (2 * Math.PI)
        }
        word.x = px; word.y = py; word.found = found; if (found) placed.push(word)
      })
      const nodes = cg.selectAll('g').data(words.filter((d) => d.found)).enter().append('g').attr('transform', (d) => `translate(${d.x},${d.y})rotate(${d.rotate})`).style('opacity', 0)
      nodes.append('text').attr('text-anchor', 'middle').attr('dy', '0.35em').style('font-size', (d) => d.size + 'px').style('fill', (d) => d.color).style('font-weight', (d) => (d.size > 20 ? '700' : '500')).style('cursor', 'pointer').text((d) => d.text)
      nodes.transition().duration(450).delay((d, i) => i * 35).style('opacity', 1)
      nodes.on('mouseover', function (ev, d) { d3.select(this).raise(); show(ev, `<strong>${d.text}</strong><br>出现频次:${d.score}`) }).on('mousemove', moveTip).on('mouseout', hide)
      // 右侧信息
      const right = body.append('div').attr('class', 'm7-right')
      const row = right.append('div').attr('class', 'm7-info-row')
      const b1 = row.append('div').attr('class', 'm7-info')
      b1.append('h5').text('推荐地点')
      b1.append('p').html(`首选 <b>${recs[0].n}</b>（${recs[0].v} 条 / ${recs[0].s} 种），备选 ${recs[1].n}（${recs[1].v} 条 / ${recs[1].s} 种）。`)
      const b2 = row.append('div').attr('class', 'm7-info')
      b2.append('h5').text('目标鸟种')
      const bw = b2.append('p'); dRose[mi].b.forEach((b) => bw.append('span').attr('class', 'm7-tag').text(b)); bw.append('span').text(' 等')
      right.append('div').attr('class', 'm7-tiptext').style('border-left-color', sCol).text(ADV[mi])
    }
    M.forEach((m, mi) => {
      tabs.append('div').attr('class', 'm7-tab ' + seasonCls[mi] + (mi === activeMi ? ' on' : '')).text(m)
        .on('click', function () { activeMi = mi; tabs.selectAll('.m7-tab').classed('on', false); d3.select(this).classed('on', true); renderContent(mi) })
    })
    renderContent(activeMi)
  }

  /* ---- 初始渲染 + resize ---- */
  const resetSide = () => {
    d3.select(refs.s4.current).html('<div class="td-side-empty">悬停左侧矩阵的<br><b>鸟种名</b>或<b>月份</b><br>查看走势 / 排名</div>')
  }

  const renderStep = (s) => {
    if (s === 1) { r1(); r2(sw2) }
    else if (s === 2) { r3(sw3); r4(ht); resetSide() }
    else if (s === 3) { r5(sw5) }
    else if (s === 4) { r6(); r7() }
  }

  useEffect(() => {
    const renderAll = () => { r1(); r2(sw2); r3(sw3); r4(ht); resetSide(); r5(sw5); r6(); r7() }
    const id = requestAnimationFrame(renderAll)
    let to
    const onResize = () => { clearTimeout(to); to = setTimeout(renderAll, 200) }
    window.addEventListener('resize', onResize)
    return () => { cancelAnimationFrame(id); clearTimeout(to); window.removeEventListener('resize', onResize) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // 滚动到某个 step 时重渲染该组图表，重放入场动效
  useEffect(() => {
    if (!active) return
    const id = requestAnimationFrame(() => renderStep(step))
    return () => cancelAnimationFrame(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, step])

  useEffect(() => { r2(sw2) /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [sw2])
  useEffect(() => { r3(sw3) /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [sw3])
  useEffect(() => { r4(ht); resetSide() /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [ht])
  useEffect(() => { r5(sw5) /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [sw5])

  const SwBtns = ({ value, set, opts }) => (
    <div className="td-sw">
      {opts.map((o) => (
        <button key={o.v} className={value === o.v ? 'on' : ''} onClick={() => set(o.v)}>{o.t}</button>
      ))}
    </div>
  )

  return (
    <div className="time-dash">
      {/* ===== Step 1：年度总览 ===== */}
      <div className={`td-step ${step === 1 ? 'is-active' : ''}`}>
        <figure className="td-cell td-col td-col--rose">
          <Cap n="01" t="全年观鸟日历" sub="记录数 / 鸟种数 双玫瑰对比" />
          <div className="td-rose-row">
            <div className="td-rose"><span className="td-mini-lbl">记录数</span><div ref={refs.c1r} className="td-chart" /></div>
            <div className="td-rose"><span className="td-mini-lbl">鸟种数</span><div ref={refs.c1s} className="td-chart" /></div>
          </div>
        </figure>

        <figure className="td-cell td-col td-col--dual">
          <Cap n="02" t="记录数 vs 物种丰富度" sub="区分观测热度与生物多样性" />
          <SwBtns value={sw2} set={setSw2} opts={[{ v: 'dual', t: '双折线+差异带' }, { v: 'dualcal', t: '双日历对比' }]} />
          <div ref={refs.c2} className="td-chart" />
        </figure>
      </div>

      {/* ===== Step 2：季节结构 ===== */}
      <div className={`td-step ${step === 2 ? 'is-active' : ''}`}>
        <figure className="td-cell td-col td-col--season">
          <Cap n="03" t="季节构成" sub="居留型结构拆解" />
          <SwBtns value={sw3} set={setSw3} opts={[{ v: 'stack', t: '堆叠柱状图' }, { v: 'sankey', t: '桑基图' }]} />
          <div ref={refs.c3} className="td-chart" />
          <div ref={refs.c3leg} className="td-inline-legend" />
        </figure>

        <figure className="td-cell td-col td-col--heat">
          <Cap n="04" t="鸟种 × 月份热力矩阵" sub="36 旬粒度观测频次，支持居留型筛选；悬停鸟名 / 月份查看走势" />
          <div className="td-sw">
            {['all', '留鸟', '夏候鸟', '冬候鸟', '旅鸟'].map((f) => (
              <button key={f} className={ht === f ? 'on' : ''} onClick={() => setHt(f)}>{f === 'all' ? '全部' : f}</button>
            ))}
          </div>
          <div className="td-heat-row">
            <div ref={refs.c4} className="td-chart td-heat-scroll" />
            <div ref={refs.s4} className="td-side" />
          </div>
        </figure>
      </div>

      {/* ===== Step 3：地点差异 ===== */}
      <div className={`td-step ${step === 3 ? 'is-active' : ''}`}>
        <figure className="td-cell td-col td-col--loc">
           <Cap n="05" t="地点差异" sub="不同地点的观测特征对比" />
          <SwBtns value={sw5} set={setSw5} opts={[{ v: 'parallel', t: '平行坐标+筛选' }, { v: 'chord', t: '和弦图' }]} />
          <div ref={refs.c5} className="td-chart" />
        </figure>

        <aside className="td-cell td-aside">
          <div className="td-aside__h">如何阅读</div>
          <p>每条折线代表一个观鸟地点全年 12 个月的记录强度。线条越高，说明该月在此地越容易遇见鸟类。</p>
          <p>点击下方地点卡片可开关对比；切换「和弦图」可查看地点之间的物候相似度。</p>
          <ul className="td-aside__legend">
            <li><i style={{ background: LOCATION_COLORS.xixi }} />西溪湿地</li>
            <li><i style={{ background: LOCATION_COLORS.xihu }} />西湖</li>
            <li><i style={{ background: LOCATION_COLORS.qiantang }} />钱塘江</li>
            <li><i style={{ background: LOCATION_COLORS.liangzhu }} />良渚遗址</li>
          </ul>
        </aside>
      </div>

      {/* ===== Step 4：功能群季节性 ===== */}
      <div className={`td-step ${step === 4 ? 'is-active' : ''}`}>
        <figure className="td-cell td-col td-col--guild">
          <Cap n="06" t="功能群季节性" sub="功能群对全年观测流的贡献" />
          <div ref={refs.c6} className="td-chart" />
        </figure>

        <figure className="td-cell td-col td-col--month">
          <Cap n="07" t="最佳观鸟月份推荐" sub="点击月份活页查看推荐地点与目标鸟种" deco="Recommended Months" />
          <div ref={refs.c7} className="td-chart" />
        </figure>
      </div>

      <div ref={refs.tip} className="td-tip" />
    </div>
  )
}

function Cap({ n, t, sub, deco }) {
  return (
    <figcaption className="td-cap">
      <span className="td-cap__n">{n}</span>
      {deco ? (
        <div className="section-title-deco section-title-deco--td">
          <h3 className="td-cap__t">{t}</h3>
          <span aria-hidden="true">{deco}</span>
        </div>
      ) : (
        <span className="td-cap__t">{t}</span>
      )}
      <span className="td-cap__sub">{sub}</span>
    </figcaption>
  )
}
