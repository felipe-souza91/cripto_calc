import { useEffect, useState } from 'react'
import { calcPosition, getConfig } from '../api/client'

const fmtBRL = (n) =>
  n?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) ?? '—'

export default function Calculator({ prefilledAsset }) {
  const [form, setForm] = useState({
    asset: '',
    quantity: '',
    avg_buy_price: '',
    target_profit: '',
    fee_pct: '',
  })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    getConfig().then((cfg) => {
      setForm((f) => ({
        ...f,
        fee_pct: cfg.fee_pct,
        target_profit: cfg.profit_target_brl,
      }))
    })
  }, [])

  useEffect(() => {
    if (prefilledAsset) {
      setForm((f) => ({ ...f, asset: prefilledAsset.currency }))
    }
  }, [prefilledAsset])

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const data = await calcPosition({
        asset: form.asset,
        quantity: parseFloat(form.quantity),
        avg_buy_price: parseFloat(form.avg_buy_price),
        target_profit: parseFloat(form.target_profit),
        fee_pct: parseFloat(form.fee_pct),
      })
      setResult(data)
    } catch (e) {
      setError(String(e))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={card}>
      <h2 style={title}>Calculadora de Posição</h2>

      <form onSubmit={submit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 16 }}>
        <Field label="Ativo (ex: ETH)" value={form.asset} onChange={set('asset')} placeholder="ETH" />
        <Field label="Quantidade" value={form.quantity} onChange={set('quantity')} type="number" step="any" />
        <Field label="Preço médio de compra (R$)" value={form.avg_buy_price} onChange={set('avg_buy_price')} type="number" step="any" />
        <Field label="Lucro mínimo desejado (R$)" value={form.target_profit} onChange={set('target_profit')} type="number" step="any" />
        <Field label="Taxa da corretora (%)" value={form.fee_pct} onChange={set('fee_pct')} type="number" step="any" />
        <div style={{ display: 'flex', alignItems: 'flex-end' }}>
          <button type="submit" style={btnPrimary} disabled={loading}>
            {loading ? 'Calculando...' : 'Calcular'}
          </button>
        </div>
      </form>

      {error && <p style={errStyle}>{error}</p>}

      {result && (
        <div style={{ marginTop: 24 }}>
          <div style={resultGrid}>
            <ResultCard label="Break-even" value={fmtBRL(result.break_even_price)} color="#94a3b8" />
            <ResultCard label={`Venda mínima (+${fmtBRL(result.target_profit)} líquido)`} value={fmtBRL(result.min_sell_price)} color="#34d399" />
          </div>

          {result.rebuy_scenario && result.rebuy_scenario.target_rebuy_price && (
            <div style={{ marginTop: 16, background: '#0f172a', borderRadius: 10, padding: 16 }}>
              <h3 style={{ fontSize: 14, color: '#94a3b8', marginBottom: 12 }}>Cenário de Recompra</h3>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <Step label="Vender agora" value={fmtBRL(result.rebuy_scenario.sell_now_price)} />
                <Arrow />
                <Step label={`Recomprar (↓ ${result.rebuy_scenario.drop_pct}%)`} value={fmtBRL(result.rebuy_scenario.target_rebuy_price)} color="#f59e0b" />
                <Arrow />
                <Step label={`Aguardar recuperação (↑ ${result.rebuy_scenario.gain_needed_pct}%)`} value={fmtBRL(result.rebuy_scenario.expected_recovery_price)} color="#34d399" />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

const Field = ({ label, ...props }) => (
  <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
    <span style={{ fontSize: 12, color: '#94a3b8' }}>{label}</span>
    <input
      {...props}
      required
      style={{ background: '#0f172a', border: '1px solid #334155', color: '#e2e8f0', padding: '8px 12px', borderRadius: 6, fontSize: 14 }}
    />
  </label>
)

const ResultCard = ({ label, value, color = '#e2e8f0' }) => (
  <div style={{ background: '#0f172a', borderRadius: 10, padding: 16 }}>
    <p style={{ fontSize: 12, color: '#94a3b8', marginBottom: 4 }}>{label}</p>
    <p style={{ fontSize: 22, fontWeight: 700, color }}>{value}</p>
  </div>
)

const Step = ({ label, value, color = '#e2e8f0' }) => (
  <div style={{ background: '#1e293b', borderRadius: 8, padding: '10px 14px', minWidth: 140 }}>
    <p style={{ fontSize: 11, color: '#94a3b8', marginBottom: 2 }}>{label}</p>
    <p style={{ fontSize: 16, fontWeight: 600, color }}>{value}</p>
  </div>
)

const Arrow = () => <span style={{ color: '#475569', fontSize: 20 }}>→</span>

const card = { background: '#1e293b', borderRadius: 12, padding: 20, marginBottom: 20 }
const title = { fontSize: 18, fontWeight: 600 }
const errStyle = { color: '#f87171', fontSize: 14, marginTop: 12 }
const resultGrid = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }
const btnPrimary = { width: '100%', background: '#3b82f6', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: 6, cursor: 'pointer', fontSize: 14, fontWeight: 600 }
