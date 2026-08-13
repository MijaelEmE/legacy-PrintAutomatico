-- =====================================================
-- TABLA DE NOTIFICACIONES
-- =====================================================

-- Eliminar políticas si existen para evitar errores al re-ejecutar
DROP POLICY IF EXISTS "Users can view own notifications" ON public.notifications;
DROP POLICY IF EXISTS "Users can update own notifications" ON public.notifications;

-- Crear tabla (si no existe)
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT DEFAULT 'info', -- 'info', 'success', 'warning', 'error'
    is_read BOOLEAN DEFAULT false,
    link TEXT, -- Opcional: para redirigir al hacer clic (ej: /my-orders)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Crear políticas de nuevo
CREATE POLICY "Users can view own notifications" 
ON public.notifications FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications" 
ON public.notifications FOR UPDATE 
USING (auth.uid() = user_id);

-- Función para auto-notificar cuando cambia el estado de una orden
CREATE OR REPLACE FUNCTION public.notify_order_status_change()
RETURNS TRIGGER AS $$
BEGIN
    IF (OLD.status IS DISTINCT FROM NEW.status) THEN
        INSERT INTO public.notifications (user_id, title, message, type, link)
        VALUES (
            NEW.user_id,
            'Estado de pedido actualizado',
            'Tu pedido #' || NEW.order_number || ' ahora está ' || 
            CASE 
                WHEN NEW.status = 'processing' THEN 'en proceso de revisión'
                WHEN NEW.status = 'paid' THEN 'con pago confirmado'
                WHEN NEW.status = 'printing' THEN 'imprimiéndose'
                WHEN NEW.status = 'ready' THEN 'listo para recoger'
                WHEN NEW.status = 'completed' THEN 'entregado'
                WHEN NEW.status = 'cancelled' THEN 'cancelado'
                ELSE NEW.status
            END,
            CASE 
                WHEN NEW.status = 'ready' THEN 'success'
                WHEN NEW.status = 'cancelled' THEN 'error'
                ELSE 'info'
            END,
            '/my-orders'
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Eliminar trigger si existe antes de crearlo
DROP TRIGGER IF EXISTS on_order_status_update ON public.orders;

CREATE TRIGGER on_order_status_update
    AFTER UPDATE OF status ON public.orders
    FOR EACH ROW
    EXECUTE FUNCTION public.notify_order_status_change();
