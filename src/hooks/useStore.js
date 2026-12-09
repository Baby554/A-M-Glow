import { useCallback, useEffect, useState } from 'react'
import { DEFAULT_STORE } from '../data/store'

const KEY = 'amglow-store-v3'

function loadStore() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return DEFAULT_STORE
    const parsed = JSON.parse(raw)
    return {
      ...DEFAULT_STORE,
      ...parsed,
      currency: 'PYG',
      bulkDiscounts: Array.isArray(parsed.bulkDiscounts) ? parsed.bulkDiscounts : DEFAULT_STORE.bulkDiscounts,
      audiences: Array.isArray(parsed.audiences) ? parsed.audiences : DEFAULT_STORE.audiences,
      categories: Array.isArray(parsed.categories) ? parsed.categories : DEFAULT_STORE.categories,
      products: Array.isArray(parsed.products) ? parsed.products : DEFAULT_STORE.products,
    }
  } catch {
    return DEFAULT_STORE
  }
}

export function useStore() {
  const [store, setStore] = useState(loadStore)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(store))
    } catch {}
  }, [store])

  const update = useCallback((patch) => {
    setStore((prev) => ({ ...prev, ...patch }))
  }, [])

  const reset = useCallback(() => setStore(DEFAULT_STORE), [])

  return { store, setStore, update, reset }
}
