import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Aviso Legal | ConhdeHelena",
    description: "Información legal sobre el titular del sitio web ConhdeHelena.",
};

export default function AvisoLegalPage() {
    return (
        <div className="min-h-screen bg-background py-20">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <h1 className="font-serif text-4xl font-bold mb-8 text-foreground border-b border-foreground/10 pb-4">
                    Aviso Legal
                </h1>

                <div className="prose prose-stone dark:prose-invert max-w-none text-foreground/85 space-y-6 leading-relaxed font-light">
                    <p>
                        En cumplimiento del artículo 10 de la Ley 34/2002, de 11 de julio, de Servicios de la Sociedad de la Información y Comercio Electrónico (LSSI-CE), se exponen a continuación los datos identificativos del titular de este sitio web.
                    </p>

                    <section className="space-y-3 mt-6">
                        <h2 className="font-serif text-2xl font-semibold text-foreground">1. Datos Identificativos</h2>
                        <ul className="list-disc pl-6 space-y-1">
                            <li><strong>Titular:</strong> Iván González Ufano (autónomo)</li>
                            <li><strong>Nombre comercial:</strong> ConhdeHelena</li>
                            <li><strong>NIF:</strong> 45809360F</li>
                            <li><strong>Sitio web:</strong> https://conhdehelena.es</li>
                            <li><strong>Actividad:</strong> Venta y personalización de artículos de regalo hechos a mano</li>
                            <li><strong>Domicilio:</strong> C/ Guadalhorce nº4, Bajo B, 41100 Coria del Río, Sevilla, España</li>
                            <li><strong>Email de contacto:</strong> hola@conhdehelena.es</li>
                            <li><strong>Teléfono de contacto:</strong> +34 611 02 76 61</li>
                        </ul>
                    </section>

                    <section className="space-y-3">
                        <h2 className="font-serif text-2xl font-semibold text-foreground">2. Propiedad Intelectual y Uso del Contenido</h2>
                        <p>
                            Iván González Ufano (ConhdeHelena) es propietario de todos los derechos de propiedad intelectual e industrial de este sitio web, así como de los elementos contenidos en el mismo (imágenes, textos, marcas, logotipos, combinaciones de colores, estructura y diseño).
                        </p>
                        <p>
                            Queda expresamente prohibida la reproducción, distribución y comunicación pública de la totalidad o parte de los contenidos de esta página web con fines comerciales, en cualquier soporte y por cualquier medio técnico, sin la autorización previa y por escrito del titular.
                        </p>
                    </section>

                    <section className="space-y-3">
                        <h2 className="font-serif text-2xl font-semibold text-foreground">3. Exclusión de Responsabilidad</h2>
                        <p>
                            El titular no se hace responsable, en ningún caso, de los daños y perjuicios de cualquier naturaleza que pudieran ocasionar, a título enunciativo: errores u omisiones en los contenidos, falta de disponibilidad del portal o la transmisión de virus o programas maliciosos o lesivos en los contenidos, a pesar de haber adoptado todas las medidas tecnológicas necesarias para evitarlo.
                        </p>
                    </section>

                    <section className="space-y-3">
                        <h2 className="font-serif text-2xl font-semibold text-foreground">4. Enlaces</h2>
                        <p>
                            En el caso de que en este sitio web se dispusiesen enlaces o hipervínculos hacia otros sitios de Internet, el titular no ejercerá ningún tipo de control sobre dichos sitios y contenidos. En ningún caso asumirá responsabilidad alguna por los contenidos de algún enlace perteneciente a un sitio web ajeno.
                        </p>
                    </section>

                    <section className="space-y-3">
                        <h2 className="font-serif text-2xl font-semibold text-foreground">5. Resolución de Conflictos</h2>
                        <p>
                            Conforme a la normativa aplicable en materia de resolución alternativa de litigios en línea en materia de consumo, se informa de que los consumidores pueden acceder a información sobre vías de reclamación en el portal de la Comisión Europea (
                            <a href="https://consumer-redress.ec.europa.eu/index_es" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2">
                                consumer-redress.ec.europa.eu
                            </a>
                            ). Asimismo, se hace constar que el titular no se encuentra adherido a ninguna Junta Arbitral de Consumo ni a entidades de resolución alternativa de litigios, salvo obligación legal expresa.
                        </p>
                    </section>

                    <section className="space-y-3">
                        <h2 className="font-serif text-2xl font-semibold text-foreground">6. Legislación Aplicable y Jurisdicción</h2>
                        <p>
                            Las relaciones entre el titular y los usuarios se regirán por la legislación española vigente.
                        </p>
                        <p>
                            En caso de que el usuario ostente la condición de consumidor, cualquier controversia se someterá a los Juzgados y Tribunales correspondientes a su domicilio legal, de conformidad con la normativa de protección a los consumidores y usuarios (TRLGDCU). En caso de usuarios que actúen en calidad de profesionales o empresas, las partes se someten expresamente a los Juzgados y Tribunales de Sevilla, con renuncia a cualquier otro fuero que pudiera corresponderles.
                        </p>
                    </section>
                </div>
            </div>
        </div>
    );
}
