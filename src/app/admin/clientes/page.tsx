import { createClient } from '@/utils/supabase/server'
import { Users, Phone as PhoneIcon, MessageCircle } from 'lucide-react'

export const revalidate = 0

function parseQuantity(raw: string | null): number {
  if (!raw) return 1
  const match = raw.split('\n')[0]?.match(/\(x(\d+)\)/)
  return match ? parseInt(match[1], 10) : 1
}

export default async function ClientesPage() {
  const supabase = await createClient()

  const { data: profiles, error: profilesError } = await supabase
    .from('profiles')
    .select('id, full_name, phone, role')

  const { data: orders, error: ordersError } = await supabase
    .from('orders')
    .select('user_id, created_at, customization_details, products (price)')
    .not('user_id', 'is', null)

  const error = profilesError || ordersError

  const customers = (profiles || []).filter((p) => p.role !== 'admin')
  const allOrders = orders || []

  const clients = customers
    .map((profile) => {
      const ownOrders = allOrders.filter((o) => o.user_id === profile.id)
      const totalSpent = ownOrders.reduce((sum, o) => {
        const price = o.products ? Number((o.products as any).price) : 0
        return sum + price * parseQuantity(o.customization_details)
      }, 0)
      const lastOrderDate = ownOrders.length
        ? ownOrders.reduce((latest, o) => (o.created_at > latest ? o.created_at : latest), ownOrders[0].created_at)
        : null

      return {
        id: profile.id,
        name: profile.full_name || 'Cliente sin nombre',
        phone: profile.phone as string | null,
        orderCount: ownOrders.length,
        totalSpent,
        lastOrderDate,
      }
    })
    .sort((a, b) => {
      if (!a.lastOrderDate && !b.lastOrderDate) return 0
      if (!a.lastOrderDate) return 1
      if (!b.lastOrderDate) return -1
      return b.lastOrderDate.localeCompare(a.lastOrderDate)
    })

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-2">Clientes</h1>
        <p className="text-foreground/60 font-light text-sm md:text-base">Cuentas registradas en la tienda</p>
      </div>

      <div className="bg-surface rounded-[2.5rem] shadow-2xl shadow-foreground/5 border border-foreground/5 overflow-hidden">
        {error ? (
          <div className="p-8 text-red-500">Error cargando clientes: {error.message}</div>
        ) : clients.length === 0 ? (
          <div className="p-16 text-center flex flex-col items-center">
            <div className="w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center mb-6">
              <Users className="w-10 h-10 text-primary" />
            </div>
            <h3 className="font-serif text-2xl font-bold text-foreground mb-2">Todavía no hay clientes</h3>
            <p className="text-foreground/50 font-light">Aparecerán aquí en cuanto alguien cree una cuenta.</p>
          </div>
        ) : (
          <div className="divide-y divide-foreground/5">
            {clients.map((client) => (
              <div key={client.id} className="flex items-center justify-between gap-4 px-6 md:px-10 py-6">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-11 h-11 rounded-full bg-primary/10 text-primary flex items-center justify-center font-serif font-bold shrink-0">
                    {client.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-serif text-lg font-bold text-foreground truncate">{client.name}</h3>
                    {client.phone && (
                      <p className="text-xs text-foreground/50 flex items-center gap-1.5 mt-0.5">
                        <PhoneIcon className="w-3.5 h-3.5" />
                        {client.phone}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-4 md:gap-8 shrink-0">
                  <div className="text-center hidden sm:block">
                    <p className="font-serif text-lg font-bold text-foreground">{client.orderCount}</p>
                    <p className="text-[10px] font-semibold text-foreground/40 uppercase tracking-wide">
                      {client.orderCount === 1 ? 'Pedido' : 'Pedidos'}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="font-serif text-lg font-bold text-foreground">{client.totalSpent.toFixed(0)}€</p>
                    <p className="text-[10px] font-semibold text-foreground/40 uppercase tracking-wide">Gastado</p>
                  </div>
                  {client.phone && (
                    <a
                      href={`https://wa.me/${client.phone.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2.5 rounded-full bg-[#25D366]/10 text-[#1ebe5d] hover:bg-[#25D366] hover:text-white transition-colors"
                      aria-label={`Escribir a ${client.name} por WhatsApp`}
                    >
                      <MessageCircle className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
