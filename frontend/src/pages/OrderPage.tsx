import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'

import { ITEMS_URL, ORDERS_URL } from '../config'
import type { OrderPayload, Product } from '../types'

interface OrderFormState {
  customerName: string
  orderDate: string
  orderTime: string
  sku: string
  quantity: number
}

const initialState: OrderFormState = {
  customerName: '',
  orderDate: '',
  orderTime: '',
  sku: '',
  quantity: 1,
}

function OrderPage() {
  const [form, setForm] = useState<OrderFormState>(initialState)
  const [items, setItems] = useState<Product[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    // Load SKUs once to help the user compile the form (best effort only).
    fetch(ITEMS_URL)
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((payload: Product[]) => setItems(payload))
      .catch(() => {
        // Ignore catalog errors on this view - the main catalog page already handles it.
      })
  }, [])

  function updateField<K extends keyof OrderFormState>(key: K, value: OrderFormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatusMessage(null)

    if (!form.customerName.trim() || !form.orderDate || !form.orderTime || !form.sku.trim()) {
      setStatusMessage({ type: 'error', text: 'Compila tutti i campi obbligatori.' })
      return
    }

    if (form.quantity <= 0) {
      setStatusMessage({ type: 'error', text: 'La quantita deve essere positiva.' })
      return
    }

    const timestamp = new Date(`${form.orderDate}T${form.orderTime}`)
    if (Number.isNaN(timestamp.valueOf())) {
      setStatusMessage({ type: 'error', text: 'Data o ora non valida.' })
      return
    }

    const payload: OrderPayload = {
      cliente: form.customerName.trim(),
      dataOrdine: timestamp.toISOString(),
      articolo: form.sku.trim(),
      quantita: form.quantity,
    }

    try {
      setSubmitting(true)
      const response = await fetch(ORDERS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        throw new Error(`Errore ${response.status}: impossibile inserire l'ordine`)
      }

      setForm(initialState)
      setStatusMessage({ type: 'success', text: 'Ordine inserito correttamente.' })
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : "Errore durante l'inserimento dell'ordine.",
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section>
      <div className="section-header">
        <h2>Inserimento ordine</h2>
        <p>Invia i nuovi ordini all'endpoint {ORDERS_URL}.</p>
      </div>

      <form className="order-form" onSubmit={handleSubmit}>
        <div className="form-row">
          <label htmlFor="customerName">Nome cliente</label>
          <input
            id="customerName"
            type="text"
            placeholder="Mario Rossi"
            value={form.customerName}
            onChange={(event) => updateField('customerName', event.target.value)}
            required
          />
        </div>

        <div className="form-row-inline">
          <div>
            <label htmlFor="orderDate">Data ordine</label>
            <input
              id="orderDate"
              type="date"
              value={form.orderDate}
              onChange={(event) => updateField('orderDate', event.target.value)}
              required
            />
          </div>

          <div>
            <label htmlFor="orderTime">Ora ordine</label>
            <input
              id="orderTime"
              type="time"
              value={form.orderTime}
              onChange={(event) => updateField('orderTime', event.target.value)}
              required
            />
          </div>
        </div>

        <div className="form-row">
          <label htmlFor="sku">SKU</label>
          <input
            id="sku"
            type="text"
            list="sku-options"
            placeholder="SKU123"
            value={form.sku}
            onChange={(event) => updateField('sku', event.target.value)}
            required
          />
          {items.length > 0 && (
            <datalist id="sku-options">
              {items.map((item) => (
                <option key={item.sku} value={item.sku}>
                  {item.descrizione}
                </option>
              ))}
            </datalist>
          )}
        </div>

        <div className="form-row">
          <label htmlFor="quantity">Quantita</label>
          <input
            id="quantity"
            type="number"
            min={1}
            value={form.quantity}
            onChange={(event) => updateField('quantity', Number(event.target.value))}
            required
          />
        </div>

        <button type="submit" disabled={submitting}>
          {submitting ? 'Invio in corso...' : 'Inserisci ordine'}
        </button>

        {statusMessage && (
          <p role="status" className={`status ${statusMessage.type === 'error' ? 'error' : 'success'}`}>
            {statusMessage.text}
          </p>
        )}
      </form>
    </section>
  )
}

export default OrderPage
