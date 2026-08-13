import { supabase } from "./supabase";
import { v4 as uuidv4 } from "uuid";

export const storageService = {
  /**
   * Subir archivo al bucket de Supabase
   * @param {File} file - Archivo a subir
   * @param {string} userId - ID del usuario
   * @returns {Promise<string>} - Path del archivo subido
   */
  async uploadFile(file, userId) {
    if (!userId) throw new Error("Usuario no autenticado");

    // Generar nombre único: userId/uuid-originalName
    const fileExt = file.name.split(".").pop();
    const fileName = `${uuidv4()}.${fileExt}`;
    const filePath = `${userId}/${fileName}`;

    const { data, error } = await supabase.storage
      .from("order-files")
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (error) throw error;

    return data.path;
  },

  /**
   * Obtener URL pública del archivo (opcional si el bucket es público)
   * O URL firmada para descargas privadas
   */
  async getFileUrl(path) {
    // Para bucket privado, usar createSignedUrl
    const { data, error } = await supabase.storage
      .from("order-files")
      .createSignedUrl(path, 60 * 60); // 1 hora de validez

    if (error) throw error;
    return data.signedUrl;
  },

  /**
   * Eliminar archivo
   */
  async deleteFile(path) {
    const { error } = await supabase.storage.from("order-files").remove([path]);

    if (error) throw error;
  },
};
