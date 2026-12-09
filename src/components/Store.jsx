import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { applyQuantityDiscount, formatPrice, getProductImages, productOrderMessage, sortProducts, whatsappUrl } from '../data/store'
import CartDrawer from './CartDrawer'
import Aurora from './Aurora'
import BentoSection from './BentoSection'
import MagneticButton from './MagneticButton'
import ProductDetail from './ProductDetail'
import { runViewTransition, supportsViewTransitions } from '../utils/viewTransition'
import { useBlurReveal } from '../hooks/useBlurReveal'
import MaskReveal from './MaskReveal'

gsap.registerPlugin(ScrollTrigger)

const SORT_OPTIONS = [
  { id: 'default', label: 'Destacados' },
  { id: 'newest', label: 'Más nuevos' },
  { id: 'oldest', label: 'Más antiguos' },
  { id: 'price-asc', label: 'Menor precio' },
  { id: 'price-desc', label: 'Mayor precio' },
  { id: 'az', label: 'A–Z' },
]

function tiltMove(event) {
  const element = event.currentTarget
  const rect = element.getBoundingClientRect()
  const x = (event.clientX - rect.left) / rect.width - 0.5
  const y = (event.clientY - rect.top) / rect.height - 0.5
  element.style.setProperty('--rx', `${(-y * 12).toFixed(2)}deg`)
  element.style.setProperty('--ry', `${(x * 12).toFixed(2)}deg`)
}

function tiltReset(event) {
  event.currentTarget.style.setProperty('--rx', '0deg')
  event.currentTarget.style.setProperty('--ry', '0deg')
}

function ProductCard({ product, store, discountRules, onAdd, onOpen, detailOpen }) {
  const [qty, setQty] = useState(1)
  const [imageFailed, setImageFailed] = useState(false)
  const [activeImage, setActiveImage] = useState(0)
  const images = getProductImages(product)
  const nextDiscount = discountRules
    .filter((rule) => Number(qty) < Number(rule.min))
    .sort((a, b) => a.min - b.min)[0]
  const quickOrderLink = whatsappUrl(
    store.whatsapp,
    productOrderMessage(store, product, qty, discountRules),
  )

  return (
    <article className="product-card tilt" onMouseMove={tiltMove} onMouseLeave={tiltReset}>
      <span className="card-shine" aria-hidden="true" />
      <div
        className="product-visual"
        style={{
          background: product.color || '#f6f6f6',
          viewTransitionName: detailOpen ? 'none' : `product-image-${product.id}`,
        }}
        role="button"
        tabIndex={0}
        onClick={() => onOpen(product)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            onOpen(product)
          }
        }}
        aria-label={`Ver detalle de ${product.name}`}
      >
        {images.length && !imageFailed ? (
          <img src={images[activeImage] || images[0]} alt={product.name} onError={() => setImageFailed(true)} />
        ) : (
          <span className="product-emoji">{product.emoji || '🛍️'}</span>
        )}
        <span className="visual-grid" aria-hidden="true" />
        {images.length > 1 && (
          <div className="image-thumbs" aria-label="Colores disponibles">
            {images.map((url, index) => (
              <button
                type="button"
                key={`${url}-${index}`}
                className={index === activeImage ? 'image-thumb active' : 'image-thumb'}
                onClick={(event) => { event.stopPropagation(); setActiveImage(index); setImageFailed(false) }}
                aria-label={`Ver foto ${index + 1}`}
              >
                <img src={url} alt="" />
              </button>
            ))}
          </div>
        )}
        {product.badge && <span className="product-badge">{product.badge}</span>}
        {Number(product.oldPrice) > 0 && (
          <span className="product-discount">
            -{Math.round((1 - product.price / product.oldPrice) * 100)}%
          </span>
        )}
      </div>
      <div className="product-body">
        <h3
          className="product-title"
          style={{ viewTransitionName: detailOpen ? 'none' : `product-title-${product.id}` }}
          role="button"
          tabIndex={0}
          onClick={() => onOpen(product)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              onOpen(product)
            }
          }}
        >
          {product.name}
        </h3>
        <p className="product-description">{product.description}</p>
        <div className="product-price">
          <strong>{formatPrice(product.price, store.currency)}</strong>
          {Number(product.oldPrice) > 0 && <s>{formatPrice(product.oldPrice, store.currency)}</s>}
        </div>
        <div className="product-actions">
          <div className="qty-stepper" aria-label="Cantidad">
            <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Restar">−</button>
            <span>{qty}</span>
            <button type="button" onClick={() => setQty((q) => q + 1)} aria-label="Sumar">+</button>
          </div>
          <button type="button" className="add-button" onClick={() => onAdd(product, qty)}>
            Agregar <span>↗</span>
          </button>
          <a
            className="quick-wa"
            href={quickOrderLink}
            target="_blank"
            rel="noreferrer"
            aria-label={`Pedir ${product.name} por WhatsApp`}
            title="Pedir por WhatsApp con un toque"
          >
            💬
          </a>
        </div>
        {nextDiscount && (
          <small className="qty-hint">Llevá {nextDiscount.min}+ y obtené {nextDiscount.percent}% off</small>
        )}
      </div>
    </article>
  )
}

