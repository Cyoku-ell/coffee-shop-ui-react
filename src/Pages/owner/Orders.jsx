import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Coffee,
  LayoutDashboard,
  ShoppingBag,
  LogOut,
  RefreshCw,
} from "lucide-react";
import Swal from "sweetalert2";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

function Orders() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await api.get("/owner/orders");

      console.log("OWNER ORDERS API:", response.data);

      const result = response.data.data ?? response.data;
      const orderList = Array.isArray(result) ? result : (result.data ?? []);

      setOrders(orderList);
    } catch (error) {
      console.error("Fetch orders error:", error);

      Swal.fire("Error", "Gagal mengambil daftar pesanan.", "error");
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

  const formatDate = (date) => {
    return new Date(date).toLocaleString("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const handleStatusChange = async (order, newStatus) => {
    if (order.status === newStatus) return;

    try {
      await api.patch(`/owner/orders/${order.id}/status`, {
        status: newStatus,
      });

      setOrders((currentOrders) =>
        currentOrders.map((item) =>
          item.id === order.id ? { ...item, status: newStatus } : item,
        ),
      );

      Swal.fire({
        title: "Berhasil!",
        text: "Status pesanan berhasil diperbarui.",
        icon: "success",
        confirmButtonColor: "#3b2418",
      });
    } catch (error) {
      console.error("Update status error:", error);

      Swal.fire(
        "Gagal",
        error.response?.data?.message || "Gagal memperbarui status pesanan.",
        "error",
      );
    }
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

  const statusStyle = {
    pending: "bg-yellow-100 text-yellow-700",
    processing: "bg-blue-100 text-blue-700",
    completed: "bg-green-100 text-green-700",
    cancelled: "bg-red-100 text-red-700",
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
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            <Coffee size={20} />
            Menu Management
          </button>

          <button
            onClick={() => navigate("/owner/orders")}
            className="flex w-full items-center gap-3 rounded-xl bg-white/15 px-4 py-3 font-medium"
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
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-amber-700">Owner Panel</p>

            <h2 className="mt-1 text-3xl font-bold text-[#3b2418]">
              Order Management
            </h2>

            <p className="mt-2 text-gray-500">
              Lihat dan kelola pesanan pelanggan.
            </p>
          </div>

          <button
            onClick={fetchOrders}
            className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 font-semibold text-gray-700 transition hover:bg-gray-50"
          >
            <RefreshCw size={18} />
            Refresh Orders
          </button>
        </div>

        {/* Summary */}
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Total Orders",
              value: orders.length,
              color: "text-[#3b2418]",
            },
            {
              label: "Pending",
              value: orders.filter((o) => o.status === "pending").length,
              color: "text-yellow-600",
            },
            {
              label: "Processing",
              value: orders.filter((o) => o.status === "processing").length,
              color: "text-blue-600",
            },
            {
              label: "Completed",
              value: orders.filter((o) => o.status === "completed").length,
              color: "text-green-600",
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl bg-white p-6 shadow-sm"
            >
              <p className="text-sm text-gray-500">{item.label}</p>

              <h3 className={`mt-2 text-3xl font-bold ${item.color}`}>
                {item.value}
              </h3>
            </div>
          ))}
        </div>

        {/* Orders Table */}
        <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
          <div className="border-b px-6 py-5">
            <h3 className="text-lg font-bold text-[#3b2418]">
              Customer Orders
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Semua pesanan yang diterima oleh coffee shop.
            </p>
          </div>

          {loading ? (
            <div className="p-10 text-center text-gray-500">
              Loading orders...
            </div>
          ) : orders.length === 0 ? (
            <div className="p-10 text-center text-gray-500">
              Belum ada pesanan yang masuk.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-[#faf8f5] text-sm text-gray-500">
                  <tr>
                    <th className="px-6 py-4">Order</th>
                    <th className="px-6 py-4">Customer</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Total</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="whitespace-nowrap px-6 py-4">
                        <p className="font-semibold text-[#3b2418]">
                          {order.order_code}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          ID: {order.id}
                        </p>
                      </td>

                      <td className="px-6 py-4">
                        <p className="font-medium text-gray-700">
                          {order.user?.name ?? "Customer"}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          {order.user?.email ?? "-"}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                        {formatDate(order.created_at)}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 font-semibold text-gray-700">
                        {formatPrice(order.total_price)}
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex flex-col items-start gap-2">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              statusStyle[order.status] ??
                              "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {order.status}
                          </span>

                          <select
                            value={order.status}
                            onChange={(e) =>
                              handleStatusChange(order, e.target.value)
                            }
                            className="max-w-40 rounded-lg border border-gray-200 bg-white px-2 py-2 text-xs outline-none focus:border-amber-700"
                          >
                            <option value="pending">Pending</option>
                            <option value="processing">Processing</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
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

export default Orders;
