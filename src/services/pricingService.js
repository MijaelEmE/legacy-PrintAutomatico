import { supabase } from "./supabase";

export const pricingService = {
  // Cache de precios para evitar consultas constantes
  _cachedPricing: null,

  /**
   * Obtener configuración de precios activa
   */
  async getPricing() {
    // Si hay cache, retornar
    if (this._cachedPricing) {
      return this._cachedPricing;
    }

    // Consultar DB
    const { data, error } = await supabase
      .from("pricing_config")
      .select("*")
      .eq("is_active", true);

    if (error) throw error;

    // Guardar en cache
    this._cachedPricing = data;
    return data;
  },

  /**
   * Obtener precio por página específico
   */
  async getPricePerPage(paperSize = "A4", colorType = "bw") {
    const pricing = await this.getPricing();
    const config = pricing.find(
      (p) => p.paper_size === paperSize && p.color_type === colorType,
    );
    return config ? parseFloat(config.price_per_page) : 0;
  },

  /**
   * Calcular totales de la orden
   */
  async calculateTotal(
    pages,
    colorType = "bw",
    quantity = 1,
    paperSize = "A4",
  ) {
    const pricePerPage = await this.getPricePerPage(paperSize, colorType);

    // Cálculos
    const subtotal = pages * pricePerPage;
    const total = subtotal * quantity;

    return {
      pricePerPage, // Precio unitario por página
      subtotal, // Precio por total de páginas (1 copia)
      total, // Precio final (subtotal x copias)
      pages,
      quantity,
      colorType,
      paperSize,
    };
  },
};
