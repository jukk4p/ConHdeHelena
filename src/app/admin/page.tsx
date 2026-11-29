import Link from 'next/link'
import { createClient } from '@/utils/supabase/server'
import { Clock, Hammer, Wallet, Mail, ArrowRight } from 'lucide-react'

export const revalidate = 0

const statusConfig = {
  pending: { label: 'Pendiente', color: 'bg-amber-50 text-amber-700 border-amber-200' },
  manufacturing: { label: 'En Taller', color: 'bg-primary/10 text-primary border-primary/20' },
  shipped: { label: 'Enviado', color: 'bg-sky-50 text-sky-700 border-sky-200' },
  delivered: { label: 'Entregado', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
}

function parseQuantity(raw: string | null): number {
  if (!raw) return 1
  const match = raw.split('\n')[0]?.match(/\(x(\d+)\)/)
  return match ? parseInt(match[1], 10) : 1
}

export default async function AdminIndexPage() {
  const supabase = await createClient()

  const { data: orders } = await supabase
    .from('orders')
    .select(`id, created_at, customer_name, status, customization_details, products (name, price)`)
    .order('created_at', { ascending: false })

  const { count: unreadMessages } = await supabase
    .from('contact_messages')
    .select('id', { count: 'exact', head: true })
    .eq('is_read', false)

  const allOrders = orders || []

  const now = new Date()
  const ordersThisMonth = allOrders.filter((o) => {
    const d = new Date(o.created_at)
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  })

  const revenueThisMonth = ordersThisMonth.reduce((sum, o) => {
    const price = o.products ? Number((o.products as any).price) : 0
    return sum + price * parseQuantity(o.customization_details)
  }, 0)

  const pendingCount = allOrders.filter((o) => o.status === 'pending').length
  const manufacturingCount = allOrders.filter((o) => o.status === 'manufacturing').length

  const recentOrders = allOrders.slice(0, 5)

  const stats = [
    {
      label: 'Pedidos pendientes',
      value: pendingCount,
      icon: Clock,
      accent: 'text-amber-600 bg-amber-50',
      href: '/admin/orders',
    },
    {
      label: 'En el taller',
      value: manufacturingCount,
      icon: Hammer,
      accent: 'text-primary bg-primary/10',
      href: '/admin/orders',
    },
    {
      label: 'Ingresos del mes (estimado)',
      value: `${revenueThisMonth.toFixed(0)}€`,
      icon: Wallet,
      accent: 'text-emerald-600 bg-emerald-50',
      href: '/admin/orders',
    },
    {
      label: 'Mensajes sin leer',
      value: unreadMessages ?? 0,
      icon: Mail,
      accent: 'text-sky-600 bg-sky-50',
      href: '/admin/messages',
    },
  ]

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-2">Inicio</h1>
        <p className="text-foreground/60 font-light text-sm md:text-base">Resumen general del taller</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Link
              key={stat.label}
              href={stat.href}
              className="bg-surface rounded-3xl border border-foreground/5 shadow-lg shadow-foreground/5 p-6 flex flex-col gap-4 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300"
            >
              <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${stat.accent}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-2xl font-serif font-bold text-foreground leading-none">{stat.value}</p>
                <p className="text-xs font-semibold text-foreground/50 mt-2">{stat.label}</p>
              </div>
            </Link>
          )
        })}
      </div>

      <div className="bg-surface rounded-[2.5rem] shadow-2xl shadow-foreground/5 border border-foreground/5 overflow-hidden">
        <div className="flex items-center justify-between px-8 py-6 border-b border-foreground/5">
          <h2 className="font-serif text-xl font-bold text-foreground">Pedidos recientes</h2>
          <Link
            href="/admin/orders"
            className="flex items-center gap-1.5 text-xs font-bold text-primary hover:text-primary-hover transition-colors"
          >
            Ver todos
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="p-16 text-center text-foreground/50 font-light">Todavía no hay pedidos.</div>
        ) : (
          <div className="divide-y divide-foreground/5">
            {recentOrders.map((order) => {
              const status = statusConfig[order.status as keyof typeof statusConfig]
              const productName =
                (order.products as any)?.name ||
                order.customization_details?.split('\n')[0] ||
                'Pedido personalizado'

              return (
                <div key={order.id} className="flex items-center justify-between gap-4 px-8 py-5">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-foreground truncate">{order.customer_name}</p>
                    <p className="text-xs text-foreground/50 truncate mt-0.5">{productName}</p>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <span className="text-xs text-foreground/40 hidden sm:inline">
                      {new Date(order.created_at).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}
                    </span>
                    {status && (
                      <span className={`text-xs font-bold px-3 py-1.5 rounded-full border ${status.color}`}>
                        {status.label}
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
