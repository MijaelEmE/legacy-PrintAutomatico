-- =====================================================
-- SOLUCION: Auto-crear perfil al registrar usuario
-- Ejecutar este script en Supabase SQL Editor
-- =====================================================

-- Primero, eliminar la política de INSERT actual que causa el problema
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;

-- Crear función para auto-crear perfil cuando se registra un usuario
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, phone)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'phone', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Crear trigger que ejecuta la función al crear un usuario
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- =====================================================
-- VERIFICACION
-- =====================================================
-- Ahora cuando un usuario se registre, el perfil se creará automáticamente
-- El código de la aplicación ya NO necesita crear el perfil manualmente
