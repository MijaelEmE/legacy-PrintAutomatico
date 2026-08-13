import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Loader2, ArrowLeft, CreditCard, Banknote } from "lucide-react";
import { toast } from "react-hot-toast";
import { orderService } from "../services/orderService";
import { paymentService } from "../services/paymentService";
import { useAuth } from "../components/AuthProvider";
import YapePayment from "../components/YapePayment";
import CashPayment from "../components/CashPayment";

export default function OrderPayment() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState("yape"); // 'yape' or 'cash'

  useEffect(() => {
    if (id) {
      loadOrder();
    }
  }, [id]);

  const loadOrder = async () => {
    try {
      const data = await orderService.getOrderById(id);

      if (user && data.user_id !== user.id) {
        toast.error("No tienes permiso para ver esta orden");
        navigate("/my-orders");
        return;
      }

      if (data.status !== "pending") {
        navigate(`/orders/${id}`);
        return;
      }

      setOrder(data);
    } catch (error) {
      console.error(error);
      toast.error("Error cargando la orden");
    } finally {
      setLoading(false);
    }
  };

  const handleYapePayment = async (proofFile) => {
    const toastId = toast.loading("Enviando comprobante...");
    try {
      await paymentService.createPayment({
        orderId: order.id,
        amount: order.total || order.total_amount,
        method: "yape",
        proofFile: proofFile,
        userId: user.id,
        paymentStatus: "completed", // Se asume pagado, sujeto a verificación
      });

      toast.success("¡Comprobante enviado! Validaremos tu pago.", {
        id: toastId,
      });
      setTimeout(() => navigate("/my-orders"), 1000);
    } catch (error) {
      console.error(error);
      toast.error("Error al enviar el pago. Inténtalo de nuevo.", {
        id: toastId,
      });
    }
  };

  const handleCashPayment = async () => {
    const toastId = toast.loading("Confirmando pedido...");
    try {
      await paymentService.createPayment({
        orderId: order.id,
        amount: order.total || order.total_amount,
        method: "cash",
        proofFile: null,
        userId: user.id,
        paymentStatus: "pending", // Pendiente hasta que pague en tienda
      });

      toast.success("¡Pedido confirmado! Te esperamos en tienda.", {
        id: toastId,
      });
      setTimeout(() => navigate("/my-orders"), 1000);
    } catch (error) {
      console.error(error);
      toast.error("Error al confirmar el pedido.", { id: toastId });
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50">
        <Loader2 className="h-8 w-8 text-primary-600 animate-spin" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-gray-900">
            Orden no encontrada
          </h2>
          <button
            onClick={() => navigate("/my-orders")}
            className="mt-4 text-primary-600 hover:text-primary-700 font-medium"
          >
            Volver
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate("/my-orders")}
            className="flex items-center text-gray-500 hover:text-gray-900 transition-colors mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Volver
          </button>

          <h1 className="text-2xl font-bold text-gray-900">
            Pagar Orden #{order.order_number || order.id.slice(0, 8)}
          </h1>
        </div>

        {/* Resumen */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8 border border-gray-100">
          <div className="flex justify-between items-center text-sm mb-2">
            <span className="text-gray-500">Archivo:</span>
            <span className="font-medium text-gray-900">
              {order.original_file_name}
            </span>
          </div>
          <div className="flex justify-between items-center text-lg font-bold">
            <span className="text-gray-900">Total a Pagar:</span>
            <span className="text-primary-600">
              S/ {(order.total || order.total_amount).toFixed(2)}
            </span>
          </div>
        </div>

        {/* Selector de Método de Pago */}
        <div className="mb-8">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Elige un método de pago
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => setPaymentMethod("yape")}
              className={`flex items-center justify-center p-4 rounded-lg border-2 transition-all ${
                paymentMethod === "yape"
                  ? "border-purple-600 bg-purple-50 text-purple-700 shadow-sm"
                  : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
              }`}
            >
              <CreditCard className="h-5 w-5 mr-2" />
              <span className="font-semibold">Yape / Plin</span>
            </button>
            <button
              onClick={() => setPaymentMethod("cash")}
              className={`flex items-center justify-center p-4 rounded-lg border-2 transition-all ${
                paymentMethod === "cash"
                  ? "border-blue-600 bg-blue-50 text-blue-700 shadow-sm"
                  : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
              }`}
            >
              <Banknote className="h-5 w-5 mr-2" />
              <span className="font-semibold">Efectivo</span>
            </button>
          </div>
        </div>

        {/* Componente Dinámico */}
        <div className="transition-all duration-300 ease-in-out">
          {paymentMethod === "yape" ? (
            <YapePayment
              amount={order.total || order.total_amount}
              onPaymentConfirm={handleYapePayment}
            />
          ) : (
            <CashPayment
              amount={order.total || order.total_amount}
              onConfirm={handleCashPayment}
            />
          )}
        </div>
      </div>
    </div>
  );
}
