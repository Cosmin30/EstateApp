import { useEffect, useRef, useState } from 'react'

const formatNumber = new Intl.NumberFormat('ro-RO')

export function AnimatedCounter({ value, suffix = '' }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [count, setCount] = useState(() =>
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? value : 0,
  )

  useEffect(() => {
    const element = ref.current
    if (!element) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      const frame = requestAnimationFrame(() => setCount(value))
      return () => cancelAnimationFrame(frame)
    }

    let frame = 0
    let started = false
    const animate = () => {
      if (started) return
      started = true
      let start: number | undefined
      const tick = (time: number) => {
        start ??= time
        const progress = Math.min((time - start) / 1400, 1)
        const eased = 1 - (1 - progress) ** 3
        setCount(Math.round(value * eased))
        if (progress < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }

    const observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        animate()
        observer?.disconnect()
      }
    }, { threshold: 0.25 })
    if (observer) observer.observe(element)
    else animate()
    return () => {
      observer?.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [value])

  return <span ref={ref}>
    <span aria-hidden="true">{formatNumber.format(count)}{suffix}</span>
    <span className="sr-only">{formatNumber.format(value)}{suffix}</span>
  </span>
}
