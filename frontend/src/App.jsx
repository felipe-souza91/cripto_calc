import { useState } from 'react'
import BuySuggestion from './components/BuySuggestion'
import Calculator from './components/Calculator'
import ConfigPanel from './components/ConfigPanel'
import Orders from './components/Orders'
import Portfolio from './components/Portfolio'

const TABS = [
  { id: 'portfolio', label: 'Carteira' },
  { id: 'calculator', label: 'Calculadora' },
  { id: 'suggestion', label: 'Sugestão de Compra' },
  { id: 'orders', label: 'Ordens' },
  { id: 'config', label: 'Configurações' },
]

export default function App() {
  const [activeTab, setActiveTab] = useState('portfolio')
  const [selectedAsset, setSelectedAsset] = useState(null)
  const [prefillOrder, setPrefillOrder] = useState(null)

  const handleSelectAsset = (asset) => {
    setSelectedAsset(asset)
    setActiveTab('calculator')
  }

  const handleFillOrder = (order) => {
    setPrefillOrder(order)
    setActiveTab('orders')
  }

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '24px 16px' }}>
      <header style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: '#f1f5f9' }}>
          🦊 Foxbit Assistant
        </h1>
        <p style={{ color: '#64748b', fontSize: 14, marginTop: 4 }}>
          Sua plataforma intermediária para decisões de trading
        </p>
      </header>

      <nav style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            style={{
              background: activeTab === t.id ? '#3b82f6' : '#1e293b',
              color: activeTab === t.id ? '#fff' : '#94a3b8',
              border: 'none',
              padding: '8px 18px',
              borderRadius: 8,
              cursor: 'pointer',
              fontSize: 14,
              fontWeight: activeTab === t.id ? 600 : 400,
            }}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <main>
        {activeTab === 'portfolio' && <Portfolio onSelectAsset={handleSelectAsset} />}
        {activeTab === 'calculator' && <Calculator prefilledAsset={selectedAsset} />}
        {activeTab === 'suggestion' && <BuySuggestion onFillOrder={handleFillOrder} />}
        {activeTab === 'orders' && (
          <Orders
            prefillOrder={prefillOrder}
            onOrderPlaced={() => setPrefillOrder(null)}
          />
        )}
        {activeTab === 'config' && <ConfigPanel />}
      </main>
    </div>
  )
}
