import { useEffect, useState } from 'react'
import { getBalances } from '../api/client'

const fmt = (n) => n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 8 })

export default function Portfolio({ onSelectAsset }) {
  const [balances, setBalances] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getBalances()
      setBalances(data)
    } catch (e) {
      setError(String(e))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  return (
    <div style={card}>
      <div style={cardHeader}>
        <h2 style={title}>Carteira</h2>
        <button onClick={load} style={btnSecondary}>↻ Atualizar</button>
      </div>

      {loading && <p style={muted}>Carregando...</p>}
      {error && <p style={errStyle}>{error}</p>}

      {!loading && !error && (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              {['Moeda', 'Disponível', 'Total'].map(h => (
                <th key={h} style={th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {balances.map(b => (
              <tr
                key={b.currency}
                style={row}
                onClick={() => onSelectAsset?.(b)}
              >
                <td style={td}><strong>{b.currency}</strong></td>
                <td style={td}>{fmt(b.available)}</td>
                <td style={td}>{fmt(b.total)}</td>
              </tr>
            ))}
            {balances.length === 0 && (
              <tr><td colSpan={3} style={{ ...td, color: '#94a3b8' }}>Nenhum saldo encontrado.</td></tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  )
}

const card = { background: '#1e293b', borderRadius: 12, padding: 20, marginBottom: 20 }
const cardHeader = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }
const title = { fontSize: 18, fontWeight: 600 }
const muted = { color: '#94a3b8', fontSize: 14 }
const errStyle = { color: '#f87171', fontSize: 14 }
const th = { textAlign: 'left', padding: '8px 12px', color: '#94a3b8', fontSize: 13, borderBottom: '1px solid #334155' }
const td = { padding: '10px 12px', fontSize: 14, borderBottom: '1px solid #1e293b' }
const row = { cursor: 'pointer', transition: 'background .15s', ':hover': { background: '#273347' } }
const btnSecondary = { background: 'transparent', border: '1px solid #334155', color: '#94a3b8', padding: '6px 14px', borderRadius: 6, cursor: 'pointer', fontSize: 13 }
