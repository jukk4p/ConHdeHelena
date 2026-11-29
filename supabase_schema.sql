-- Tabla de Productos
CREATE TABLE public.products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  description TEXT,
  image_url TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tabla de Mensajes de Contacto
CREATE TABLE public.contact_messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tabla de Pedidos
CREATE TABLE public.orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  product_id UUID REFERENCES public.products(id),
  customization_details TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'manufacturing', 'shipped', 'delivered')),
  payment_link TEXT,
  deadline DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Habilitar RLS (Row Level Security)
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Políticas de RLS para Admin (solo usuarios autenticados pueden leer y escribir)
CREATE POLICY "Permitir todo a usuarios autenticados" ON public.products
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Permitir todo a usuarios autenticados" ON public.contact_messages
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Permitir todo a usuarios autenticados" ON public.orders
  FOR ALL USING (auth.role() = 'authenticated');

-- Políticas para lectura pública o creación desde la web
-- 1. Los usuarios anónimos pueden ver los productos activos
CREATE POLICY "Permitir lectura pública de productos" ON public.products
  FOR SELECT USING (is_active = true);

-- 2. Los usuarios anónimos pueden insertar mensajes de contacto
CREATE POLICY "Permitir insertar mensajes a anónimos" ON public.contact_messages
  FOR INSERT WITH CHECK (true);

-- 3. Los usuarios anónimos pueden insertar pedidos (cuando piden por la web)
CREATE POLICY "Permitir insertar pedidos a anónimos" ON public.orders
  FOR INSERT WITH CHECK (true);

-- ==========================================
-- VINCULAR PEDIDOS A LA CUENTA REAL (no al teléfono autodeclarado)
-- ==========================================
-- user_id solo se rellena cuando el pedido se hace con sesión iniciada;
-- un pedido de invitado se queda en NULL y no aparece en ninguna cuenta.
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id);

-- IMPORTANTE: si existe una política de SELECT en `orders` basada en
-- `profiles.phone` (coincidencia de teléfono autoeditable por el cliente),
-- hay que eliminarla manualmente desde el dashboard de Supabase
-- (Authentication > Policies > orders) antes de que esta entre en vigor,
-- porque ese campo lo puede cambiar cualquier usuario y dejaba ver pedidos
-- ajenos. Esta política nueva es la que debe quedar como única fuente de
-- verdad para que un cliente vea "sus" pedidos:
CREATE POLICY "Los clientes ven solo sus propios pedidos" ON public.orders
  FOR SELECT USING (user_id = auth.uid());

-- ==========================================
-- FACTURAS MANUALES (excepción puntual, p. ej. un cliente con NIF)
-- ==========================================
-- No sustituye al recibo simple automático: esto es solo para cuando
-- alguien pide de verdad una factura fiscal con sus datos (nombre/razón
-- social, NIF/CIF, dirección). Se crea a mano desde el panel, una por
-- pedido, y una vez creada no se edita (si hay un error, se anula y se
-- hace una nueva como correctiva, como con cualquier factura real).
CREATE TABLE public.invoices (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID NOT NULL REFERENCES public.orders(id),
  invoice_number TEXT NOT NULL UNIQUE,
  fiscal_name TEXT NOT NULL,
  fiscal_id TEXT NOT NULL,
  fiscal_address TEXT,
  base_amount DECIMAL(10,2) NOT NULL,
  vat_rate DECIMAL(5,2) NOT NULL DEFAULT 21,
  vat_amount DECIMAL(10,2) NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;

-- Solo el admin puede ver y crear facturas: llevan NIF y dirección del
-- cliente, un dato más sensible que lo que ya hay en `orders`, así que
-- NO reutilizamos la política genérica "autenticados" de otras tablas
-- (eso dejaría a cualquier cliente registrado leer facturas ajenas).
CREATE POLICY "Solo el admin gestiona facturas" ON public.invoices
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

-- ==========================================
-- CONFIGURACIÓN DE STORAGE (ALMACENAMIENTO)
-- ==========================================

-- 1. Crear bucket de imágenes de productos (público)
INSERT INTO storage.buckets (id, name, public)
VALUES ('products', 'products', true)
ON CONFLICT (id) DO NOTHING;

-- 2. Habilitar seguridad de filas (RLS) en storage.objects
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- 3. Crear política de lectura pública para las imágenes
CREATE POLICY "Permitir lectura pública de imágenes" ON storage.objects
  FOR SELECT USING (bucket_id = 'products');

-- 4. Crear políticas de administración para usuarios autenticados (Admin)
CREATE POLICY "Permitir subida de imágenes a autenticados" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'products' AND auth.role() = 'authenticated');

CREATE POLICY "Permitir actualizar imágenes a autenticados" ON storage.objects
  FOR UPDATE USING (bucket_id = 'products' AND auth.role() = 'authenticated');

CREATE POLICY "Permitir borrar imágenes a autenticados" ON storage.objects
  FOR DELETE USING (bucket_id = 'products' AND auth.role() = 'authenticated');
