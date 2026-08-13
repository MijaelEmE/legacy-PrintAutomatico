import { PDFDocument } from "pdf-lib";
import mammoth from "mammoth";

/**
 * Valida el archivo seleccionado
 */
export const validateFile = (file) => {
  const maxSize = 50 * 1024 * 1024; // 50MB
  const allowedTypes = [
    "application/pdf",
    "image/jpeg",
    "image/png",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // .docx
  ];

  if (!allowedTypes.includes(file.type)) {
    throw new Error("Tipo de archivo no soportado. Usa PDF, JPG, PNG o DOCX.");
  }

  if (file.size > maxSize) {
    throw new Error("El archivo excede el límite de 50MB.");
  }

  return true;
};

/**
 * Cuenta las páginas de un PDF
 */
export const countPdfPages = async (file) => {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await PDFDocument.load(arrayBuffer);
    return pdf.getPageCount();
  } catch (error) {
    console.error("Error contando páginas PDF:", error);
    throw new Error("No se pudo leer el archivo PDF.");
  }
};

/**
 * Procesa archivo DOCX para estimar páginas (1 pág cada 3000 chars aprox para MVP)
 * o convertir a HTML para preview
 */
export const processDocx = async (file) => {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    const text = result.value;

    // Estimación simple: 1 página por cada 3000 caracteres
    // Esto es muy aproximado, pero sirve para MVP
    const estimatedPages = Math.max(1, Math.ceil(text.length / 3000));

    return {
      text,
      estimatedPages,
    };
  } catch (error) {
    console.error("Error procesando DOCX:", error);
    throw new Error("No se pudo leer el archivo DOCX.");
  }
};

/**
 * Procesa cualquier archivo soportado
 */
export const processFile = async (file) => {
  validateFile(file);

  let pages = 1;
  let preview = null;

  if (file.type === "application/pdf") {
    pages = await countPdfPages(file);
  } else if (file.type.includes("image/")) {
    pages = 1; // Imágenes siempre son 1 página (o se ajustan por tamaño de impresión)
    preview = URL.createObjectURL(file);
  } else if (file.type.includes("wordprocessingml")) {
    const docResult = await processDocx(file);
    pages = docResult.estimatedPages;
  }

  return {
    originalFile: file,
    name: file.name,
    type: file.type,
    size: file.size,
    pages,
    preview,
  };
};
