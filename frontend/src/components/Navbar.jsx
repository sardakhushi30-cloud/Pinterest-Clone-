import { Link } from "react-router-dom";
import { FaSearch, FaBell, FaPlus } from "react-icons/fa";

const Navbar = ({ user }) => {
  return (
    <div className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100 shadow-sm">

      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">

        {/* ================= LEFT SECTION ================= */}
        <div className="flex items-center gap-3">

          {/* LOGO */}
          <Link
            to="/"
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 transition"
          >
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/thumb/0/08/Pinterest-logo.png/600px-Pinterest-logo.png"
              alt="Pinterest"
              className="w-6 h-6 object-contain"
            />
          </Link>

          {/* HOME BUTTON */}
          <Link
            to="/"
            className="hidden sm:block bg-black text-white px-5 py-2 rounded-full text-sm font-semibold hover:bg-gray-800 transition"
          >
            Home
          </Link>

          {/* CREATE BUTTON */}
          <Link
            to="/create"
            className="flex items-center gap-1.5 text-gray-800 hover:bg-gray-100 px-4 py-2 rounded-full text-sm font-semibold transition"
          >
            <FaPlus size={12} />
            Create
          </Link>

        </div>

        {/* ================= SEARCH BAR ================= */}
        <div className="flex-1 max-w-2xl hidden md:block">

          <div className="relative">

            <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />

            <input
              type="text"
              placeholder="Search for inspiration, pins, creators..."
              className="w-full bg-gray-100 pl-10 pr-4 py-2.5 rounded-full text-sm outline-none border border-transparent focus:border-gray-200 focus:bg-white transition"
            />

          </div>

        </div>

        {/* ================= RIGHT SECTION ================= */}
        <div className="flex items-center gap-3">

          {/* NOTIFICATION */}
          <button
            className="w-10 h-10 flex items-center justify-center rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-800 transition"
            title="Notifications"
          >
            <FaBell size={16} />
          </button>

          {/* PROFILE */}
          <Link
            to="/account"
            className="w-9 h-9 flex items-center justify-center rounded-full bg-gradient-to-br from-red-400 to-red-600 text-white font-bold text-sm shadow-md hover:scale-105 transition"
            title="Profile"
          >
            {user?.name?.slice(0, 1).toUpperCase()}
          </Link>

        </div>

      </div>
    </div>
  );
};

export default Navbar;