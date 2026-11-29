"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion, useScroll, useTransform } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";

const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

interface FeaturedProduct {
    id: string | number;
    title: string;
    price: string;
    image_url: string;
}

// Sube las fotos a public/images/galeria/ y añade cada una aquí.
const DELIVERED_GALLERY: { src: string; alt: string }[] = [
    { src: "/images/galeria/Bola-Navidad-Adrian-Dario.jpg", alt: "Bolas de Navidad personalizadas con los nombres Adrián y Darío" },
];

export default function HomePageClient({ featuredProducts = [] }: { featuredProducts?: FeaturedProduct[] }) {
    const containerRef = useRef<HTMLDivElement>(null);
    const galleryScrollRef = useRef<HTMLDivElement>(null);
    const [showVideo, setShowVideo] = useState(false);
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start start", "end start"],
    });

    const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
    const heroOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

    const scrollGallery = (direction: "left" | "right") => {
        const el = galleryScrollRef.current;
        if (!el) return;
        const amount = el.clientWidth * 0.8;
        el.scrollBy({ left: direction === "left" ? -amount : amount, behavior: "smooth" });
    };

    return (
        <div ref={containerRef} className="relative w-full overflow-hidden">
            {/* 3D Background */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <HeroScene />
            </div>

            {/* Hero Section */}
            <motion.section
                style={{ y: heroY, opacity: heroOpacity }}
                className="relative z-10 min-h-[90vh] flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 text-center"
            >
                <motion.div
                    initial={{ y: 30 }}
                    animate={{ y: 0 }}
                    transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                    className="max-w-4xl space-y-8"
                >
                    <div className="inline-flex items-center space-x-2 bg-foreground/5 rounded-full px-4 py-1.5 border border-foreground/10 text-sm font-medium text-foreground mb-4">
                        <Sparkles className="w-4 h-4 text-primary" />
                        <span>Regalos únicos en Sevilla</span>
                    </div>

                    <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight text-foreground leading-[1.1]">
                        El arte de crear <br />
                        <span className="text-primary italic font-light">magia</span> en cada detalle
                    </h1>

                    <p className="text-lg md:text-xl text-foreground/70 max-w-2xl mx-auto font-light leading-relaxed">
                        Transformamos tus ideas en regalos personalizados, cajas de recuerdos y detalles únicos para eventos. Artesanía hecha con calma desde Sevilla.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center pt-8 space-y-4 sm:space-y-0 sm:space-x-6">
                        <Link
                            href="/personaliza"
                            className="group flex items-center bg-foreground text-background px-8 py-4 rounded-full text-lg font-medium hover:bg-primary transition-all duration-300 w-full sm:w-auto justify-center"
                        >
                            Empezar proyecto
                            <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </Link>
                        <Link
                            href="/productos"
                            className="flex items-center text-foreground hover:text-primary px-8 py-4 rounded-full text-lg font-medium transition-colors w-full sm:w-auto justify-center"
                        >
                            Ver colección
                        </Link>
                    </div>
                </motion.div>
            </motion.section>

            {/* Cómo lo Hago Section (Video Animation) */}
            <section className="relative z-10 py-32 bg-surface">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <motion.h2 
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8 }}
                            className="font-serif text-4xl md:text-5xl font-bold text-foreground"
                        >
                            Cómo nacen nuestras piezas
                        </motion.h2>
                        <motion.p 
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8, delay: 0.2 }}
                            className="mt-4 text-foreground/70 max-w-xl mx-auto text-lg font-light"
                        >
                            Un proceso cuidado donde cada decisión importa, para lograr un resultado perfecto.
                        </motion.p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-20">
                        {[
                            {
                                title: "Damos forma a tu idea",
                                desc: "Escuchamos lo que tienes en mente y lo proyectamos en nuestro programa de diseño.",
                            },
                            {
                                title: "El detalle hecho realidad",
                                desc: "Pasamos el diseño a nuestras máquinas de precisión para trabajar sobre madera o materiales especiales.",
                            },
                            {
                                title: "Cuidamos el acabado",
                                desc: "Repasamos cada borde y preparamos un empaquetado bonito para que el regalo sea especial desde que se recibe.",
                            },
                        ].map((step, idx) => (
                            <motion.div
                                key={step.title}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.6, delay: idx * 0.1 }}
                                className="text-center md:text-left"
                            >
                                <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-primary/10 text-primary font-serif font-bold mb-4">
                                    {idx + 1}
                                </span>
                                <h3 className="font-serif text-xl font-bold text-foreground mb-2">
                                    {step.title}
                                </h3>
                                <p className="text-foreground/70 font-light leading-relaxed">
                                    {step.desc}
                                </p>
                            </motion.div>
                        ))}
                    </div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true, margin: "200px" }}
                        onViewportEnter={() => setShowVideo(true)}
                        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                        className="relative max-w-5xl mx-auto aspect-video rounded-[2.5rem] overflow-hidden shadow-2xl border border-foreground/5 bg-background/50 backdrop-blur-sm"
                    >
                        {showVideo && (
                            <video
                                src="/images/process/Gift_box_creation_202603252347.mp4"
                                autoPlay
                                loop
                                muted
                                playsInline
                                preload="none"
                                className="w-full h-full object-cover scale-[1.15] object-[40%_40%]"
                            />
                        )}
                        <div className="absolute inset-0 ring-1 ring-inset ring-foreground/10 rounded-[2.5rem] pointer-events-none" />
                    </motion.div>
                </div>
            </section>

            {/* Sneak Peek Productos */}
            {featuredProducts.length > 0 && (
                <section className="relative z-10 py-32">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex justify-between items-end mb-16">
                            <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground">
                                Selección
                                <br /><span className="text-primary italic font-light">para ti</span>
                            </h2>
                            <Link href="/productos" className="hidden sm:inline-flex items-center text-primary font-medium hover:underline underline-offset-4">
                                Ver todos <ArrowRight className="ml-1 w-4 h-4" />
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {featuredProducts.map((item) => (
                                <Link key={item.id} href={`/productos/${item.id}`}>
                                    <motion.div
                                        whileHover={{ y: -5 }}
                                        className="group relative cursor-pointer"
                                    >
                                        <div className="aspect-[4/3] bg-foreground/5 rounded-2xl overflow-hidden mb-6 relative">
                                            <Image
                                                src={item.image_url}
                                                alt={item.title}
                                                fill
                                                sizes="(max-width: 768px) 100vw, 33vw"
                                                className="object-contain transition-transform duration-700 group-hover:scale-110"
                                            />
                                        </div>
                                        <h3 className="font-medium text-lg text-foreground">{item.title}</h3>
                                        <p className="text-foreground/60 text-sm mt-1">
                                            {item.price === "Consultar precio" ? item.price : `Desde ${item.price}`}
                                        </p>
                                    </motion.div>
                                </Link>
                            ))}
                        </div>

                        <Link href="/productos" className="sm:hidden mt-10 flex items-center justify-center text-primary font-medium hover:underline underline-offset-4">
                            Ver todos <ArrowRight className="ml-1 w-4 h-4" />
                        </Link>
                    </div>
                </section>
            )}

            {/* Galería de Entregas */}
            {DELIVERED_GALLERY.length > 0 && (
                <section className="relative z-10 py-32 bg-surface overflow-hidden">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex justify-between items-end mb-16">
                            <motion.h2
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.8 }}
                                className="font-serif text-4xl md:text-5xl font-bold text-foreground"
                            >
                                Entregado
                                <br /><span className="text-primary italic font-light">con cariño</span>
                            </motion.h2>
                            {DELIVERED_GALLERY.length > 1 && (
                                <div className="hidden sm:flex items-center space-x-3">
                                    <button
                                        type="button"
                                        onClick={() => scrollGallery("left")}
                                        aria-label="Anterior"
                                        className="w-12 h-12 rounded-full border border-foreground/10 flex items-center justify-center hover:bg-foreground/5 transition-colors"
                                    >
                                        <ArrowLeft className="w-5 h-5" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => scrollGallery("right")}
                                        aria-label="Siguiente"
                                        className="w-12 h-12 rounded-full border border-foreground/10 flex items-center justify-center hover:bg-foreground/5 transition-colors"
                                    >
                                        <ArrowRight className="w-5 h-5" />
                                    </button>
                                </div>
                            )}
                        </div>

                        {DELIVERED_GALLERY.length === 1 ? (
                            <motion.div
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.8 }}
                                className="grid grid-cols-1 lg:grid-cols-5 gap-10 lg:gap-16 items-center"
                            >
                                <div className="lg:col-span-3">
                                    <div className="aspect-[5/3] bg-foreground/5 rounded-[2rem] overflow-hidden relative shadow-xl">
                                        <Image
                                            src={DELIVERED_GALLERY[0].src}
                                            alt={DELIVERED_GALLERY[0].alt}
                                            fill
                                            sizes="(max-width: 1024px) 100vw, 60vw"
                                            className="object-cover"
                                        />
                                    </div>
                                </div>
                                <div className="lg:col-span-2 space-y-4 text-center lg:text-left">
                                    <span className="text-primary font-semibold text-xs uppercase tracking-[0.2em]">
                                        Pieza entregada
                                    </span>
                                    <h3 className="font-serif text-2xl md:text-3xl font-bold text-foreground">
                                        Bolas de Navidad personalizadas
                                    </h3>
                                    <p className="text-foreground/70 font-light leading-relaxed">
                                        Para Adrián y Darío: una bola de cristal con nieve y copos dorados por cada nombre, para guardar su primera Navidad.
                                    </p>
                                </div>
                            </motion.div>
                        ) : (
                            <div
                                ref={galleryScrollRef}
                                className="flex gap-6 overflow-x-auto snap-x snap-mandatory scrollbar-none -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8"
                            >
                                {DELIVERED_GALLERY.map((photo, index) => (
                                    <motion.div
                                        key={photo.src}
                                        initial={{ opacity: 0, y: 20 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ duration: 0.6, delay: index * 0.05 }}
                                        className="snap-start shrink-0 w-[75%] sm:w-[45%] lg:w-[31%]"
                                    >
                                        <div className="aspect-[4/3] bg-foreground/5 rounded-2xl overflow-hidden relative">
                                            <Image
                                                src={photo.src}
                                                alt={photo.alt}
                                                fill
                                                sizes="(max-width: 768px) 75vw, (max-width: 1024px) 45vw, 31vw"
                                                className="object-cover"
                                            />
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </div>
                </section>
            )}

            {/* CTA Section */}
            <section className="relative z-10 py-32 bg-foreground text-background">
                <div className="max-w-7xl mx-auto px-4 text-center">
                    <h2 className="font-serif text-4xl md:text-6xl font-bold mb-8">
                        Hagamos algo <span className="italic text-brand font-light">especial</span>
                    </h2>
                    <p className="text-background/70 max-w-2xl mx-auto mb-12 text-lg">
                        Si tienes una idea en mente o quieres que diseñemos algo desde cero para esa persona especial, escríbenos y lo hacemos realidad.
                    </p>
                    <Link
                        href="/contacto"
                        className="inline-flex items-center bg-primary text-white px-10 py-5 rounded-full text-lg font-medium hover:bg-primary-hover transition-colors shadow-xl"
                    >
                        Cuéntanos tu idea
                    </Link>
                </div>
            </section>
        </div>
    );
}
