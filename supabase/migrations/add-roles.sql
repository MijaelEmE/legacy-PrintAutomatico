-- =====================================================
-- AÑADIR ROLES A PERFILES
-- =====================================================

-- Añadir columna role de forma segura
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'user';

-- Actualizar el trigger de nuevo usuario para incluir el rol por defecto
-- Usamos CREATE OR REPLACE para que se actualice la lógica si ya existe
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, phone, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'phone', ''),
    'user'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Aseguramos que el trigger esté vinculado a la función (por si acaso)
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- SCRIPT PARA CONVERTIR UN USUARIO EN ADMIN (Ejecutar manualmente en el SQL Editor):
-- UPDATE public.profiles SET role = 'admin' WHERE email = 'correo@ejemplo.com';
