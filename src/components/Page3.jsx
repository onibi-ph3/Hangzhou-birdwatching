import { useEffect, useRef, useState } from 'react'
import PageTitle from './PageTitle'
import TimeDashboard from './TimeDashboard'
import './Page3.css'

/**
 * Page3 —— 「什么时候更容易看到鸟」
 *
 * 固定标题 + 图表分屏滚动叙事：
 *  - .page3__pin 使用 position: sticky 在 Page 3 区间内钉住整屏；
 *  - 标题与 step indicator 固定在钉住的视口里，滚动时不移动；
 *  - 下方 5 个 trigger（4 个 step + 1 个缓冲）提供 scroll-snap 落点与滚动行程；
 *  - IntersectionObserver 监听 trigger，按滚动进度切换 activeStep（1–4）；
 *  - TimeDashboard 根据 activeStep 做淡入淡出 + 轻微位移的整组图表切换。
 */

const STEPS = [
  { n: '01', label: '年度总览' },
  { n: '02', label: '季节结构' },
  { n: '03', label: '地点差异' },
  { n: '04', label: '功能群季节性' },
]

export default function Page3({ title, active, onActive }) {
  const [step, setStep] = useState(1)
  // 5 个 trigger：前 4 个为 step 落点，最后 1 个为离场缓冲（保持 step4 完整呈现）
  const triggerRefs = useRef([])

  useEffect(() => {
    const els = triggerRefs.current.filter(Boolean)
    if (!els.length) return

    const obs = new IntersectionObserver(
      (entries) => {
        let entered = false
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          entered = true
          const s = Number(entry.target.dataset.step)
          if (s) setStep(s)
        })
        if (entered) onActive?.(3)
      },
      // 视口中线穿过某个 trigger 时即视为当前 step
      { rootMargin: '-48% 0px -48% 0px', threshold: 0 }
    )
    els.forEach((el) => obs.observe(el))
    return () => obs.disconnect()
  }, [onActive])

  const goToStep = (i) => {
    const el = triggerRefs.current[i - 1]
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <section className={`page3 ${active ? 'is-active' : ''}`}>
      <div className="page3__pin">
        <div className="page3__main">
          <div className="page3__bar">
            <nav className="page3__rail" aria-label="时间分析步骤">
              {STEPS.map((s, i) => (
                <button
                  key={s.n}
                  className={`p3-step ${step === i + 1 ? 'is-on' : ''}`}
                  onClick={() => goToStep(i + 1)}
                >
                  <span className="p3-step__n">{s.n}</span>
                  <span className="p3-step__label">{s.label}</span>
                </button>
              ))}
            </nav>
            <PageTitle {...title} />
          </div>
          <div className="page3__stage">
            <TimeDashboard active={active} step={step} />
          </div>
        </div>
      </div>

      {/* 滚动触发器：提供 snap 落点 + 滚动行程 */}
      <div className="page3__triggers" aria-hidden="true">
        {STEPS.map((s, i) => (
          <div
            key={s.n}
            ref={(el) => (triggerRefs.current[i] = el)}
            data-step={i + 1}
            className="p3-trigger"
          />
        ))}
        <div
          ref={(el) => (triggerRefs.current[4] = el)}
          className="p3-trigger p3-trigger--buffer"
        />
      </div>
    </section>
  )
}
