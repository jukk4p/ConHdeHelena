"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { X, Plus, Minus, ShoppingBag, Trash2, CheckCircle2 } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { createClient } from "@/utils/supabase/client";

const WHATSAPP_NUMBER = "34678973988";

function WhatsAppIcon({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 32 32" fill="currentColor" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
            <path d="M16.001 2.667C8.637 2.667 2.667 8.637 2.667 16c0 2.353.638 4.653 1.848 6.667L2.667 29.333l6.883-1.808A13.3 13.3 0 0 0 16.001 29.333c7.364 0 13.332-5.97 13.332-13.333 0-7.364-5.968-13.333-13.332-13.333zm0 24.267a11.02 11.02 0 0 1-5.614-1.536l-.403-.24-4.085 1.073 1.09-3.974-.263-.408A10.963 10.963 0 0 1 5.001 16c0-6.075 4.925-11 11-11s11 4.925 11 11-4.925 11-11 11zm6.03-8.23c-.33-.165-1.953-.963-2.256-1.073-.303-.11-.524-.165-.744.165-.22.33-.854 1.073-1.046 1.293-.193.22-.385.248-.715.083-.33-.165-1.393-.513-2.654-1.637-.98-.875-1.642-1.955-1.835-2.285-.193-.33-.021-.508.145-.672.15-.148.33-.385.495-.578.165-.192.22-.33.33-.55.11-.22.055-.413-.028-.578-.083-.165-.744-1.793-1.018-2.454-.268-.644-.54-.557-.744-.567l-.633-.012c-.22 0-.578.083-.88.413-.303.33-1.155 1.129-1.155 2.753s1.183 3.193 1.347 3.413c.165.22 2.328 3.556 5.643 4.988.789.34 1.404.544 1.884.696.791.252 1.511.217 2.08.132.634-.095 1.953-.799 2.228-1.57.275-.772.275-1.433.193-1.571-.082-.138-.303-.22-.633-.385z" />
        </svg>
    );
}

const numberFormatter = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0 });
function formatEur(n: number): string {
    return `${numberFormatter.format(n)}€`;
}

