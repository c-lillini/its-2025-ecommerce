export interface Product {
  sku: string
  descrizione: string
  prezzo: number
}

export interface OrderPayload {
  cliente: string
  dataOrdine: string
  articolo: string
  quantita: number
}
