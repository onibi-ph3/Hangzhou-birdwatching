import './Tooltip.css'

/**
 * Tooltip —— 跟随鼠标的浮层。
 * 由父组件控制显隐与位置（相对于 viewport 的 left/top）。
 */
export default function Tooltip({ visible, x, y, children }) {
  if (!visible) return null
  return (
    <div
      className="bw-tooltip"
      style={{ left: x, top: y }}
      role="tooltip"
      aria-hidden={!visible}
    >
      {children}
    </div>
  )
}
