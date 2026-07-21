import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { UserData } from "../context/UserContext";
import { useSocket } from "../context/SocketContext";
import NotificationsDropdown from "./NotificationsDropdown";
import {
  FiCompass,
  FiHome,
  FiPlusCircle,
  FiSearch,
  FiBell,
  FiMessageSquare,
  FiUser,
  FiLogOut,
  FiZap,
} from "react-icons/fi";

const Navbar = () => {
  const { user, isAuth, setIsAuth, setUser } = UserData();
  const { unreadNotificationsCount } = useSocket();
  const [searchQuery, setSearchQuery] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/explore?query=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/user/logout");
      setIsAuth(false);
      setUser(null);
      navigate("/login");
    } catch (error) {
      console.error("Logout error", error);
    }
  };

  return (
    <>
      {/* Top Sticky Navigation Bar */}
      <header className="sticky top-0 z-40 w-full glass-nav">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          
          {/* Left: Brand Logo & Links */}
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold shadow-md">
                <FiZap size={18} />
              </div>
              <div className="hidden sm:block">
                <span className="text-lg font-bold text-white tracking-tight">
                  MoodNest
                </span>
              </div>
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              <Link
                to="/"
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-2 ${
                  location.pathname === "/"
                    ? "bg-indigo-600/15 text-indigo-400 border border-indigo-500/30"
                    : "text-slate-300 hover:text-white hover:bg-slate-800/60"
                }`}
              >
                <FiHome size={14} /> Home
              </Link>
              <Link
                to="/explore"
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-2 ${
                  location.pathname === "/explore"
                    ? "bg-indigo-600/15 text-indigo-400 border border-indigo-500/30"
                    : "text-slate-300 hover:text-white hover:bg-slate-800/60"
                }`}
              >
                <FiCompass size={14} /> Explore
              </Link>
            </nav>
          </div>

          {/* Center: Search Bar */}
          <form onSubmit={handleSearch} className="flex-1 max-w-md mx-2">
            <div className="relative">
              <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
              <input
                type="text"
                placeholder="Search pins, creators, boards..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#1a1e29] border border-[#2d3345] text-slate-200 placeholder-slate-400 text-xs rounded-xl pl-10 pr-4 py-2 outline-none focus:border-indigo-500 transition"
              />
            </div>
          </form>

          {/* Right: Actions & Profile */}
          <div className="flex items-center gap-3">
            {isAuth ? (
              <>
                <Link
                  to="/create"
                  className="hidden sm:inline-flex common-btn text-xs py-2 px-3.5 font-semibold"
                >
                  <FiPlusCircle size={15} /> Create
                </Link>

                {/* Notifications Button */}
                <div className="relative">
                  <button
                    onClick={() => setShowNotifications(!showNotifications)}
                    className="p-2 rounded-xl bg-[#1a1e29] border border-[#2d3345] text-slate-300 hover:text-white hover:border-indigo-500/50 transition relative"
                    title="Notifications"
                  >
                    <FiBell size={17} />
                    {unreadNotificationsCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-indigo-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                        {unreadNotificationsCount}
                      </span>
                    )}
                  </button>
                  {showNotifications && (
                    <NotificationsDropdown onClose={() => setShowNotifications(false)} />
                  )}
                </div>

                {/* Chat Button */}
                <Link
                  to="/chat"
                  className={`p-2 rounded-xl bg-[#1a1e29] border border-[#2d3345] transition ${
                    location.pathname === "/chat"
                      ? "text-indigo-400 border-indigo-500/50"
                      : "text-slate-300 hover:text-white hover:border-indigo-500/50"
                  }`}
                  title="Real-Time Chat"
                >
                  <FiMessageSquare size={17} />
                </Link>

                {/* User Profile Menu */}
                <div className="relative">
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center gap-2 p-1 rounded-full border border-[#2d3345] hover:border-indigo-500/50 transition"
                  >
                    {user?.userPic?.url ? (
                      <img
                        src={user.userPic.url}
                        alt={user.name}
                        className="w-7 h-7 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-white text-xs">
                        {user?.name?.charAt(0) || "U"}
                      </div>
                    )}
                  </button>

                  {showUserMenu && (
                    <div className="absolute right-0 top-11 w-48 glass-modal rounded-xl p-2 shadow-xl z-50 animate-fade-in">
                      <div className="px-3 py-2 border-b border-[#2d3345] mb-1">
                        <p className="text-xs font-bold text-white truncate">{user?.name}</p>
                        <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
                      </div>
                      <Link
                        to="/account"
                        onClick={() => setShowUserMenu(false)}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-slate-800/60 transition"
                      >
                        <FiUser size={14} /> My Profile
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-red-400 hover:bg-red-500/10 transition text-left mt-1"
                      >
                        <FiLogOut size={14} /> Logout
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="secondary-btn text-xs py-1.5 px-3.5">
                  Log in
                </Link>
                <Link to="/register" className="common-btn text-xs py-1.5 px-3.5">
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Floating Bottom Bar */}
      <nav className="md:hidden fixed bottom-4 left-4 right-4 z-40 glass-card rounded-2xl p-2 flex items-center justify-around">
        <Link
          to="/"
          className={`p-2 rounded-lg ${
            location.pathname === "/" ? "bg-indigo-600 text-white" : "text-slate-400"
          }`}
        >
          <FiHome size={18} />
        </Link>
        <Link
          to="/explore"
          className={`p-2 rounded-lg ${
            location.pathname === "/explore" ? "bg-indigo-600 text-white" : "text-slate-400"
          }`}
        >
          <FiCompass size={18} />
        </Link>
        {isAuth && (
          <>
            <Link
              to="/create"
              className="p-2 rounded-xl bg-indigo-600 text-white shadow-md"
            >
              <FiPlusCircle size={20} />
            </Link>
            <Link
              to="/chat"
              className={`p-2 rounded-lg ${
                location.pathname === "/chat" ? "bg-indigo-600 text-white" : "text-slate-400"
              }`}
            >
              <FiMessageSquare size={18} />
            </Link>
            <Link
              to="/account"
              className={`p-2 rounded-lg ${
                location.pathname === "/account" ? "bg-indigo-600 text-white" : "text-slate-400"
              }`}
            >
              <FiUser size={18} />
            </Link>
          </>
        )}
      </nav>
    </>
  );
};

export default Navbar;