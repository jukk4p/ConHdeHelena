import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import PrintButton from '@/components/admin/PrintButton'
import InvoiceForm from './InvoiceForm'

export const revalidate = 0

function parseQuantity(raw: string | null): number {
  if (!raw) return 1
  const match = raw.split('\n')[0]?.match(/\(x(\d+)\)/)
  return match ? parseInt(match[1], 10) : 1
}

export default async function FacturaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: order } = await supabase
    .from('orders')
    .select('id, created_at, customer_name, status, customization_details, products (name, price)')
    .eq('id', id)
    .single()

  if (!order) {
    notFound()
  }

  if (order.status !== 'delivered') {
    return (
      <div className="max-w-2xl mx-auto py-16 px-4 text-center">
        <h1 className="font-serif text-2xl font-bold text-foreground mb-3">Pedido no entregado todavía</h1>
        <p className="text-foreground/60 font-light">
          Las facturas manuales solo se crean sobre pedidos en estado &quot;Entregado&quot;.
        </p>
      </div>
    )
  }

  const { data: invoice } = await supabase
    .from('invoices')
    .select('*')
    .eq('order_id', id)
    .single()

  if (!invoice) {
    return (
      <div className="py-8 px-4">
        <InvoiceForm orderId={id} />
      </div>
    )
  }

  const product = Array.isArray(order.products) ? order.products[0] : order.products
  const quantity = parseQuantity(order.customization_details)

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
            <p className="font-serif text-lg font-bold text-foreground">Factura</p>
            <p className="text-xs text-foreground/50 mt-0.5">Nº {invoice.invoice_number}</p>
            <p className="text-xs text-foreground/50">
              {new Date(invoice.created_at).toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' })}
            </p>
          </div>
        </div>

        {/* Fiscal data */}
        <div className="py-6 border-b border-foreground/10 grid grid-cols-2 gap-6">
          <div>
            <p className="text-[10px] font-bold text-foreground/40 uppercase tracking-widest mb-1">Cliente</p>
            <p className="font-semibold text-foreground">{order.customer_name}</p>
          </div>
          <div>
            <p className="text-[10px] font-bold text-foreground/40 uppercase tracking-widest mb-1">Datos fiscales</p>
            <p className="font-semibold text-foreground">{invoice.fiscal_name}</p>
            <p className="text-sm text-foreground/60">{invoice.fiscal_id}</p>
            {invoice.fiscal_address && (
              <p className="text-sm text-foreground/60 whitespace-pre-wrap">{invoice.fiscal_address}</p>
            )}
          </div>
        </div>

        {/* Line items */}
        <div className="py-6 border-b border-foreground/10">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[10px] font-bold text-foreground/40 uppercase tracking-widest">
                <th className="pb-3 font-bold">Producto</th>
                <th className="pb-3 font-bold text-center">Cant.</th>
                <th className="pb-3 font-bold text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              <tr className="text-foreground">
                <td className="py-2 font-medium">{product ? product.name : 'Producto personalizado'}</td>
                <td className="py-2 text-center">{quantity}</td>
                <td className="py-2 text-right font-semibold">{Number(invoice.total_amount).toFixed(2)}€</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="pt-6 flex justify-end">
          <div className="w-full max-w-[220px] space-y-2">
            <div className="flex justify-between text-sm text-foreground/60">
              <span>Base imponible</span>
              <span>{Number(invoice.base_amount).toFixed(2)}€</span>
            </div>
            <div className="flex justify-between text-sm text-foreground/60">
              <span>IVA ({Number(invoice.vat_rate).toFixed(0)}%)</span>
              <span>{Number(invoice.vat_amount).toFixed(2)}€</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-foreground/10">
              <span className="font-serif text-lg font-bold text-foreground">Total</span>
              <span className="font-serif text-lg font-bold text-foreground">{Number(invoice.total_amount).toFixed(2)}€</span>
            </div>
          </div>
        </div>

        <p className="text-[10px] text-foreground/35 mt-10 leading-relaxed">
          Factura simplificada emitida manualmente. Referencia de pedido: {order.id.slice(0, 8).toUpperCase()}.
        </p>
      </div>
    </div>
  )
}
