import { useEffect, useState } from 'react'
import Loader from './components/Loader'
import Store from './components/Store'
import Admin from './components/Admin'
import { useStore } from './hooks/useStore'
import './App.css'

export default function App() {
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState('store')
  const { store, setStore, update, reset } = useStore()

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 2500)
    return () => clearTimeout(timer)
  }, [])

  if (loading) return <Loader name={store.name} />

  if (view === 'admin') {
    return (
      <Admin
        store={store}
        setStore={setStore}
        update={update}
        reset={reset}
        onExit={() => setView('store')}
      />
    )
  }

  return <Store store={store} onAdmin={() => setView('admin')} />
}
