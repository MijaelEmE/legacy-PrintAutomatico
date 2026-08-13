import { useState } from "react";
import { Truck, CheckCircle, Loader2 } from "lucide-react";

export default function CashPayment({ amount, onConfirm }) {
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    setLoading(true);
    try {
      await onConfirm();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex flex-col items-center justify-center text-center max-w-md mx-auto">
        <div className="h-16 w-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-6">
          <Truck className="h-8 w-8" />
        </div>

        <h3 className="text-xl font-bold text-gray-900 mb-2">
          Pagar al Recoger
        </h3>

        <p className="text-gray-600 mb-8">
          Confirma tu pedido ahora y paga{" "}
          <span className="font-bold text-gray-900">
            S/ {amount.toFixed(2)}
          </span>{" "}
          en efectivo cuando vengas a recogerlo a nuestra tienda.
        </p>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-8 w-full">
          <p className="text-sm text-yellow-800">
            <strong>Nota:</strong> Tu pedido empezará a procesarse
            inmediatamente. Si no lo recoges en 48 horas, será cancelado.
          </p>
        </div>

        <button
          onClick={handleConfirm}
          disabled={loading}
          className="w-full py-3 px-4 rounded-lg font-semibold flex justify-center items-center gap-2 transition-colors bg-blue-600 text-white hover:bg-blue-700 shadow-md"
        >
          {loading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              Procesando...
            </>
          ) : (
            <>
              <CheckCircle className="h-5 w-5" />
              Confirmar Pedido
            </>
          )}
        </button>
      </div>
    </div>
  );
}
