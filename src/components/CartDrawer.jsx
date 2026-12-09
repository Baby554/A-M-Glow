import { buildOrderMessage, formatPrice, getProductImages, whatsappUrl } from '../data/store'

export default function CartDrawer({ open, onClose, store, cart, total, subtotal, savings, onChangeQty, onRemove }) {
  if (!open) return null

  const orderLink = whatsappUrl(store.whatsapp, buildOrderMessage(store, cart, total, subtotal))

  return (
    <div className="cart-overlay" onClick={onClose}>
      <aside className="cart-drawer" onClick={(event) => event.stopPropagation()}>
        <header className="cart-header">
          <h2>Tu pedido</h2>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Cerrar">✕</button>
        </header>

        {cart.length === 0 ? (
          <div className="cart-empty">
            <span>🛍️</span>
            <p>Tu carrito está vacío.</p>
            <small>Agregá productos desde el catálogo.</small>
          </div>
        ) : (
          <>
            <div className="cart-items">
              {cart.map((item) => (
                <div className="cart-item" key={item.id}>
                  <div
                    className="cart-item-visual"
                    style={{ background: item.color || '#f4f4f4' }}
                  >
                    {getProductImages(item)[0]
                      ? <img src={getProductImages(item)[0]} alt="" />
                      : <span>{item.emoji}</span>}
                  </div>
                  <div className="cart-item-info">
                    <strong>{item.name}</strong>
                    <small>
                      {formatPrice(item.unit ?? item.price, store.currency)} c/u
                      {item.percent > 0 && <span className="cart-discount">-{item.percent}% x cant.</span>}
                    </small>
                    <div className="cart-item-controls">
                      <div className="qty-stepper small">
                        <button type="button" onClick={() => onChangeQty(item.id, -1)} aria-label="Restar">−</button>
                        <span>{item.qty}</span>
                        <button type="button" onClick={() => onChangeQty(item.id, 1)} aria-label="Sumar">+</button>
                      </div>
                      <button type="button" className="remove-button" onClick={() => onRemove(item.id)}>
                        Eliminar
                      </button>
                    </div>
                  </div>
                  <strong className="cart-item-total">
                    {formatPrice(item.subtotal ?? item.price * item.qty, store.currency)}
                  </strong>
                </div>
              ))}
            </div>

            <div className="cart-footer">
              {savings > 0 && (
                <div className="cart-savings">
                  <span>Subtotal</span>
                  <s>{formatPrice(subtotal, store.currency)}</s>
                  <strong>Ahorrás {formatPrice(savings, store.currency)}</strong>
                </div>
              )}
              <div className="cart-total">
                <span>Total</span>
                <strong>{formatPrice(total, store.currency)}</strong>
              </div>
              <a className="button primary full" href={orderLink} target="_blank" rel="noreferrer">
                Enviar pedido por WhatsApp
              </a>
              <small>Se abrirá WhatsApp con el detalle del pedido.</small>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}
