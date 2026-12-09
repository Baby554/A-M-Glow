import { useState } from 'react'
import { applyQuantityDiscount, formatPrice, getProductImages, productOrderMessage, quantityDiscount, whatsappUrl } from '../data/store'

export default function ProductDetail({ product, categoryName, store, discountRules, onClose, onAdd, fallback }) {
  const [qty, setQty] = useState(1)
  const [imageFailed, setImageFailed] = useState(false)
  const [activeImage, setActiveImage] = useState(0)
  const images = getProductImages(product)
  const percent = quantityDiscount(qty, discountRules)
  const priced = applyQuantityDiscount({ ...product, qty }, discountRules)
  const consultLink = whatsappUrl(
    store.whatsapp,
    productOrderMessage(store, product, qty, discountRules),
  )

  function addAndClose() {
    onAdd(product, qty)
    onClose()
  }

  return (
    <div
      className={fallback ? 'detail-overlay detail-fallback' : 'detail-overlay'}
      onClick={onClose}
    >
      <div className="detail-panel" onClick={(event) => event.stopPropagation()}>
        <button type="button" className="detail-close" onClick={onClose} aria-label="Cerrar detalle">✕</button>

        <div
          className="detail-visual"
          style={{
            background: product.color || '#f6f6f6',
            viewTransitionName: `product-image-${product.id}`,
          }}
        >
          {images.length && !imageFailed ? (
            <img src={images[activeImage] || images[0]} alt={product.name} onError={() => setImageFailed(true)} />
          ) : (
            <span>{product.emoji || '🛍️'}</span>
          )}
          {images.length > 1 && (
            <div className="image-thumbs detail-thumbs" aria-label="Colores disponibles">
              {images.map((url, index) => (
                <button
                  type="button"
                  key={`${url}-${index}`}
                  className={index === activeImage ? 'image-thumb active' : 'image-thumb'}
                  onClick={() => { setActiveImage(index); setImageFailed(false) }}
                  aria-label={`Ver foto ${index + 1}`}
                >
                  <img src={url} alt="" />
                </button>
              ))}
            </div>
          )}
          {product.badge && <span className="detail-badge">{product.badge}</span>}
        </div>

        <div className="detail-info">
          <span className="detail-category">{categoryName}</span>
          <h2 style={{ viewTransitionName: `product-title-${product.id}` }}>{product.name}</h2>
          <p className="detail-description">{product.description}</p>

          <div className="detail-price">
            <strong>{formatPrice(priced.unit, store.currency)}</strong>
            {percent > 0 && <span className="detail-off">-{percent}% por cantidad</span>}
          </div>
          {Number(product.oldPrice) > 0 && (
            <s className="detail-old">{formatPrice(product.oldPrice, store.currency)}</s>
          )}
          {qty > 1 && (
            <p className="detail-line-total">
              Total por {qty} unidades: {formatPrice(priced.subtotal, store.currency)}
            </p>
          )}

          <div className="detail-actions">
            <div className="qty-stepper">
              <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Restar">−</button>
              <span>{qty}</span>
              <button type="button" onClick={() => setQty((q) => q + 1)} aria-label="Sumar">+</button>
            </div>
            <button type="button" className="button primary" onClick={addAndClose}>
              Agregar al pedido
            </button>
          </div>

          <a className="detail-whatsapp button primary full" href={consultLink} target="_blank" rel="noreferrer">
            Pedir por WhatsApp con un toque ↗
          </a>
        </div>
      </div>
    </div>
  )
}
