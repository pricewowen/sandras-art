'use client'

// IntersectionObserver wrapper that adds scroll-in animation classes to children.
// Marketing bands on home and similar pages. No data fetch. Pure presentation.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

type ScrollRevealVariant =
  | 'fade-up'
  | 'slide-left'
  | 'slide-right'
  | 'scale'

interface ScrollRevealProps {
  children: ReactNode
  className?: string
  // CSS variant name. Maps to .scroll-reveal--* rules.
  variant?: ScrollRevealVariant
  // Optional stagger in ms. Becomes --scroll-reveal-delay for CSS.
  delay?: number
  // When true, stays visible after the first intersect. When false, toggles on scroll.
  once?: boolean
  // Fraction of the element that must be visible before reveal.
  threshold?: number
  // Expands or shrinks the observer root. Negative bottom delays the reveal a bit.
  rootMargin?: string
}

/**
 * Scroll-triggered reveal wrapper for marketing bands.
 * once keeps the visible class after the first intersect. Otherwise it toggles.
 */
export default function ScrollReveal({
  children,
  className = '',
  variant = 'fade-up',
  delay = 0,
  once = false,
  threshold = 0.18,
  rootMargin = '0px 0px -6% 0px',
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const [reduceMotion, setReduceMotion] = useState(false)

  // Respect prefers-reduced-motion by showing content immediately with no observer.
  useEffect(() => {
    setReduceMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  }, [])

  // IntersectionObserver flips visible so CSS variants can animate into view.
  useEffect(() => {
    const el = ref.current
    if (!el) return

    if (reduceMotion) {
      setVisible(true)
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          // once disconnects so later scroll-outs do not hide the content again.
          if (once) observer.disconnect()
        } else if (!once) {
          setVisible(false)
        }
      },
      { threshold, rootMargin },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [once, threshold, rootMargin, reduceMotion])

  // Optional stagger delay is passed through a CSS custom property.
  const style: CSSProperties | undefined = delay
    ? ({ '--scroll-reveal-delay': `${delay}ms` } as CSSProperties)
    : undefined

  const classes = [
    'scroll-reveal',
    `scroll-reveal--${variant}`,
    visible ? 'scroll-reveal--visible' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div ref={ref} className={classes} style={style}>
      {children}
    </div>
  )
}
