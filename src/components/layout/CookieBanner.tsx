"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Cookie, X, ArrowLeft } from "lucide-react";

export const COOKIE_PREFERENCES_EVENT = "open-cookie-preferences";

export default function CookieBanner() {
    const [isVisible, setIsVisible] = useState(false);
    const [showDetails, setShowDetails] = useState(false);

    useEffect(() => {
        // Verificar si el usuario ya dio su consentimiento
        const consent = localStorage.getItem("cookie-consent");
        if (!consent) {
            // Mostrar el banner después de un breve delay para mejorar UX
            const timer = setTimeout(() => {
                setIsVisible(true);
            }, 1500);
            return () => clearTimeout(timer);
        }
    }, []);

    // Permite reabrir el banner desde cualquier parte del sitio (ej. footer)
    useEffect(() => {
        const reopen = () => {
            setShowDetails(false);
            setIsVisible(true);
        };
        window.addEventListener(COOKIE_PREFERENCES_EVENT, reopen);
        return () => window.removeEventListener(COOKIE_PREFERENCES_EVENT, reopen);
    }, []);

    const handleAccept = () => {
        localStorage.setItem("cookie-consent", "accepted");
        setIsVisible(false);
    };

    const handleDecline = () => {
        localStorage.setItem("cookie-consent", "declined");
        setIsVisible(false);
    };

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    layout
                    initial={{ opacity: 0, y: 50, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 30, scale: 0.95 }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                    className="fixed bottom-6 left-6 right-6 md:left-auto md:right-6 md:max-w-md z-[100] bg-surface/85 backdrop-blur-md border border-foreground/10 p-6 rounded-3xl shadow-2xl flex flex-col gap-4"
                >
                    {/* Header */}
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 bg-primary/10 rounded-2xl text-primary">
                                <Cookie className="w-6 h-6" />
                            </div>
                            <h3 className="font-serif text-lg font-bold text-foreground">
                                {showDetails ? "Tus preferencias" : "Valoramos tu privacidad"}
                            </h3>
                        </div>
                        <button
                            onClick={handleDecline}
                            className="p-1 text-foreground/40 hover:text-foreground hover:bg-foreground/5 rounded-full transition-colors"
                            aria-label="Cerrar y rechazar cookies no esenciales"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Body */}
                    <AnimatePresence mode="wait" initial={false}>
                        {!showDetails ? (
                            <motion.p
                                key="summary"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.15 }}
                                className="text-sm text-foreground/70 leading-relaxed font-light"
                            >
                                Usamos cookies propias y de terceros para analizar el tráfico, personalizar el contenido y mejorar tu experiencia en nuestra tienda de regalos artesanales. Puedes aceptar todas las cookies o configurar tus preferencias.
                            </motion.p>
                        ) : (
                            <motion.div
                                key="details"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.15 }}
                                className="space-y-3"
                            >
                                <div className="flex items-start justify-between gap-4 p-3 rounded-2xl bg-foreground/5">
                                    <div>
                                        <p className="text-sm font-semibold text-foreground">Cookies técnicas</p>
                                        <p className="text-xs text-foreground/60 mt-0.5 leading-relaxed">
                                            Imprescindibles para que la web funcione, como el carrito o recordar tu elección de cookies.
                                        </p>
                                    </div>
                                    <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider text-primary bg-primary/10 px-2.5 py-1 rounded-full">
                                        Siempre activa
                                    </span>
                                </div>
                                <p className="text-xs text-foreground/60">
                                    No usamos cookies de analítica ni publicidad todavía.{" "}
                                    <Link href="/politica-cookies" className="text-primary hover:underline underline-offset-2">
                                        Ver política completa
                                    </Link>
                                </p>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Actions */}
                    {!showDetails ? (
                        <div className="flex items-center flex-wrap gap-3 justify-end mt-2">
                            <button
                                onClick={() => setShowDetails(true)}
                                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-foreground/60 hover:text-foreground hover:bg-foreground/5 transition-all duration-300"
                            >
                                Configurar
                            </button>
                            <button
                                onClick={handleDecline}
                                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-foreground/60 hover:text-foreground hover:bg-foreground/5 transition-all duration-300"
                            >
                                Rechazar
                            </button>
                            <button
                                onClick={handleAccept}
                                className="px-5 py-2.5 bg-primary hover:bg-primary-hover text-white rounded-xl text-xs font-semibold shadow-md shadow-primary/10 hover:shadow-lg hover:shadow-primary/20 transition-all duration-300"
                            >
                                Aceptar cookies
                            </button>
                        </div>
                    ) : (
                        <div className="flex items-center justify-between gap-3 mt-2">
                            <button
                                onClick={() => setShowDetails(false)}
                                className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-foreground/60 hover:text-foreground hover:bg-foreground/5 transition-all duration-300"
                            >
                                <ArrowLeft className="w-3.5 h-3.5" />
                                Atrás
                            </button>
                            <button
                                onClick={handleAccept}
                                className="px-5 py-2.5 bg-primary hover:bg-primary-hover text-white rounded-xl text-xs font-semibold shadow-md shadow-primary/10 hover:shadow-lg hover:shadow-primary/20 transition-all duration-300"
                            >
                                Guardar preferencias
                            </button>
                        </div>
                    )}
                </motion.div>
            )}
        </AnimatePresence>
    );
}
