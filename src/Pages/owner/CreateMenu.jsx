import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Coffee, ArrowLeft, Upload, ImagePlus } from "lucide-react";
import Swal from "sweetalert2";
import api from "../../services/api";

function CreateMenu() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    is_available: true,
    image: null,
  });

  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm({
      ...form,
      [name]: value,
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    setForm({
      ...form,
      image: file,
    });

    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      const formData = new FormData();

      formData.append("name", form.name);
      formData.append("description", form.description);
      formData.append("price", form.price);
      formData.append("is_available", form.is_available ? "1" : "0");

      if (form.image) {
        formData.append("image", form.image);
      }

      await api.post("/menus", formData);

      await Swal.fire({
        title: "Berhasil!",
        text: "Menu baru berhasil ditambahkan.",
        icon: "success",
        confirmButtonColor: "#3b2418",
      });

      navigate("/owner/menus");
    } catch (error) {
      console.error("Create menu error:", error);

      const errors = error.response?.data?.errors;

      const message = errors
        ? Object.values(errors).flat().join("\n")
        : error.response?.data?.message || "Gagal menambahkan menu.";

      Swal.fire({
        title: "Gagal!",
        text: message,
        icon: "error",
        confirmButtonColor: "#3b2418",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#faf8f5]">
      {/* Header */}
      <header className="bg-[#3b2418] px-8 py-5 text-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <div className="flex items-center gap-3">
            <Coffee size={28} />
            <h1 className="text-xl font-bold">Brew & Bean</h1>
          </div>

          <button
            onClick={() => navigate("/owner/menus")}
            className="flex items-center gap-2 text-white/80 hover:text-white"
          >
            <ArrowLeft size={20} />
            Back to Menus
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-5xl px-6 py-10">
        <div className="mb-8">
          <p className="font-medium text-amber-700">Owner Panel</p>

          <h2 className="mt-1 text-3xl font-bold text-[#3b2418]">
            Add New Menu
          </h2>

          <p className="mt-2 text-gray-500">
            Tambahkan produk baru ke dalam coffee shop.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-white p-6 shadow-sm md:p-8"
        >
          <div className="grid gap-8 md:grid-cols-2">
            {/* Left: Image Upload */}
            <div>
              <label className="mb-3 block font-semibold text-gray-700">
                Menu Image
              </label>

              <label className="flex h-72 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 transition hover:border-amber-700">
                {preview ? (
                  <img
                    src={preview}
                    alt="Menu preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center text-gray-400">
                    <ImagePlus size={48} />
                    <p className="mt-3 font-medium">Upload menu image</p>
                    <p className="mt-1 text-sm">PNG, JPG or JPEG</p>
                  </div>
                )}

                <input
                  type="file"
                  accept="image/png,image/jpeg,image/jpg"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>

              <p className="mt-2 text-xs text-gray-400">
                Pilih gambar produk dari komputer kamu.
              </p>
            </div>

            {/* Right: Form Fields */}
            <div className="space-y-5">
              {/* Name */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Menu Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  placeholder="Example: Cappuccino"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-amber-700 focus:ring-2 focus:ring-amber-100"
                />
              </div>

              {/* Description */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Description
                </label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows="4"
                  placeholder="Describe your menu..."
                  className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-amber-700 focus:ring-2 focus:ring-amber-100"
                />
              </div>

              {/* Price */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Price (IDR)
                </label>

                <input
                  type="number"
                  name="price"
                  value={form.price}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  required
                  placeholder="25000"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-amber-700 focus:ring-2 focus:ring-amber-100"
                />
              </div>

              {/* Availability */}
              <div className="flex items-center justify-between rounded-xl bg-gray-50 p-4">
                <div>
                  <p className="font-semibold text-gray-700">
                    Menu Availability
                  </p>

                  <p className="mt-1 text-sm text-gray-500">
                    Apakah menu tersedia untuk dipesan?
                  </p>
                </div>

                <input
                  type="checkbox"
                  checked={form.is_available}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      is_available: e.target.checked,
                    })
                  }
                  className="h-5 w-5 accent-amber-800"
                />
              </div>
            </div>
          </div>

          {/* Buttons */}
          <div className="mt-10 flex flex-col-reverse justify-end gap-3 border-t pt-6 sm:flex-row">
            <button
              type="button"
              onClick={() => navigate("/owner/menus")}
              className="rounded-xl border border-gray-200 px-6 py-3 font-semibold text-gray-600 transition hover:bg-gray-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#3b2418] px-6 py-3 font-semibold text-white transition hover:bg-[#5a3828] disabled:opacity-50"
            >
              <Upload size={18} />
              {loading ? "Saving..." : "Save Menu"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

export default CreateMenu;
