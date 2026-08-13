import { supabase } from "./supabase";
import { storageService } from "./storageService";

export const orderService = {
  /**
   * Crear nueva orden
   */
  async createOrder({ userId, file, priceCalculation }) {
    try {
      // 1. Subir archivo a Storage
      const filePath = await storageService.uploadFile(
        file.originalFile,
        userId,
      );

      // 2. Insertar registro en tabla orders
      const { data, error } = await supabase
        .from("orders")
        .insert([
          {
            user_id: userId,
            // Info del archivo
            file_url: filePath, // DB: file_url, Código anterior: file_path
            original_file_name: file.name, // DB: original_file_name
            file_type: file.type.includes("pdf")
              ? "pdf"
              : file.type.includes("image")
                ? "image"
                : "docx", // DB: file_type (required)

            // Especificaciones
            paper_size: priceCalculation.paperSize,
            color_type: priceCalculation.colorType,
            quantity: priceCalculation.quantity, // DB: quantity (copies se llama quantity en DB)
            total_pages: priceCalculation.pages,

            // Precios (Required fields)
            price_per_page: priceCalculation.pricePerPage, // DB: price_per_page
            subtotal: priceCalculation.subtotal, // DB: subtotal
            total: priceCalculation.total, // DB: total

            // Pagos
            amount_paid: 0,
            remaining_balance: priceCalculation.total, // DB: remaining_balance (Required)
            payment_status: "pending",
            status: "pending",
          },
        ])
        .select()
        .single();

      if (error) throw error;

      return data;
    } catch (error) {
      console.error("Error creando orden:", error);
      throw error;
    }
  },

  /**
   * Obtener una orden por ID
   */
  async getOrderById(orderId) {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .eq("id", orderId)
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Obtener órdenes del usuario
   */
  async getUserOrders(userId) {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data;
  },
};
