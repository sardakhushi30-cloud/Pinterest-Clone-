import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiBookmark, FiEye } from "react-icons/fi";
import confetti from "canvas-confetti";
import SaveReasonModal from "./SaveReasonModal";
import { UserData } from "../context/UserContext";

const PinCard = ({ pin, saveReason, customNote }) => {
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [heartBurst, setHeartBurst] = useState(false);
  const { isAuth } = UserData();
  const navigate = useNavigate();

  if (!pin) return null;

  const handleCardClick = (e) => {
    // Only navigate to pin if the click wasn't on a button or link
    if (e.target.closest("button") || e.target.closest("a")) return;
    navigate(`/pin/${pin._id}`);
  };

  const handleDoubleClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setHeartBurst(true);

    const rect = e.currentTarget.getBoundingClientRect();
    const x = (rect.left + rect.width / 2) / window.innerWidth;
    const y = (rect.top + rect.height / 2) / window.innerHeight;

    confetti({
      particleCount: 28,
      spread: 60,
      origin: { x, y },
      colors: ["#ec4899", "#a855f7", "#6366f1", "#f43f5e"],
      disableForReducedMotion: true,
    });

    setTimeout(() => setHeartBurst(false), 850);
  };

  return (
    <>
      <div 
        onClick={handleCardClick}
        className="masonry-item group relative rounded-2xl sm:rounded-3xl overflow-hidden glass-card glass-card-hover cursor-pointer border border-white/[0.08] hover:border-purple-500/40 transition-all duration-300 mb-4 sm:mb-5 select-none"
      >
        {/* Floating Top Bar (Category & Reason Badges) */}
        <div className="absolute top-2.5 left-2.5 right-2.5 z-20 flex items-center justify-between gap-2 pointer-events-none">
          {saveReason ? (
            <div className="px-2.5 py-1 rounded-full bg-slate-950/85 backdrop-blur-md border border-white/10 text-[10px] sm:text-[11px] font-bold text-white shadow-lg flex items-center gap-1.5 pointer-events-auto">
              <span>✨</span>
              <span className="truncate max-w-[120px]">{saveReason}</span>
            </div>
          ) : (
            <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full bg-slate-950/80 backdrop-blur-md text-purple-300 border border-purple-500/30 shadow pointer-events-auto">
              {pin.category || "General"}
            </span>
          )}

          {isAuth && (
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setShowSaveModal(true);
              }}
              className="pointer-events-auto common-btn text-xs py-1.5 px-3.5 font-bold shadow-lg shadow-purple-600/40 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-all duration-200 transform sm:group-hover:scale-105 active:scale-95"
            >
              <FiBookmark size={13} /> Save
            </button>
          )}
        </div>

        {/* Pin Image with interactive Double-Tap Heart Burst */}
        <div 
          onDoubleClick={handleDoubleClick}
          className="relative w-full overflow-hidden bg-slate-900/50"
        >
          <img
            src={pin.image?.url || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=60"}
            alt={pin.title || "MoodNest Pin"}
            className="w-full object-cover rounded-2xl sm:rounded-3xl group-hover:scale-[1.03] transition-transform duration-500 ease-out block"
            loading="lazy"
          />

          {/* Double Click Heart Burst Element */}
          {heartBurst && (
            <div className="absolute top-1/2 left-1/2 z-30 pointer-events-none animate-heart-burst">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-pink-500/30 backdrop-blur-md border border-pink-400/40 flex items-center justify-center text-3xl sm:text-4xl shadow-2xl shadow-pink-500/60">
                ❤️
              </div>
            </div>
          )}

          {/* Quick Hover Action Pill (Desktop) */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-between p-3.5 pointer-events-none">
            <Link
              to={`/pin/${pin._id}`}
              onClick={(e) => e.stopPropagation()}
              className="pointer-events-auto p-2 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-white/20 transition text-xs flex items-center gap-1.5 font-semibold ml-auto"
            >
              <FiEye size={14} /> View
            </Link>
          </div>
        </div>

        {/* Card Details (Rendered cleanly below so it never overlaps image content) */}
        <div className="p-3 sm:p-3.5 space-y-2 bg-slate-950/40 backdrop-blur-sm border-t border-white/[0.04]">
          <Link 
            to={`/pin/${pin._id}`}
            onClick={(e) => e.stopPropagation()}
            className="block"
          >
            <h3 className="text-white font-bold text-xs sm:text-sm line-clamp-1 hover:text-purple-300 transition tracking-tight">
              {pin.title || "Untitled Visual"}
            </h3>
          </Link>

          {customNote && (
            <p className="text-[11px] italic text-purple-200 bg-purple-950/30 p-2 rounded-xl border border-purple-500/20 line-clamp-2">
              "{customNote}"
            </p>
          )}

          {/* Creator Footer */}
          <div className="flex items-center justify-between pt-1">
            <Link
              to={`/user/${pin.owner?._id || pin.owner}`}
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-2 hover:opacity-85 transition min-w-0"
            >
              {pin.owner?.userPic?.url ? (
                <img
                  src={pin.owner.userPic.url}
                  alt={pin.owner.name}
                  className="w-5 h-5 sm:w-6 sm:h-6 rounded-full object-cover ring-1 ring-purple-500/40 shrink-0"
                />
              ) : (
                <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center font-bold text-white text-[10px] shrink-0">
                  {pin.owner?.name?.charAt(0) || "U"}
                </div>
              )}
              <span className="text-[11px] text-slate-300 font-semibold truncate max-w-[120px]">
                {pin.owner?.name || "Creator"}
              </span>
            </Link>
          </div>
        </div>
      </div>

      {showSaveModal && (
        <SaveReasonModal
          pinId={pin._id}
          onClose={() => setShowSaveModal(false)}
        />
      )}
    </>
  );
};

export default PinCard;