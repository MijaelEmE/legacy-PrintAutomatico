import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Printer, User, LogOut, Bell, FileText, LayoutDashboard, Check, Trash2, X } from "lucide-react";
import { useAuth } from "./AuthProvider";
import { notificationService } from "../services/notificationService";
import { toast } from "react-hot-toast";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";

export default function Navbar() {
  const { user, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const dropdownRef = useRef(null);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  useEffect(() => {
    if (user) {
      loadNotifications();
      const subscription = notificationService.subscribeToNotifications(
        user.id,
        (newNotif) => {
          setNotifications((prev) => [newNotif, ...prev]);
          toast.success(newNotif.title, { icon: "🔔" });
        }
      );
      return () => {
        subscription.unsubscribe();
      };
    }
  }, [user]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const loadNotifications = async () => {
    try {
      const data = await notificationService.getNotifications(user.id);
      setNotifications(data);
    } catch (error) {
      console.error("Error loading notifications:", error);
    }
  };

  const markAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
    } catch (error) {
      console.error(error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead(user.id);
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    } catch (error) {
      console.error(error);
    }
  };

  const deleteNotification = async (id, e) => {
    e.stopPropagation();
    try {
      await notificationService.deleteNotification(id);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    } catch (error) {
      console.error(error);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      toast.success("Sesión cerrada correctamente");
      navigate("/");
    } catch (error) {
      toast.error("Error al cerrar sesión");
    }
  };

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center">
              <Printer className="h-8 w-8 text-primary-600" />
              <span className="ml-2 text-xl font-bold text-gray-900">
                Print Automático
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-4">
            {user ? (
              <>
                <Link
                  to="/new-order"
                  className="hidden md:flex items-center gap-1 text-gray-700 hover:text-primary-600 font-medium px-3 py-2 rounded-md transition"
                >
                  <FileText className="h-4 w-4" />
                  Nueva Orden
                </Link>
                <Link
                  to="/my-orders"
                  className="hidden md:flex items-center gap-1 text-gray-700 hover:text-primary-600 font-medium px-3 py-2 rounded-md transition"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Mis Órdenes
                </Link>

                {isAdmin && (
                  <Link
                    to="/admin/payments"
                    className="hidden md:flex items-center gap-1 text-red-600 hover:text-red-700 font-bold px-3 py-2 rounded-md transition bg-red-50 border border-red-100"
                  >
                    <Check className="h-4 w-4" />
                    Panel Admin
                  </Link>
                )}
                
                {/* Notification Bell */}
                <div className="relative" ref={dropdownRef}>
                  <button 
                    onClick={() => setShowNotifications(!showNotifications)}
                    className={`relative p-2 rounded-full transition ${
                      showNotifications ? "bg-gray-100 text-primary-600" : "text-gray-400 hover:text-primary-600 hover:bg-gray-50"
                    }`}
                  >
                    <Bell className="h-6 w-6" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white ring-2 ring-white">
                        {unreadCount > 9 ? "+9" : unreadCount}
                      </span>
                    )}
                  </button>

                  {showNotifications && (
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50 transform origin-top-right transition duration-200">
                      <div className="bg-gray-50 px-4 py-3 border-b border-gray-100 flex justify-between items-center">
                        <span className="font-bold text-gray-700">Notificaciones</span>
                        {unreadCount > 0 && (
                          <button 
                            onClick={markAllAsRead}
                            className="text-xs text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1"
                          >
                            <Check className="h-3 w-3" />
                            Leer todo
                          </button>
                        )}
                      </div>
                      
                      <div className="max-h-96 overflow-y-auto">
                        {notifications.length > 0 ? (
                          notifications.map((n) => (
                            <div 
                              key={n.id}
                              onClick={() => {
                                if (!n.is_read) markAsRead(n.id);
                                if (n.link) navigate(n.link);
                                setShowNotifications(false);
                              }}
                              className={`p-4 border-b border-gray-50 cursor-pointer hover:bg-gray-50 transition flex gap-3 relative group ${
                                !n.is_read ? "bg-primary-50/30" : ""
                              }`}
                            >
                              <div className={`h-2 w-2 rounded-full mt-2 flex-shrink-0 ${
                                !n.is_read ? "bg-primary-600" : "bg-transparent"
                              }`} />
                              <div className="flex-grow min-w-0">
                                <p className={`text-sm font-semibold text-gray-900 ${!n.is_read ? "" : "opacity-75"}`}>
                                  {n.title}
                                </p>
                                <p className="text-sm text-gray-600 line-clamp-2 mt-0.5">
                                  {n.message}
                                </p>
                                <p className="text-[10px] text-gray-400 mt-1 uppercase font-bold tracking-wider">
                                  {formatDistanceToNow(new Date(n.created_at), { addSuffix: true, locale: es })}
                                </p>
                              </div>
                              <button 
                                onClick={(e) => deleteNotification(n.id, e)}
                                className="opacity-0 group-hover:opacity-100 p-1 text-gray-300 hover:text-red-500 transition-all absolute right-2 top-2"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          ))
                        ) : (
                          <div className="py-12 text-center text-gray-400">
                            <Bell className="h-12 w-12 mx-auto mb-3 opacity-20" />
                            <p>No tienes notificaciones</p>
                          </div>
                        )}
                      </div>
                      
                      {notifications.length > 0 && (
                        <div className="p-2 border-t border-gray-100 text-center">
                          <button 
                            onClick={() => setShowNotifications(false)}
                            className="text-sm text-gray-500 hover:text-gray-700 font-medium"
                          >
                            Cerrar
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="h-8 w-px bg-gray-200 mx-2" />

                <Link
                  to="/profile"
                  className="flex items-center gap-2 text-gray-700 hover:text-primary-600 font-medium transition"
                >
                  <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700">
                    <User className="h-5 w-5" />
                  </div>
                  <span className="hidden sm:inline">Mi Perfil</span>
                </Link>

                <button
                  onClick={handleSignOut}
                  className="p-2 text-gray-400 hover:text-red-600 transition"
                  title="Cerrar Sesión"
                >
                  <LogOut className="h-6 w-6" />
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-gray-700 hover:text-primary-600 font-medium px-4 py-2"
                >
                  Iniciar Sesión
                </Link>
                <Link
                  to="/register"
                  className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 font-medium transition shadow-sm"
                >
                  Registrarse
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
