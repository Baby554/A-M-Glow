import { useState } from 'react'
import { discountPercent, formatPrice, getProductImages, parseProductFromText, priceFromDiscount, uid } from '../data/store'
import { runViewTransition } from '../utils/viewTransition'

function Field({ label, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  )
}

export default function Admin({ store, setStore, update, reset, onExit }) {
  const [authed, setAuthed] = useState(false)
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [tab, setTab] = useState('datos')
  const [newCategory, setNewCategory] = useState({ name: '', emoji: '', audience: store.audiences[0]?.id || '' })
  const [newAudience, setNewAudience] = useState({ name: '', emoji: '', tagline: '' })
  const [showProductForm, setShowProductForm] = useState(false)
  const [expandedId, setExpandedId] = useState('')
  const [newRule, setNewRule] = useState({ min: '', percent: '' })
  const [waText, setWaText] = useState('')
  const [importedProduct, setImportedProduct] = useState(null)
  const [importMessage, setImportMessage] = useState('')
  const [importAudience, setImportAudience] = useState(store.audiences[0]?.id || '')
  const [importCategory, setImportCategory] = useState(store.categories[0]?.id || '')
  const [importPhotosText, setImportPhotosText] = useState('')
  const [newPhotosText, setNewPhotosText] = useState('')
  const [bulk, setBulk] = useState({ target: 'all', audience: store.audiences[0]?.id || '', category: '', mode: 'up', value: 0 })
  const [newProduct, setNewProduct] = useState({
    name: '',
    audience: store.audiences[0]?.id || '',
    category: store.categories[0]?.id || '',
    price: 0,
    oldPrice: 0,
    emoji: '🛍️',
    color: '#ffe3ec',
    badge: '',
    image: '',
    description: '',
  })

  const firstAudienceId = store.audiences[0]?.id || ''
  const newCategoryAudience = store.audiences.some((item) => item.id === newCategory.audience)
    ? newCategory.audience
    : firstAudienceId
  const newProductAudience = store.audiences.some((item) => item.id === newProduct.audience)
    ? newProduct.audience
    : firstAudienceId
  const firstNewProductCategory = store.categories.find((item) => item.audience === newProductAudience)?.id || ''
  const newProductCategory = store.categories.some(
    (item) => item.id === newProduct.category && item.audience === newProductAudience,
  ) ? newProduct.category : firstNewProductCategory
  const bulkAudience = store.audiences.some((item) => item.id === bulk.audience)
    ? bulk.audience
    : firstAudienceId
  const bulkCategory = store.categories.some((item) => item.id === bulk.category)
    ? bulk.category
    : store.categories[0]?.id || ''
  const importCategories = store.categories.filter((item) => item.audience === importAudience)
  const effectiveImportCategory = importCategories.some((item) => item.id === importCategory)
    ? importCategory
    : importCategories[0]?.id || ''

  function emptyProduct() {
    const firstCategory = store.categories.find((item) => item.audience === firstAudienceId)?.id || ''
    return {
      name: '',
      audience: firstAudienceId,
      category: firstCategory,
      price: 0,
      oldPrice: 0,
      emoji: '🛍️',
      color: '#ffe3ec',
      badge: '',
      image: '',
      description: '',
    }
  }

  function categoriesFor(audienceId) {
    return store.categories.filter((item) => item.audience === audienceId)
  }

  function setProductDiscount(id, percent) {
    const product = store.products.find((item) => item.id === id)
    patchProduct(id, 'oldPrice', priceFromDiscount(product?.price, percent))
  }

  function bulkProducts() {
    return store.products.filter((product) => {
      if (bulk.target === 'audience') return product.audience === bulkAudience
      if (bulk.target === 'category') return product.category === bulkCategory
      return true
    })
  }

  function applyBulk(event) {
    event.preventDefault()
    const selected = bulkProducts()
    if (!selected.length) return
    if (!window.confirm(`Aplicar el cambio a ${selected.length} productos?`)) return
    const ids = new Set(selected.map((product) => product.id))
    const value = Number(bulk.value) || 0

    setStore((prev) => ({
      ...prev,
      products: prev.products.map((product) => {
        if (!ids.has(product.id)) return product
        if (bulk.mode === 'discount') {
          return { ...product, oldPrice: priceFromDiscount(product.price, value) }
        }
        if (bulk.mode === 'clear-discount') {
          return { ...product, oldPrice: 0 }
        }
        const price = bulk.mode === 'set'
          ? value
          : bulk.mode === 'down'
            ? Math.max(0, Math.round(product.price * (1 - value / 100)))
            : Math.round(product.price * (1 + value / 100))
        const percent = discountPercent(product)
        return { ...product, price, oldPrice: percent > 0 ? priceFromDiscount(price, percent) : 0 }
      }),
    }))
  }

  function patchRule(id, field, value) {
    setStore((prev) => ({
      ...prev,
      bulkDiscounts: prev.bulkDiscounts.map((rule) =>
        rule.id === id ? { ...rule, [field]: Number(value) } : rule),
    }))
  }

  function addRule(event) {
    event.preventDefault()
    const min = Number(newRule.min)
    const percent = Number(newRule.percent)
    if (!min || !percent) return
    setStore((prev) => ({
      ...prev,
      bulkDiscounts: [...prev.bulkDiscounts, { id: uid(), min, percent }],
    }))
    setNewRule({ min: '', percent: '' })
  }

  function deleteRule(id) {
    setStore((prev) => ({
      ...prev,
      bulkDiscounts: prev.bulkDiscounts.filter((rule) => rule.id !== id),
    }))
  }

  function handleLogin(event) {
    event.preventDefault()
    if (password === store.adminPassword) {
      setAuthed(true)
      setError('')
    } else {
      setError('Contraseña incorrecta')
    }
  }

  function patchProductImages(id, images) {
    setStore((prev) => ({
      ...prev,
      products: prev.products.map((product) =>
        product.id === id ? { ...product, images, image: images[0] || '' } : product),
    }))
  }

  function patchProduct(id, field, value) {
    setStore((prev) => ({
      ...prev,
      products: prev.products.map((product) =>
        product.id === id ? { ...product, [field]: value } : product),
    }))
  }

  function changeProductAudience(id, audienceId) {
    const first = categoriesFor(audienceId)[0]
    setStore((prev) => ({
      ...prev,
      products: prev.products.map((product) =>
        product.id === id ? { ...product, audience: audienceId, category: first?.id || '' } : product),
    }))
  }

  function changeNewProductAudience(audienceId) {
    const first = categoriesFor(audienceId)[0]
    setNewProduct((prev) => ({ ...prev, audience: audienceId, category: first?.id || '' }))
  }

  function deleteProduct(id) {
    if (!window.confirm('¿Eliminar este producto?')) return
    setStore((prev) => ({
      ...prev,
      products: prev.products.filter((product) => product.id !== id),
    }))
  }

  function addProduct(event) {
    event.preventDefault()
    if (!newProduct.name.trim()) return
    const photos = newPhotosText.split(/\n+/).map((line) => line.trim()).filter(Boolean)
    setStore((prev) => ({
      ...prev,
      products: [
        ...prev.products,
        {
          ...newProduct,
          audience: newProductAudience,
          category: newProductCategory,
          images: photos,
          image: photos[0] || '',
          createdAt: Date.now(),
          id: uid(),
          price: Number(newProduct.price) || 0,
          oldPrice: Number(newProduct.oldPrice) || 0,
        },
      ],
    }))
    setNewProduct(emptyProduct())
    setNewPhotosText('')
    setShowProductForm(false)
  }

  function analyzeWhatsAppText() {
    const parsed = parseProductFromText(waText, store, { category: effectiveImportCategory || undefined })
    const photos = importPhotosText.split(/\n+/).map((line) => line.trim()).filter(Boolean)
    if (photos.length) {
      parsed.images = [...new Set([...parsed.images, ...photos])]
      parsed.image = parsed.images[0]
    }
    if (!parsed.name || !parsed.price) {
      setImportedProduct(null)
      setImportMessage('No encontré nombre o precio. Ejemplo: "Remera Glow / Precio: 12500".')
      return
    }
    setImportedProduct(parsed)
    const section = store.audiences.find((item) => item.id === parsed.audience)?.name || ''
    const category = store.categories.find((item) => item.id === parsed.category)?.name || ''
    setImportMessage(
      `Producto detectado: ${parsed.name} · ${formatPrice(parsed.price, store.currency)} · ${section} / ${category}`,
    )
  }

  function addImportedProduct() {
    if (!importedProduct) return
    setStore((prev) => ({
      ...prev,
      products: [...prev.products, { ...importedProduct, createdAt: Date.now(), id: uid() }],
    }))
    setWaText('')
    setImportPhotosText('')
    setImportedProduct(null)
    setImportMessage('Producto agregado al catálogo.')
  }

  function patchCategory(id, field, value) {
    setStore((prev) => ({
      ...prev,
      categories: prev.categories.map((item) =>
        item.id === id ? { ...item, [field]: value } : item),
    }))
  }

  function addCategory(event) {
    event.preventDefault()
    const name = newCategory.name.trim()
    if (!name) return
    setStore((prev) => ({
      ...prev,
      categories: [
        ...prev.categories,
        { id: uid(), name, emoji: newCategory.emoji.trim() || '🛍️', audience: newCategoryAudience },
      ],
    }))
    setNewCategory({ name: '', emoji: '', audience: newCategoryAudience })
  }

  function deleteCategory(id) {
    if (!window.confirm('¿Eliminar la categoría y todos sus productos?')) return
    setStore((prev) => ({
      ...prev,
      categories: prev.categories.filter((item) => item.id !== id),
      products: prev.products.filter((product) => product.category !== id),
    }))
  }

  function patchAudience(id, field, value) {
    setStore((prev) => ({
      ...prev,
      audiences: prev.audiences.map((item) =>
        item.id === id ? { ...item, [field]: value } : item),
    }))
  }

  function addAudience(event) {
    event.preventDefault()
    const name = newAudience.name.trim()
    if (!name) return
    setStore((prev) => ({
      ...prev,
      audiences: [...prev.audiences, { id: uid(), name, emoji: newAudience.emoji.trim() || '✨', tagline: newAudience.tagline }],
    }))
    setNewAudience({ name: '', emoji: '', tagline: '' })
  }

  function deleteAudience(id) {
    if (!window.confirm('¿Eliminar la sección, sus categorías y sus productos?')) return
    setStore((prev) => {
      const categoryIds = prev.categories.filter((item) => item.audience === id).map((item) => item.id)
      return {
        ...prev,
        audiences: prev.audiences.filter((item) => item.id !== id),
        categories: prev.categories.filter((item) => item.audience !== id),
        products: prev.products.filter((product) => product.audience !== id && !categoryIds.includes(product.category)),
      }
    })
  }

  function handleReset() {
    if (!window.confirm('¿Restablecer todos los datos de la tienda?')) return
    reset()
    setTab('datos')
  }

  if (!authed) {
    return (
      <div className="admin-login">
        <form className="login-card" onSubmit={handleLogin}>
          <span className="login-mark">A&amp;M</span>
          <h1>Panel de administración</h1>
          <p>Ingresá la contraseña para editar {store.name}.</p>
          <Field label="Contraseña">
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Contraseña"
              autoFocus
            />
          </Field>
          {error && <p className="form-error">{error}</p>}
          <button type="submit" className="button primary full">Ingresar</button>
          <button type="button" className="button ghost full" onClick={onExit}>Volver a la tienda</button>
          <small>Si no sabés la contraseña, revisá la configuración inicial en <code>src/data/store.js</code>.</small>
        </form>
      </div>
    )
  }

  return (
    <div className="admin">
      <header className="admin-header ios-glass-header">
        <div>
          <span className="admin-kicker">Panel de administración</span>
          <h1>{store.name}</h1>
        </div>
        <div className="admin-header-actions">
          <button type="button" className="button ghost" onClick={onExit}>Ver tienda</button>
          <button type="button" className="button danger-ghost" onClick={handleReset}>Restablecer</button>
        </div>
      </header>

      <nav className="admin-tabs">
        <button type="button" className={tab === 'datos' ? 'active' : ''} onClick={() => runViewTransition(() => setTab('datos'))}>
          Datos y secciones
        </button>
        <button type="button" className={tab === 'categorias' ? 'active' : ''} onClick={() => runViewTransition(() => setTab('categorias'))}>
          Categorías
        </button>
        <button type="button" className={tab === 'productos' ? 'active' : ''} onClick={() => runViewTransition(() => setTab('productos'))}>
          Productos
        </button>
      </nav>

      <p className="autosave">Los cambios se guardan automáticamente en este dispositivo.</p>

      {tab === 'datos' && (
        <section className="admin-panel" style={{ viewTransitionName: 'admin-content' }}>
          <h2>Datos generales</h2>
          <div className="form-grid two">
            <Field label="Nombre de la tienda">
              <input value={store.name} onChange={(event) => update({ name: event.target.value })} />
            </Field>
            <Field label="Eslogan">
              <input value={store.tagline} onChange={(event) => update({ tagline: event.target.value })} />
            </Field>
            <Field label="WhatsApp (con código de país, sin +)">
              <input value={store.whatsapp} onChange={(event) => update({ whatsapp: event.target.value })} />
            </Field>
            <Field label="Moneda">
              <input value="PYG (guaraní)" readOnly />
            </Field>
            <Field label="Color principal">
              <input type="color" value={store.accent} onChange={(event) => update({ accent: event.target.value })} />
            </Field>
            <Field label="Contraseña del panel">
              <input type="text" value={store.adminPassword} onChange={(event) => update({ adminPassword: event.target.value })} />
            </Field>
          </div>
          <Field label="Descripción">
            <textarea rows="3" value={store.description} onChange={(event) => update({ description: event.target.value })} />
          </Field>

          <h3>Secciones</h3>
          <p className="panel-hint">Cada sección tiene sus propias categorías y productos.</p>
          <div className="admin-list">
            {store.audiences.map((item) => (
              <div className="admin-row" key={item.id}>
                <div className="form-grid three">
                  <Field label="Emoji"><input value={item.emoji} onChange={(event) => patchAudience(item.id, 'emoji', event.target.value)} /></Field>
                  <Field label="Nombre"><input value={item.name} onChange={(event) => patchAudience(item.id, 'name', event.target.value)} /></Field>
                  <Field label="Frase"><input value={item.tagline} onChange={(event) => patchAudience(item.id, 'tagline', event.target.value)} /></Field>
                </div>
                <button type="button" className="button danger-ghost" onClick={() => deleteAudience(item.id)}>Eliminar sección</button>
              </div>
            ))}
          </div>
          <form className="admin-add" onSubmit={addAudience}>
            <h3>Nueva sección</h3>
            <div className="admin-add-fields">
              <input className="emoji-input" value={newAudience.emoji} onChange={(event) => setNewAudience({ ...newAudience, emoji: event.target.value })} placeholder="✨" aria-label="Emoji" />
              <input value={newAudience.name} onChange={(event) => setNewAudience({ ...newAudience, name: event.target.value })} placeholder="Nombre de la sección" aria-label="Nombre" />
              <input value={newAudience.tagline} onChange={(event) => setNewAudience({ ...newAudience, tagline: event.target.value })} placeholder="Frase" aria-label="Frase" />
              <button type="submit" className="button primary">Agregar</button>
            </div>
          </form>

          <h3>Descuentos por cantidad</h3>
          <p className="panel-hint">Se aplican solos en el carrito al agregar unidades.</p>
          <div className="admin-list">
            {store.bulkDiscounts.map((rule) => (
              <div className="admin-row compact" key={rule.id}>
                <span className="rule-label">Desde</span>
                <input type="number" min="2" value={rule.min} onChange={(event) => patchRule(rule.id, 'min', event.target.value)} aria-label="Cantidad mínima" />
                <span className="rule-label">unidades →</span>
                <input type="number" min="1" max="90" value={rule.percent} onChange={(event) => patchRule(rule.id, 'percent', event.target.value)} aria-label="Porcentaje" />
                <span className="rule-label">%</span>
                <button type="button" className="button danger-ghost" onClick={() => deleteRule(rule.id)}>Eliminar</button>
              </div>
            ))}
          </div>
          <form className="admin-add" onSubmit={addRule}>
            <div className="admin-add-fields">
              <Field label="Desde (unidades)">
                <input type="number" min="2" value={newRule.min} onChange={(event) => setNewRule({ ...newRule, min: event.target.value })} />
              </Field>
              <Field label="Descuento %">
                <input type="number" min="1" max="90" value={newRule.percent} onChange={(event) => setNewRule({ ...newRule, percent: event.target.value })} />
              </Field>
              <button type="submit" className="button primary">Agregar regla</button>
            </div>
          </form>
        </section>
      )}

      {tab === 'categorias' && (
        <section className="admin-panel" style={{ viewTransitionName: 'admin-content' }}>
          <h2>Categorías</h2>
          <p className="panel-hint">Asigná cada categoría a Damas, Caballeros u otra sección.</p>
          <div className="admin-list">
            {store.categories.map((item) => (
              <div className="admin-row compact" key={item.id}>
                <input className="emoji-input" value={item.emoji} onChange={(event) => patchCategory(item.id, 'emoji', event.target.value)} aria-label="Emoji" />
                <input value={item.name} onChange={(event) => patchCategory(item.id, 'name', event.target.value)} aria-label="Nombre" />
                <select value={item.audience} onChange={(event) => patchCategory(item.id, 'audience', event.target.value)} aria-label="Sección">
                  {store.audiences.map((audience) => (
                    <option key={audience.id} value={audience.id}>{audience.name}</option>
                  ))}
                </select>
                <button type="button" className="button danger-ghost" onClick={() => deleteCategory(item.id)}>Eliminar</button>
              </div>
            ))}
          </div>
          <form className="admin-add" onSubmit={addCategory}>
            <h3>Nueva categoría</h3>
            <div className="admin-add-fields">
              <input className="emoji-input" value={newCategory.emoji} onChange={(event) => setNewCategory({ ...newCategory, emoji: event.target.value })} placeholder="🎽" aria-label="Emoji" />
              <input value={newCategory.name} onChange={(event) => setNewCategory({ ...newCategory, name: event.target.value })} placeholder="Nombre de la categoría" aria-label="Nombre" />
              <select value={newCategoryAudience} onChange={(event) => setNewCategory({ ...newCategory, audience: event.target.value })} aria-label="Sección">
                {store.audiences.map((audience) => (
                  <option key={audience.id} value={audience.id}>{audience.name}</option>
                ))}
              </select>
              <button type="submit" className="button primary">Agregar</button>
            </div>
          </form>
        </section>
      )}

      {tab === 'productos' && (
        <section className="admin-panel" style={{ viewTransitionName: 'admin-content' }}>
          <div className="panel-title-row">
            <div>
              <h2>Productos</h2>
              <p className="panel-hint">{store.products.length} productos cargados.</p>
            </div>
            <button type="button" className="button primary" onClick={() => setShowProductForm((show) => !show)}>
              {showProductForm ? 'Cancelar' : 'Agregar producto'}
            </button>
          </div>

          <form className="admin-add bulk" onSubmit={applyBulk}>
            <h3>Acción masiva de precios</h3>
            <div className="form-grid three">
              <Field label="Aplicar a">
                <select value={bulk.target} onChange={(event) => setBulk({ ...bulk, target: event.target.value })}>
                  <option value="all">Todos los productos</option>
                  <option value="audience">Una sección</option>
                  <option value="category">Una categoría</option>
                </select>
              </Field>
              {bulk.target === 'audience' && (
                <Field label="Sección">
                  <select value={bulkAudience} onChange={(event) => setBulk({ ...bulk, audience: event.target.value })}>
                    {store.audiences.map((audience) => (
                      <option key={audience.id} value={audience.id}>{audience.name}</option>
                    ))}
                  </select>
                </Field>
              )}
              {bulk.target === 'category' && (
                <Field label="Categoría">
                  <select value={bulkCategory} onChange={(event) => setBulk({ ...bulk, category: event.target.value })}>
                    {store.categories.map((item) => (
                      <option key={item.id} value={item.id}>{item.name}</option>
                    ))}
                  </select>
                </Field>
              )}
              <Field label="Acción">
                <select value={bulk.mode} onChange={(event) => setBulk({ ...bulk, mode: event.target.value })}>
                  <option value="up">Aumentar %</option>
                  <option value="down">Bajar %</option>
                  <option value="set">Fijar precio</option>
                  <option value="discount">Poner descuento %</option>
                  <option value="clear-discount">Quitar descuento</option>
                </select>
              </Field>
              {bulk.mode !== 'clear-discount' && (
                <Field label={bulk.mode === 'set' ? 'Nuevo precio (₲)' : 'Porcentaje'}>
                  <input type="number" min="0" value={bulk.value} onChange={(event) => setBulk({ ...bulk, value: event.target.value })} />
                </Field>
              )}
            </div>
            <button type="submit" className="button primary">
              Aplicar a {bulkProducts().length} productos
            </button>
          </form>

          <div className="admin-add wa-import">
            <h3>Cargar producto desde WhatsApp</h3>
            <p className="panel-hint">
              Pegá el mensaje con el nombre y el precio. Podés agregar «Categoría», «Sección», «Emoji»,
              «Descripción», «Etiqueta» o «Descuento». La sección y la categoría se eligen abajo.
            </p>
            <div className="form-grid two">
              <Field label="Sección">
                <select
                  value={importAudience}
                  onChange={(event) => { setImportAudience(event.target.value); setImportCategory('') }}
                >
                  {store.audiences.map((item) => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </select>
              </Field>
              <Field label="Categoría">
                <select value={effectiveImportCategory} onChange={(event) => setImportCategory(event.target.value)}>
                  {importCategories.map((item) => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </select>
              </Field>
            </div>
            <textarea
              rows="4"
              value={waText}
              onChange={(event) => setWaText(event.target.value)}
              placeholder={'Remera Glow\nPrecio: 12500\nCategoría: Remeras\nDescripción: Algodón premium'}
              aria-label="Mensaje de WhatsApp"
            />
            <Field label="Fotos del producto (una URL por línea, opcional)">
              <textarea
                rows="2"
                value={importPhotosText}
                onChange={(event) => setImportPhotosText(event.target.value)}
                placeholder="https://.../negro.jpg&#10;https://.../blanco.jpg"
                aria-label="Fotos del producto"
              />
            </Field>
            {importMessage && <p className="import-message">{importMessage}</p>}
            <div className="admin-add-fields">
              <button type="button" className="button ghost" onClick={analyzeWhatsAppText}>
                Analizar texto
              </button>
              <button
                type="button"
                className="button primary"
                onClick={addImportedProduct}
                disabled={!importedProduct}
              >
                Agregar producto importado
              </button>
            </div>
          </div>

          {showProductForm && (
            <form className="admin-add" onSubmit={addProduct}>
              <h3>Nuevo producto</h3>
              <div className="form-grid three">
                <Field label="Nombre"><input value={newProduct.name} onChange={(event) => setNewProduct({ ...newProduct, name: event.target.value })} /></Field>
                <Field label="Sección">
                  <select value={newProductAudience} onChange={(event) => changeNewProductAudience(event.target.value)}>
                    {store.audiences.map((audience) => (
                      <option key={audience.id} value={audience.id}>{audience.name}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Categoría">
                  <select value={newProductCategory} onChange={(event) => setNewProduct({ ...newProduct, category: event.target.value })}>
                    {categoriesFor(newProductAudience).map((item) => (
                      <option key={item.id} value={item.id}>{item.name}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Precio"><input type="number" min="0" value={newProduct.price} onChange={(event) => setNewProduct({ ...newProduct, price: event.target.value })} /></Field>
                <Field label="Precio anterior (0 = ninguno)"><input type="number" min="0" value={newProduct.oldPrice} onChange={(event) => setNewProduct({ ...newProduct, oldPrice: event.target.value })} /></Field>
                <Field label="Emoji"><input value={newProduct.emoji} onChange={(event) => setNewProduct({ ...newProduct, emoji: event.target.value })} /></Field>
                <Field label="Etiqueta"><input value={newProduct.badge} onChange={(event) => setNewProduct({ ...newProduct, badge: event.target.value })} placeholder="Nuevo, Top..." /></Field>
                <Field label="Color de fondo"><input type="color" value={newProduct.color} onChange={(event) => setNewProduct({ ...newProduct, color: event.target.value })} /></Field>
                <Field label="Fotos (una URL por línea)">
                  <textarea
                    rows="2"
                    value={newPhotosText}
                    onChange={(event) => setNewPhotosText(event.target.value)}
                    placeholder="https://.../negro.jpg&#10;https://.../blanco.jpg"
                  />
                </Field>
                <Field label="Descripción"><input value={newProduct.description} onChange={(event) => setNewProduct({ ...newProduct, description: event.target.value })} /></Field>
              </div>
              <button type="submit" className="button primary">Guardar producto</button>
            </form>
          )}

          <div className="admin-list compact-products">
            {store.products.map((product) => (
              <div className={`admin-row product ${expandedId === product.id ? 'expanded' : ''}`} key={product.id}>
                <div className="product-row-head">
                  <input className="row-emoji-input" value={product.emoji} onChange={(event) => patchProduct(product.id, 'emoji', event.target.value)} aria-label="Emoji" />
                  <input className="row-name" value={product.name} onChange={(event) => patchProduct(product.id, 'name', event.target.value)} aria-label="Nombre" />
                  <select className="row-category" value={product.category} onChange={(event) => patchProduct(product.id, 'category', event.target.value)} aria-label="Categoría">
                    {categoriesFor(product.audience).map((item) => (
                      <option key={item.id} value={item.id}>{item.name}</option>
                    ))}
                  </select>
                  <input className="row-price" type="number" min="0" value={product.price} onChange={(event) => patchProduct(product.id, 'price', Number(event.target.value))} aria-label="Precio" />
                  <div className="row-discount">
                    <input type="number" min="0" max="90" value={discountPercent(product)} onChange={(event) => setProductDiscount(product.id, event.target.value)} aria-label="Descuento %" />
                    <span>%</span>
                  </div>
                  <button type="button" className="button ghost small" onClick={() => setExpandedId(expandedId === product.id ? '' : product.id)}>
                    {expandedId === product.id ? 'Menos' : 'Detalles'}
                  </button>
                  <button type="button" className="button danger-ghost" onClick={() => deleteProduct(product.id)}>✕</button>
                </div>
                {expandedId === product.id && (
                  <div className="form-grid three">
                    <Field label="Sección">
                      <select value={product.audience} onChange={(event) => changeProductAudience(product.id, event.target.value)}>
                        {store.audiences.map((audience) => (
                          <option key={audience.id} value={audience.id}>{audience.name}</option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Etiqueta"><input value={product.badge || ''} onChange={(event) => patchProduct(product.id, 'badge', event.target.value)} /></Field>
                    <Field label="Descripción"><input value={product.description || ''} onChange={(event) => patchProduct(product.id, 'description', event.target.value)} /></Field>
                    <Field label="Color"><input type="color" value={product.color || '#ffe3ec'} onChange={(event) => patchProduct(product.id, 'color', event.target.value)} /></Field>
                    <div className="photo-editor">
                      <span className="photo-label">Fotos por color</span>
                      {getProductImages(product).map((url, index) => (
                        <div className="photo-row" key={`${product.id}-${index}`}>
                          <input
                            value={url}
                            onChange={(event) => {
                              const next = getProductImages(product)
                              next[index] = event.target.value
                              patchProductImages(product.id, next)
                            }}
                            placeholder="URL de la foto"
                            aria-label={`Foto ${index + 1}`}
                          />
                          {index === 0 && <span className="photo-cover">Portada</span>}
                          <button
                            type="button"
                            className="button danger-ghost"
                            onClick={() => {
                              const next = getProductImages(product)
                              next.splice(index, 1)
                              patchProductImages(product.id, next)
                            }}
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        className="button ghost small"
                        onClick={() => patchProductImages(product.id, [...getProductImages(product), ''])}
                      >
                        Agregar foto
                      </button>
                    </div>
                    <Field label="Precio anterior (₲)"><input type="number" min="0" value={product.oldPrice || 0} onChange={(event) => patchProduct(product.id, 'oldPrice', Number(event.target.value))} /></Field>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
