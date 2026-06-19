import './Header.css'

const NAV_TABS = [
  { page: 1, index: '01', label: '去哪里观鸟' },
  { page: 2, index: '02', label: '看见哪些鸟' },
  { page: 3, index: '03', label: '何时观鸟' },
]

/**
 * Header —— 极简顶栏。
 * 左侧为站点标识，右侧为纸质索引标签式页面导航。
 */
export default function Header({ activePage = 1, onSelectPage }) {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <div className="site-header__brand">
          <span className="site-header__mark" aria-hidden>🪶</span>
          <span className="site-header__name">杭州观鸟手册</span>
          <span className="site-header__en">Hangzhou Birdwatching Handbook</span>
        </div>
        <nav className="site-header__tabs" aria-label="页面导航">
          {NAV_TABS.map((tab) => (
            <button
              key={tab.page}
              className={`nav-tab ${activePage === tab.page ? 'active' : ''}`}
              type="button"
              onClick={() => onSelectPage?.(tab.page)}
              aria-current={activePage === tab.page ? 'page' : undefined}
            >
              <span className="nav-tab__index">{tab.index}</span>
              <span className="nav-tab__label">{tab.label}</span>
            </button>
          ))}
        </nav>
      </div>
    </header>
  )
}
