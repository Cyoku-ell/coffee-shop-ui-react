import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Minus, Plus, Trash2, ShoppingCart } from "lucide-react";
import Swal from "sweetalert2";
import api from "../services/api";

function Cart() {
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      const response = await api.get("/cart");

      // Mengambil data keranjang dari respons API
      const cartData =
        response.data.data ?? response.data.cart ?? response.data;

      const cartItems =
        cartData.cart_items ?? cartData.cartItems ?? cartData.items ?? [];

      setItems(cartItems);
      console.log("CART API:", response.data);
    } catch (error) {
      console.error(error);
      Swal.fire("Error", "Gagal mengambil data keranjang.", "error");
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

  const updateQuantity = async (item, quantity) => {
    if (quantity < 1) return;

    try {
      await api.put(`/cart/items/${item.id}`, {
        quantity: quantity,
      });

      setItems((currentItems) =>
        currentItems.map((current) =>
          current.id === item.id ? { ...current, quantity } : current,
        ),
      );
    } catch (error) {
      Swal.fire(
        "Gagal",
        error.response?.data?.message || "Gagal mengubah quantity.",
        "error",
      );
    }
  };

  const removeItem = async (item) => {
    const result = await Swal.fire({
      title: "Hapus item?",
      text: "Item ini akan dihapus dari keranjang.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Ya, hapus",
      cancelButtonText: "Batal",
      confirmButtonColor: "#991b1b",
    });

    if (!result.isConfirmed) return;

    try {
      await api.delete(`/cart/items/${item.id}`);

      setItems((currentItems) =>
        currentItems.filter((current) => current.id !== item.id),
      );

      Swal.fire("Berhasil", "Item dihapus dari keranjang.", "success");
    } catch (error) {
      Swal.fire(
        "Gagal",
        error.response?.data?.message || "Gagal menghapus item.",
        "error",
      );
    }
  };

  const totalPrice = items.reduce((total, item) => {
    return total + Number(item.menu?.price ?? 0) * Number(item.quantity);
  }, 0);

  if (loading) {
    return <div className="p-10 text-center">Memuat keranjang...</div>;
  }

  return (
    <div className="min-h-screen bg-[#faf8f5]">
      <header className="bg-[#3b2418] px-8 py-5 text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <h1 className="flex items-center gap-3 text-xl font-bold">
            <ShoppingCart />
            My Cart
          </h1>

          <button
            onClick={() => navigate("/home")}
            className="flex items-center gap-2 hover:text-amber-300"
          >
            <ArrowLeft size={18} />
            Back to Menu
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-8 py-12">
        <h2 className="mb-8 text-3xl font-bold text-[#3b2418]">
          Shopping Cart
        </h2>

        {items.length === 0 ? (
          <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
            <ShoppingCart size={55} className="mx-auto text-gray-300" />

            <h3 className="mt-5 text-xl font-bold text-gray-700">
              Your cart is empty
            </h3>

            <p className="mt-2 text-gray-500">
              Yuk, pilih kopi favoritmu terlebih dahulu!
            </p>

            <button
              onClick={() => navigate("/home")}
              className="mt-6 rounded-xl bg-[#3b2418] px-6 py-3 font-semibold text-white hover:bg-[#5a3828]"
            >
              Explore Menu
            </button>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-5 rounded-2xl bg-white p-5 shadow-sm sm:flex-row sm:items-center"
                >
                  <div className="h-28 w-full overflow-hidden rounded-xl bg-gray-100 sm:w-28">
                    {item.menu?.image ? (
                      <img
                        src={`http://127.0.0.1:8000/storage/${item.menu.image}`}
                        alt={item.menu.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-gray-400">
                        <ShoppingCart size={35} />
                      </div>
                    )}
                  </div>

                  <div className="flex-1">
                    <h3 className="font-bold text-[#3b2418]">
                      {item.menu?.name ?? "Menu tidak tersedia"}
                    </h3>

                    <p className="mt-2 font-semibold text-amber-700">
                      {formatPrice(item.menu?.price ?? 0)}
                    </p>

                    <div className="mt-4 flex items-center gap-4">
                      <button
                        onClick={() =>
                          updateQuantity(item, Number(item.quantity) - 1)
                        }
                        disabled={Number(item.quantity) <= 1}
                        className="rounded-lg border p-2 disabled:opacity-30"
                      >
                        <Minus size={15} />
                      </button>

                      <span className="font-semibold">{item.quantity}</span>

                      <button
                        onClick={() =>
                          updateQuantity(item, Number(item.quantity) + 1)
                        }
                        className="rounded-lg border p-2"
                      >
                        <Plus size={15} />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                    <p className="font-bold text-[#3b2418]">
                      {formatPrice(
                        Number(item.menu?.price ?? 0) * Number(item.quantity),
                      )}
                    </p>

                    <button
                      onClick={() => removeItem(item)}
                      className="flex items-center gap-2 text-sm text-red-500 hover:text-red-700"
                    >
                      <Trash2 size={17} />
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="h-fit rounded-2xl bg-white p-6 shadow-sm">
              <h3 className="text-xl font-bold text-[#3b2418]">
                Order Summary
              </h3>

              <div className="mt-6 flex justify-between text-gray-500">
                <span>Total Items</span>
                <span>
                  {items.reduce(
                    (total, item) => total + Number(item.quantity),
                    0,
                  )}
                </span>
              </div>

              <div className="my-5 border-t" />

              <div className="flex justify-between gap-3">
                <span className="font-semibold text-gray-700">Total Price</span>

                <span className="text-lg font-bold text-amber-700">
                  {formatPrice(totalPrice)}
                </span>
              </div>

              <button
                onClick={() => navigate("/checkout")}
                className="mt-7 w-full rounded-xl bg-[#3b2418] px-5 py-4 font-semibold text-white hover:bg-[#5a3828]"
              >
                Proceed to Checkout
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default Cart;
