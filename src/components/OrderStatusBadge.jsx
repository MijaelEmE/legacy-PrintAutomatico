import {
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
  AlertCircle,
} from "lucide-react";

export default function OrderStatusBadge({ status }) {
  const getStatusConfig = (status) => {
    switch (status) {
      case "pending":
        return {
          color: "bg-yellow-100 text-yellow-800 border-yellow-200",
          icon: <Clock className="w-3 h-3 mr-1" />,
          label: "Pendiente",
        };
      case "paid":
        return {
          color: "bg-blue-100 text-blue-800 border-blue-200",
          icon: <CheckCircle className="w-3 h-3 mr-1" />,
          label: "Pagado",
        };
      case "processing":
        return {
          color: "bg-purple-100 text-purple-800 border-purple-200",
          icon: <Loader2 className="w-3 h-3 mr-1 animate-spin" />,
          label: "En Proceso",
        };
      case "ready":
        return {
          color: "bg-green-100 text-green-800 border-green-200",
          icon: <CheckCircle className="w-3 h-3 mr-1" />,
          label: "Listo",
        };
      case "completed":
        return {
          color: "bg-green-100 text-green-800 border-green-200",
          icon: <CheckCircle className="w-3 h-3 mr-1" />,
          label: "Completado",
        };
      case "cancelled":
        return {
          color: "bg-red-100 text-red-800 border-red-200",
          icon: <XCircle className="w-3 h-3 mr-1" />,
          label: "Cancelado",
        };
      default:
        return {
          color: "bg-gray-100 text-gray-800 border-gray-200",
          icon: <AlertCircle className="w-3 h-3 mr-1" />,
          label: status,
        };
    }
  };

  const config = getStatusConfig(status);

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${config.color}`}
    >
      {config.icon}
      {config.label}
    </span>
  );
}
