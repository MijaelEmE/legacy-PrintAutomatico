import { Link } from "react-router-dom";
import { Printer, FileText, CreditCard, Clock } from "lucide-react";
import { useAuth } from "../components/AuthProvider";

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-primary-50 to-primary-100 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Imprime tus documentos{" "}
            <span className="text-primary-600">fácil y rápido</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Sube tu archivo, estima el costo y recoge en tienda. Acepta pagos
            con Yape, Plin y más.
          </p>
          <Link
            to={user ? "/new-order" : "/register"}
            className="inline-block bg-primary-600 text-white px-8 py-3 rounded-lg hover:bg-primary-700 font-semibold text-lg transition shadow-lg"
          >
            Comenzar Ahora
          </Link>
        </div>
      </div>

      {/* Features */}
      <div className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-primary-100 text-primary-600 mb-4">
                <FileText className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Múltiples Formatos</h3>
              <p className="text-gray-600">
                PDF, imágenes y DOCX. Conversión automática.
              </p>
            </div>

            <div className="text-center">
              <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-primary-100 text-primary-600 mb-4">
                <CreditCard className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Pagos Flexibles</h3>
              <p className="text-gray-600">
                Yape, Plin, efectivo o pago a crédito.
              </p>
            </div>

            <div className="text-center">
              <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-primary-100 text-primary-600 mb-4">
                <Clock className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Rápido y Fácil</h3>
              <p className="text-gray-600">
                Estimación de tiempo automática. Notificaciones WhatsApp.
              </p>
            </div>

            <div className="text-center">
              <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-primary-100 text-primary-600 mb-4">
                <Printer className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-semibold mb-2">
                Calidad Garantizada
              </h3>
              <p className="text-gray-600">
                Impresiones a color y blanco/negro en papel A4.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Pricing */}
      <div className="py-16 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12">Precios</h2>
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-primary-600 text-white">
                <tr>
                  <th className="px-6 py-4 text-left">Tipo</th>
                  <th className="px-6 py-4 text-left">Tamaño</th>
                  <th className="px-6 py-4 text-right">Precio por Página</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                <tr>
                  <td className="px-6 py-4">Blanco y Negro</td>
                  <td className="px-6 py-4">A4</td>
                  <td className="px-6 py-4 text-right font-semibold">
                    S/ 0.10
                  </td>
                </tr>
                <tr>
                  <td className="px-6 py-4">Color</td>
                  <td className="px-6 py-4">A4</td>
                  <td className="px-6 py-4 text-right font-semibold">
                    S/ 0.50
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
