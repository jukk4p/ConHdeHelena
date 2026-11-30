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

-- Políticas de RLS para Admin
-- OJO: NO uses `auth.role() = 'authenticated'` aquí. Eso es verdadero para
-- CUALQUIER cliente que se registre en /cuenta/registro, no solo para el
-- admin — así es como estuvo expuesto antes (auditoría de seguridad,
-- 2026-11-30): cualquier cuenta de cliente podía leer y editar todos los
-- pedidos, productos y mensajes de contacto de todo el mundo. La condición
-- correcta es siempre contra `profiles.role = 'admin'`.
--
-- OJO 2: tampoco pongas ese EXISTS inline contra `public.profiles` aquí.
-- Para combinar esta policy (FOR ALL) por OR con la de lectura pública,
-- Postgres evalúa igual esta subconsulta para el rol `anon`, y como `anon`
-- no tiene grant de SELECT sobre `profiles`, toda lectura pública fallaba
-- con "permission denied for table profiles" (bug real, 2026-11-30: rompía
-- la home y /productos para cualquier visitante). `is_admin()` ya existe en
-- el proyecto como SECURITY DEFINER — úsalo en su lugar, nunca el EXISTS
-- inline, para que anon no necesite privilegios sobre `profiles`.
CREATE POLICY "Solo el admin gestiona productos" ON public.products
  FOR ALL USING (is_admin());

CREATE POLICY "Solo el admin gestiona mensajes" ON public.contact_messages
  FOR ALL USING (is_admin());

CREATE POLICY "Solo el admin gestiona pedidos" ON public.orders
  FOR ALL USING (is_admin());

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

-- Un cliente ve solo sus propios pedidos (por user_id, nunca por teléfono
-- autodeclarado, que cualquiera puede escribir igual al de otro).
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
-- Usa is_admin() (ver nota en la sección de políticas de arriba), no el
-- EXISTS inline contra profiles.
CREATE POLICY "Solo el admin gestiona facturas" ON public.invoices
  FOR ALL USING (is_admin());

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

-- 4. Crear políticas de administración solo para el admin
-- (igual que con las tablas de arriba: "authenticated" = cualquier cliente
-- registrado, así que subir/editar/borrar imágenes del catálogo debe
-- exigir profiles.role = 'admin', no solo estar logueado). Usa is_admin(),
-- no el EXISTS inline contra profiles (ver nota más arriba).
CREATE POLICY "Solo el admin sube imágenes" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'products' AND is_admin());

CREATE POLICY "Solo el admin actualiza imágenes" ON storage.objects
  FOR UPDATE USING (bucket_id = 'products' AND is_admin());

CREATE POLICY "Solo el admin borra imágenes" ON storage.objects
  FOR DELETE USING (bucket_id = 'products' AND is_admin());

-- ==========================================
-- PERFILES (public.profiles) — prevenir auto-ascenso a admin
-- ==========================================
-- La tabla `profiles` (id UUID -> auth.users, role TEXT default 'customer',
-- full_name, phone, created_at) y su función `is_admin()` ya existen en el
-- proyecto de Supabase y no se gestionan desde este archivo. Referencia de
-- sus políticas actuales:
--   "Admin puede ver todos los perfiles"   SELECT  USING (is_admin())
--   "Los usuarios ven y editan su propio perfil"  ALL  USING (auth.uid() = id)
--
-- La segunda política permite a cualquier cliente hacer UPDATE de TODA su
-- fila, columna `role` incluida — auditoría de seguridad (2026-11-30)
-- confirmó en vivo que un cliente común podía hacer
-- `update profiles set role = 'admin' where id = auth.uid()` y conseguir
-- acceso de admin real. RLS es por fila, no por columna, así que no se
-- arregla con otra policy: hace falta un trigger que bloquee el cambio de
-- `role` salvo que quien lo pida ya sea admin.
CREATE OR REPLACE FUNCTION public.prevent_role_self_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role AND NOT is_admin() THEN
    RAISE EXCEPTION 'No autorizado para cambiar el rol';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_role_self_escalation ON public.profiles;
CREATE TRIGGER trg_prevent_role_self_escalation
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_role_self_escalation();
