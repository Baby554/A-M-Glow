export const DEFAULT_STORE = {
  name: 'A&M Glow',
  tagline: 'Moda que brilla contigo',
  description: 'Damas y caballeros: remeras, interior, calzado y utilidades con estilo propio. Elegí tus favoritos y hacé tu pedido por WhatsApp.',
  whatsapp: '5491123456789',
  currency: 'PYG',
  accent: '#e91e8c',
  adminPassword: 'admin123',
  bulkDiscounts: [
    { id: 'q3', min: 3, percent: 5 },
    { id: 'q5', min: 5, percent: 10 },
    { id: 'q10', min: 10, percent: 15 },
  ],
  audiences: [
    { id: 'damas', name: 'Damas', emoji: '👗', tagline: 'Brillo, estilo y libertad en cada look.' },
    { id: 'caballeros', name: 'Caballeros', emoji: '🧔', tagline: 'Presencia y comodidad que se notan.' },
  ],
  categories: [
    { id: 'd-remera', audience: 'damas', name: 'Remeras', emoji: '👕' },
    { id: 'd-interior', audience: 'damas', name: 'Interior', emoji: '🩲' },
    { id: 'd-calzado', audience: 'damas', name: 'Calzado', emoji: '👟' },
    { id: 'd-utilidades', audience: 'damas', name: 'Utilidades', emoji: '👜' },
    { id: 'c-remera', audience: 'caballeros', name: 'Remeras', emoji: '👕' },
    { id: 'c-interior', audience: 'caballeros', name: 'Interior', emoji: '🩳' },
    { id: 'c-calzado', audience: 'caballeros', name: 'Calzado', emoji: '👞' },
    { id: 'c-utilidades', audience: 'caballeros', name: 'Utilidades', emoji: '🧢' },
  ],
  products: [
    { id: 'd1', name: 'Remera Básica Glow', audience: 'damas', category: 'd-remera', price: 12500, oldPrice: 15900, emoji: '👕', color: '#ffe3ec', badge: 'Más vendido', image: '', description: 'Algodón 100%, corte regular y tacto suave.' },
    { id: 'd2', name: 'Remera Oversize Urban', audience: 'damas', category: 'd-remera', price: 15900, oldPrice: 0, emoji: '👚', color: '#e9e3ff', badge: '', image: '', description: 'Corte amplio, cuello redondo y estilo urbano.' },
    { id: 'd3', name: 'Remera Estampada Neon', audience: 'damas', category: 'd-remera', price: 13900, oldPrice: 16900, emoji: '✨', color: '#d9f6ff', badge: '', image: '', description: 'Estampa vibrante que no pasa desapercibida.' },
    { id: 'd4', name: 'Conjunto Interior Soft', audience: 'damas', category: 'd-interior', price: 18500, oldPrice: 0, emoji: '🩲', color: '#ffe8d6', badge: 'Nuevo', image: '', description: 'Conjunto cómodo de microfibra con encaje.' },
    { id: 'd5', name: 'Bra Plus Comfort', audience: 'damas', category: 'd-interior', price: 12900, oldPrice: 0, emoji: '🎽', color: '#f3d9ff', badge: '', image: '', description: 'Soporte extra y tejido transpirable.' },
    { id: 'd6', name: 'Pack Medias Básicas', audience: 'damas', category: 'd-interior', price: 8900, oldPrice: 11500, emoji: '🧦', color: '#e3f0ff', badge: 'Pack x3', image: '', description: 'Tres pares de medias lisas para todos los días.' },
    { id: 'd7', name: 'Zapatillas Glow Runner', audience: 'damas', category: 'd-calzado', price: 45900, oldPrice: 52900, emoji: '👟', color: '#dff5e1', badge: 'Top', image: '', description: 'Livianas, con suela de goma y amortiguación.' },
    { id: 'd8', name: 'Sandalias Urban', audience: 'damas', category: 'd-calzado', price: 21900, oldPrice: 0, emoji: '🩴', color: '#fff0cc', badge: '', image: '', description: 'Cómodas y versátiles para el verano.' },
    { id: 'd9', name: 'Botines Night', audience: 'damas', category: 'd-calzado', price: 38900, oldPrice: 0, emoji: '👢', color: '#e6e6e6', badge: '', image: '', description: 'Diseño elegante con terminación mate.' },
    { id: 'd10', name: 'Bolso Tote Glow', audience: 'damas', category: 'd-utilidades', price: 24900, oldPrice: 0, emoji: '👜', color: '#ffe6e6', badge: '', image: '', description: 'Amplio y liviano, ideal para todos los días.' },
    { id: 'd11', name: 'Gorra A&M', audience: 'damas', category: 'd-utilidades', price: 13900, oldPrice: 0, emoji: '🧢', color: '#e6f0ff', badge: 'Nuevo', image: '', description: 'Ajustable con bordado de la marca.' },
    { id: 'd12', name: 'Cinturón Urban', audience: 'damas', category: 'd-utilidades', price: 11900, oldPrice: 0, emoji: '🧷', color: '#f0e6ff', badge: '', image: '', description: 'Hebilla metálica y diseño unisex.' },
    { id: 'c1', name: 'Camisa Premium Glow', audience: 'caballeros', category: 'c-remera', price: 18900, oldPrice: 22900, emoji: '👔', color: '#dfeaff', badge: 'Nuevo', image: '', description: 'Camisa de manga larga, corte regular y tacto suave.' },
    { id: 'c2', name: 'Remera Básica Urban', audience: 'caballeros', category: 'c-remera', price: 11900, oldPrice: 0, emoji: '👕', color: '#e8f3ff', badge: 'Top', image: '', description: 'Algodón peinado, cuello redondo y logo bordado.' },
    { id: 'c3', name: 'Musculosa Sport', audience: 'caballeros', category: 'c-remera', price: 9900, oldPrice: 12500, emoji: '🎽', color: '#d9f5ee', badge: '', image: '', description: 'Tejido técnico transpirable para entrenar.' },
    { id: 'c4', name: 'Boxer Cotton Pack x2', audience: 'caballeros', category: 'c-interior', price: 14900, oldPrice: 0, emoji: '🩳', color: '#fff0dd', badge: 'Pack x2', image: '', description: 'Algodón elástico con cintura cómoda.' },
    { id: 'c5', name: 'Medias Deportivas', audience: 'caballeros', category: 'c-interior', price: 7900, oldPrice: 0, emoji: '🧦', color: '#e7e0ff', badge: '', image: '', description: 'Refuerzo en talón y tobillos acolchados.' },
    { id: 'c6', name: 'Zapatillas Street Run', audience: 'caballeros', category: 'c-calzado', price: 42900, oldPrice: 49900, emoji: '👟', color: '#e3f4e5', badge: 'Top', image: '', description: 'Suela ligera y upper de malla respirable.' },
    { id: 'c7', name: 'Mocasines Classic', audience: 'caballeros', category: 'c-calzado', price: 35900, oldPrice: 0, emoji: '👞', color: '#f0e5d8', badge: '', image: '', description: 'Elegantes y cómodos para cualquier ocasión.' },
    { id: 'c8', name: 'Gorra Glow Team', audience: 'caballeros', category: 'c-utilidades', price: 12900, oldPrice: 0, emoji: '🧢', color: '#e1efff', badge: 'Nuevo', image: '', description: 'Visera curva y cierre ajustable.' },
    { id: 'c9', name: 'Mochila Urban', audience: 'caballeros', category: 'c-utilidades', price: 28900, oldPrice: 0, emoji: '🎒', color: '#eae4ff', badge: '', image: '', description: 'Compartimento para notebook y bolsillos frontales.' },
    { id: 'c10', name: 'Cinturón Cuero', audience: 'caballeros', category: 'c-utilidades', price: 13900, oldPrice: 0, emoji: '🧷', color: '#ffe9e0', badge: '', image: '', description: 'Hebilla metálica y terminación en cuero.' },
  ],
}

