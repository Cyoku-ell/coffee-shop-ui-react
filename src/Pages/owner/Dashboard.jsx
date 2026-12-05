import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Coffee,
  LayoutDashboard,
  ShoppingBag,
  LogOut,
  ShoppingCart,
} from "lucide-react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

function Dashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMenus = async () => {
      try {
        const response = await api.get("/menus");

        const data = Array.isArray(response.data)
          ? response.data
          : (response.data.data ?? []);

        setMenus(data);
      } catch (error) {
        console.error("Fetch menus error:", error);
        setError("Gagal mengambil data menu.");
      } finally {
        setLoading(false);
      }
    };

    fetchMenus();
  }, []);

  const formatPrice = (price) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(price);
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error(error);
    } finally {
      navigate("/login");
    }
  };

  return (
    <div className="flex min-h-screen bg-[#faf8f5]">
      {/* Sidebar Owner */}
      <aside className="hidden w-64 flex-col bg-[#3b2418] p-6 text-white md:flex">
        <div className="flex items-center gap-3">
          <Coffee size={28} />
          <h1 className="text-xl font-bold">Brew & Bean</h1>
        </div>

        <p className="mt-10 text-xs font-semibold uppercase tracking-widest text-white/40">
          Main Menu
        </p>

        <nav className="mt-4 space-y-2">
          <button
            onClick={() => navigate("/owner/dashboard")}
            className="flex w-full items-center gap-3 rounded-xl bg-white/15 px-4 py-3 font-medium"
          >
            <LayoutDashboard size={20} />
            Dashboard
          </button>

          <button
            onClick={() => navigate("/owner/menus")}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            <Coffee size={20} />
            Menu Management
          </button>

          <button
            onClick={() => navigate("/owner/orders")}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            <ShoppingBag size={20} />
            Orders
          </button>
        </nav>

        <div className="mt-auto border-t border-white/10 pt-5">
          <p className="mb-3 truncate text-sm text-white/60">
            {user?.name ?? "Owner"}
          </p>

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-red-300 transition hover:bg-white/10"
          >
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-gray-100 bg-white px-6 py-5 md:px-10">
          <div>
            <p className="text-sm font-medium text-amber-700">
              Owner Dashboard
            </p>
            <h2 className="text-2xl font-bold text-[#3b2418]">
              Brew & Bean Coffee Shop
            </h2>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-100"
          >
            <LogOut size={18} />
            Logout
          </button>
        </header>

        {/* Storefront Content */}
        <div className="mx-auto max-w-7xl px-6 py-10 md:px-10">
          <section className="mb-10">
            <p className="mb-2 font-medium text-amber-700">
              Welcome to Brew & Bean
            </p>

            <h2 className="text-4xl font-bold text-[#3b2418]">
              Our Coffee Menu
            </h2>

            <p className="mt-3 text-gray-500">
              Temukan kopi favoritmu dan nikmati setiap tegukannya.
            </p>
          </section>

          {/* Menu Content */}
          {loading && <p className="text-gray-500">Memuat menu...</p>}

          {error && <p className="text-red-500">{error}</p>}

          {!loading && !error && menus.length === 0 && (
            <p className="text-gray-500">Belum ada menu yang tersedia.</p>
          )}

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {menus.map((menu) => (
              <div
                key={menu.id}
                onClick={() => navigate(`/menu/${menu.id}`)}
                className="cursor-pointer overflow-hidden rounded-2xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="h-52 bg-gray-100">
                  {menu.image ? (
                    <img
                      src={`http://127.0.0.1:8000/storage/${menu.image}`}
                      alt={menu.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-gray-400">
                      <Coffee size={48} />
                    </div>
                  )}
                </div>

                <div className="p-5">
                  <h3 className="text-lg font-bold text-[#3b2418]">
                    {menu.name}
                  </h3>

                  <p className="mt-2 line-clamp-2 text-sm text-gray-500">
                    {menu.description || "Nikmati menu spesial kami."}
                  </p>

                  <div className="mt-5 flex items-center justify-between">
                    <span className="font-bold text-amber-700">
                      {formatPrice(menu.price)}
                    </span>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        menu.is_available
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-600"
                      }`}
                    >
                      {menu.is_available ? "Available" : "Unavailable"}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
