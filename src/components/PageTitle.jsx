import './PageTitle.css'

/**
 * PageTitle —— 每页右上角的宋体大标题 + 1~2 句简介。
 * index 用于编号（01 / 02 / 03）。
 */
export default function PageTitle({ index, title, en, intro, align = 'right' }) {
  return (
    <div className={`page-title page-title--${align}`}>
      <div className="page-title__index">{index}</div>
      <h2 className="page-title__zh">{title}</h2>
      <div className="page-title__en">{en}</div>
      <p className="page-title__intro">{intro}</p>
    </div>
  )
}
