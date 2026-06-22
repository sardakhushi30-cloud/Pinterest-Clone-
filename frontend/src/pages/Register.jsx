import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import bgImage from "../assets/Login-bg.jpg";
import logo from "../assets/Pinterest.jpg";
import { useUser } from "../context/useUser.jsx";

const Register = () => {
  const navigate = useNavigate();
  const { registerUser, btnLoading } = useUser();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    await registerUser(name, email, password, navigate);
  };

  return (
    <div
      className="min-h-screen bg-cover bg-center flex items-center justify-center"
      style={{ backgroundImage: `url(${bgImage})` }}
    >
      <div className="absolute inset-0 bg-black/40"></div>

      <div className="relative z-10 bg-white p-8 rounded-2xl shadow-xl w-full max-w-md">
        <div className="flex flex-col items-center mb-6">
          <img src={logo} alt="Pinterest Logo" className="w-16 h-16 mb-3" />

          <h1 className="text-3xl font-bold text-red-600">Pinterest</h1>

          <p className="text-gray-500 text-sm mt-2">
            Create an account to save ideas
          </p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="name" className="block mb-1 text-sm text-gray-600">
              Name
            </label>

            <input
              id="name"
              name="name"
              type="text"
              placeholder="Name"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:border-red-500"
            />
          </div>

          <div>
            <label htmlFor="email" className="block mb-1 text-sm text-gray-600">
              Email
            </label>

            <input
              id="email"
              name="email"
              type="email"
              placeholder="Email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:border-red-500"
            />
          </div>

          <div>
            <label htmlFor="password" className="block mb-1 text-sm text-gray-600">
              Password
            </label>

            <input
              id="password"
              name="password"
              type="password"
              placeholder="Password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:border-red-500"
            />
          </div>

          <button
            type="submit"
            disabled={btnLoading}
            className="w-full bg-red-600 text-white py-3 rounded-lg font-medium hover:bg-red-700 transition disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {btnLoading ? "Creating account..." : "Sign Up"}
          </button>
        </form>

        <p className="text-center text-gray-500 mt-5 text-sm">
          Already have an account?
          <Link to="/login" className="text-red-600 ml-1 cursor-pointer hover:underline">
            Log In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
