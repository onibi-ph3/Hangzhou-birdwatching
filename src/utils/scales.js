/**
 * scales.js —— 轻量比例尺工具（不依赖 d3）
 * 用于把数据值映射到半径、颜色、坐标等视觉通道。
 */

export const clamp = (v, min, max) => Math.max(min, Math.min(max, v))

/** 线性比例尺 */
export const linearScale = (domain, range) => {
  const [d0, d1] = domain
  const [r0, r1] = range
  return (value) => {
    if (d1 === d0) return r0
    const t = (value - d0) / (d1 - d0)
    return r0 + clamp(t, 0, 1) * (r1 - r0)
  }
}

/** 平方根比例尺（气泡面积感更准确） */
export const sqrtScale = (domain, range) => {
  const [d0, d1] = domain
  const [r0, r1] = range
  return (value) => {
    if (d1 === d0) return r0
    const t = clamp((value - d0) / (d1 - d0), 0, 1)
    return r0 + Math.sqrt(t) * (r1 - r0)
  }
}

const hexToRgb = (hex) => {
  const h = hex.replace('#', '')
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  }
}

const rgbToHex = ({ r, g, b }) =>
  '#' + [r, g, b].map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('')

/** 两色之间的线性插值（用于浅青 → 深蓝） */
export const colorScale = (domain, [c0, c1]) => {
  const a = hexToRgb(c0)
  const b = hexToRgb(c1)
  const [d0, d1] = domain
  return (value) => {
    const t = d1 === d0 ? 0 : clamp((value - d0) / (d1 - d0), 0, 1)
    return rgbToHex({
      r: a.r + (b.r - a.r) * t,
      g: a.g + (b.g - a.g) * t,
      b: a.b + (b.b - a.b) * t,
    })
  }
}

export const extent = (arr, accessor = (d) => d) => {
  let min = Infinity
  let max = -Infinity
  for (const item of arr) {
    const v = accessor(item)
    if (v < min) min = v
    if (v > max) max = v
  }
  return [min, max]
}

export const formatNumber = (n) => {
  if (n == null) return '—'
  return n.toLocaleString('en-US')
}
