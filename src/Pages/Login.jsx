import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Coffee } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: "",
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

    try {
      const response = await login(form);

      if (response.roles.includes("owner")) {
        navigate("/owner/dashboard");
      } else {
        navigate("/home");
      }
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Login gagal. Periksa email dan password.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#f7f3ed]">
      {/* Left Section */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#38251c] text-white flex-col justify-between p-14">
        <div className="flex items-center gap-3">
          <Coffee size={32} />
          <span className="text-2xl font-bold tracking-wide">Brew & Bean</span>
        </div>

        <div>
          <p className="text-[#d6a77a] uppercase tracking-[0.3em] text-sm mb-5">
            Welcome to our coffee shop
          </p>

          <h1 className="text-5xl font-bold leading-tight mb-6">
            Your daily dose of happiness.
          </h1>

          <p className="text-gray-300 text-lg max-w-md leading-relaxed">
            Discover your favorite coffee and enjoy every moment with a perfect
            cup.
          </p>
        </div>

        <p className="text-gray-400 text-sm">© 2026 Brew & Bean Coffee Shop</p>
      </div>

      {/* Right Section */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex justify-center mb-8">
            <Coffee size={42} className="text-[#38251c]" />
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-bold text-[#38251c]">Welcome Back!</h2>

            <p className="text-gray-500 mt-2">
              Login to your Coffee Shop account.
            </p>
          </div>

          {error && (
            <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-5 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>

              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Enter your email"
                required
                className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-[#9b6845] focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  required
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 pr-12 outline-none focus:ring-2 focus:ring-[#9b6845] focus:border-transparent"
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

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#38251c] hover:bg-[#513729] text-white font-semibold py-3 rounded-xl transition disabled:opacity-60"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          <p className="text-center text-gray-500 mt-7">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="text-[#8b5636] font-semibold hover:underline"
            >
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
