import './Header.css'

/**
 * Header —— 极简顶栏。
 * 只有 logo / 站点标识 + 标题，右侧一个无功能的菜单 icon（占位）。
 * 不含任何筛选控件（筛选通过图表 hover / click 完成）。
 */
export default function Header() {
  return (
    <header className="site-header">
      <div className="site-header__brand">
        <span className="site-header__mark" aria-hidden>🪶</span>
        <span className="site-header__name">杭州观鸟地图</span>
        <span className="site-header__en">Hangzhou Birdwatching Map</span>
      </div>
      <button className="site-header__menu" aria-label="菜单" type="button">
        <span /><span /><span />
      </button>
    </header>
  )
}
