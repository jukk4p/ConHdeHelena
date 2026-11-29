import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { Clock, Hammer, Truck, CheckCircle2, PackageSearch, MessageCircle } from 'lucide-react'

const WHATSAPP_NUMBER = '34678973988'

const statusConfig = {
  pending: { label: 'Solicitud enviada', icon: Clock, color: 'bg-amber-50 text-amber-700 border-amber-200' },
  manufacturing: { label: 'En Taller', icon: Hammer, color: 'bg-primary/10 text-primary border-primary/20' },
  shipped: { label: 'Enviado', icon: Truck, color: 'bg-sky-50 text-sky-700 border-sky-200' },
  delivered: { label: 'Entregado', icon: CheckCircle2, color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
} as const

interface ParsedDetails {
  quantity: string | null
  unitPrice: string | null
  note: string | null
}

const NOTE_PREFIXES = ['Personalización:', 'Nota general:', 'Nota:']

function parseDetails(raw: string | null): ParsedDetails {
  if (!raw) return { quantity: null, unitPrice: null, note: null }
  const lines = raw.split('\n')
  const qtyMatch = lines[0]?.match(/\(x(\d+)\)/)
  const priceLine = lines.find((l) => l.startsWith('Precio Ud:'))
  const noteLines = lines
    .map((l) => {
      const prefix = NOTE_PREFIXES.find((p) => l.startsWith(p))
      return prefix ? l.replace(prefix, '').trim() : null
    })
    .filter((l): l is string => !!l)
  return {
    quantity: qtyMatch ? qtyMatch[1] : null,
    unitPrice: priceLine ? priceLine.replace('Precio Ud:', '').trim() : null,
    note: noteLines.length ? noteLines.join(' · ') : null,
  }
}

function buildConfirmUrl(order: { customization_details: string | null }, profile: { full_name?: string | null; phone?: string | null } | null) {
  const lines = [
    `*Confirmación de pedido — ConhdeHelena*`,
    ``,
    order.customization_details || '',
    ``,
    `*Nombre:* ${profile?.full_name || ''}`,
    `*Teléfono:* ${profile?.phone || ''}`,
    ``,
    `¿Podéis confirmarme este pedido? Gracias.`,
  ].filter(Boolean).join('\n')
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines)}`
}

export default async function CuentaPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/cuenta/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, phone')
    .eq('id', user.id)
    .single()

  // Filtrado por user_id (la cuenta real que hizo el pedido), nunca por el
  // teléfono del perfil: ese campo lo puede editar cualquiera y antes dejaba
  // ver pedidos ajenos con solo poner el mismo número.
  const { data: orders } = await supabase
    .from('orders')
    .select('id, created_at, status, customization_details, products(name, price)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
        <div className="flex items-end justify-between gap-4 mb-12 flex-wrap">
          <div>
            <h1 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-2">
              Hola, <span className="text-primary italic font-light">{profile?.full_name || 'de nuevo'}</span>
            </h1>
            <p className="text-foreground/60 font-light">
              Pedidos hechos con esta cuenta
            </p>
          </div>
          {orders && orders.length > 0 && (
            <span className="shrink-0 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-bold">
              {orders.length} {orders.length === 1 ? 'pedido' : 'pedidos'}
            </span>
          )}
        </div>

        <div className="space-y-4">
          {orders && orders.length > 0 ? (
            orders.map((order) => {
              const status = statusConfig[order.status as keyof typeof statusConfig] || statusConfig.pending
              const Icon = status.icon
              const product = Array.isArray(order.products) ? order.products[0] : order.products
              const { quantity, unitPrice, note } = parseDetails(order.customization_details)
              const unitPriceNumber = Number(product?.price)
              const lineTotal = unitPriceNumber > 0
                ? unitPriceNumber * (quantity ? Number(quantity) : 1)
                : null

              return (
                <div
                  key={order.id}
                  className="bg-surface p-6 rounded-[2rem] shadow-xl shadow-foreground/5 border border-foreground/5"
                >
                  <div className="flex justify-between items-start gap-4 mb-4">
                    <div>
                      <h3 className="font-serif font-bold text-lg text-foreground">
                        {product ? product.name : 'Producto personalizado'}
                      </h3>
                      <p className="text-xs text-foreground/40 mt-1">
                        {new Date(order.created_at).toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' })}
                      </p>
                    </div>
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border shrink-0 ${status.color}`}>
                      <Icon className="w-3.5 h-3.5" />
                      {status.label}
                    </span>
                  </div>

                  {(quantity || unitPrice) && (
                    <div className="flex items-center gap-4 text-sm text-foreground/60 mb-2">
                      {quantity && <span>Cantidad: <strong className="text-foreground">{quantity}</strong></span>}
                      {unitPrice && <span>Precio ud: <strong className="text-foreground">{unitPrice}</strong></span>}
                    </div>
                  )}

                  {note && (
                    <p className="text-sm text-foreground/60 font-light italic border-l-2 border-primary/20 pl-3 mb-3">
                      &quot;{note}&quot;
                    </p>
                  )}

                  <div className="flex items-center justify-between gap-4 pt-3 border-t border-foreground/5">
                    {lineTotal !== null ? (
                      <p className="text-lg font-serif font-bold text-foreground">
                        {lineTotal.toFixed(0)}€
                      </p>
                    ) : <span />}

                    {order.status === 'pending' && (
                      <a
                        href={buildConfirmUrl(order, profile)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary/10 text-primary text-xs font-bold hover:bg-primary hover:text-white transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        Confirmar por WhatsApp
                      </a>
                    )}
                  </div>

                  {order.status === 'pending' && (
                    <p className="text-xs text-foreground/40 mt-3 leading-relaxed">
                      Esta solicitud quedó guardada, pero puede que el mensaje no nos haya llegado por WhatsApp todavía. Pulsa &quot;Confirmar por WhatsApp&quot; para asegurarte de que la recibimos.
                    </p>
                  )}
                </div>
              )
            })
          ) : (
            <div className="bg-surface rounded-[2rem] border border-foreground/5 p-16 text-center">
              <div className="w-16 h-16 rounded-full bg-primary/5 flex items-center justify-center mx-auto mb-6">
                <PackageSearch className="w-8 h-8 text-primary" />
              </div>
              <h3 className="font-serif text-xl font-bold text-foreground mb-2">Aún no tienes pedidos</h3>
              <p className="text-foreground/50 font-light text-sm">
                Cuando hagas un pedido con la sesión iniciada, aparecerá aquí.
              </p>
            </div>
          )}
        </div>

        <form action="/auth/logout" method="post" className="mt-12">
          <input type="hidden" name="redirect_to" value="/cuenta/login" />
          <button
            type="submit"
            className="text-sm font-semibold text-foreground/40 hover:text-red-600 transition-colors"
          >
            Cerrar sesión
          </button>
        </form>
      </div>
    </div>
  )
}
