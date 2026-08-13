# 🔧 Solución: Error de RLS al Crear Usuario

## ❌ Problema

Al registrar un usuario nuevo, aparece el error:

```
new row violates row-level security policy for table "profiles"
```

## 🔍 Causa

La política RLS de la tabla `profiles` requiere que `auth.uid() = id` para insertar. Sin embargo, cuando intentamos crear el perfil desde el código JavaScript justo después de registrar al usuario, puede haber un problema de timing donde la sesión no está completamente establecida.

## ✅ Solución Implementada

### 1. Trigger de Base de Datos

Se creó un trigger que **automáticamente** crea el perfil cuando se registra un usuario:

**Archivo**: `supabase/migrations/fix-profile-creation.sql`

```sql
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

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
```

**Ventajas**:

- ✅ Se ejecuta automáticamente en el servidor
- ✅ No depende del código de la aplicación
- ✅ Usa `SECURITY DEFINER` para bypass RLS
- ✅ Más confiable y seguro

### 2. Código Simplificado

Se eliminó la creación manual del perfil en `authService.js`:

```javascript
async signUp(email, password, userData = {}) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: userData,  // Los datos van a raw_user_meta_data
    },
  });

  if (error) throw error;

  // Profile se crea automáticamente por el trigger
  return data;
}
```

## 📝 Pasos para Aplicar la Solución

### Paso 1: Ejecutar SQL en Supabase

1. Ir a tu proyecto en https://supabase.com
2. Ir a **SQL Editor**
3. Abrir el archivo: `supabase/migrations/fix-profile-creation.sql`
4. Copiar todo el contenido
5. Ejecutar el script (RUN)

### Paso 2: Verificar

1. El código ya está actualizado (authService.js)
2. Probar registro de nuevo usuario
3. Debería crear el usuario y el perfil sin errores

## 🧪 Cómo Probar

1. Ir a la página de registro: http://localhost:5174/register
2. Llenar el formulario con:
   - Nombre: "Test Usuario"
   - Email: "test@example.com"
   - Teléfono: "999999999"
   - Contraseña: "test123"
3. Click en "Crear Cuenta"
4. ✅ Debería registrarse sin errores
5. Verificar en Supabase:
   - Tabla `auth.users` → debe tener el nuevo usuario
   - Tabla `profiles` → debe tener el perfil creado automáticamente

## 📊 Estructura de Datos

Los datos del formulario se pasan como `raw_user_meta_data`:

```javascript
{
  data: {
    full_name: "Test Usuario",
    phone: "999999999"
  }
}
```

El trigger los extrae:

```sql
COALESCE(NEW.raw_user_meta_data->>'full_name', '')
COALESCE(NEW.raw_user_meta_data->>'phone', '')
```

## ⚠️ Importante

- **NO ejecutes la migración inicial de nuevo** (`initial-supabase.db`), solo ejecuta el script de fix
- Si ya existe el trigger, el script lo reemplazará automáticamente (`CREATE OR REPLACE`)
- La política RLS de INSERT fue eliminada ya que no es necesaria (el trigger maneja la creación)

---

**Estado**: ✅ Archivos actualizados, listo para ejecutar SQL en Supabase
