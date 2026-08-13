import { useState } from "react";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import PriceEstimator from "../components/PriceEstimator";
import FileUploader from "../components/FileUploader";
import { useAuth } from "../components/AuthProvider";
import { orderService } from "../services/orderService";

export default function NewOrder() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [estimatedTotal, setEstimatedTotal] = useState(0);
  const [priceCalculation, setPriceCalculation] = useState(null);

  const [uploadedFile, setUploadedFile] = useState(null);
  const [detectedPages, setDetectedPages] = useState(1);
  const [isManualPages, setIsManualPages] = useState(true);

  const [creatingOrder, setCreatingOrder] = useState(false);

  const handlePriceChange = (calculation) => {
    setPriceCalculation(calculation);
    setEstimatedTotal(calculation.total);
  };

  const handleFileProcessed = (fileData) => {
    setUploadedFile(fileData);
    setDetectedPages(fileData.pages);
    setIsManualPages(false);
  };

  const handleFileRemoved = () => {
    setUploadedFile(null);
    setDetectedPages(1);
    setIsManualPages(true);
  };

  const handleCreateOrder = async () => {
    if (!user) {
      toast.error("Debes iniciar sesión para continuar");
      navigate("/login");
      return;
    }

    if (!uploadedFile) {
      toast.error("Por favor sube un archivo para imprimir");
      return;
    }

    setCreatingOrder(true);
    const toastId = toast.loading("Creando orden y subiendo archivo...");

    try {
      const order = await orderService.createOrder({
        userId: user.id,
        file: uploadedFile,
        priceCalculation: priceCalculation,
      });

      toast.success(`¡Orden #${order.order_number || "creada"} exitosamente!`, {
        id: toastId,
        duration: 3000,
      });

      // Redirigir a la página de pago
      navigate(`/orders/${order.id}/pay`);
    } catch (error) {
      console.error(error);
      toast.error("Error al crear la orden. Inténtalo de nuevo.", {
        id: toastId,
      });
    } finally {
      setCreatingOrder(false);
    }
  };

  return (
    <div className="bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">
            Nueva Orden de Impresión
          </h1>
          <p className="mt-2 text-gray-600">
            Sube tus archivos y calcula el costo al instante
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content (Left Column) */}
          <div className="lg:col-span-2 space-y-8">
            {/* File Upload Section */}
            <FileUploader
              onFileProcessed={handleFileProcessed}
              onFileRemoved={handleFileRemoved}
            />

            {/* Price Estimator */}
            <PriceEstimator
              onPriceChange={handlePriceChange}
              initialPages={detectedPages}
              readOnlyPages={!isManualPages}
            />
          </div>

          {/* Sidebar (Right Column) */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-lg p-6 sticky top-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Resumen de Orden
              </h2>

              <div className="space-y-4">
                <div className="flex justify-between items-center py-4 border-t border-b border-gray-100">
                  <span className="text-gray-600">Total a Pagar</span>
                  <span className="text-2xl font-bold text-primary-600">
                    S/ {estimatedTotal.toFixed(2)}
                  </span>
                </div>

                <p className="text-xs text-gray-500 text-center">
                  * El precio final puede variar si se detectan características
                  especiales en el archivo.
                </p>

                <button
                  onClick={handleCreateOrder}
                  disabled={!uploadedFile || creatingOrder}
                  className={`w-full py-3 px-4 rounded-lg font-semibold flex justify-center items-center gap-2 transition-colors ${
                    !uploadedFile || creatingOrder
                      ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                      : "bg-primary-600 text-white hover:bg-primary-700 shadow-md transform hover:-translate-y-0.5"
                  }`}
                >
                  {creatingOrder ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Procesando...
                    </>
                  ) : uploadedFile ? (
                    "Crear Orden"
                  ) : (
                    "Sube un archivo"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
