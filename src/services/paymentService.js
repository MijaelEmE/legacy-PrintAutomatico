import { supabase } from "./supabase";
import { storageService } from "./storageService";

export const paymentService = {
  /**
   * Crear un registro de pago y actualizar la orden
   */
  async createPayment({
    orderId,
    amount,
    method,
    proofFile,
    userId,
    paymentStatus = "completed",
  }) {
    try {
      let proofUrl = null;

      // 1. Subir comprobante si existe (para Yape/Plin)
      if (proofFile) {
        const fileExt = proofFile.name.split(".").pop();
        const fileName = `payment_${orderId}_${Date.now()}.${fileExt}`;

        const { data: uploadData, error: uploadError } = await supabase.storage
          .from("order-files")
          .upload(`${userId}/payments/${fileName}`, proofFile);

        if (uploadError) throw uploadError;
        proofUrl = uploadData.path;
      }

      // 2. Insertar pago
      const { data: payment, error: paymentError } = await supabase
        .from("payments")
        .insert([
          {
            order_id: orderId,
            amount: amount,
            payment_method: method,
            status: "pending", // Estado del REGISTRO de pago (verificación)
            notes: proofUrl
              ? `Comprobante: ${proofUrl}`
              : "Pago en efectivo al recoger",
            paid_at: new Date(),
          },
        ])
        .select()
        .single();

      if (paymentError) throw paymentError;

      // 3. Actualizar estado de la orden
      const { error: orderError } = await supabase
        .from("orders")
        .update({
          status: "processing", // Cambia a "En Proceso" (para que empiecen a trabajar)
          payment_status: paymentStatus, // Dinámico: 'completed' o 'pending'
          payment_method: method,
        })
        .eq("id", orderId);

      if (orderError) throw orderError;

      return payment;
    } catch (error) {
      console.error("Error procesando pago:", error);
      throw error;
    }
  },
};
