import { useState } from "react";
import { Link } from "react-router-dom";
import { FiBookmark, FiEye } from "react-icons/fi";
import SaveReasonModal from "./SaveReasonModal";
import { UserData } from "../context/UserContext";

const PinCard = ({ pin, saveReason, customNote }) => {
  const [showSaveModal, setShowSaveModal] = useState(false);
  const { isAuth } = UserData();

  if (!pin) return null;

  return (
    <div className="masonry-item group relative rounded-2xl overflow-hidden glass-card glass-card-hover transition-all duration-300">
      {/* Reason Badge (If in Saved view) */}
      {saveReason && (
        <div className="absolute top-3 left-3 z-20 px-2.5 py-1 rounded-lg bg-slate-900/90 border border-slate-700 text-[11px] font-semibold text-slate-200 shadow flex items-center gap-1.5">
          <span>✨</span>
          <span>{saveReason}</span>
        </div>
      )}

      {/* Main Image */}
      <img
        src={pin.image?.url || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=60"}
        alt={pin.title || "MoodNest Pin"}
        className="w-full object-cover rounded-2xl group-hover:scale-102 transition-transform duration-300"
        loading="lazy"
      />

      {/* Overlay Actions */}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-250 p-3.5 flex flex-col justify-between z-10">
        <div className="flex justify-between items-center">
          <span className="text-[10px] uppercase font-semibold tracking-wider px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700">
            {pin.category || "General"}
          </span>
          {isAuth && (
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setShowSaveModal(true);
              }}
              className="common-btn py-1 px-3 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow"
            >
              <FiBookmark size={13} /> Save
            </button>
          )}
        </div>

        <div>
          <Link to={`/pin/${pin._id}`}>
            <h3 className="text-white font-bold text-sm line-clamp-1 mb-0.5 hover:text-indigo-300 transition">
              {pin.title}
            </h3>
          </Link>
          <p className="text-slate-300 text-[11px] line-clamp-1 mb-2">
            {pin.pin}
          </p>

          {customNote && (
            <p className="text-[11px] italic text-slate-300 bg-slate-900/80 p-2 rounded-lg border border-slate-800 mb-2">
              "{customNote}"
            </p>
          )}

          <div className="flex justify-between items-center pt-2 border-t border-slate-800">
            <Link
              to={`/user/${pin.owner?._id || pin.owner}`}
              className="flex items-center gap-2 hover:opacity-85 transition"
            >
              {pin.owner?.userPic?.url ? (
                <img
                  src={pin.owner.userPic.url}
                  alt={pin.owner.name}
                  className="w-5 h-5 rounded-full object-cover"
                />
              ) : (
                <div className="w-5 h-5 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-white text-[9px]">
                  {pin.owner?.name?.charAt(0) || "U"}
                </div>
              )}
              <span className="text-[11px] text-slate-200 font-medium truncate max-w-[90px]">
                {pin.owner?.name || "Creator"}
              </span>
            </Link>

            <Link
              to={`/pin/${pin._id}`}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white transition"
            >
              <FiEye size={13} />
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
    </div>
  );
};

export default PinCard;