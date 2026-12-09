import { useEffect, useRef } from 'react'
import MaskReveal from './MaskReveal'

const CARDS = [
  { icon: '🚚', title: 'Envíos a todo el país', text: 'Recibí tu pedido donde estés, con seguimiento y cuidado en cada entrega.', size: 'large' },
  { icon: '✨', title: 'Colecciones nuevas', text: 'Renovamos el catálogo cada mes con tendencias que realmente se usan.' },
  { icon: '🎁', title: 'Descuentos por cantidad', text: 'Más unidades, mejor precio. El ahorro se aplica solo en el carrito.' },
  { icon: '💬', title: 'Atención por WhatsApp', text: 'Consultá talles, colores o disponibilidad y cerramos el pedido al toque.', size: 'wide' },
  { icon: '🧵', title: 'Calidad que se nota', text: 'Telas suaves, costuras cuidadas y terminaciones premium.' },
  { icon: '💳', title: 'Pago fácil', text: 'Coordiná la forma de pago que te quede más cómoda por WhatsApp.' },
]

export default function BentoSection() {
  const frame = useRef(0)

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  function handleMove(event) {
    const card = event.target.closest('.bento-card')
    if (!card) return
    const x = event.clientX
    const y = event.clientY
    const rect = card.getBoundingClientRect()
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(() => {
      card.style.setProperty('--mouse-x', `${x - rect.left}px`)
      card.style.setProperty('--mouse-y', `${y - rect.top}px`)
    })
  }

  return (
    <section className="section bento-section" id="beneficios">
      <div className="section-heading" data-blur-reveal>
        <span className="eyebrow">La experiencia Glow</span>
        <h2><MaskReveal text="Más que ropa, una forma de brillar" /></h2>
        <p>Detalles que hacen la diferencia en cada pedido.</p>
      </div>
      <div className="bento-grid" onPointerMove={handleMove} onPointerDown={handleMove}>
        {CARDS.map((card) => (
          <article className={`bento-card ${card.size || ''}`} key={card.title}>
            <span className="bento-icon" data-blur-reveal>{card.icon}</span>
            <div className="bento-copy" data-blur-reveal>
              <h3>{card.title}</h3>
              <p>{card.text}</p>
            </div>
            <span className="bento-arrow">↗</span>
          </article>
        ))}
      </div>
    </section>
  )
}
