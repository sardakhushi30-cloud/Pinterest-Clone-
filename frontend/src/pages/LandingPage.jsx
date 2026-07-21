import { Link } from "react-router-dom";
import { FiZap, FiBookmark, FiMessageSquare, FiGrid, FiArrowRight, FiCheckCircle } from "react-icons/fi";
import { UserData } from "../context/UserContext";

const LandingPage = () => {
  const { isAuth } = UserData();

  return (
    <div className="min-h-screen bg-[#0b0f19] text-white overflow-hidden relative">
      {/* Background Glow Orbs */}
      <div className="absolute top-10 left-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none"></div>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 text-center relative z-10">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card border border-purple-500/30 text-purple-300 text-xs font-semibold mb-6 animate-pulse">
          <FiZap /> Next-Gen Visual Inspiration Platform
        </div>

        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight mb-6 leading-tight">
          Curate Ideas, Express Purpose with <br />
          <span className="gradient-text">MoodNest</span>
        </h1>

        <p className="max-w-2xl mx-auto text-slate-300 text-base sm:text-lg mb-8 leading-relaxed">
          Discover breathtaking visual aesthetics, build personal collections, understand 
          <span className="text-cyan-300 font-semibold"> "Why You Saved"</span> every idea, and connect in real-time with creators.
        </p>

        <div className="flex flex-wrap justify-center gap-4 mb-14">
          <Link
            to={isAuth ? "/explore" : "/register"}
            className="common-btn py-3.5 px-8 text-base font-bold shadow-xl shadow-purple-600/30"
          >
            Get Started Free <FiArrowRight size={18} />
          </Link>
          <Link
            to="/explore"
            className="secondary-btn py-3.5 px-8 text-base font-semibold"
          >
            Explore Feed
          </Link>
        </div>

        {/* Feature Highlights Showcase Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto mt-10">
          
          <div className="glass-card glass-card-hover rounded-3xl p-6 text-left border border-slate-800">
            <div className="w-12 h-12 rounded-2xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400 mb-4">
              <FiBookmark size={24} />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">"Why I Saved This"</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Categorize every saved pin with explicit intent—from College Work to Color Palettes or custom inspiration notes.
            </p>
          </div>

          <div className="glass-card glass-card-hover rounded-3xl p-6 text-left border border-slate-800">
            <div className="w-12 h-12 rounded-2xl bg-cyan-600/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mb-4">
              <FiGrid size={24} />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Visual Boards</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Organize saved pins into aesthetic boards. Keep them private for personal projects or share them with followers.
            </p>
          </div>

          <div className="glass-card glass-card-hover rounded-3xl p-6 text-left border border-slate-800">
            <div className="w-12 h-12 rounded-2xl bg-pink-600/20 border border-pink-500/30 flex items-center justify-center text-pink-400 mb-4">
              <FiMessageSquare size={24} />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Real-Time Chat</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Communicate instantly with fellow creators using Socket.io powered messaging, online status, and typing indicators.
            </p>
          </div>

        </div>
      </section>

      {/* About Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-slate-800/80">
        <div className="glass-card rounded-3xl p-8 sm:p-12 border border-slate-800 relative overflow-hidden flex flex-col md:flex-row items-center gap-8">
          <div className="flex-1 space-y-4">
            <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">
              College Portfolio Architecture
            </span>
            <h2 className="text-3xl font-extrabold text-white">
              Built with Modern Full-Stack Excellence
            </h2>
            <p className="text-slate-300 text-sm leading-relaxed">
              MoodNest represents a production-grade full-stack visual discovery social platform, leveraging Node.js, Express, MongoDB, Socket.io, React, and Tailwind CSS with glassmorphic aesthetic principles.
            </p>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <FiCheckCircle className="text-purple-400" /> JWT Security & Bcrypt
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <FiCheckCircle className="text-purple-400" /> Socket.io WebSockets
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <FiCheckCircle className="text-purple-400" /> Cloudinary Optimization
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <FiCheckCircle className="text-purple-400" /> Dynamic Filtering & Search
              </div>
            </div>
          </div>

          <div className="w-full md:w-80 h-60 rounded-2xl bg-gradient-to-tr from-purple-900/60 via-indigo-900/40 to-cyan-900/60 p-6 flex flex-col justify-center border border-purple-500/20 shadow-2xl">
            <div className="text-4xl font-extrabold gradient-text mb-2">100%</div>
            <div className="text-xs text-slate-300 uppercase tracking-wider font-semibold">
              Responsive & Real-Time
            </div>
            <p className="text-[11px] text-slate-400 mt-2">
              Optimized for high performance across desktop, tablet, and mobile devices.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
