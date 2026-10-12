import { useState, useRef, useEffect } from "react";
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

  const userMenuRef = useRef(null);
  const notifRef = useRef(null);

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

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

  const isAuthPage = location.pathname === "/login" || location.pathname === "/register";

  return (
    <>
      {/* Top Sticky Navigation Bar */}
      <header className="sticky top-0 z-40 w-full glass-nav">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 sm:gap-4">
          
          {/* Left: Brand Logo & Links (placement preserved) */}
          <div className="flex items-center gap-4 sm:gap-6 shrink-0">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-pink-500 flex items-center justify-center text-white font-bold shadow-md shadow-purple-600/30 group-hover:scale-105 transition-transform duration-300">
                <FiZap size={20} />
              </div>
              <div>
                <span className="text-lg sm:text-xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-purple-300 bg-clip-text text-transparent">
                  MoodNest
                </span>
              </div>
            </Link>

            <nav className="hidden md:flex items-center gap-1.5">
              <Link
                to="/"
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-1.5 ${
                  location.pathname === "/"
                    ? "bg-purple-600/20 text-purple-300 border border-purple-500/30 shadow-sm"
                    : "text-slate-300 hover:text-white hover:bg-white/[0.06]"
                }`}
              >
                <FiHome size={15} /> Home
              </Link>
              <Link
                to="/explore"
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-1.5 ${
                  location.pathname === "/explore"
                    ? "bg-purple-600/20 text-purple-300 border border-purple-500/30 shadow-sm"
                    : "text-slate-300 hover:text-white hover:bg-white/[0.06]"
                }`}
              >
                <FiCompass size={15} /> Explore
              </Link>
            </nav>
          </div>

          {/* Center: Search Bar (placement preserved) */}
          <form onSubmit={handleSearch} className="flex-1 max-w-md mx-1 sm:mx-2">
            <div className="relative flex items-center">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none z-10 flex items-center">
                <FiSearch size={16} />
              </span>
              <input
                type="text"
                placeholder="Search pins, creators, boards..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="common-input has-icon-left text-xs py-2 bg-slate-900/60 border-white/10 rounded-full focus:border-purple-500 shadow-inner"
              />
            </div>
          </form>

          {/* Right: Actions & Profile (placement preserved) */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {isAuth ? (
              <>
                <Link
                  to="/create"
                  className="hidden sm:inline-flex common-btn text-xs py-2 px-3.5 font-bold shadow-md shadow-purple-600/30"
                >
                  <FiPlusCircle size={15} /> Create
                </Link>

                {/* Notifications Button */}
                <div className="relative" ref={notifRef}>
                  <button
                    onClick={() => setShowNotifications(!showNotifications)}
                    className="p-2 sm:p-2.5 rounded-xl bg-white/[0.05] border border-white/10 text-slate-300 hover:text-white hover:border-purple-500/50 hover:bg-white/[0.08] transition relative cursor-pointer"
                    title="Notifications"
                  >
                    <FiBell size={17} />
                    {unreadNotificationsCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-r from-pink-500 to-purple-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center ring-2 ring-[#0b0f19] animate-pulse">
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
                  className={`p-2 sm:p-2.5 rounded-xl border transition ${
                    location.pathname === "/chat"
                      ? "text-purple-400 border-purple-500/50 bg-purple-600/20 shadow-sm"
                      : "text-slate-300 hover:text-white border-white/10 bg-white/[0.05] hover:bg-white/[0.08] hover:border-purple-500/50"
                  }`}
                  title="Real-Time Chat"
                >
                  <FiMessageSquare size={17} />
                </Link>

                {/* User Profile Menu */}
                <div className="relative" ref={userMenuRef}>
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center gap-2 p-0.5 sm:p-1 rounded-full border border-white/10 hover:border-purple-500/50 transition cursor-pointer hover:ring-2 hover:ring-purple-500/30"
                  >
                    {user?.userPic?.url ? (
                      <img
                        src={user.userPic.url}
                        alt={user.name}
                        className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center font-bold text-white text-xs shadow">
                        {user?.name?.charAt(0) || "U"}
                      </div>
                    )}
                  </button>

                  {showUserMenu && (
                    <div className="absolute right-0 top-12 w-52 glass-modal rounded-2xl p-2.5 shadow-2xl z-50 animate-fade-in border border-white/10 backdrop-blur-xl">
                      <div className="px-3 py-2.5 border-b border-white/[0.08] mb-1.5">
                        <p className="text-xs font-bold text-white truncate">{user?.name}</p>
                        <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
                      </div>
                      <Link
                        to="/account"
                        onClick={() => setShowUserMenu(false)}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-slate-300 hover:text-white hover:bg-white/[0.08] transition"
                      >
                        <FiUser size={15} /> My Profile
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-red-400 hover:bg-red-500/10 hover:text-red-300 transition text-left mt-1 cursor-pointer"
                      >
                        <FiLogOut size={15} /> Logout
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="secondary-btn text-xs py-2 px-3.5 sm:px-4 font-bold">
                  Log in
                </Link>
                <Link to="/register" className="common-btn text-xs py-2 px-3.5 sm:px-4 font-bold">
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Floating Bottom Bar - Automatically hidden on auth pages to prevent overlapping */}
      {!isAuthPage && (
        <nav className="md:hidden fixed bottom-3 left-4 right-4 z-40 glass-card rounded-2xl p-2 flex items-center justify-around border border-white/10 shadow-2xl backdrop-blur-xl">
          <Link
            to="/"
            className={`p-2.5 rounded-xl transition ${
              location.pathname === "/"
                ? "bg-purple-600 text-white shadow-md shadow-purple-600/30"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <FiHome size={20} />
          </Link>
          <Link
            to="/explore"
            className={`p-2.5 rounded-xl transition ${
              location.pathname === "/explore"
                ? "bg-purple-600 text-white shadow-md shadow-purple-600/30"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <FiCompass size={20} />
          </Link>
          {isAuth && (
            <>
              <Link
                to="/create"
                className="p-2.5 rounded-xl bg-gradient-to-tr from-purple-600 to-pink-500 text-white shadow-lg shadow-purple-600/40"
              >
                <FiPlusCircle size={22} />
              </Link>
              <Link
                to="/chat"
                className={`p-2.5 rounded-xl transition ${
                  location.pathname === "/chat"
                    ? "bg-purple-600 text-white shadow-md shadow-purple-600/30"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <FiMessageSquare size={20} />
              </Link>
              <Link
                to="/account"
                className={`p-2.5 rounded-xl transition ${
                  location.pathname === "/account"
                    ? "bg-purple-600 text-white shadow-md shadow-purple-600/30"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <FiUser size={20} />
              </Link>
            </>
          )}
        </nav>
      )}
    </>
  );
};

export default Navbar;