import { useEffect } from 'react'

export function useBlurReveal(scopeRef, deps = []) {
  useEffect(() => {
    const root = scopeRef.current
    if (!root) return undefined

    const elements = Array.from(root.querySelectorAll('[data-blur-reveal]:not(.is-visible)'))
    if (!elements.length) return undefined

    const reveal = (element, index) => {
      element.style.setProperty('--reveal-delay', `${Math.min(index, 8) * 80}ms`)
      element.classList.add('is-visible')
    }

    if (!('IntersectionObserver' in window)) {
      elements.forEach((element, index) => reveal(element, index))
      return undefined
    }

    const observer = new IntersectionObserver((entries) => {
      entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        .forEach((entry, index) => {
          reveal(entry.target, index)
          observer.unobserve(entry.target)
        })
    }, { threshold: 0.1, rootMargin: '0px 0px -4% 0px' })

    elements.forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, deps)
}
