import { useEffect, useState } from "react";
import { Coffee } from "lucide-react";
import api from "../services/api";
import { useNavigate } from "react-router-dom";
import { ShoppingCart } from "lucide-react";
import { LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function Home() {
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error(error);
      navigate("/login");
    }
  };

  useEffect(() => {
    const fetchMenus = async () => {
      try {
        const response = await api.get("/menus");

        // Menyesuaikan jika API mengembalikan array
        // atau data dalam format pagination Laravel
        const data = Array.isArray(response.data)
          ? response.data
          : (response.data.data ?? []);

        setMenus(data);
      } catch (error) {
        setError("Gagal mengambil data menu.");
        console.error(error);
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

  return (
    <div className="min-h-screen bg-[#faf8f5]">
      <header className="bg-[#3b2418] px-8 py-5 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <Coffee size={28} />
            <h1 className="text-xl font-bold">Brew & Bean</h1>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/cart")}
              className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-3 transition hover:bg-white/20"
            >
              <ShoppingCart size={20} />
              My Cart
            </button>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-xl bg-red-500/20 px-4 py-3 text-red-200 transition hover:bg-red-500/30"
            >
              <LogOut size={20} />
              Logout
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-8 py-12">
        <section className="mb-10">
          <p className="mb-2 font-medium text-amber-700">
            Welcome to Brew & Bean
          </p>

          <h2 className="text-4xl font-bold text-[#3b2418]">Our Coffee Menu</h2>

          <p className="mt-3 text-gray-500">
            Temukan kopi favoritmu dan nikmati setiap tegukannya.
          </p>
        </section>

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
              className="cursor-pointer overflow-hidden rounded-2xl.
               bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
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

                  <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                    {menu.is_available ? "Available" : "Unavailable"}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export default Home;