export function uid() {
  return globalThis.crypto?.randomUUID?.() ?? `id-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export function formatPrice(value, currency = 'PYG') {
  const amount = Math.round(Number(value) || 0)
  try {
    return new Intl.NumberFormat('es-PY', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(amount)
  } catch {
    return `${amount} ${currency}`
  }
}

export function discountPercent(product) {
  const price = Number(product?.price) || 0
  const oldPrice = Number(product?.oldPrice) || 0
  return oldPrice > price ? Math.round((1 - price / oldPrice) * 100) : 0
}

export function priceFromDiscount(price, percent) {
  const amount = Math.max(0, Number(price) || 0)
  const pct = Math.min(90, Math.max(0, Number(percent) || 0))
  return pct > 0 ? Math.round(amount / (1 - pct / 100)) : 0
}

export function quantityDiscount(qty, rules = []) {
  let percent = 0
  rules.forEach((rule) => {
    if (Number(qty) >= Number(rule.min) && Number(rule.percent) > percent) {
      percent = Number(rule.percent)
    }
  })
  return percent
}

export function applyQuantityDiscount(item, rules = []) {
  const percent = quantityDiscount(item.qty, rules)
  const unit = Math.round((Number(item.price) || 0) * (1 - percent / 100))
  return { ...item, percent, unit, subtotal: unit * item.qty }
}

export function buildOrderMessage(store, items, total, subtotal) {
  const lines = [`*Pedido - ${store.name}*`, '', '*Productos:*']
  items.forEach((item) => {
    const detail = item.percent ? ` (${item.percent}% dto. x cant.)` : ''
    const amount = item.subtotal ?? item.price * item.qty
    lines.push(`• ${item.name} x${item.qty}${detail} - ${formatPrice(amount, store.currency)}`)
  })
  if (subtotal && subtotal > total) {
    lines.push('', `Descuento por cantidad: -${formatPrice(subtotal - total, store.currency)}`)
  }
  lines.push('', `*Total: ${formatPrice(total, store.currency)}*`, '', 'Nombre:', 'Dirección / zona:')
  return lines.join('\n')
}

export function productOrderMessage(store, product, qty = 1, rules = store.bulkDiscounts || []) {
  const units = Math.max(1, Number(qty) || 1)
  const percent = quantityDiscount(units, rules)
  const unit = Math.round((Number(product.price) || 0) * (1 - percent / 100))
  const category = store.categories?.find((item) => item.id === product.category)
  return [
    `*Pedido - ${store.name}*`,
    '',
    `*Producto:* ${product.name}`,
    category ? `*Categoría:* ${category.name}` : '',
    `*Cantidad:* ${units}`,
    `*Precio unitario:* ${formatPrice(unit, store.currency)}`,
    percent ? `*Descuento por cantidad:* ${percent}%` : '',
    `*Total:* ${formatPrice(unit * units, store.currency)}`,
    '',
    'Nombre:',
    'Dirección / zona:',
  ].filter(Boolean).join('\n')
}

export function getProductImages(product) {
  const images = Array.isArray(product?.images) ? product.images.filter(Boolean) : []
  if (images.length) return images
  return product?.image ? [product.image] : []
}

export function parseProductFromText(text, store = DEFAULT_STORE, overrides = {}) {
  const lines = String(text || '').split(/\n+/).map((line) => line.trim()).filter(Boolean)
  const labelled = new Map()

  lines.forEach((line) => {
    const match = line.match(/^([^:]{2,22}):\s*(.+)$/)
    if (match) labelled.set(match[1].trim().toLowerCase(), match[2].trim())
  })

  const get = (...keys) => keys.map((key) => labelled.get(key)).find((value) => value !== undefined)
  const result = {
    name: '',
    audience: store.audiences[0]?.id || '',
    category: store.categories[0]?.id || '',
    price: 0,
    oldPrice: 0,
    emoji: '🛍️',
    color: '#ffe3ec',
    badge: '',
    image: '',
    images: [],
    description: '',
  }

  if (labelled.size === 0 && lines[0]?.includes('-')) {
    const parts = lines[0].split('-')
    result.name = parts[0].trim()
    result.price = Number(String(parts[1] || '').replace(/\D/g, '')) || 0
  } else {
    result.name = get('nombre', 'producto', 'name') || lines[0] || ''
  }

  const sectionName = get('seccion', 'sección', 'audience')
  const audience = store.audiences.find((item) =>
    item.id === sectionName || item.name.toLowerCase() === String(sectionName || '').toLowerCase())
  if (audience) result.audience = audience.id

  const categoryName = get('categoria', 'categoría', 'category') || (labelled.size === 0 ? lines[1] : '')
  const category = store.categories.find((item) =>
    item.audience === result.audience &&
    (item.id === categoryName || item.name.toLowerCase() === String(categoryName || '').toLowerCase()))
  if (category) result.category = category.id

  const rawPrice = get('precio', 'price')
    || (result.price ? String(result.price) : '')
    || lines.find((line) => /^\d+(?:[.,]\d+)?$/.test(line))
    || '0'
  result.price = Math.round(Number(String(rawPrice).replace(/[^\d]/g, '')) || 0)

  const discount = get('descuento', 'discount')
  if (discount) result.oldPrice = priceFromDiscount(result.price, parseFloat(discount))

  result.emoji = get('emoji') || lines.find((line) => line.length <= 4 && /\p{Extended_Pictographic}/u.test(line)) || '🛍️'
  result.description = get('descripcion', 'descripción', 'description') || ''
  result.badge = get('etiqueta', 'badge') || ''
  result.color = get('color') || '#ffe3ec'
  const photoValues = [
    labelled.get('imagen'),
    labelled.get('image'),
    labelled.get('foto'),
    labelled.get('fotos'),
    ...lines.filter((line) => /^https?:\/\//i.test(line)),
  ].filter(Boolean)
  result.images = [...new Set(photoValues)]
  result.image = result.images[0] || ''

  if (overrides.category) {
    const category = store.categories.find((item) => item.id === overrides.category)
    if (category) {
      result.category = category.id
      result.audience = category.audience
    }
  } else if (overrides.audience && store.audiences.some((item) => item.id === overrides.audience)) {
    result.audience = overrides.audience
    result.category = store.categories.find((item) => item.audience === overrides.audience)?.id || ''
  }

  return result
}

export function sortProducts(products, sort = 'default') {
  const list = [...products]
  const positions = new Map(products.map((product, index) => [product.id, index]))
  const stamp = (product) => Number(product.createdAt) || 0

  if (sort === 'newest') {
    return list.sort((a, b) => stamp(b) - stamp(a) || positions.get(b.id) - positions.get(a.id))
  }
  if (sort === 'oldest') {
    return list.sort((a, b) => stamp(a) - stamp(b) || positions.get(a.id) - positions.get(b.id))
  }
  if (sort === 'price-asc') {
    return list.sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0))
  }
  if (sort === 'price-desc') {
    return list.sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0))
  }
  if (sort === 'az') {
    return list.sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'es'))
  }
  return list
}

export function whatsappUrl(phone, text) {
  const clean = String(phone || '').replace(/\D/g, '')
  return `https://wa.me/${clean}?text=${encodeURIComponent(text)}`
}
