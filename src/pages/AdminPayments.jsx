import { useState, useEffect } from "react";
import { adminService } from "../services/adminService";
import { supabase } from "../services/supabase"; // Importar cliente supabase
import { Loader2, CheckCircle, XCircle, ExternalLink } from "lucide-react";
import { toast } from "react-hot-toast";

export default function AdminPayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  // Estado para guardar las URLs firmadas de las imágenes
  const [imageUrls, setImageUrls] = useState({});

  useEffect(() => {
    loadPayments();
  }, []);

  // Efecto separado para cargar URLs cuando cambian los pagos
  useEffect(() => {
    if (payments.length > 0) {
      loadImageUrls();
    }
  }, [payments]);

  const loadPayments = async () => {
    try {
      setLoading(true);
      const data = await adminService.getPendingPayments();
      setPayments(data || []);
    } catch (error) {
      console.error("Error cargando pagos:", error);
      toast.error("Error al cargar pagos pendientes");
    } finally {
      setLoading(false);
    }
  };

  const loadImageUrls = async () => {
    const urls = {};

    for (const payment of payments) {
      const path = getProofUrl(payment.payment_proof_note);
      if (path) {
        try {
          // Generar URL firmada válida por 1 hora
          const { data, error } = await supabase.storage
            .from("order-files")
            .createSignedUrl(path, 3600);

          if (data?.signedUrl) {
            urls[payment.order_id] = data.signedUrl;
          }
        } catch (err) {
          console.error("Error cargando imagen:", err);
        }
      }
    }
    setImageUrls(urls);
  };

  const handleApprove = async (orderId) => {
    if (!confirm("¿Estás seguro de aprobar este pago?")) return;

    setProcessingId(orderId);
    try {
      await adminService.approvePayment(orderId);
      toast.success("Pago aprobado correctamente");
      loadPayments(); // Recargar lista
    } catch (error) {
      console.error(error);
      toast.error("Error al aprobar pago");
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (orderId) => {
    if (!confirm("¿Rechazar este pago? La orden volverá a estado pendiente."))
      return;

    setProcessingId(orderId);
    try {
      await adminService.rejectPayment(orderId);
      toast.success("Pago rechazado");
      loadPayments();
    } catch (error) {
      console.error(error);
      toast.error("Error al rechazar pago");
    } finally {
      setProcessingId(null);
    }
  };

  // Función auxiliar para extraer URL de las notas "Comprobante: URL"
  const getProofUrl = (note) => {
    if (!note) return null;
    const match = note.match(/Comprobante: (.*)/);
    return match ? match[1] : null;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50">
        <Loader2 className="h-8 w-8 text-primary-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-8 flex items-center">
          <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded mr-3">
            ADMIN
          </span>
          Verificación de Pagos - Yape/Plin
        </h1>

        {payments.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center text-gray-500">
            No hay pagos pendientes de verificación.
          </div>
        ) : (
          <div className="grid gap-6">
            {payments.map((payment) => {
              const imageUrl = imageUrls[payment.order_id];

              return (
                <div
                  key={payment.order_id}
                  className="bg-white rounded-lg shadow-sm overflow-hidden flex flex-col md:flex-row"
                >
                  {/* Imagen del Comprobante */}
                  <div className="w-full md:w-1/3 bg-gray-100 h-64 md:h-auto flex items-center justify-center relative group">
                    {imageUrl ? (
                      <>
                        <img
                          src={imageUrl}
                          alt="Comprobante"
                          className="w-full h-full object-contain"
                        />
                        <a
                          href={imageUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100 text-white font-medium"
                        >
                          <ExternalLink className="mr-2 h-4 w-4" /> Ver Original
                        </a>
                      </>
                    ) : (
                      <span className="text-gray-400">Sin imagen</span>
                    )}
                  </div>

                  {/* Detalles */}
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-lg font-bold text-gray-900">
                            Orden #{payment.order_number}
                          </h3>
                          <p className="text-sm text-gray-500">
                            {new Date(payment.created_at).toLocaleString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="text-2xl font-bold text-gray-900">
                            S/ {payment.total}
                          </span>
                          <p className="text-sm text-green-600 font-medium">
                            Yape / Plin
                          </p>
                        </div>
                      </div>

                      <div className="mb-6">
                        <p className="text-sm font-medium text-gray-700">
                          Usuario:
                        </p>
                        <p className="text-gray-600">{payment.user_email}</p>
                      </div>
                    </div>

                    {/* Acciones */}
                    <div className="flex gap-4 mt-4 border-t pt-4">
                      <button
                        onClick={() => handleApprove(payment.order_id)}
                        disabled={!!processingId}
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-md font-medium flex justify-center items-center transition-colors disabled:opacity-50"
                      >
                        {processingId === payment.order_id ? (
                          <Loader2 className="animate-spin h-5 w-5" />
                        ) : (
                          <>
                            <CheckCircle className="mr-2 h-5 w-5" /> Aprobar
                            Pago
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => handleReject(payment.order_id)}
                        disabled={!!processingId}
                        className="flex-1 bg-white border border-red-300 text-red-700 hover:bg-red-50 py-2 px-4 rounded-md font-medium flex justify-center items-center transition-colors disabled:opacity-50"
                      >
                        <XCircle className="mr-2 h-5 w-5" /> Rechazar
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
