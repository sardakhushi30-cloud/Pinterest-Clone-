import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserData } from "../context/UserContext";
import { PinData } from "../context/PinContext";
import { FiZap, FiUser, FiMail, FiLock, FiArrowRight } from "react-icons/fi";

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { registerUser, btnLoading } = UserData();
  const { fetchPins } = PinData();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    await registerUser(name, email, password, navigate, fetchPins);
  };

  return (
    <div className="min-h-[calc(100vh-100px)] flex items-center justify-center px-4 py-12 relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-1/4 right-1/3 w-80 h-80 bg-cyan-600/20 rounded-full blur-3xl pointer-events-none"></div>

      <div className="glass-modal max-w-md w-full rounded-3xl p-8 border border-slate-700/60 shadow-2xl relative z-10">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-cyan-400 flex items-center justify-center text-white mx-auto mb-3 shadow-lg shadow-purple-600/30">
            <FiZap size={24} />
          </div>
          <h1 className="text-2xl font-extrabold text-white">Join MoodNest</h1>
          <p className="text-xs text-slate-400 mt-1">
            Create an account to start curating visual ideas
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-1">
              Full Name
            </label>
            <div className="relative">
              <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="Alex Morgan"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="common-input pl-11 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-1">
              Email Address
            </label>
            <div className="relative">
              <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="common-input pl-11 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-1">
              Password
            </label>
            <div className="relative">
              <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="common-input pl-11 text-xs"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={btnLoading}
            className="common-btn w-full py-3 text-sm font-bold shadow-xl shadow-purple-600/30 mt-2"
          >
            {btnLoading ? "Creating Account..." : "Create Account"}{" "}
            <FiArrowRight size={16} />
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-slate-400 border-t border-slate-800 pt-4">
          Already have an account?{" "}
          <Link to="/login" className="text-purple-400 font-bold hover:underline">
            Log In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
