Pon aquí las fotos de productos ya entregados a clientes (la galería de la home).

Por cada foto:
1. Sube el archivo a esta carpeta (ej. `Pack-nacimiento-cliente-1.webp`).
2. Añade una línea al array `DELIVERED_GALLERY` en `src/components/home/HomePageClient.tsx`:

```
{ src: "/images/galeria/Pack-nacimiento-cliente-1.webp", alt: "Pack de nacimiento entregado a cliente" },
```

La sección no aparece en la home hasta que el array tenga al menos una foto.
