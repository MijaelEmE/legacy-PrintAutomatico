import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { 
  Loader2, 
  ArrowLeft, 
  FileText, 
  Calendar, 
  Printer, 
  CreditCard, 
  Clock, 
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { orderService } from "../services/orderService";
import { useAuth } from "../components/AuthProvider";
import OrderStatusBadge from "../components/OrderStatusBadge";
import { toast } from "react-hot-toast";

export default function OrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadOrder();
    }
  }, [id]);

  const loadOrder = async () => {
    try {
      setLoading(true);
      const data = await orderService.getOrderById(id);
      
      if (user && data.user_id !== user.id) {
        toast.error("No tienes permiso para ver esta orden");
        navigate("/my-orders");
        return;
      }
      
      setOrder(data);
    } catch (error) {
      console.error(error);
      toast.error("Error al cargar los detalles de la orden");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="h-12 w-12 text-primary-600 animate-spin mb-4" />
        <p className="text-gray-500 font-medium">Cargando detalles...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-20">
        <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-gray-900">Orden no encontrada</h2>
        <Link to="/my-orders" className="text-primary-600 hover:underline mt-2 inline-block">
          Volver a Mis Órdenes
        </Link>
      </div>
    );
  }

  const isPendingPayment = order.status === 'pending';

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <button
            onClick={() => navigate("/my-orders")}
            className="flex items-center text-gray-500 hover:text-gray-900 transition-colors mb-2"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Volver a la lista
          </button>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold text-gray-900">
              Orden #{order.order_number || order.id.slice(0, 8)}
            </h1>
            <OrderStatusBadge status={order.status} />
          </div>
          <p className="text-gray-500 flex items-center gap-1 mt-1">
            <Calendar className="h-4 w-4" />
            Realizada el {format(new Date(order.created_at), "d 'de' MMMM, yyyy 'a las' HH:mm", { locale: es })}
          </p>
        </div>

        {isPendingPayment && (
          <Link
            to={`/orders/${order.id}/pay`}
            className="bg-primary-600 text-white px-6 py-2.5 rounded-lg hover:bg-primary-700 font-bold transition shadow-md flex items-center justify-center gap-2"
          >
            <CreditCard className="h-5 w-5" />
            Completar Pago
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Main Info */}
        <div className="md:col-span-2 space-y-6">
          {/* File Info */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-100">
              <h3 className="font-bold text-gray-900 flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary-600" />
                Documento a Imprimir
              </h3>
            </div>
            <div className="p-6">
              <div className="flex items-start gap-4">
                <div className="h-12 w-12 bg-primary-100 rounded-lg flex items-center justify-center text-primary-600 flex-shrink-0">
                  <FileText className="h-6 w-6" />
                </div>
                <div>
                  <p className="font-bold text-gray-900 break-all">{order.original_file_name}</p>
                  <p className="text-sm text-gray-500 capitalize">{order.file_type} • {order.total_pages} páginas</p>
                </div>
              </div>
            </div>
          </div>

          {/* Configuration */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-100">
              <h3 className="font-bold text-gray-900 flex items-center gap-2">
                <Printer className="h-5 w-5 text-primary-600" />
                Configuración de Impresión
              </h3>
            </div>
            <div className="p-6 grid grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-gray-500">Tipo de Color</p>
                <p className="font-semibold text-gray-900 capitalize">
                  {order.color_type === 'color' ? 'Color' : 'Blanco y Negro'}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Tamaño de Papel</p>
                <p className="font-semibold text-gray-900 uppercase">{order.paper_size}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Cantidad de Copias</p>
                <p className="font-semibold text-gray-900">{order.quantity} juego(s)</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Total de Páginas</p>
                <p className="font-semibold text-gray-900">{order.total_pages * order.quantity}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar: Cost Summary */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden sticky top-24">
            <div className="bg-gray-800 px-6 py-4">
              <h3 className="font-bold text-white flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Resumen de Costos
              </h3>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Precio por pág.</span>
                <span className="text-gray-900 font-medium">S/ {order.price_per_page.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Subtotal</span>
                <span className="text-gray-900 font-medium">S/ {order.subtotal.toFixed(2)}</span>
              </div>
              <div className="border-t border-gray-100 pt-4 flex justify-between items-center">
                <span className="text-lg font-bold text-gray-900">Total</span>
                <span className="text-2xl font-black text-primary-600">S/ {order.total.toFixed(2)}</span>
              </div>

              <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500 italic">Pagado:</span>
                  <span className="text-green-600 font-bold">S/ {order.amount_paid.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500 italic">Pendiente:</span>
                  <span className="text-red-600 font-bold">S/ {order.remaining_balance.toFixed(2)}</span>
                </div>
              </div>

              {/* Status specific help */}
              <div className="mt-6 pt-6 border-t border-gray-100">
                {order.status === 'ready' && (
                  <div className="flex gap-2 text-green-700 bg-green-50 p-3 rounded-lg text-sm">
                    <CheckCircle2 className="h-5 w-5 flex-shrink-0" />
                    <p>Tu pedido está listo. Acércate a la tienda para recogerlo.</p>
                  </div>
                )}
                {order.status === 'processing' && (
                  <div className="flex gap-2 text-blue-700 bg-blue-50 p-3 rounded-lg text-sm">
                    <Clock className="h-5 w-5 flex-shrink-0" />
                    <p>Estamos revisando tu pedido y comprobante de pago.</p>
                  </div>
                )}
                {order.status === 'paid' && (
                  <div className="flex gap-2 text-indigo-700 bg-indigo-50 p-3 rounded-lg text-sm">
                    <CheckCircle2 className="h-5 w-5 flex-shrink-0" />
                    <p>Pago confirmado. Tu pedido entrará a cola de impresión en breve.</p>
                  </div>
                )}
                {isPendingPayment && (
                  <div className="flex gap-2 text-amber-700 bg-amber-50 p-3 rounded-lg text-sm">
                    <AlertCircle className="h-5 w-5 flex-shrink-0" />
                    <p>Para procesar tu impresión, primero debes completar el pago.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
