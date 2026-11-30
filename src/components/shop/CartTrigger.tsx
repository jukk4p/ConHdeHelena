"use client";

import { ShoppingBag } from "lucide-react";
import { useCart } from "@/context/CartContext";

export default function CartTrigger({ className = "" }: { className?: string }) {
    const { totalItems, openCart } = useCart();

    return (
        <button
            type="button"
            onClick={openCart}
            aria-label={totalItems > 0 ? `Ver carrito (${totalItems} ${totalItems === 1 ? "artículo" : "artículos"})` : "Ver carrito"}
            className={`relative p-2 flex items-center justify-center text-foreground/70 hover:text-primary transition-colors duration-300 ${className}`}
        >
            <ShoppingBag className="w-5 h-5 translate-y-[1px]" />
            {totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-primary text-white text-[10px] font-bold leading-none">
                    {totalItems}
                </span>
            )}
        </button>
    );
}
