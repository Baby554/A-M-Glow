import { Fragment, useEffect, useRef } from 'react'

export default function MaskReveal({ text, className = '', delay = 0 }) {
  const ref = useRef(null)

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      ref.current?.classList.add('is-visible')
    })
    return () => cancelAnimationFrame(frame)
  }, [])

  const words = String(text).split(' ')

  return (
    <span className={`mask-reveal ${className}`.trim()} ref={ref}>
      {words.map((word, index) => (
        <Fragment key={`${word}-${index}`}>
          <span className="mask-line">
            <span className="mask-word" style={{ '--word-delay': `${delay + index * 65}ms` }}>
              {word}
            </span>
          </span>
          {index < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </span>
  )
}
