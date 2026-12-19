import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { listTemplates, deleteTemplate, hasLocalChanges, resetToDefaults } from '../lib/db'

export default function TemplatesList() {
  const [templates, setTemplates] = useState([])
  const [loading, setLoading] = useState(true)
  const [isLocal, setIsLocal] = useState(false)
  const [copiedJson, setCopiedJson] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    listTemplates().then((ts) => {
      setTemplates(ts)
      setIsLocal(hasLocalChanges())
      setLoading(false)
    })
  }, [])

  async function handleDelete(id, name) {
    if (!confirm(`¿Eliminar la plantilla "${name}"?`)) return
    await deleteTemplate(id)
    setTemplates((ts) => ts.filter((t) => t.id !== id))
    setIsLocal(hasLocalChanges())
  }

  async function handleCopyJson() {
    const json = JSON.stringify(templates, null, 2)
    try {
      await navigator.clipboard.writeText(json)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = json
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }
    setCopiedJson(true)
    setTimeout(() => setCopiedJson(false), 2500)
  }

  async function handleReset() {
    if (!confirm('¿Descartar cambios locales y volver a las plantillas del repositorio?')) return
    const defaults = await resetToDefaults()
    setTemplates(defaults)
    setIsLocal(false)
  }

  return (
    <>
      <header className="app-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Link to="/" className="back-link">
            ←
          </Link>
          <h1>Mis plantillas</h1>
        </div>
        <button className="btn-ghost" onClick={() => navigate('/plantillas/asistente')}>
          + Nueva
        </button>
      </header>

      <main className="app-main">
        {loading ? (
          <p className="muted">Cargando…</p>
        ) : templates.length === 0 ? (
          <div className="empty">
            <p>Aún no tienes plantillas.</p>
            <Link to="/plantillas/asistente" className="btn btn-sm">
              Crear plantilla
            </Link>
          </div>
        ) : (
          templates.map((t) => (
            <div className="card" key={t.id}>
              <div className="list-row">
                <div>
                  <p className="card-title">{t.name || 'Sin nombre'}</p>
                  <p className="card-sub">
                    {t.fields?.length || 0} opciones · {t.fragments?.length || 0} fragmentos
                  </p>
                </div>
              </div>
              <div className="btn-row" style={{ marginTop: 12 }}>
                <button
                  className="btn btn-outline btn-sm"
                  onClick={() => navigate(`/plantillas/${t.id}`)}
                >
                  Editar
                </button>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDelete(t.id, t.name)}
                >
                  Eliminar
                </button>
              </div>
            </div>
          ))
        )}

        {!loading && (
          <div className="card" style={{ marginTop: 16 }}>
            <p className="card-title">Sincronizar con GitHub</p>
            <p className="card-sub">
              Las plantillas base viven en <code>src/data/templates.json</code>. Si editas aquí,
              puedes copiar el JSON para actualizarlo en tu repo.
            </p>
            <div className="btn-row" style={{ marginTop: 12 }}>
              <button className="btn btn-outline btn-sm" onClick={handleCopyJson}>
                {copiedJson ? '¡JSON copiado! ✓' : 'Copiar JSON'}
              </button>
              {isLocal && (
                <button className="btn btn-outline btn-sm" onClick={handleReset}>
                  Restaurar de GitHub
                </button>
              )}
            </div>
          </div>
        )}
      </main>
    </>
  )
}
