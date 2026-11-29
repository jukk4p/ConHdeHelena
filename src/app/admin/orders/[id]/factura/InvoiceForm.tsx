'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createInvoice } from './actions'

export default function InvoiceForm({ orderId }: { orderId: string }) {
  const [fiscalName, setFiscalName] = useState('')
  const [fiscalId, setFiscalId] = useState('')
  const [fiscalAddress, setFiscalAddress] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError(null)

    const res = await createInvoice(orderId, { fiscalName, fiscalId, fiscalAddress })

    setSaving(false)
    if (!res.success) {
      setError(res.error ?? 'Error al crear la factura.')
      return
    }
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-lg mx-auto space-y-5 bg-surface rounded-[2rem] border border-foreground/5 shadow-xl p-8">
      <div>
        <h1 className="font-serif text-2xl font-bold text-foreground mb-1">Factura manual</h1>
        <p className="text-sm text-foreground/60 font-light">
          Para el caso excepcional en que un cliente necesita una factura fiscal con NIF. Una vez creada, queda fija.
        </p>
      </div>

      <div className="space-y-2">
        <label htmlFor="fiscal-name" className="text-sm font-semibold text-foreground/70">
          Nombre o razón social <span className="text-primary">*</span>
        </label>
        <input
          id="fiscal-name"
          type="text"
          required
          value={fiscalName}
          onChange={(e) => setFiscalName(e.target.value)}
          className="w-full px-4 py-3 rounded-2xl border border-foreground/12 bg-background text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="fiscal-id" className="text-sm font-semibold text-foreground/70">
          NIF / CIF <span className="text-primary">*</span>
        </label>
        <input
          id="fiscal-id"
          type="text"
          required
          value={fiscalId}
          onChange={(e) => setFiscalId(e.target.value)}
          className="w-full px-4 py-3 rounded-2xl border border-foreground/12 bg-background text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="fiscal-address" className="text-sm font-semibold text-foreground/70">
          Dirección fiscal <span className="text-foreground/30 font-normal">(opcional)</span>
        </label>
        <textarea
          id="fiscal-address"
          rows={2}
          value={fiscalAddress}
          onChange={(e) => setFiscalAddress(e.target.value)}
          className="w-full px-4 py-3 rounded-2xl border border-foreground/12 bg-background text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all resize-none"
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={saving}
        className="w-full py-4 bg-foreground hover:bg-primary text-background hover:text-white font-bold rounded-full transition-all duration-300 disabled:opacity-60"
      >
        {saving ? 'Creando…' : 'Crear factura'}
      </button>
    </form>
  )
}