export default function CartDrawer() {
    const { items, isOpen, closeCart, removeItem, updateQuantity, updateNote, clearCart, totalItems, totalPrice } = useCart();

    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [note, setNote] = useState("");
    const [sending, setSending] = useState(false);
    const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
    const [isSuccess, setIsSuccess] = useState(false);
    const [successUrl, setSuccessUrl] = useState("");

    const handleCloseSuccess = () => {
        setIsSuccess(false);
        setSuccessUrl("");
        setName("");
        setPhone("");
        setNote("");
        clearCart();
        closeCart();
    };

    const handleSend = async () => {
        const nextErrors: { name?: string; phone?: string } = {};
        if (!name.trim()) nextErrors.name = "Necesitamos tu nombre.";
        if (!phone.trim()) nextErrors.phone = "Necesitamos tu teléfono para confirmarte el pedido.";
        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            return;
        }
        setErrors({});
        setSending(true);

        const isUuid = (id: string | number) =>
            typeof id === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

        try {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            await Promise.all(
                items.map((item) =>
                    supabase.from("orders").insert({
                        customer_name: name.trim(),
                        customer_phone: phone.trim(),
                        user_id: user?.id ?? null,
                        product_id: isUuid(item.id) ? item.id : null,
                        customization_details: [
                            `${item.title} (x${item.quantity})`,
                            `Precio Ud: ${item.price}`,
                            item.note?.trim() ? `Personalización: ${item.note.trim()}` : null,
                            note.trim() ? `Nota general: ${note.trim()}` : null,
                        ].filter(Boolean).join("\n"),
                        status: "pending",
                    })
                )
            );

            const lines = [
                `*Nuevo pedido — ConhdeHelena*`,
                `${name.trim()} · ${phone.trim()}`,
                ``,
                `*Productos*`,
                ...items.flatMap((item) => [
                    `• ${item.title} x${item.quantity} — ${item.price}/ud`,
                    item.note?.trim() ? `   ↳ ${item.note.trim()}` : null,
                ].filter((line): line is string => line !== null)),
                ``,
                `*Total estimado: ${formatEur(totalPrice)}*`,
                note.trim() ? `` : null,
                note.trim() ? `*Nota general*` : null,
                note.trim() ? note.trim() : null,
                ``,
                `¡Gracias por tu interés!`,
            ].filter((line) => line !== null).join("\n");

            const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines)}`;
            setSuccessUrl(url);

            setTimeout(() => {
                window.open(url, "_blank", "noopener,noreferrer");
                setIsSuccess(true);
            }, 500);
        } finally {
            setSending(false);
        }
    };

    if (typeof document === "undefined") return null;

    return createPortal(
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        key="backdrop"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="fixed inset-0 z-[9998] bg-black/50 backdrop-blur-sm"
                        onClick={isSuccess ? handleCloseSuccess : closeCart}
                    />

                    <motion.div
                        key="panel"
                        initial={{ x: "100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "100%" }}
                        transition={{ type: "spring", damping: 28, stiffness: 260 }}
                        className="fixed right-0 top-0 h-full w-full sm:w-[420px] z-[9999] bg-background flex flex-col shadow-2xl"
                    >
                        {isSuccess ? (
                            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 gap-6">
                                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                                    <CheckCircle2 className="w-8 h-8" />
                                </div>
                                <div className="space-y-2">
                                    <h2 className="font-serif text-2xl font-bold text-foreground">¡Pedido listo!</h2>
                                    <p className="text-sm text-foreground/60 leading-relaxed max-w-xs">
                                        Te abrimos WhatsApp con el pedido preparado. Si no se abrió, usa el botón de abajo.
                                    </p>
                                </div>
                                <div className="flex flex-col gap-3 w-full max-w-xs">
                                    <a
                                        href={successUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="w-full flex items-center justify-center gap-2.5 py-4 rounded-2xl text-sm font-bold bg-primary hover:bg-primary-hover text-white transition-colors"
                                    >
                                        <WhatsAppIcon className="w-5 h-5" />
                                        Abrir WhatsApp
                                    </a>
                                    <button
                                        type="button"
                                        onClick={handleCloseSuccess}
                                        className="w-full py-4 rounded-2xl text-sm font-bold text-foreground/60 hover:text-foreground border border-foreground/10 transition-colors"
                                    >
                                        Listo, cerrar
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <>
                                {/* Header */}
                                <div className="flex items-center justify-between px-6 py-5 shrink-0 border-b border-foreground/8">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                                            <ShoppingBag className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <h2 className="font-serif text-lg font-bold text-foreground leading-tight">Tu carrito</h2>
                                            <p className="text-xs text-foreground/50">
                                                {totalItems} {totalItems === 1 ? "artículo" : "artículos"}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        {items.length > 0 && (
                                            <button
                                                type="button"
                                                onClick={clearCart}
                                                className="flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-semibold text-foreground/40 hover:text-red-600 hover:bg-red-50 transition-colors"
                                                aria-label="Vaciar carrito"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                                Vaciar
                                            </button>
                                        )}
                                        <button
                                            type="button"
                                            onClick={closeCart}
                                            className="p-2 rounded-full text-foreground/40 hover:text-foreground hover:bg-foreground/5 transition-colors"
                                            aria-label="Cerrar carrito"
                                        >
                                            <X className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>

                                {/* Body */}
                                <div className="flex-1 overflow-y-auto">
                                    {items.length === 0 ? (
                                        <div className="h-full flex flex-col items-center justify-center gap-5 p-8 text-center">
                                            <ShoppingBag className="w-10 h-10 text-foreground/20" strokeWidth={1} />
                                            <div className="space-y-1.5">
                                                <p className="font-serif text-xl font-bold text-foreground">Tu carrito está vacío</p>
                                                <p className="text-sm text-foreground/50">Explora el catálogo y añade tus regalos favoritos.</p>
                                            </div>
                                            <Link
                                                href="/productos"
                                                onClick={closeCart}
                                                className="px-6 py-3 rounded-full text-sm font-bold bg-foreground text-background hover:bg-primary transition-colors"
                                            >
                                                Ver colección
                                            </Link>
                                        </div>
                                    ) : (
                                        <div className="px-6 py-5 space-y-5">
                                            <div className="space-y-4">
                                                {items.map((item) => (
                                                    <div key={item.id} className="flex items-start gap-3.5">
                                                        <div className="w-16 h-16 shrink-0 rounded-2xl bg-foreground/5 overflow-hidden relative">
                                                            {item.image && (
                                                                <Image src={item.image} alt={item.title} fill sizes="64px" className="object-cover" />
                                                            )}
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <div className="flex items-start justify-between gap-2">
                                                                <div className="min-w-0">
                                                                    <h3 className="font-semibold text-sm text-foreground truncate">{item.title}</h3>
                                                                    <p className="text-xs text-primary font-serif italic">{item.category}</p>
                                                                </div>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => removeItem(item.id)}
                                                                    className="shrink-0 p-1 text-foreground/30 hover:text-red-600 transition-colors"
                                                                    aria-label={`Eliminar ${item.title} del carrito`}
                                                                >
                                                                    <Trash2 className="w-4 h-4" />
                                                                </button>
                                                            </div>
                                                            <div className="flex items-center justify-between mt-2">
                                                                <span className="font-serif font-bold text-foreground">{item.price}</span>
                                                                <div className="flex items-center gap-1 border border-foreground/10 rounded-full">
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                                        aria-label="Reducir cantidad"
                                                                        className="w-7 h-7 flex items-center justify-center text-foreground/50 hover:text-primary transition-colors"
                                                                    >
                                                                        <Minus className="w-3 h-3" />
                                                                    </button>
                                                                    <span className="w-5 text-center text-xs font-bold text-foreground" aria-live="polite">
                                                                        {item.quantity}
                                                                    </span>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                                        aria-label="Aumentar cantidad"
                                                                        className="w-7 h-7 flex items-center justify-center text-foreground/50 hover:text-primary transition-colors"
                                                                    >
                                                                        <Plus className="w-3 h-3" />
                                                                    </button>
                                                                </div>
                                                            </div>
                                                            <input
                                                                type="text"
                                                                value={item.note || ""}
                                                                onChange={(e) => updateNote(item.id, e.target.value)}
                                                                placeholder="Personalización: texto a grabar, color…"
                                                                aria-label={`Personalización para ${item.title}`}
                                                                className="w-full mt-2 px-3 py-2 rounded-xl border border-foreground/10 bg-surface text-xs text-foreground placeholder:text-foreground/30 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                                                            />
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>

                                            <div className="h-px bg-foreground/8" />

                                            <div className="space-y-3">
                                                <div className="space-y-1.5">
                                                    <label htmlFor="cart-name" className="text-xs font-semibold text-foreground/60">
                                                        Tu nombre
                                                    </label>
                                                    <input
                                                        id="cart-name"
                                                        type="text"
                                                        autoComplete="name"
                                                        value={name}
                                                        onChange={(e) => { setName(e.target.value); setErrors((p) => ({ ...p, name: undefined })); }}
                                                        placeholder="¿Cómo te llamamos?"
                                                        className="w-full px-4 py-3 rounded-2xl border border-foreground/12 bg-surface text-sm text-foreground placeholder:text-foreground/30 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                                                    />
                                                    {errors.name && <p className="text-xs text-red-600">{errors.name}</p>}
                                                </div>
                                                <div className="space-y-1.5">
                                                    <label htmlFor="cart-phone" className="text-xs font-semibold text-foreground/60">
                                                        WhatsApp
                                                    </label>
                                                    <input
                                                        id="cart-phone"
                                                        type="tel"
                                                        autoComplete="tel"
                                                        value={phone}
                                                        onChange={(e) => { setPhone(e.target.value); setErrors((p) => ({ ...p, phone: undefined })); }}
                                                        placeholder="600 000 000"
                                                        className="w-full px-4 py-3 rounded-2xl border border-foreground/12 bg-surface text-sm text-foreground placeholder:text-foreground/30 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                                                    />
                                                    {errors.phone && <p className="text-xs text-red-600">{errors.phone}</p>}
                                                </div>
                                                <div className="space-y-1.5">
                                                    <label htmlFor="cart-note" className="text-xs font-semibold text-foreground/60">
                                                        Nota general del pedido <span className="font-normal text-foreground/30">(opcional)</span>
                                                    </label>
                                                    <textarea
                                                        id="cart-note"
                                                        rows={2}
                                                        value={note}
                                                        onChange={(e) => setNote(e.target.value)}
                                                        placeholder="Fecha de entrega, dirección u otra info general…"
                                                        className="w-full px-4 py-3 rounded-2xl border border-foreground/12 bg-surface text-sm text-foreground placeholder:text-foreground/30 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all resize-none"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Footer */}
                                {items.length > 0 && (
                                    <div className="px-6 py-5 border-t border-foreground/8 shrink-0 space-y-3">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-foreground/60">Total estimado</span>
                                            <span className="font-serif text-xl font-bold text-foreground">{formatEur(totalPrice)}</span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={handleSend}
                                            disabled={sending}
                                            className="w-full py-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-3 bg-primary hover:bg-primary-hover text-white transition-all duration-300 disabled:opacity-60"
                                        >
                                            {sending ? (
                                                <>
                                                    <motion.div
                                                        animate={{ rotate: 360 }}
                                                        transition={{ repeat: Infinity, duration: 0.7, ease: "linear" }}
                                                        className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full"
                                                    />
                                                    Preparando pedido…
                                                </>
                                            ) : (
                                                <>
                                                    <WhatsAppIcon className="w-5 h-5" />
                                                    Pedir por WhatsApp
                                                </>
                                            )}
                                        </button>
                                        <p className="text-center text-xs text-foreground/30">
                                            Te confirmaremos los detalles y te pasaremos los datos de Bizum o transferencia para el pago.
                                        </p>
                                    </div>
                                )}
                            </>
                        )}
                    </motion.div>
                </>
            )}
        </AnimatePresence>,
        document.body
    );
}
