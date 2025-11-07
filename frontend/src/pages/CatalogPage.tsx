import { useEffect, useMemo, useState } from 'react'

import { ITEMS_URL } from '../config'
import type { Product } from '../types'

function CatalogPage() {
  const [items, setItems] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const currencyFormatter = useMemo(
    () =>
      new Intl.NumberFormat('it-IT', {
        style: 'currency',
        currency: 'EUR',
      }),
    []
  )

  useEffect(() => {
    let isMounted = true

    async function loadItems() {
      setLoading(true)
      setError(null)

      try {
        const response = await fetch(ITEMS_URL)
        if (!response.ok) {
          throw new Error(`Errore ${response.status}: impossibile leggere il catalogo`)
        }

        const payload = (await response.json()) as Product[]
        if (isMounted) {
          setItems(payload)
        }
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : 'Errore sconosciuto')
          setItems([])
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadItems()
    return () => {
      isMounted = false
    }
  }, [])

  return (
    <section>
      <div className="section-header">
        <h2>Catalogo prodotti</h2>
        <p>Elenco aggiornato tramite API locale ({ITEMS_URL}).</p>
      </div>

      {loading && <p className="status">Caricamento in corso...</p>}
      {error && (
        <p role="alert" className="status error">
          {error}
        </p>
      )}

      {!loading && !error && (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>SKU</th>
                <th>Descrizione</th>
                <th className="numeric">Prezzo</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={3} className="empty">
                    Nessun articolo presente nel catalogo.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.sku}>
                    <td>{item.sku}</td>
                    <td>{item.descrizione}</td>
                    <td className="numeric">{currencyFormatter.format(item.prezzo)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

export default CatalogPage
