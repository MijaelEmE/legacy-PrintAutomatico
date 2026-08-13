import { supabase } from "./supabase";

export const adminService = {
  /**
   * Obtener pagos pendientes de validación
   */
  async getPendingPayments() {
    // Llamada a la función RPC creada
    const { data, error } = await supabase.rpc("get_pending_payments");

    if (error) throw error;
    return data;
  },

  /**
   * Aprobar un pago
   */
  async approvePayment(orderId) {
    // Actualizar orden a estado 'paid' o 'ready'
    const { error } = await supabase
      .from("orders")
      .update({
        status: "paid", // Confirmado
        // payment_status ya estaba en 'completed'
      })
      .eq("id", orderId);

    if (error) throw error;
  },

  /**
   * Rechazar un pago
   */
  async rejectPayment(orderId) {
    // Revertir a pendiente
    const { error } = await supabase
      .from("orders")
      .update({
        status: "pending",
        payment_status: "pending",
      })
      .eq("id", orderId);

    if (error) throw error;
  },
};