export default function Store({ store, onAdmin }) {
  const [audienceId, setAudienceId] = useState(store.audiences[0]?.id || '')
  const [category, setCategory] = useState('all')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('default')
  const [cart, setCart] = useState([])
  const [cartOpen, setCartOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [transitionFallback, setTransitionFallback] = useState(false)
  const scope = useRef(null)

  const audience = store.audiences.find((item) => item.id === audienceId) || store.audiences[0]
  const activeAudienceId = audience?.id || ''

  const sectionCategories = useMemo(
    () => store.categories.filter((item) => item.audience === activeAudienceId),
    [store.categories, activeAudienceId],
  )

  const baseProducts = useMemo(
    () => store.products.filter((product) =>
      product.audience === activeAudienceId &&
      (category === 'all' || product.category === category)),
    [store.products, activeAudienceId, category],
  )

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase()
    const matches = query
      ? store.products.filter((product) =>
        `${product.name} ${product.description || ''}`.toLowerCase().includes(query))
      : baseProducts
    return sortProducts(matches, sort)
  }, [baseProducts, store.products, search, sort])

  useLayoutEffect(() => {
    const context = gsap.context(() => {
      const heroTrigger = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
      gsap.to('.parallax-orb-a', { yPercent: 45, xPercent: -10, ease: 'none', scrollTrigger: heroTrigger })
      gsap.to('.parallax-orb-b', { yPercent: -32, xPercent: 16, ease: 'none', scrollTrigger: heroTrigger })
      gsap.to('.hero-core', { yPercent: 18, rotate: 8, ease: 'none', scrollTrigger: heroTrigger })
      gsap.to('.marquee-track', {
        xPercent: -50,
        ease: 'none',
        scrollTrigger: { trigger: '.marquee', start: 'top bottom', end: 'bottom top', scrub: true },
      })
      gsap.to('.cta-glow', {
        scale: 1.3,
        ease: 'none',
        scrollTrigger: { trigger: '.cta-band', start: 'top bottom', end: 'bottom top', scrub: true },
      })
    }, scope)

    return () => context.revert()
  }, [])

  useBlurReveal(scope, [audienceId, category, search, sort, visibleProducts.length])

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0)
  const cartDetails = cart.map((item) => applyQuantityDiscount(item, store.bulkDiscounts))
  const subtotal = cartDetails.reduce((sum, item) => sum + item.price * item.qty, 0)
  const total = cartDetails.reduce((sum, item) => sum + item.subtotal, 0)
  const savings = subtotal - total
  const orderLink = whatsappUrl(store.whatsapp, `Hola ${store.name}, quiero hacer un pedido.`)

  function addToCart(product, qty) {
    setCart((prev) => {
      const found = prev.find((item) => item.id === product.id)
      if (found) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + qty } : item)
      }
      return [...prev, { ...product, qty }]
    })
    setCartOpen(true)
  }

  function changeQty(id, delta) {
    setCart((prev) => prev
      .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
      .filter((item) => item.qty > 0))
  }

  function removeFromCart(id) {
    setCart((prev) => prev.filter((item) => item.id !== id))
  }

  function handleSearchSubmit(event) {
    event.preventDefault()
    document.getElementById('productos')?.scrollIntoView({ behavior: 'smooth' })
  }

  function selectCategory(id) {
    runViewTransition(() => {
      setCategory(id)
      setMenuOpen(false)
    })
    document.getElementById('productos')?.scrollIntoView({ behavior: 'smooth' })
  }

  function selectAudience(id) {
    runViewTransition(() => {
      setAudienceId(id)
      setCategory('all')
      setSearch('')
    })
  }

  function openProduct(product) {
    runViewTransition(() => {
      setSelectedProduct(product)
      setTransitionFallback(!supportsViewTransitions())
    })
  }

  function closeProduct() {
    runViewTransition(() => setSelectedProduct(null))
  }

  return (
    <div className="store" style={{ '--accent': store.accent || '#e91e8c' }} ref={scope}>
      <header className="site-header ios-glass-header">
        <div className="header-inner">
          <a className="brand" href="#inicio">
            <span className="brand-mark">A&amp;M</span>
            <span className="brand-name">{store.name}</span>
          </a>
          <nav className={menuOpen ? 'nav open' : 'nav'}>
            <a href="#inicio" onClick={() => setMenuOpen(false)}>Inicio</a>
            <a href="#colecciones" onClick={() => setMenuOpen(false)}>Colecciones</a>
            <a href="#categorias" onClick={() => setMenuOpen(false)}>Categorías</a>
            <a href="#productos" onClick={() => setMenuOpen(false)}>Productos</a>
          </nav>
          <div className="header-actions">
            <form className="search-box" role="search" onSubmit={handleSearchSubmit}>
              <button type="submit" className="search-submit" aria-label="Buscar productos">⌕</button>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar productos..."
                aria-label="Buscar productos"
              />
              {search && (
                <button type="button" onClick={() => setSearch('')} aria-label="Limpiar búsqueda">✕</button>
              )}
            </form>
            <button className="cart-button" type="button" onClick={() => setCartOpen(true)}>
              🛒 <span>{cartCount}</span>
            </button>
            <button
              className="menu-button"
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label="Menú"
            >
              ☰
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className="hero" id="inicio">
          <Aurora />
          <div className="hero-copy">
            <span className="hero-kicker" data-blur-reveal>Nueva temporada · 2026</span>
            <h1 className="hero-title">
              <MaskReveal text={store.name} />
              <small><MaskReveal text={store.tagline} delay={220} /></small>
            </h1>
            <p data-blur-reveal>{store.description}</p>
            <div className="hero-buttons" data-blur-reveal>
              <MagneticButton href="#colecciones" className="primary">Explorar colecciones</MagneticButton>
              <MagneticButton href={orderLink} className="glass" target="_blank" rel="noreferrer">
                Pedir por WhatsApp
              </MagneticButton>
            </div>
            <div className="hero-stats" data-blur-reveal>
              <span><strong>{store.audiences.length}</strong> colecciones</span>
              <span><strong>{store.products.length}</strong> productos</span>
              <span><strong>3D</strong> experiencia</span>
            </div>
          </div>

          <div className="hero-stage" data-blur-reveal>
            <div className="hero-ring ring-one parallax-orb-a" />
            <div className="hero-ring ring-two parallax-orb-b" />
            <div className="hero-core-wrap">
              <div className="hero-core">
                <span>{audience?.emoji || '✨'}</span>
                <small>{audience?.name || ''}</small>
              </div>
            </div>
            <div className="float-card f1 tilt" onMouseMove={tiltMove} onMouseLeave={tiltReset}>
              <span>👕</span><small>Nuevo</small>
            </div>
            <div className="float-card f2 tilt" onMouseMove={tiltMove} onMouseLeave={tiltReset}>
              <span>👟</span><small>Top</small>
            </div>
            <div className="float-card f3 tilt" onMouseMove={tiltMove} onMouseLeave={tiltReset}>
              <span>👜</span><small>Glow</small>
            </div>
          </div>
        </section>

        <div className="marquee" aria-hidden="true">
          <div className="marquee-track">
            <span>GLOW COLLECTION ✦ DAMAS ✦ CABALLEROS ✦ NUEVA TEMPORADA ✦ ENVÍOS A TODO EL PAÍS ✦&nbsp;</span>
            <span>GLOW COLLECTION ✦ DAMAS ✦ CABALLEROS ✦ NUEVA TEMPORADA ✦ ENVÍOS A TODO EL PAÍS ✦&nbsp;</span>
          </div>
        </div>

        <section className="section collections" id="colecciones">
          <div className="section-heading" data-blur-reveal>
            <span className="eyebrow">Elegí tu mundo</span>
            <h2><MaskReveal text="Dos colecciones, un mismo brillo" /></h2>
            <p>Tocá una sección para ver sus categorías y productos.</p>
          </div>
          <div className="audience-grid">
            {store.audiences.map((item) => (
              <div key={item.id} data-blur-reveal>
              <button
                type="button"
                className={`audience-card tilt ${activeAudienceId === item.id ? 'active' : ''}`}
                onMouseMove={tiltMove}
                onMouseLeave={tiltReset}
                onClick={() => selectAudience(item.id)}
              >
                <span className="audience-glow" aria-hidden="true" />
                <span className="audience-emoji">{item.emoji}</span>
                <span className="audience-info">
                  <strong>{item.name}</strong>
                  <small>{item.tagline}</small>
                  <em>
                    {store.products.filter((product) => product.audience === item.id).length} productos
                  </em>
                </span>
                <span className="audience-arrow">↗</span>
              </button>
              </div>
            ))}
          </div>
        </section>

        <BentoSection />

        <section className="section" id="categorias">
          <div className="section-heading" data-blur-reveal>
            <span className="eyebrow">{audience?.name || ''}</span>
            <h2><MaskReveal text="Categorías" /></h2>
            <p>Explorá {audience?.name?.toLowerCase() || ''} por categoría.</p>
          </div>
          <div className="category-grid">
            {sectionCategories.map((item) => (
              <div key={item.id} data-blur-reveal>
              <button
                type="button"
                className={`category-card tilt ${category === item.id ? 'active' : ''}`}
                onMouseMove={tiltMove}
                onMouseLeave={tiltReset}
                onClick={() => selectCategory(item.id)}
              >
                <span className="category-emoji">{item.emoji}</span>
                <strong>{item.name}</strong>
                <small>
                  {store.products.filter((product) =>
                    product.category === item.id && product.audience === activeAudienceId).length} productos
                </small>
                <span className="category-arrow">↗</span>
              </button>
              </div>
            ))}
          </div>
        </section>

        <section className="section products-section" id="productos">
          <div className="section-heading" data-blur-reveal>
            <span className="eyebrow">Catálogo · {audience?.name || ''}</span>
            <h2><MaskReveal text="Nuestros productos" /></h2>
            <p>
              {search
                ? `${visibleProducts.length} resultado${visibleProducts.length === 1 ? '' : 's'} para “${search}” en toda la tienda`
                : `${visibleProducts.length} productos disponibles`}
            </p>
          </div>
          <div className="filter-chips">
            <button
              type="button"
              className={category === 'all' ? 'chip active' : 'chip'}
              onClick={() => setCategory('all')}
            >
              Todos
            </button>
            {sectionCategories.map((item) => (
              <button
                type="button"
                key={item.id}
                className={category === item.id ? 'chip active' : 'chip'}
                onClick={() => setCategory(item.id)}
              >
                {item.emoji} {item.name}
              </button>
            ))}
          </div>
          <div className="sort-row" aria-label="Ordenar productos">
            <span>Ordenar:</span>
            {SORT_OPTIONS.map((option) => (
              <button
                type="button"
                key={option.id}
                className={sort === option.id ? 'chip active' : 'chip'}
                onClick={() => setSort(option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>
          {visibleProducts.length > 0 ? (
            <div className="product-grid">
              {visibleProducts.map((product) => (
                <div key={product.id} data-blur-reveal>
                  <ProductCard
                    product={product}
                    store={store}
                    discountRules={store.bulkDiscounts}
                    detailOpen={selectedProduct?.id === product.id}
                    onOpen={openProduct}
                    onAdd={addToCart}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <span>🔍</span>
              <p>No encontramos productos con esa búsqueda.</p>
              <button type="button" className="button ghost" onClick={() => { setSearch(''); setCategory('all') }}>
                Ver todo
              </button>
            </div>
          )}
        </section>

        <section className="cta-band" id="contacto">
          <div className="cta-glow" aria-hidden="true" />
          <div className="cta-copy" data-blur-reveal>
            <h2><MaskReveal text="¿Listo para tu pedido?" /></h2>
            <p>Escribinos por WhatsApp y coordinamos el envío.</p>
          </div>
          <MagneticButton href={orderLink} className="light" target="_blank" rel="noreferrer">
            WhatsApp ↗
          </MagneticButton>
        </section>
      </main>

      <footer className="site-footer">
        <span>© {new Date().getFullYear()} {store.name}</span>
        <button type="button" className="admin-link" onClick={onAdmin}>⚙ Panel admin</button>
      </footer>

      {selectedProduct && (
        <ProductDetail
          product={selectedProduct}
          categoryName={store.categories.find((item) => item.id === selectedProduct.category)?.name || ''}
          store={store}
          discountRules={store.bulkDiscounts}
          fallback={transitionFallback}
          onClose={closeProduct}
          onAdd={addToCart}
        />
      )}

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        store={store}
        cart={cartDetails}
        total={total}
        subtotal={subtotal}
        savings={savings}
        onChangeQty={changeQty}
        onRemove={removeFromCart}
      />
    </div>
  )
}
