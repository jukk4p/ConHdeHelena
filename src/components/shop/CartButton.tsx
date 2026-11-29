"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ShoppingCart, MessageCircle } from "lucide-react";
import OrderModal from "./OrderModal";
import { useCart } from "@/context/CartContext";

interface CartButtonProps {
    product: {
        id: string | number;
        title: string;
        price: string;
        category: string;
        image?: string;
    };
}

export default function CartButton({ product }: CartButtonProps) {
    const [isOpen, setIsOpen] = useState(false);
    const hasFixedPrice = product.price !== "Consultar precio";
    const { addItem } = useCart();

    return (
        <>
            <motion.button
                onClick={(e) => {
                    e.preventDefault(); // Prevent Link navigation
                    e.stopPropagation();
                    if (hasFixedPrice) {
                        addItem(product);
                    } else {
                        setIsOpen(true);
                    }
                }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.92 }}
                className="w-11 h-11 rounded-full bg-primary flex items-center justify-center shadow-lg shadow-primary/30 text-white transition-all duration-300 hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-primary/50"
                aria-label={hasFixedPrice ? `Añadir ${product.title} al carrito` : `Consultar precio de ${product.title}`}
            >
                {hasFixedPrice ? (
                    <ShoppingCart className="w-5 h-5" />
                ) : (
                    <MessageCircle className="w-5 h-5" />
                )}
            </motion.button>

            {!hasFixedPrice && (
                <OrderModal
                    product={product}
                    isOpen={isOpen}
                    onClose={() => setIsOpen(false)}
                />
            )}
        </>
    );
}
