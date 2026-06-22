import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import bgImage from "../assets/Login-bg.jpg";
import logo from "../assets/Pinterest.jpg";
import { useUser } from "../context/useUser.jsx";
import { LoadingAnimation } from "../components/Loading.jsx";

const Login = () => {
  const navigate = useNavigate();
  const { loginUser, btnLoading } = useUser();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // 👁️ password toggle
  const [showPassword, setShowPassword] = useState(false);

  // ✅ remember email
  const [remember, setRemember] = useState(false);

  // ✅ load saved email
  useEffect(() => {
    const savedEmail = localStorage.getItem("savedEmail");
    if (savedEmail) {
      setEmail(savedEmail);
      setRemember(true);
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await loginUser(email, password, navigate);

    // ✅ store/remove email
    if (remember) {
      localStorage.setItem("savedEmail", email);
    } else {
      localStorage.removeItem("savedEmail");
    }
  };

  return btnLoading ? (
    <LoadingAnimation />
  ) : (
    <div
      className="min-h-screen flex items-center justify-center bg-cover bg-center relative"
      style={{ backgroundImage: `url(${bgImage})` }}
    >
      {/* DARK OVERLAY */}
      <div className="absolute inset-0 bg-black/50"></div>

      {/* LOGIN BOX */}
      <div className="relative z-10 w-full max-w-md bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl p-8">

        {/* LOGO */}
        <div className="flex flex-col items-center mb-6">
          <img
            src={logo}
            alt="Pinterest Logo"
            className="w-16 h-16 rounded-xl object-cover mb-3"
          />

          <h1 className="text-3xl font-bold text-red-600">Pinterest Clone</h1>
          <p className="text-gray-500 text-sm mt-1">
            Discover ideas worth saving
          </p>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit} className="space-y-4">

          {/* EMAIL */}
          <div>
            <label className="text-sm text-gray-600">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter email"
              className="w-full mt-1 p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-400"
            />

            {/* ✅ REMEMBER EMAIL CHECKBOX */}
            <div className="flex items-center gap-2 text-sm mt-2">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />
              <label className="text-gray-600">Remember my email</label>
            </div>
          </div>

          {/* PASSWORD */}
          <div>
            <label className="text-sm text-gray-600">Password</label>

            <div className="relative mt-1">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full p-3 pr-10 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-400"
              />

              {/* EYE ICON */}
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          {/* LOGIN BUTTON */}
          <button
            type="submit"
            disabled={btnLoading}
            className="w-full bg-red-600 text-white py-3 rounded-lg font-medium hover:bg-red-700 transition disabled:opacity-70"
          >
            {btnLoading ? "Logging in..." : "Log In"}
          </button>
        </form>

        {/* SIGNUP */}
        <p className="text-center text-sm text-gray-500 mt-5">
          Don’t have an account?
          <Link to="/register" className="text-red-600 ml-1 hover:underline">
            Sign Up
          </Link>
        </p>

      </div>
    </div>
  );
};

export default Login;