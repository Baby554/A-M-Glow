import { useEffect, useRef } from 'react'

export default function MagneticButton({ href, children, className = '', ...props }) {
  const ref = useRef(null)

  useEffect(() => {
    const element = ref.current
    if (!element) return undefined

    let frame = 0

    function reset() {
      element.classList.remove('is-magnetic')
      element.style.setProperty('--mag-x', '0px')
      element.style.setProperty('--mag-y', '0px')
    }

    function handleMove(event) {
      const x = event.clientX
      const y = event.clientY
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const rect = element.getBoundingClientRect()
        const nearestX = Math.max(rect.left, Math.min(x, rect.right))
        const nearestY = Math.max(rect.top, Math.min(y, rect.bottom))
        const distance = Math.hypot(x - nearestX, y - nearestY)

        if (distance <= 40) {
          const moveX = (x - (rect.left + rect.width / 2)) * 0.3
          const moveY = (y - (rect.top + rect.height / 2)) * 0.4
          element.classList.add('is-magnetic')
          element.style.setProperty('--mag-x', `${Math.max(-28, Math.min(28, moveX)).toFixed(1)}px`)
          element.style.setProperty('--mag-y', `${Math.max(-22, Math.min(22, moveY)).toFixed(1)}px`)
        } else {
          reset()
        }
      })
    }

    window.addEventListener('pointermove', handleMove, { passive: true })
    window.addEventListener('pointerdown', handleMove, { passive: true })
    window.addEventListener('pointerup', reset)
    window.addEventListener('pointercancel', reset)

    return () => {
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerdown', handleMove)
      window.removeEventListener('pointerup', reset)
      window.removeEventListener('pointercancel', reset)
      cancelAnimationFrame(frame)
    }
  }, [])

  const classes = `button liquid magnetic ${className}`.trim()

  if (href) {
    return (
      <a ref={ref} href={href} className={classes} {...props}>
        <span className="liquid-content">{children}</span>
      </a>
    )
  }

  return (
    <button ref={ref} type="button" className={classes} {...props}>
      <span className="liquid-content">{children}</span>
    </button>
  )
}
