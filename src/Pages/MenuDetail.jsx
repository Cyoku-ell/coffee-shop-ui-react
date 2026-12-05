import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Coffee, ShoppingCart } from "lucide-react";
import Swal from "sweetalert2";
import api from "../services/api";

function MenuDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [menu, setMenu] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const response = await api.get(`/menus/${id}`);

        console.log("DETAIL MENU API:", response.data);

        setMenu(response.data.data);
      } catch (error) {
        console.error(error);
        Swal.fire("Error", "Menu tidak ditemukan.", "error");
        navigate("/home");
      } finally {
        setLoading(false);
      }
    };

    fetchMenu();
  }, [id, navigate]);

  const formatPrice = (price) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(price);
  };

  const handleAddToCart = async () => {
    if (!menu.is_available) return;

    setAdding(true);

    try {
      await api.post("/cart/items", {
        menu_id: menu.id,
        quantity: quantity,
      });

      await Swal.fire({
        title: "Berhasil!",
        text: `${menu.name} berhasil ditambahkan ke keranjang.`,
        icon: "success",
        confirmButtonColor: "#92400e",
      });
    } catch (error) {
      Swal.fire(
        "Gagal",
        error.response?.data?.message || "Gagal menambahkan ke keranjang.",
        "error",
      );
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return <div className="p-10 text-center">Memuat detail menu...</div>;
  }

  if (!menu) return null;

  return (
    <div className="min-h-screen bg-[#faf8f5]">
      <header className="bg-[#3b2418] px-8 py-5 text-white">
        <div className="mx-auto max-w-6xl">
          <button
            onClick={() => navigate("/home")}
            className="flex items-center gap-2 hover:text-amber-300"
          >
            <ArrowLeft size={20} />
            Kembali ke Menu
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-8 py-12">
        <div className="grid gap-10 rounded-3xl bg-white p-6 shadow-sm md:grid-cols-2 md:p-10">
          <div className="h-80 overflow-hidden rounded-2xl bg-gray-100">
            {menu.image ? (
              <img
                src={`http://127.0.0.1:8000/storage/${menu.image}`}
                alt={menu.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-gray-400">
                <Coffee size={80} />
              </div>
            )}
          </div>

          <div className="flex flex-col justify-center">
            <p className="font-medium text-amber-700">
              Brew & Bean Special Menu
            </p>

            <h1 className="mt-3 text-3xl font-bold text-[#3b2418]">
              {menu.name}
            </h1>

            <p className="mt-4 leading-relaxed text-gray-500">
              {menu.description || "Nikmati menu spesial dari Brew & Bean."}
            </p>

            <p className="mt-6 text-2xl font-bold text-amber-700">
              {formatPrice(menu.price)}
            </p>

            <p
              className={`mt-3 text-sm font-medium ${
                menu.is_available ? "text-green-600" : "text-red-500"
              }`}
            >
              {menu.is_available ? "Available" : "Currently unavailable"}
            </p>

            <div className="mt-8 flex items-center gap-4">
              <span className="font-medium text-gray-700">Quantity:</span>

              <div className="flex items-center gap-4 rounded-xl border px-3 py-2">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="text-xl font-bold"
                >
                  -
                </button>

                <span className="font-semibold">{quantity}</span>

                <button
                  onClick={() => setQuantity((q) => q + 1)}
                  className="text-xl font-bold"
                >
                  +
                </button>
              </div>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={adding || !menu.is_available}
              className="mt-8 flex items-center justify-center gap-3 rounded-xl bg-[#3b2418] px-6 py-4 font-semibold text-white transition hover:bg-[#5a3828] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ShoppingCart size={20} />
              {adding ? "Adding..." : "Add to Cart"}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

export default MenuDetail;
