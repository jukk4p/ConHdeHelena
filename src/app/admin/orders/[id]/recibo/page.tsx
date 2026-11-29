import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import PrintButton from '@/components/admin/PrintButton'

export const revalidate = 0

const NOTE_PREFIXES = ['Personalización:', 'Nota general:', 'Nota:']

function parseDetails(raw: string | null) {
  if (!raw) return { quantity: 1, note: null as string | null }
  const lines = raw.split('\n')
  const qtyMatch = lines[0]?.match(/\(x(\d+)\)/)
  const noteLines = lines
    .map((l) => {
      const prefix = NOTE_PREFIXES.find((p) => l.startsWith(p))
      return prefix ? l.replace(prefix, '').trim() : null
    })
    .filter((l): l is string => !!l)
  return {
    quantity: qtyMatch ? parseInt(qtyMatch[1], 10) : 1,
    note: noteLines.length ? noteLines.join(' · ') : null,
  }
}

export default async function ReciboPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: order } = await supabase
    .from('orders')
    .select('id, created_at, customer_name, customer_phone, status, customization_details, products (name, price)')
    .eq('id', id)
    .single()

  if (!order) {
    notFound()
  }

  if (order.status !== 'delivered') {
    return (
      <div className="max-w-2xl mx-auto py-16 px-4 text-center">
        <h1 className="font-serif text-2xl font-bold text-foreground mb-3">Todavía no hay recibo</h1>
        <p className="text-foreground/60 font-light">
          El recibo se genera cuando el pedido pasa a estado &quot;Entregado&quot;. Este pedido sigue en otra fase.
        </p>
      </div>
    )
  }

  const product = Array.isArray(order.products) ? order.products[0] : order.products
  const { quantity, note } = parseDetails(order.customization_details)
  const unitPrice = product ? Number(product.price) : 0
  const total = unitPrice * quantity
  const receiptNumber = order.id.slice(0, 8).toUpperCase()

  return (
    <div className="max-w-2xl mx-auto py-8 px-4 print:py-0 print:px-0 print:max-w-none">
      <div className="flex justify-end mb-6 print:hidden">
        <PrintButton />
      </div>

      <div className="bg-surface print:bg-white rounded-[2rem] print:rounded-none shadow-xl print:shadow-none border border-foreground/5 print:border-none p-10 print:p-0">
        {/* Header */}
        <div className="flex items-start justify-between gap-6 pb-8 border-b border-foreground/10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center overflow-hidden shrink-0">
              <Image src="/images/logo_rosa.png" alt="ConhdeHelena" width={48} height={48} className="object-contain" />
            </div>
            <div>
              <p className="font-serif text-xl font-bold text-foreground leading-tight">ConhdeHelena</p>
              <p className="text-xs text-foreground/50 mt-0.5">Iván González Ufano · Sevilla, España</p>
              <p className="text-xs text-foreground/50">hola@conhdehelena.es</p>
            </div>
          </div>
          <div className="text-right shrink-0">
            <p className="font-serif text-lg font-bold text-foreground">Recibo</p>
            <p className="text-xs text-foreground/50 mt-0.5">Nº {receiptNumber}</p>
            <p className="text-xs text-foreground/50">
              {new Date(order.created_at).toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' })}
            </p>
          </div>
        </div>

        {/* Customer */}
        <div className="py-6 border-b border-foreground/10">
          <p className="text-[10px] font-bold text-foreground/40 uppercase tracking-widest mb-1">Cliente</p>
          <p className="font-semibold text-foreground">{order.customer_name}</p>
          {order.customer_phone && <p className="text-sm text-foreground/60">{order.customer_phone}</p>}
        </div>

        {/* Line items */}
        <div className="py-6 border-b border-foreground/10">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[10px] font-bold text-foreground/40 uppercase tracking-widest">
                <th className="pb-3 font-bold">Producto</th>
                <th className="pb-3 font-bold text-center">Cant.</th>
                <th className="pb-3 font-bold text-right">Precio Ud.</th>
                <th className="pb-3 font-bold text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              <tr className="text-foreground">
                <td className="py-2 font-medium">{product ? product.name : 'Producto personalizado'}</td>
                <td className="py-2 text-center">{quantity}</td>
                <td className="py-2 text-right">{unitPrice.toFixed(0)}€</td>
                <td className="py-2 text-right font-semibold">{total.toFixed(0)}€</td>
              </tr>
            </tbody>
          </table>
          {note && (
            <p className="text-xs text-foreground/60 italic mt-4 border-l-2 border-primary/20 pl-3">
              &quot;{note}&quot;
            </p>
          )}
        </div>

        {/* Total */}
        <div className="pt-6 flex justify-end">
          <div className="text-right">
            <p className="text-[10px] font-bold text-foreground/40 uppercase tracking-widest mb-1">Total</p>
            <p className="font-serif text-3xl font-bold text-foreground">{total.toFixed(0)}€</p>
          </div>
        </div>

        <p className="text-[10px] text-foreground/35 mt-10 leading-relaxed">
          Recibo simple de confirmación de entrega, sin valor de factura fiscal.
        </p>
      </div>
    </div>
  )
}
