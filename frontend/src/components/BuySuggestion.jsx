import { useEffect, useState } from 'react'
import { getSuggestion } from '../api/client'

const MARKETS = ['BTCBRL', 'ETHBRL', 'SOLBRL', 'BNBBRL', 'USDTBRL']
const fmtBRL = (n) => n?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) ?? '—'

export default function BuySuggestion({ onFillOrder }) {
  const [market, setMarket] = useState('BTCBRL')
  const [qty, setQty] = useState('0.001')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await getSuggestion(market, parseFloat(qty))
      setData(result)
    } catch (e) {
      setError(String(e))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [market])

  const variationColor = data?.variation_pct >= 0 ? '#34d399' : '#f87171'

  return (
    <div style={card}>
      <div style={cardHeader}>
        <h2 style={title}>Sugestão de Compra (60 min)</h2>
        <div style={{ display: 'flex', gap: 8 }}>
          <select value={market} onChange={e => setMarket(e.target.value)} style={select}>
            {MARKETS.map(m => <option key={m}>{m}</option>)}
          </select>
          <input
            type="number"
            value={qty}
            onChange={e => setQty(e.target.value)}
            step="any"
            placeholder="Qtd"
            style={{ ...select, width: 90 }}
          />
          <button onClick={load} style={btnSecondary}>Buscar</button>
        </div>
      </div>

      {loading && <p style={muted}>Carregando dados de mercado...</p>}
      {error && <p style={errStyle}>{error}</p>}

      {data && !loading && (
        <>
          <div style={statsGrid}>
            <Stat label="Preço atual" value={fmtBRL(data.current_price)} />
            <Stat label="Variação 60min" value={`${data.variation_pct >= 0 ? '+' : ''}${data.variation_pct?.toFixed(2)}%`} color={variationColor} />
            <Stat label="Máxima 60min" value={fmtBRL(data.high_60min)} />
            <Stat label="Mínima 60min" value={fmtBRL(data.low_60min)} />
            <Stat label="Média 60min" value={fmtBRL(data.avg_60min)} />
          </div>

          <div style={{ marginTop: 16, background: '#0f172a', borderRadius: 10, padding: 16 }}>
            <p style={{ fontSize: 12, color: '#94a3b8', marginBottom: 12 }}>Sugestão para {qty} {market.replace('BRL', '')}</p>
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
              <SuggestionBox
                label="Entrada sugerida"
                value={fmtBRL(data.suggested_buy_price)}
                color="#f59e0b"
                sub="~0.5% acima da mínima"
              />
              <span style={{ color: '#475569', fontSize: 24, alignSelf: 'center' }}>→</span>
              <SuggestionBox
                label={`Saída (lucro +${fmtBRL(data.target_profit_brl)})`}
                value={fmtBRL(data.suggested_sell_price)}
                color="#34d399"
                sub={`Taxa: ${data.fee_pct}%`}
              />
            </div>

            <button
              style={{ ...btnPrimary, marginTop: 16 }}
              onClick={() => onFillOrder?.({
                market_symbol: market,
                side: 'BUY',
                type: 'LIMIT',
                quantity: String(qty),
                price: String(data.suggested_buy_price),
              })}
            >
              Preencher Ordem de Compra ↗
            </button>
          </div>
        </>
      )}
    </div>
  )
}

const Stat = ({ label, value, color = '#e2e8f0' }) => (
  <div>
    <p style={{ fontSize: 11, color: '#94a3b8' }}>{label}</p>
    <p style={{ fontSize: 15, fontWeight: 600, color }}>{value}</p>
  </div>
)

const SuggestionBox = ({ label, value, color, sub }) => (
  <div style={{ background: '#1e293b', borderRadius: 8, padding: '12px 16px', flex: 1, minWidth: 160 }}>
    <p style={{ fontSize: 11, color: '#94a3b8', marginBottom: 4 }}>{label}</p>
    <p style={{ fontSize: 20, fontWeight: 700, color }}>{value}</p>
    <p style={{ fontSize: 11, color: '#475569', marginTop: 4 }}>{sub}</p>
  </div>
)

const card = { background: '#1e293b', borderRadius: 12, padding: 20, marginBottom: 20 }
const cardHeader = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 8 }
const title = { fontSize: 18, fontWeight: 600 }
const muted = { color: '#94a3b8', fontSize: 14 }
const errStyle = { color: '#f87171', fontSize: 14 }
const statsGrid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 16 }
const select = { background: '#0f172a', border: '1px solid #334155', color: '#e2e8f0', padding: '6px 10px', borderRadius: 6, fontSize: 13 }
const btnSecondary = { background: 'transparent', border: '1px solid #334155', color: '#94a3b8', padding: '6px 14px', borderRadius: 6, cursor: 'pointer', fontSize: 13 }
const btnPrimary = { background: '#3b82f6', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: 6, cursor: 'pointer', fontSize: 14, fontWeight: 600 }
