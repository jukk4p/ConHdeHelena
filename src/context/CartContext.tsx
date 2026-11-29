"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export interface CartItem {
    id: string | number;
    title: string;
    price: string;
    category: string;
    image?: string;
    quantity: number;
    note?: string;
}

interface CartContextValue {
    items: CartItem[];
    isOpen: boolean;
    openCart: () => void;
    closeCart: () => void;
    addItem: (product: Omit<CartItem, "quantity" | "note">, qty?: number) => void;
    removeItem: (id: CartItem["id"]) => void;
    updateQuantity: (id: CartItem["id"], quantity: number) => void;
    updateNote: (id: CartItem["id"], note: string) => void;
    clearCart: () => void;
    totalItems: number;
    totalPrice: number;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);
const STORAGE_KEY = "conhdehelena_cart_v1";

function parsePrice(price: string): number {
    const match = price.match(/\d+(\.\d+)?/);
    return match ? parseFloat(match[0]) : 0;
}

export function CartProvider({ children }: { children: ReactNode }) {
    const [items, setItems] = useState<CartItem[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const [hydrated, setHydrated] = useState(false);

    useEffect(() => {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            try {
                setItems(JSON.parse(saved));
            } catch {
                // ignora un carrito corrupto en vez de romper la carga de la página
            }
        }
        setHydrated(true);
    }, []);

    useEffect(() => {
        if (hydrated) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
        }
    }, [items, hydrated]);

    const addItem: CartContextValue["addItem"] = (product, qty = 1) => {
        setItems((prev) => {
            const existing = prev.find((i) => i.id === product.id);
            if (existing) {
                return prev.map((i) =>
                    i.id === product.id ? { ...i, quantity: i.quantity + qty } : i
                );
            }
            return [...prev, { ...product, quantity: qty }];
        });
        setIsOpen(true);
    };

    const removeItem: CartContextValue["removeItem"] = (id) => {
        setItems((prev) => prev.filter((i) => i.id !== id));
    };

    const updateQuantity: CartContextValue["updateQuantity"] = (id, quantity) => {
        if (quantity < 1) {
            removeItem(id);
            return;
        }
        setItems((prev) => prev.map((i) => (i.id === id ? { ...i, quantity } : i)));
    };

    const updateNote: CartContextValue["updateNote"] = (id, note) => {
        setItems((prev) => prev.map((i) => (i.id === id ? { ...i, note } : i)));
    };

    const clearCart = () => setItems([]);
    const openCart = () => setIsOpen(true);
    const closeCart = () => setIsOpen(false);

    const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
    const totalPrice = items.reduce((sum, i) => sum + parsePrice(i.price) * i.quantity, 0);

    return (
        <CartContext.Provider
            value={{
                items,
                isOpen,
                openCart,
                closeCart,
                addItem,
                removeItem,
                updateQuantity,
                updateNote,
                clearCart,
                totalItems,
                totalPrice,
            }}
        >
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const ctx = useContext(CartContext);
    if (!ctx) throw new Error("useCart debe usarse dentro de <CartProvider>");
    return ctx;
}
