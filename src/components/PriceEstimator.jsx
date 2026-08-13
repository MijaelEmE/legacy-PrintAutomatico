import { useState, useEffect } from "react";
import { Calculator, FileText, Copy, RefreshCw } from "lucide-react";
import { pricingService } from "../services/pricingService";
import { toast } from "react-hot-toast";

export default function PriceEstimator({
  onPriceChange,
  initialPages = 1,
  readOnlyPages = false,
}) {
  const [loading, setLoading] = useState(true);
  const [estimating, setEstimating] = useState(false);

  // Estado local para los inputs
  const [config, setConfig] = useState({
    paperSize: "A4",
    colorType: "bw", // 'bw' or 'color'
    pages: initialPages,
    quantity: 1,
  });

  // Actualizar páginas cuando cambian las props
  useEffect(() => {
    setConfig((prev) => ({
      ...prev,
      pages: initialPages,
    }));
  }, [initialPages]);

  // Resultado del cálculo
  const [calculation, setCalculation] = useState({
    pricePerPage: 0,
    subtotal: 0,
    total: 0,
  });

  // Cargar precios iniciales
  useEffect(() => {
    loadPricing();
  }, []);

  // Recalcular cuando cambia la configuración
  useEffect(() => {
    if (!loading) {
      calculatePrice();
    }
  }, [config, loading]);

  const loadPricing = async () => {
    try {
      await pricingService.getPricing();
      setLoading(false);
    } catch (error) {
      toast.error("Error al cargar precios");
      console.error(error);
    }
  };

  const calculatePrice = async () => {
    try {
      setEstimating(true);
      const result = await pricingService.calculateTotal(
        config.pages,
        config.colorType,
        config.quantity,
        config.paperSize,
      );

      setCalculation(result);

      // Notificar al componente padre
      if (onPriceChange) {
        onPriceChange(result);
      }
    } catch (error) {
      console.error("Error calculando precio:", error);
    } finally {
      setEstimating(false);
    }
  };

  const handleInputChange = (field, value) => {
    setConfig((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6 animate-pulse">
        <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
        <div className="space-y-3">
          <div className="h-10 bg-gray-200 rounded"></div>
          <div className="h-10 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden border border-gray-100">
      {/* Header */}
      <div className="bg-gray-50 px-6 py-4 border-b border-gray-100">
        <div className="flex items-center gap-2 text-gray-800">
          <Calculator className="h-5 w-5 text-primary-600" />
          <h2 className="font-semibold text-lg">Estimador de Costos</h2>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Selectors Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Paper & Color Selection */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tamaño de Papel
              </label>
              <select
                value={config.paperSize}
                onChange={(e) => handleInputChange("paperSize", e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-900 bg-white"
              >
                <option value="A4">A4 (Estándar)</option>
                {/* Futuro: Más tamaños */}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tipo de Impresión
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => handleInputChange("colorType", "bw")}
                  className={`px-4 py-2 rounded-lg border flex items-center justify-center gap-2 transition-all ${
                    config.colorType === "bw"
                      ? "bg-gray-800 text-white border-gray-800 ring-2 ring-gray-200"
                      : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  <span className="w-3 h-3 rounded-full bg-gray-400"></span>
                  B&N
                </button>
                <button
                  onClick={() => handleInputChange("colorType", "color")}
                  className={`px-4 py-2 rounded-lg border flex items-center justify-center gap-2 transition-all ${
                    config.colorType === "color"
                      ? "bg-primary-600 text-white border-primary-600 ring-2 ring-primary-100"
                      : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  <span className="w-3 h-3 rounded-full bg-gradient-to-tr from-yellow-400 via-red-500 to-blue-500"></span>
                  Color
                </button>
              </div>
            </div>
          </div>

          {/* Pages & Quantity */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Número de Páginas
              </label>
              <div className="relative">
                <FileText className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                <input
                  type="number"
                  min="1"
                  value={config.pages}
                  disabled={readOnlyPages}
                  onChange={(e) =>
                    handleInputChange(
                      "pages",
                      Math.max(1, parseInt(e.target.value) || 1),
                    )
                  }
                  className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-900 ${
                    readOnlyPages
                      ? "bg-gray-100 border-gray-200 cursor-not-allowed text-gray-500"
                      : "border-gray-300"
                  }`}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cantidad de Copias
              </label>
              <div className="relative">
                <Copy className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                <input
                  type="number"
                  min="1"
                  value={config.quantity}
                  onChange={(e) =>
                    handleInputChange(
                      "quantity",
                      Math.max(1, parseInt(e.target.value) || 1),
                    )
                  }
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-900"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Pricing Breakdown */}
        <div className="mt-8 bg-gray-50 rounded-lg p-5 border border-gray-200">
          <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-4">
            Desglose de Costos
          </h3>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>
                Precio por página ({config.colorType === "bw" ? "B&N" : "Color"}
                )
              </span>
              <span>S/ {calculation.pricePerPage.toFixed(2)}</span>
            </div>

            <div className="flex justify-between text-gray-600">
              <span>Subtotal ({config.pages} págs)</span>
              <span>S/ {calculation.subtotal.toFixed(2)}</span>
            </div>

            <div className="flex justify-between text-gray-600 border-b border-gray-200 pb-3">
              <span>Cantidad de copias</span>
              <span>x {config.quantity}</span>
            </div>

            <div className="flex justify-between items-center pt-2">
              <span className="font-bold text-gray-900 text-lg">
                Total Estimado
              </span>
              <div className="text-right">
                {estimating ? (
                  <RefreshCw className="h-6 w-6 animate-spin text-primary-600" />
                ) : (
                  <span className="font-bold text-2xl text-primary-600">
                    S/ {calculation.total.toFixed(2)}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
