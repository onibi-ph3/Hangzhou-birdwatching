import { useEffect, useRef, useState } from 'react'

/**
 * ScrollSection —— 滚动叙事区块。
 * 使用 IntersectionObserver：当区块进入视口中心带时，
 * 触发 onActive(scene) 改变 activeScene，并加上 .is-seen 实现淡入。
 */
export default function ScrollSection({ scene, onActive, className = '', children }) {
  const ref = useRef(null)
  const [seen, setSeen] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setSeen(true)
            onActive?.(scene)
          }
        })
      },
      { rootMargin: '-42% 0px -42% 0px', threshold: 0 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [scene, onActive])

  return (
    <section
      ref={ref}
      data-scene={scene}
      className={`scroll-section ${className} ${seen ? 'is-seen' : ''}`}
    >
      {children}
    </section>
  )
}
