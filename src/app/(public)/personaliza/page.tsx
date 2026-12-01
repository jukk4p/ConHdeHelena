"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export default function PersonalizaPage() {
    return (
        <div className="min-h-screen">
            {/* Header / Hero Section */}
            <section className="relative h-[50vh] flex items-center justify-center overflow-hidden">
                <Image
                    src="/images/headers/personaliza.webp"
                    alt="Experiencia Personalizada ConhdeHelena"
                    fill
                    className="object-cover scale-105"
                    priority
                />
                <div className="absolute inset-0 bg-black/20" />
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/35 to-background" />

                <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        <div className="inline-flex items-center bg-white/90 backdrop-blur-md px-4 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase text-primary mb-6 border border-white/20 shadow-sm">
                            <span>Diseño a Medida · Sevilla</span>
                        </div>
                        <h1 className="font-serif text-5xl md:text-7xl font-bold mb-6 drop-shadow-lg">
                            Hecho <span className="italic font-light text-brand">para ti</span>
                        </h1>
                        <p className="text-white/90 max-w-2xl mx-auto text-lg md:text-xl font-light leading-relaxed drop-shadow-md">
                            Damos vida a tus ideas con cariño. Diseñamos juntos cada detalle.
                        </p>
                    </motion.div>
                </div>
            </section>

            <section className="py-32 relative overflow-hidden">
                {/* Decorative Elements */}
                <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20">
                    <div className="absolute top-1/4 -left-20 w-80 h-80 bg-primary/20 rounded-full blur-3xl" />
                    <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-primary/20 rounded-full blur-3xl" />
                </div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
                    <div className="relative max-w-5xl mx-auto">
                        {/* Scroll Progress Line */}
                        <div className="absolute left-1/2 top-0 bottom-0 w-px bg-foreground/10 hidden lg:block" />

                        <div className="space-y-40">
                            {[
                                {
                                    label: "1. DISEÑO DIGITAL",
                                    title: "Damos forma a tu idea",
                                    desc: "Escuchamos lo que tienes en mente y lo proyectamos en nuestro programa de diseño. Así podemos probar fuentes y estilos hasta encontrar el camino que más te guste.",
                                    img: "/images/process/step1_design.png",
                                },
                                {
                                    label: "2. PRECISIÓN EN EL CORTE",
                                    title: "El detalle hecho realidad",
                                    desc: "Pasamos el diseño a nuestras máquinas de precisión para trabajar sobre madera o materiales especiales. Es el momento en que tu idea empieza a tomar cuerpo.",
                                    img: "/images/process/step2_cricut.png",
                                },
                                {
                                    label: "3. TRABAJO FINAL",
                                    title: "Cuidamos el acabado",
                                    desc: "Terminamos cada pieza con mimo, repasando cada borde y preparando un empaquetado bonito para que el regalo sea especial desde que se recibe.",
                                    img: "/images/process/step3_result.png",
                                    cta: true
                                }
                            ].map((step, idx) => (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, y: 50 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, margin: "-100px" }}
                                    transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                                    className={`flex flex-col lg:flex-row items-center gap-12 lg:gap-24 ${idx % 2 === 1 ? 'lg:flex-row-reverse' : ''}`}
                                >
                                    <div className={`w-full lg:w-1/2 space-y-6 ${idx % 2 === 1 ? 'lg:text-right' : ''}`}>
                                        <h2 className="font-serif text-3xl md:text-5xl font-bold text-foreground leading-[1.1]">
                                            <span className="text-primary">{idx + 1}.</span> {step.title}
                                        </h2>
                                        <p className="text-foreground/70 text-lg md:text-xl font-light leading-relaxed max-w-lg ml-0 mr-auto lg:mx-0">
                                            {step.desc}
                                        </p>
                                        {step.cta && (
                                            <div className="pt-6">
                                                <Link 
                                                    href="/contacto" 
                                                    className="inline-flex items-center text-foreground font-medium group text-lg"
                                                >
                                                    <span className="border-b-2 border-primary/30 group-hover:border-primary transition-all duration-300 pb-1">
                                                        Me interesa, hablemos
                                                    </span>
                                                    <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                                </Link>
                                            </div>
                                        )}
                                    </div>

                                    <div className="w-full lg:w-1/2">
                                        <div className="relative aspect-[4/5] lg:aspect-square rounded-[2.5rem] overflow-hidden shadow-[0_40px_80px_-15px_rgba(0,0,0,0.15)] group border border-foreground/5 bg-white">
                                            <Image
                                                src={step.img}
                                                alt={step.title}
                                                fill
                                                sizes="(max-width: 1024px) 100vw, 50vw"
                                                className="object-cover transition-transform duration-1000 group-hover:scale-110"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-tr from-black/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                                        </div>
                                        <p className={`mt-4 text-foreground/70 font-bold tracking-[0.2em] text-xs uppercase ${idx % 2 === 1 ? 'lg:text-right' : ''}`}>
                                            {step.label}
                                        </p>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <motion.section
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.8 }}
                className="relative z-10 py-32 bg-foreground text-background overflow-hidden"
            >
                <span
                    aria-hidden="true"
                    className="pointer-events-none select-none absolute -top-16 right-0 font-serif italic text-background/[0.06] text-[280px] md:text-[420px] leading-none"
                >
                    &amp;
                </span>
                <div className="relative max-w-7xl mx-auto px-4 text-center">
                    <h2 className="font-serif text-4xl md:text-6xl font-bold mb-8">
                        ¿Le ponemos <span className="italic text-brand font-light">nombre</span> a tu idea?
                    </h2>
                    <p className="text-background/70 max-w-2xl mx-auto mb-12 text-lg">
                        Cuéntanos qué tienes en mente y te decimos cómo lo haríamos realidad, sin compromiso.
                    </p>
                    <Link
                        href="/contacto"
                        className="group inline-flex items-center gap-2 bg-primary text-white px-10 py-5 rounded-full text-lg font-medium transition-all duration-300 hover:bg-primary-hover hover:-translate-y-0.5"
                    >
                        Cuéntanos tu idea
                        <ArrowRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
                    </Link>
                </div>
            </motion.section>
        </div>
    );
}
