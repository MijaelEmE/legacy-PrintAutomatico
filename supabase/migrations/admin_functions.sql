-- Función para obtener órdenes pendientes de validación de pago
-- Se ejecutará con permisos de definidor (admin) para saltar RLS
CREATE OR REPLACE FUNCTION public.get_pending_payments()
RETURNS TABLE (
    order_id UUID,
    order_number TEXT,
    created_at TIMESTAMP WITH TIME ZONE,
    total DECIMAL,
    user_email TEXT, -- Necesitamos hacer join con auth.users o profiles
    payment_method TEXT,
    payment_proof_note TEXT, -- Aquí guardamos la URL en notes
    status TEXT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        o.id,
        o.order_number,
        o.created_at,
        o.total,
        p.email as user_email,
        py.payment_method,
        py.notes,
        o.status
    FROM public.orders o
    JOIN public.profiles p ON o.user_id = p.id
    JOIN public.payments py ON o.id = py.order_id
    WHERE 
        o.payment_method = 'yape' 
        AND o.payment_status = 'completed' -- El usuario marcó como completado
        AND o.status = 'processing'; -- Está en proceso de revisión
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Permisos (ajustar según necesidad, idealmente solo admin)
GRANT EXECUTE ON FUNCTION public.get_pending_payments TO authenticated;
