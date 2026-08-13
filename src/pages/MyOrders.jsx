import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FileText, Calendar, ChevronRight, Search, CreditCard } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { orderService } from "../services/orderService";
import { useAuth } from "../components/AuthProvider";
import OrderStatusBadge from "../components/OrderStatusBadge";

export default function MyOrders() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (user) {
      loadOrders();
    }
  }, [user]);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const data = await orderService.getUserOrders(user.id);
      setOrders(data);
    } catch (err) {
      console.error("Error cargando órdenes:", err);
      setError(
        "No se pudieron cargar tus órdenes. Intenta de nuevo más tarde.",
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/4 animate-pulse mb-8"></div>
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-white rounded-lg shadow-sm p-6 animate-pulse"
            >
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Mis Órdenes</h1>
          <Link
            to="/new-order"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700"
          >
            Nueva Orden
          </Link>
        </div>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-6">
            <div className="flex">
              <div className="ml-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          </div>
        )}

        {orders.length === 0 ? (
          <div className="text-center bg-white rounded-lg shadow-sm p-12">
            <FileText className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">
              No tienes órdenes
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Empieza creando tu primera orden de impresión.
            </p>
            <div className="mt-6">
              <Link
                to="/new-order"
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
              >
                Crear Orden
              </Link>
            </div>
          </div>
        ) : (
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {orders.map((order) => {
                const isPending = order.status === "pending";
                
                return (
                  <li key={order.id}>
                    <div 
                      onClick={() => navigate(isPending ? `/orders/${order.id}/pay` : `/orders/${order.id}`)}
                      className="block hover:bg-gray-50 transition duration-150 ease-in-out cursor-pointer"
                    >
                      <div className="px-4 py-4 sm:px-6">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center truncate">
                            <p className="text-sm font-medium text-primary-600 truncate mr-2">
                              #{order.order_number || order.id.slice(0, 8)}
                            </p>
                            <OrderStatusBadge status={order.status} />
                          </div>
                          <div className="ml-2 flex-shrink-0 flex">
                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                              S/ {(order.total_amount || order.total).toFixed(2)}
                            </span>
                          </div>
                        </div>
                        <div className="mt-2 sm:flex sm:justify-between">
                          <div className="sm:flex">
                            <p className="flex items-center text-sm text-gray-500 mr-6">
                              <FileText className="flex-shrink-0 mr-1.5 h-4 w-4 text-gray-400" />
                              {order.original_file_name || "Archivo sin nombre"}
                              <span className="ml-1 text-gray-400 hidden sm:inline">
                                ({order.total_pages} pág
                                {order.total_pages !== 1 ? "s" : ""})
                              </span>
                            </p>
                            <p className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0">
                              <Calendar className="flex-shrink-0 mr-1.5 h-4 w-4 text-gray-400" />
                              {order.created_at
                                ? format(
                                    new Date(order.created_at),
                                    "d MMM yyyy, HH:mm",
                                    { locale: es },
                                  )
                                : "Fecha desconocida"}
                            </p>
                          </div>
                          <div className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0">
                            {isPending ? (
                              <div className="flex items-center text-amber-600 font-medium text-xs bg-amber-50 px-2 py-1 rounded">
                                <CreditCard className="h-3.5 w-3.5 mr-1" />
                                Pagar
                              </div>
                            ) : (
                              <ChevronRight className="h-5 w-5 text-gray-400" />
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
