import { useState } from "react";
import { Upload, Check, Loader2 } from "lucide-react";

export default function YapePayment({ amount, onPaymentConfirm }) {
  const [proofFile, setProofFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setProofFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!proofFile) return;

    setUploading(true);
    try {
      await onPaymentConfirm(proofFile);
    } catch (error) {
      console.error(error);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex flex-col md:flex-row gap-8 items-center justify-center">
        {/* Sección QR */}
        <div className="flex flex-col items-center">
          <div className="bg-purple-600 text-white px-4 py-1 rounded-full text-sm font-bold mb-4">
            Yape / Plin
          </div>
          <div className="w-48 h-48 bg-gray-100 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300 mb-4 overflow-hidden relative group">
            {/* TODO: Reemplazar src con imagen real del QR del cliente */}
            {/* <img src="/qr-yape.png" alt="QR Yape" className="w-full h-full object-cover" /> */}
            <div className="text-center p-4">
              <span className="text-4xl">📱</span>
              <p className="text-xs text-gray-400 mt-2">Aquí irá tu QR Real</p>
            </div>
          </div>
          <div className="text-center">
            <p className="font-semibold text-gray-800">999 999 999</p>
            <p className="text-sm text-gray-500">Nombre del Beneficiario</p>
          </div>
        </div>

        {/* Separador */}
        <div className="hidden md:block w-px h-64 bg-gray-200"></div>

        {/* Sección Confirmación */}
        <div className="flex-1 w-full max-w-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Confirmar Pago
          </h3>
          <p className="text-gray-600 text-sm mb-6">
            Realiza el pago por{" "}
            <span className="font-bold text-gray-900">
              S/ {amount.toFixed(2)}
            </span>{" "}
            y sube la captura de pantalla aquí.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="w-full">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Comprobante de Pago
              </label>
              <div className="relative">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                  id="proof-upload"
                />
                <label
                  htmlFor="proof-upload"
                  className={`flex items-center justify-center w-full px-4 py-3 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
                    proofFile
                      ? "border-green-500 bg-green-50"
                      : "border-gray-300 hover:border-primary-500 hover:bg-gray-50"
                  }`}
                >
                  {proofFile ? (
                    <div className="flex items-center text-green-700 gap-2">
                      <Check className="h-5 w-5" />
                      <span className="text-sm font-medium truncate max-w-[200px]">
                        {proofFile.name}
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center text-gray-500 gap-2">
                      <Upload className="h-5 w-5" />
                      <span className="text-sm">Subir captura</span>
                    </div>
                  )}
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={!proofFile || uploading}
              className={`w-full py-3 px-4 rounded-lg font-semibold flex justify-center items-center gap-2 transition-all ${
                !proofFile || uploading
                  ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                  : "bg-purple-600 text-white hover:bg-purple-700 shadow-md"
              }`}
            >
              {uploading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Enviando...
                </>
              ) : (
                "Enviar Comprobante"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
