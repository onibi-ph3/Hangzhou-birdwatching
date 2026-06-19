import { useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import './Tooltip.css'

const TOOLTIP_WIDTH = 260
const TOOLTIP_GAP = 14
const VIEWPORT_PAD = 12
const TOOLTIP_FALLBACK_HEIGHT = 220

const clamp = (value, min, max) => Math.max(min, Math.min(value, max))

/**
 * Tooltip —— 跟随鼠标的浮层。
 * 由父组件控制显隐与位置（相对于 viewport 的 left/top）。
 */
export default function Tooltip({ visible, x, y, children }) {
  const tooltipRef = useRef(null)
  const [tooltipHeight, setTooltipHeight] = useState(TOOLTIP_FALLBACK_HEIGHT)

  useLayoutEffect(() => {
    if (!visible || !tooltipRef.current) return
    setTooltipHeight(tooltipRef.current.getBoundingClientRect().height)
  }, [visible, x, y, children])

  if (!visible) return null
  if (typeof document === 'undefined') return null

  const viewportWidth = typeof window === 'undefined' ? 1440 : window.innerWidth
  const viewportHeight = typeof window === 'undefined' ? 900 : window.innerHeight
  const hasRightSpace = x + TOOLTIP_GAP + TOOLTIP_WIDTH <= viewportWidth - VIEWPORT_PAD
  const left = hasRightSpace
    ? clamp(x + TOOLTIP_GAP, VIEWPORT_PAD, viewportWidth - TOOLTIP_WIDTH - VIEWPORT_PAD)
    : clamp(x - TOOLTIP_GAP - TOOLTIP_WIDTH, VIEWPORT_PAD, viewportWidth - TOOLTIP_WIDTH - VIEWPORT_PAD)
  const top = clamp(y + TOOLTIP_GAP, VIEWPORT_PAD, viewportHeight - tooltipHeight - VIEWPORT_PAD)

  return createPortal(
    <div
      ref={tooltipRef}
      className={`bw-tooltip ${hasRightSpace ? 'bw-tooltip--right' : 'bw-tooltip--left'}`}
      style={{ left, top }}
      role="tooltip"
      aria-hidden={!visible}
    >
      {children}
    </div>,
    document.body,
  )
}
