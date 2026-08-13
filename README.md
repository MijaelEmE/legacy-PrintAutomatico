# Print Automatico - Sistema de Gestión de Impresiones

Sistema web para gestión de impresiones con estimación de costos, subida de archivos (PDF, imágenes, DOCX), pagos con billeteras digitales (Yape/Plin), y notificaciones WhatsApp.

## 🚀 Tecnologías

- **Frontend**: React + Vite + Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Auth, Storage)
- **Pagos**: Culqi / PayU / MercadoPago (Yape + Plin)
- **Notificaciones**: WhatsApp Business API

## 📦 Instalación

```bash
# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus credenciales de Supabase

# Iniciar servidor de desarrollo
npm run dev
```

## 🏗️ Estructura del Proyecto

```
src/
├── components/    # Componentes reutilizables
│   ├── auth/
│   ├── orders/
│   ├── payments/
│   └── common/
├── pages/         # Páginas principales
├── services/      # Servicios API (Supabase, pagos, etc.)
├── hooks/         # Custom React hooks
├── utils/         # Utilidades y helpers
├── config/        # Configuración
└── styles/        # Estilos globales
```

## 🔐 Configuración de Supabase

1. Crear proyecto en [Supabase](https://supabase.com)
2. Copiar URL y Anon Key a `.env`
3. Ejecutar migraciones en `supabase/migrations/`

## 💳 Métodos de Pago

- **Yape/Plin**: Integración automatizada vía pasarela
- **Efectivo**: Pago al recoger en tienda
- **Crédito**: Sistema de fiado con pagos parciales

## 📱 Características

- ✅ Autenticación segura
- ✅ Estimación de costos en tiempo real
- ✅ Upload de PDF, imágenes y DOCX
- ✅ Conversión automática de DOCX a PDF
- ✅ Pagos con billeteras digitales
- ✅ Notificaciones WhatsApp e in-app
- ✅ Sistema de crédito y pagos parciales
- ✅ Estimación automática de tiempo de entrega

## 🛠️ Scripts Disponibles

- `npm run dev` - Servidor de desarrollo
- `npm run build` - Build de producción
- `npm run preview` - Preview de build

## 📄 Licencia

MIT
