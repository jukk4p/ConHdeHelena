'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

function parseQuantity(raw: string | null): number {
  if (!raw) return 1
  const match = raw.split('\n')[0]?.match(/\(x(\d+)\)/)
  return match ? parseInt(match[1], 10) : 1
}

export async function createInvoice(
  orderId: string,
  data: { fiscalName: string; fiscalId: string; fiscalAddress: string }
) {
  const supabase = await createClient()

  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    return { success: false, error: 'Acceso no autorizado. Por favor inicie sesión.' }
  }

  if (!data.fiscalName.trim() || !data.fiscalId.trim()) {
    return { success: false, error: 'Nombre/razón social y NIF/CIF son obligatorios.' }
  }

  const { data: order, error: orderError } = await supabase
    .from('orders')
    .select('customization_details, products (price)')
    .eq('id', orderId)
    .single()

  if (orderError || !order) {
    return { success: false, error: 'No se encontró el pedido.' }
  }

  const product = Array.isArray(order.products) ? order.products[0] : order.products
  const unitPrice = product ? Number(product.price) : 0
  const quantity = parseQuantity(order.customization_details)
  const totalAmount = unitPrice * quantity
  const vatRate = 21
  const baseAmount = totalAmount / (1 + vatRate / 100)
  const vatAmount = totalAmount - baseAmount

  const year = new Date().getFullYear()
  const { count } = await supabase
    .from('invoices')
    .select('id', { count: 'exact', head: true })
    .gte('created_at', `${year}-01-01`)
    .lt('created_at', `${year + 1}-01-01`)

  const invoiceNumber = `F-${year}-${String((count ?? 0) + 1).padStart(4, '0')}`

  const { error: insertError } = await supabase.from('invoices').insert({
    order_id: orderId,
    invoice_number: invoiceNumber,
    fiscal_name: data.fiscalName.trim(),
    fiscal_id: data.fiscalId.trim(),
    fiscal_address: data.fiscalAddress.trim() || null,
    base_amount: baseAmount.toFixed(2),
    vat_rate: vatRate,
    vat_amount: vatAmount.toFixed(2),
    total_amount: totalAmount.toFixed(2),
  })

  if (insertError) {
    console.error('Error creating invoice:', insertError)
    return { success: false, error: insertError.message }
  }

  revalidatePath(`/admin/orders/${orderId}/factura`)
  return { success: true }
}
