"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import CartButton from "@/components/shop/CartButton";

interface Product {
    id: string | number;
    title: string;
    category: string;
    price: string;
    img?: string;
    image_url?: string;
}

const TODOS = "Todos";

export default function ProductosClient({ products = [] }: { products?: Product[] }) {
    const [activeCategory, setActiveCategory] = useState<string>(TODOS);

    const categories = useMemo(() => {
        const unique = Array.from(new Set(products.map((p) => p.category).filter(Boolean)));
        return [TODOS, ...unique];
    }, [products]);

    const filteredProducts = useMemo(() => {
        if (activeCategory === TODOS) return products;
        return products.filter((p) => p.category === activeCategory);
    }, [products, activeCategory]);

    const getProductImage = (product: Product) => {
        return product.image_url || `/images/assets/${product.img}`;
    };

    return (
        <div className="min-h-screen">
            {/* Header / Hero Section */}
            <section className="relative h-[50vh] min-h-[380px] flex items-center justify-center overflow-hidden">
                <Image
                    src="/images/headers/products.webp"
                    alt="Colección ConhdeHelena"
                    fill
                    className="object-cover scale-105"
                    priority
                />
                <div className="absolute inset-0 bg-black/20" />
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/35 to-background" />

                <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        <div className="inline-flex items-center bg-white/90 backdrop-blur-md px-4 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase text-primary mb-6 border border-white/20 shadow-sm">
                            <span>Taller de Artesanía · Sevilla</span>
                        </div>
                        <h1 className="font-serif text-5xl md:text-7xl font-bold mb-6 drop-shadow-lg">
                            Nuestra <span className="italic font-light text-brand">Colección</span>
                        </h1>
                        <p className="text-white/90 max-w-2xl mx-auto text-lg md:text-xl font-light leading-relaxed drop-shadow-md">
                            Piezas creadas con paciencia y herramientas de precisión. No hacemos dos piezas iguales, porque no hay dos historias iguales.
                        </p>
                    </motion.div>
                </div>
            </section>

            {/* Product Grid */}
            <section className="py-24">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="max-w-2xl mx-auto text-center mb-16">
                        <p className="inline-flex items-center gap-2 text-sm font-medium text-primary bg-primary/5 border border-primary/10 rounded-full px-5 py-2.5">
                            Estamos ampliando y actualizando nuestro catálogo — escríbenos y te damos el precio de tu pieza al momento.
                        </p>
                    </div>

                    {categories.length > 2 && (
                        <div className="flex flex-wrap items-center justify-center gap-3 mb-16">
                            {categories.map((category) => {
                                const isActive = category === activeCategory;
                                return (
                                    <button
                                        key={category}
                                        type="button"
                                        onClick={() => setActiveCategory(category)}
                                        className={`px-5 py-2.5 rounded-full text-sm font-medium border transition-colors duration-200 ${
                                            isActive
                                                ? "bg-primary text-white border-primary"
                                                : "bg-transparent text-foreground/70 border-foreground/10 hover:bg-foreground/5 hover:text-foreground"
                                        }`}
                                    >
                                        {category}
                                    </button>
                                );
                            })}
                        </div>
                    )}

                    <motion.div
                        layout
                        transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
                        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16"
                    >
                        <AnimatePresence mode="popLayout">
                        {filteredProducts.map((product, i) => (
                            <motion.div
                                key={product.id}
                                layout
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                transition={{ duration: 0.3, delay: i * 0.04 }}
                            >
                                {/* Image — navigates to product detail */}
                                <Link href={`/productos/${product.id}`} className="group block outline-none rounded-3xl focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4">
                                    <motion.div
                                        whileHover={{
                                            rotateY: 10,
                                            rotateX: -5,
                                            scale: 1.02,
                                            transition: { duration: 0.4 }
                                        }}
                                        style={{ perspective: 1000 }}
                                        className="aspect-[4/3] rounded-3xl bg-foreground/5 overflow-hidden relative mb-6 shadow-xl group-hover:shadow-2xl transition-all duration-500"
                                    >
                                        <Image
                                            src={getProductImage(product)}
                                            alt={product.title}
                                            fill
                                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                            className="object-contain transition-transform duration-700 group-hover:scale-110"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                                        <div className="absolute bottom-6 left-6 right-6 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
                                            <span className="inline-block bg-white/20 backdrop-blur-md text-white px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest border border-white/30">
                                                Ver Detalles
                                            </span>
                                        </div>
                                    </motion.div>
                                </Link>

                                {/* Info row — cart button is OUTSIDE the Link */}
                                <div className="flex items-center justify-between gap-4 px-2 mt-1">
                                    <Link href={`/productos/${product.id}`} className="group flex-1 min-w-0">
                                        <div className="space-y-1">
                                            <h2 className="font-serif text-2xl font-bold text-foreground group-hover:text-primary transition-colors truncate">
                                                {product.title}
                                            </h2>
                                            <div className="flex gap-3 items-center">
                                                <span className="text-primary font-serif italic text-sm">{product.category}</span>
                                                <span className="text-foreground/30 text-xs">·</span>
                                                <p className="text-foreground/60 text-sm font-medium">{product.price}</p>
                                            </div>
                                        </div>
                                    </Link>

                                    {/* Cart button — añade al carrito, o abre el modal de consulta */}
                                    <CartButton product={{ id: product.id, title: product.title, price: product.price, category: product.category, image: getProductImage(product) }} />
                                </div>
                            </motion.div>
                        ))}
                        </AnimatePresence>
                    </motion.div>

                    {filteredProducts.length === 0 && (
                        <p className="text-center text-foreground/60 py-16">
                            No hay piezas en esta categoría todavía.
                        </p>
                    )}
                </div>
            </section>
        </div>
    );
}
