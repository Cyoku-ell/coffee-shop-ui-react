import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Coffee, Eye, EyeOff } from "lucide-react";
import Swal from "sweetalert2";
import { useAuth } from "../context/AuthContext";

function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    password_confirmation: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (form.password !== form.password_confirmation) {
      setError("Konfirmasi password tidak cocok.");
      setLoading(false);
      return;
    }

    try {
      await register(form);

      await Swal.fire({
        icon: "success",
        title: "Registrasi Berhasil!",
        text: "Silakan login menggunakan akun yang sudah dibuat.",
        confirmButtonColor: "#783f25",
      });

      navigate("/login");
    } catch (error) {
      const errors = error.response?.data?.errors;

      if (errors) {
        setError(Object.values(errors).flat().join(" "));
      } else {
        setError(
          error.response?.data?.message ||
            "Registrasi gagal. Silakan coba lagi.",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid md:grid-cols-2 bg-[#faf7f2]">
      {/* Left Panel */}
      <div className="hidden md:flex flex-col justify-between bg-[#3b241b] p-12 text-white">
        <div className="flex items-center gap-3">
          <Coffee size={32} />
          <span className="text-2xl font-bold">Brew & Bean</span>
        </div>

        <div>
          <h1 className="text-5xl font-bold leading-tight">
            Your daily coffee,
            <br />
            your happy place.
          </h1>
          <p className="mt-5 text-[#d8c5b8] text-lg">
            Create your account and enjoy your favorite coffee.
          </p>
        </div>

        <p className="text-sm text-[#bba89b]">© 2026 Brew & Bean Coffee Shop</p>
      </div>

      {/* Register Form */}
      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 md:hidden flex items-center gap-3 text-[#3b241b]">
            <Coffee size={30} />
            <span className="text-2xl font-bold">Brew & Bean</span>
          </div>

          <h2 className="text-3xl font-bold text-[#3b241b]">Create Account</h2>
          <p className="mt-2 text-gray-500">
            Register to start ordering your favorite coffee.
          </p>

          {error && (
            <div className="mt-5 rounded-lg bg-red-100 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Full Name
              </label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                placeholder="Enter your name"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#8b5136] focus:ring-2 focus:ring-[#8b5136]/20"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
                placeholder="Enter your email"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#8b5136] focus:ring-2 focus:ring-[#8b5136]/20"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  required
                  minLength={8}
                  placeholder="Minimum 8 characters"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 pr-12 outline-none focus:border-[#8b5136] focus:ring-2 focus:ring-[#8b5136]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Confirm Password
              </label>
              <input
                type="password"
                name="password_confirmation"
                value={form.password_confirmation}
                onChange={handleChange}
                required
                placeholder="Re-enter your password"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#8b5136] focus:ring-2 focus:ring-[#8b5136]/20"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#783f25] py-3 font-semibold text-white transition hover:bg-[#5e301c] disabled:opacity-60"
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-600">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-[#783f25] hover:underline"
            >
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
