import { useEffect, useState } from 'react'
import { getConfig, updateConfig } from '../api/client'

export default function ConfigPanel() {
  const [cfg, setCfg] = useState({ fee_pct: 0.5, profit_target_brl: 100 })
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    getConfig().then(setCfg).catch((e) => setError(String(e)))
  }, [])

  const save = async (e) => {
    e.preventDefault()
    setError(null)
    setSaved(false)
    try {
      await updateConfig(cfg)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (e) {
      setError(String(e))
    }
  }

  return (
    <div style={card}>
      <h2 style={title}>Configurações Padrão</h2>
      <form onSubmit={save} style={{ display: 'flex', gap: 12, marginTop: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <label style={fieldStyle}>
          <span style={labelStyle}>Taxa da corretora (%)</span>
          <input
            type="number"
            step="any"
            value={cfg.fee_pct}
            onChange={(e) => setCfg((c) => ({ ...c, fee_pct: parseFloat(e.target.value) }))}
            style={input}
          />
        </label>
        <label style={fieldStyle}>
          <span style={labelStyle}>Lucro mínimo padrão (R$)</span>
          <input
            type="number"
            step="any"
            value={cfg.profit_target_brl}
            onChange={(e) => setCfg((c) => ({ ...c, profit_target_brl: parseFloat(e.target.value) }))}
            style={input}
          />
        </label>
        <button type="submit" style={btnPrimary}>Salvar</button>
        {saved && <span style={{ color: '#34d399', fontSize: 13 }}>✓ Salvo</span>}
        {error && <span style={{ color: '#f87171', fontSize: 13 }}>{error}</span>}
      </form>
    </div>
  )
}

const card = { background: '#1e293b', borderRadius: 12, padding: 20, marginBottom: 20 }
const title = { fontSize: 18, fontWeight: 600 }
const fieldStyle = { display: 'flex', flexDirection: 'column', gap: 4 }
const labelStyle = { fontSize: 12, color: '#94a3b8' }
const input = { background: '#0f172a', border: '1px solid #334155', color: '#e2e8f0', padding: '8px 12px', borderRadius: 6, fontSize: 14, width: 180 }
const btnPrimary = { background: '#3b82f6', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: 6, cursor: 'pointer', fontSize: 14, fontWeight: 600 }
