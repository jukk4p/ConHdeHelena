'use client'

import { Printer } from 'lucide-react'

export default function PrintButton({ label = 'Imprimir / Guardar PDF' }: { label?: string }) {
  return (
    <button
      onClick={() => window.print()}
      className="print:hidden flex items-center gap-2 px-6 py-3 bg-foreground text-background hover:bg-primary hover:text-white rounded-full font-bold text-sm transition-all duration-300 shadow-lg shadow-foreground/10"
    >
      <Printer className="w-4 h-4" />
      {label}
    </button>
  )
}
