import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Coffee,
  Plus,
  Pencil,
  Trash2,
  LayoutDashboard,
  ShoppingBag,
  LogOut,
} from "lucide-react";
import Swal from "sweetalert2";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
function OwnerMenus() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMenus();
  }, []);

  const fetchMenus = async () => {
    try {
      const response = await api.get("/menus");

      const data = response.data.data ?? response.data;
      setMenus(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Fetch menus error:", error);
      Swal.fire("Error", "Gagal mengambil daftar menu.", "error");
    } finally {
      setLoading(false);
    }
  };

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
      navigate("/login");
    } catch (error) {
      console.error(error);
      navigate("/login");
    }
  };

  const handleDelete = async (menu) => {
    const result = await Swal.fire({
      title: "Hapus menu?",
      text: `Menu "${menu.name}" akan dihapus secara permanen.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Ya, hapus!",
      cancelButtonText: "Batal",
    });

    if (!result.isConfirmed) return;

    try {
      await api.delete(`/menus/${menu.id}`);

      setMenus((currentMenus) =>
        currentMenus.filter((item) => item.id !== menu.id),
      );

      Swal.fire({
        title: "Berhasil!",
        text: "Menu berhasil dihapus.",
        icon: "success",
        confirmButtonColor: "#3b2418",
      });
    } catch (error) {
      console.error("Delete menu error:", error);

      Swal.fire(
        "Gagal!",
        error.response?.data?.message || "Gagal menghapus menu.",
        "error",
      );
    }
  };

  return (
    <div className="flex min-h-screen bg-[#faf8f5]">
      {/* Sidebar */}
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
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            <LayoutDashboard size={20} />
            Dashboard
          </button>

          <button
            onClick={() => navigate("/owner/menus")}
            className="flex w-full items-center gap-3 rounded-xl bg-white/15 px-4 py-3 font-medium"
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
      <main className="min-w-0 flex-1 p-6 md:p-10">
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-amber-700">Owner Panel</p>

            <h2 className="mt-1 text-3xl font-bold text-[#3b2418]">
              Menu Management
            </h2>

            <p className="mt-2 text-gray-500">
              Kelola semua menu yang tersedia di coffee shop.
            </p>
          </div>

          <button
            onClick={() => navigate("/owner/menus/create")}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#3b2418] px-5 py-3 font-semibold text-white transition hover:bg-[#5a3828]"
          >
            <Plus size={20} />
            Add New Menu
          </button>
        </div>

        {/* Menu Count */}
        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Menus</p>
                <h3 className="mt-2 text-3xl font-bold text-[#3b2418]">
                  {menus.length}
                </h3>
              </div>

              <div className="rounded-xl bg-amber-100 p-3 text-amber-700">
                <Coffee size={25} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Available Menus</p>
                <h3 className="mt-2 text-3xl font-bold text-green-600">
                  {menus.filter((menu) => Boolean(menu.is_available)).length}
                </h3>
              </div>

              <div className="rounded-xl bg-green-100 p-3 text-green-600">
                <ShoppingBag size={25} />
              </div>
            </div>
          </div>
        </div>

        {/* Menu Table */}
        <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
          <div className="border-b px-6 py-5">
            <h3 className="text-lg font-bold text-[#3b2418]">All Menus</h3>
            <p className="mt-1 text-sm text-gray-500">
              Daftar seluruh produk Brew & Bean.
            </p>
          </div>

          {loading ? (
            <div className="p-10 text-center text-gray-500">
              Loading menus...
            </div>
          ) : menus.length === 0 ? (
            <div className="p-10 text-center text-gray-500">
              Belum ada menu. Silakan tambahkan menu baru.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-[#faf8f5] text-sm text-gray-500">
                  <tr>
                    <th className="px-6 py-4">Menu</th>
                    <th className="px-6 py-4">Price</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-center">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {menus.map((menu) => (
                    <tr key={menu.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                            {menu.image ? (
                              <img
                                src={`http://127.0.0.1:8000/storage/${menu.image}`}
                                alt={menu.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center text-gray-400">
                                <Coffee size={23} />
                              </div>
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="font-semibold text-[#3b2418]">
                              {menu.name}
                            </p>
                            <p className="mt-1 max-w-xs truncate text-sm text-gray-500">
                              {menu.description || "No description"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 font-medium text-gray-700">
                        {formatPrice(menu.price)}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            menu.is_available
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-600"
                          }`}
                        >
                          {menu.is_available ? "Available" : "Unavailable"}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() =>
                              navigate(`/owner/menus/${menu.id}/edit`)
                            }
                            className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100"
                            title="Edit menu"
                          >
                            <Pencil size={17} />
                          </button>
                          <button
                            onClick={() => handleDelete(menu)}
                            className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
                            title="Delete menu"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default OwnerMenus;
