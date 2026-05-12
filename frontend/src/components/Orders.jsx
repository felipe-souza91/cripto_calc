import { useEffect, useState } from 'react'
import { cancelOrder, getOpenOrders, placeOrder } from '../api/client'

const fmtBRL = (n) => n?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) ?? '—'

export default function Orders({ prefillOrder, onOrderPlaced }) {
  const [tab, setTab] = useState('active')
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [form, setForm] = useState({
    market_symbol: 'BTCBRL',
    side: 'BUY',
    type: 'LIMIT',
    quantity: '',
    price: '',
  })
  const [placing, setPlacing] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const [placeError, setPlaceError] = useState(null)
  const [placeSuccess, setPlaceSuccess] = useState(null)

  useEffect(() => {
    if (prefillOrder) {
      setForm(prefillOrder)
      setTab('place')
    }
  }, [prefillOrder])

  const loadOrders = async () => {
    setLoading(true)
    setError(null)
    try {
      setOrders(await getOpenOrders())
    } catch (e) {
      setError(String(e))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (tab === 'active') loadOrders()
  }, [tab])

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submitOrder = async (e) => {
    e.preventDefault()
    if (!confirm) { setConfirm(true); return }
    setPlacing(true)
    setPlaceError(null)
    setPlaceSuccess(null)
    try {
      await placeOrder(form)
      setPlaceSuccess('Ordem enviada com sucesso!')
      setConfirm(false)
      onOrderPlaced?.()
    } catch (e) {
      setPlaceError(String(e))
      setConfirm(false)
    } finally {
      setPlacing(false)
    }
  }

  const handleCancel = async (id) => {
    if (!window.confirm(`Cancelar ordem ${id}?`)) return
    try {
      await cancelOrder(id)
      setOrders((prev) => prev.filter((o) => o.id !== id))
    } catch (e) {
      alert(String(e))
    }
  }

  return (
    <div style={card}>
      <div style={tabRow}>
        <TabBtn active={tab === 'active'} onClick={() => setTab('active')}>Ordens Ativas</TabBtn>
        <TabBtn active={tab === 'place'} onClick={() => setTab('place')}>Nova Ordem</TabBtn>
      </div>

      {tab === 'active' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
            <button onClick={loadOrders} style={btnSecondary}>↻ Atualizar</button>
          </div>
          {loading && <p style={muted}>Carregando...</p>}
          {error && <p style={errStyle}>{error}</p>}
          {!loading && !error && (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>{['Mercado', 'Lado', 'Tipo', 'Qtd', 'Preço', 'Status', ''].map(h => (
                  <th key={h} style={th}>{h}</th>
                ))}</tr>
              </thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o.id} style={{ borderBottom: '1px solid #0f172a' }}>
                    <td style={td}>{o.market}</td>
                    <td style={{ ...td, color: o.side === 'BUY' ? '#34d399' : '#f87171' }}>{o.side}</td>
                    <td style={td}>{o.type}</td>
                    <td style={td}>{o.quantity}</td>
                    <td style={td}>{fmtBRL(o.price)}</td>
                    <td style={td}>{o.status}</td>
                    <td style={td}>
                      <button onClick={() => handleCancel(o.id)} style={btnDanger}>Cancelar</button>
                    </td>
                  </tr>
                ))}
                {orders.length === 0 && (
                  <tr><td colSpan={7} style={{ ...td, color: '#94a3b8' }}>Nenhuma ordem ativa.</td></tr>
                )}
              </tbody>
            </table>
          )}
        </>
      )}

      {tab === 'place' && (
        <form onSubmit={submitOrder} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 8 }}>
          <Field label="Mercado" as="select" value={form.market_symbol} onChange={set('market_symbol')}>
            {['BTCBRL', 'ETHBRL', 'SOLBRL', 'BNBBRL', 'USDTBRL'].map(m => <option key={m}>{m}</option>)}
          </Field>
          <Field label="Lado" as="select" value={form.side} onChange={set('side')}>
            <option>BUY</option>
            <option>SELL</option>
          </Field>
          <Field label="Tipo" as="select" value={form.type} onChange={set('type')}>
            <option>LIMIT</option>
            <option>MARKET</option>
          </Field>
          <Field label="Quantidade" value={form.quantity} onChange={set('quantity')} type="number" step="any" />
          {form.type === 'LIMIT' && (
            <Field label="Preço (R$)" value={form.price} onChange={set('price')} type="number" step="any" />
          )}

          {placeError && <p style={{ ...errStyle, gridColumn: '1/-1' }}>{placeError}</p>}
          {placeSuccess && <p style={{ color: '#34d399', fontSize: 14, gridColumn: '1/-1' }}>{placeSuccess}</p>}

          <div style={{ gridColumn: '1/-1' }}>
            {confirm ? (
              <div style={{ background: '#0f172a', borderRadius: 8, padding: 14, display: 'flex', gap: 10, alignItems: 'center' }}>
                <p style={{ flex: 1, fontSize: 14, color: '#f59e0b' }}>
                  Confirmar {form.side} de {form.quantity} {form.market_symbol}
                  {form.type === 'LIMIT' ? ` a ${fmtBRL(parseFloat(form.price))}` : ' a mercado'}?
                </p>
                <button type="submit" style={btnDanger} disabled={placing}>
                  {placing ? 'Enviando...' : 'Confirmar'}
                </button>
                <button type="button" style={btnSecondary} onClick={() => setConfirm(false)}>Cancelar</button>
              </div>
            ) : (
              <button type="submit" style={btnPrimary}>Revisar Ordem</button>
            )}
          </div>
        </form>
      )}
    </div>
  )
}

const Field = ({ label, children, as, ...props }) => {
  const El = as || 'input'
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <span style={{ fontSize: 12, color: '#94a3b8' }}>{label}</span>
      <El
        {...props}
        style={{ background: '#0f172a', border: '1px solid #334155', color: '#e2e8f0', padding: '8px 12px', borderRadius: 6, fontSize: 14 }}
      >
        {children}
      </El>
    </label>
  )
}

const TabBtn = ({ active, children, onClick }) => (
  <button
    onClick={onClick}
    style={{
      background: active ? '#3b82f6' : 'transparent',
      border: active ? 'none' : '1px solid #334155',
      color: active ? '#fff' : '#94a3b8',
      padding: '8px 18px',
      borderRadius: 6,
      cursor: 'pointer',
      fontSize: 14,
      fontWeight: active ? 600 : 400,
      marginRight: 8,
      marginBottom: 16,
    }}
  >
    {children}
  </button>
)

const card = { background: '#1e293b', borderRadius: 12, padding: 20, marginBottom: 20 }
const tabRow = { marginBottom: 4 }
const muted = { color: '#94a3b8', fontSize: 14 }
const errStyle = { color: '#f87171', fontSize: 14 }
const th = { textAlign: 'left', padding: '8px 12px', color: '#94a3b8', fontSize: 13, borderBottom: '1px solid #334155' }
const td = { padding: '10px 12px', fontSize: 14 }
const btnSecondary = { background: 'transparent', border: '1px solid #334155', color: '#94a3b8', padding: '6px 14px', borderRadius: 6, cursor: 'pointer', fontSize: 13 }
const btnPrimary = { background: '#3b82f6', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: 6, cursor: 'pointer', fontSize: 14, fontWeight: 600 }
const btnDanger = { background: '#ef4444', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: 6, cursor: 'pointer', fontSize: 13 }
