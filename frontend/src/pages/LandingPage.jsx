import { Link } from "react-router-dom";
import { FiZap, FiBookmark, FiMessageSquare, FiGrid, FiArrowRight, FiCheckCircle } from "react-icons/fi";
import { UserData } from "../context/UserContext";

const LandingPage = () => {
  const { isAuth } = UserData();

  return (
    <div className="min-h-screen bg-[#0b0f19] text-white overflow-hidden relative">
      {/* Background Glow Orbs */}
      <div className="absolute top-10 left-1/4 w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[120px] pointer-events-none animate-float-1"></div>
      <div className="absolute bottom-10 right-1/4 w-[500px] h-[500px] bg-cyan-500/15 rounded-full blur-[120px] pointer-events-none animate-float-2"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-pink-600/10 rounded-full blur-[140px] pointer-events-none"></div>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24 pb-20 text-center relative z-10">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card border border-purple-500/30 text-purple-300 text-xs font-bold mb-6 shadow-lg shadow-purple-600/20">
          <FiZap className="text-purple-400" /> Next-Gen Visual Inspiration Platform
        </div>

        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight mb-6 leading-[1.15]">
          Curate Ideas, Express Purpose with <br />
          <span className="gradient-text">MoodNest</span>
        </h1>

        <p className="max-w-2xl mx-auto text-slate-300 text-base sm:text-lg mb-10 leading-relaxed font-normal">
          Discover breathtaking visual aesthetics, build personal collections, understand 
          <span className="text-cyan-300 font-semibold"> "Why You Saved"</span> every idea, and connect in real-time with fellow creators.
        </p>

        {/* Action Buttons (positions preserved) */}
        <div className="flex flex-wrap justify-center gap-4 mb-16">
          <Link
            to={isAuth ? "/explore" : "/register"}
            className="common-btn py-4 px-8 text-sm sm:text-base font-bold shadow-xl shadow-purple-600/40 group cursor-pointer"
          >
            <span>Get Started Free</span>
            <FiArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link
            to="/explore"
            className="secondary-btn py-4 px-8 text-sm sm:text-base font-bold cursor-pointer"
          >
            Explore Feed
          </Link>
        </div>

        {/* Feature Highlights Showcase Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto mt-6">
          
          <div className="glass-card glass-card-hover rounded-3xl p-7 text-left border border-white/10 shadow-xl">
            <div className="w-13 h-13 rounded-2xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400 mb-5 shadow-inner">
              <FiBookmark size={24} />
            </div>
            <h3 className="text-lg font-bold text-white mb-2 tracking-tight">"Why I Saved This"</h3>
            <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
              Categorize every saved pin with explicit intent—from College Work to Color Palettes or custom inspiration notes.
            </p>
          </div>

          <div className="glass-card glass-card-hover rounded-3xl p-7 text-left border border-white/10 shadow-xl">
            <div className="w-13 h-13 rounded-2xl bg-cyan-600/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mb-5 shadow-inner">
              <FiGrid size={24} />
            </div>
            <h3 className="text-lg font-bold text-white mb-2 tracking-tight">Visual Boards</h3>
            <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
              Organize saved pins into aesthetic boards. Keep them private for personal projects or share them publicly with followers.
            </p>
          </div>

          <div className="glass-card glass-card-hover rounded-3xl p-7 text-left border border-white/10 shadow-xl">
            <div className="w-13 h-13 rounded-2xl bg-pink-600/20 border border-pink-500/30 flex items-center justify-center text-pink-400 mb-5 shadow-inner">
              <FiMessageSquare size={24} />
            </div>
            <h3 className="text-lg font-bold text-white mb-2 tracking-tight">Real-Time Chat</h3>
            <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
              Communicate instantly with fellow creators using Socket.io powered messaging, live presence, and typing indicators.
            </p>
          </div>

        </div>
      </section>

      {/* About Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-white/[0.08]">
        <div className="glass-card rounded-3xl p-8 sm:p-12 border border-white/10 relative overflow-hidden flex flex-col md:flex-row items-center gap-8 shadow-2xl backdrop-blur-2xl">
          <div className="flex-1 space-y-4">
            <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">
              Modern Full-Stack Architecture
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Built with Modern Full-Stack Excellence
            </h2>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              MoodNest represents a production-grade full-stack visual discovery social platform, leveraging Node.js, Express, MongoDB, Socket.io, React, and Tailwind CSS with glassmorphic aesthetic principles.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3">
              <div className="flex items-center gap-2.5 text-xs text-slate-300 font-medium">
                <FiCheckCircle className="text-purple-400 shrink-0" size={16} /> JWT Security & Bcrypt
              </div>
              <div className="flex items-center gap-2.5 text-xs text-slate-300 font-medium">
                <FiCheckCircle className="text-purple-400 shrink-0" size={16} /> Socket.io WebSockets
              </div>
              <div className="flex items-center gap-2.5 text-xs text-slate-300 font-medium">
                <FiCheckCircle className="text-purple-400 shrink-0" size={16} /> Cloudinary Image Optimization
              </div>
              <div className="flex items-center gap-2.5 text-xs text-slate-300 font-medium">
                <FiCheckCircle className="text-purple-400 shrink-0" size={16} /> Dynamic Filtering & Search
              </div>
            </div>
          </div>

          <div className="w-full md:w-80 rounded-2xl bg-gradient-to-tr from-purple-900/60 via-indigo-900/40 to-cyan-900/60 p-6 flex flex-col justify-center border border-purple-500/30 shadow-2xl">
            <div className="text-4xl font-extrabold gradient-text mb-2">100%</div>
            <div className="text-xs text-slate-300 uppercase tracking-wider font-bold">
              Responsive & Real-Time
            </div>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Optimized for high performance across desktop, tablet, and mobile devices with zero overlapping.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
