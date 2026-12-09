import { flushSync } from 'react-dom'

export function supportsViewTransitions() {
  return typeof document !== 'undefined' && typeof document.startViewTransition === 'function'
}

export function runViewTransition(update) {
  if (!supportsViewTransitions()) {
    update()
    return false
  }

  document.startViewTransition(() => {
    flushSync(update)
  })
  return true
}
