import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { FiBookmark, FiPlus, FiX, FiCheck, FiFolder } from "react-icons/fi";
import axios from "axios";
import toast from "react-hot-toast";
import confetti from "canvas-confetti";

const REASONS = [
  { id: "Design Inspiration", label: "Design Inspiration", icon: "✨" },
  { id: "College Work", label: "College Work", icon: "🎓" },
  { id: "Future Project", label: "Future Project", icon: "🚀" },
  { id: "Color Palette", label: "Color Palette", icon: "🎨" },
  { id: "Photography Reference", label: "Photography Reference", icon: "📷" },
  { id: "Personal Collection", label: "Personal Collection", icon: "💖" },
  { id: "Custom Note", label: "Custom Note", icon: "📝" },
];

const SaveReasonModal = ({ pinId, onClose, onSuccess }) => {
  const [boards, setBoards] = useState([]);
  const [selectedBoard, setSelectedBoard] = useState("");
  const [selectedReason, setSelectedReason] = useState("Design Inspiration");
  const [customNote, setCustomNote] = useState("");
  const [newBoardName, setNewBoardName] = useState("");
  const [showCreateBoard, setShowCreateBoard] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchBoards = async () => {
    try {
      const { data } = await axios.get("/api/board/user");
      setBoards(data);
      if (data.length > 0) {
        setSelectedBoard(data[0]._id);
      }
    } catch (error) {
      console.error("Failed to load user boards", error);
    }
  };

  useEffect(() => {
    fetchBoards();
  }, []);

  const handleCreateBoard = async (e) => {
    e.preventDefault();
    if (!newBoardName.trim()) return;
    try {
      const { data } = await axios.post("/api/board/new", {
        name: newBoardName,
      });
      setBoards((prev) => [data.board, ...prev]);
      setSelectedBoard(data.board._id);
      setNewBoardName("");
      setShowCreateBoard(false);
      toast.success("Board created!");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create board");
    }
  };

  const handleSavePin = async () => {
    setLoading(true);
    try {
      const { data } = await axios.post(`/api/pin/save/${pinId}`, {
        boardId: selectedBoard || null,
        saveReason: selectedReason,
        customNote: selectedReason === "Custom Note" ? customNote : "",
      });

      toast.success(data.message || "Pin saved to your collection!");
      confetti({
        particleCount: 65,
        spread: 80,
        origin: { y: 0.6 },
        colors: ["#a855f7", "#ec4899", "#6366f1", "#38bdf8", "#fbbf24"],
        disableForReducedMotion: true,
      });
      if (onSuccess) onSuccess();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save pin");
    } finally {
      setLoading(false);
    }
  };

  const modalContent = (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
      <div 
        className="glass-modal max-w-md w-full rounded-3xl p-6 relative border border-white/10 shadow-2xl backdrop-blur-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-white p-2 rounded-xl hover:bg-white/[0.08] transition cursor-pointer"
        >
          <FiX size={18} />
        </button>

        <div className="flex items-center gap-3.5 mb-5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-purple-600 to-pink-500 flex items-center justify-center text-white shadow-lg shadow-purple-600/30">
            <FiBookmark size={20} />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-white">Why I Saved This</h2>
            <p className="text-xs text-slate-400">
              Curate your intent & select a moodboard
            </p>
          </div>
        </div>

        {/* Board Selection */}
        <div className="mb-5">
          <div className="flex justify-between items-center mb-2.5">
            <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
              Select Board
            </label>
            <button
              type="button"
              onClick={() => setShowCreateBoard(!showCreateBoard)}
              className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1 font-bold cursor-pointer"
            >
              <FiPlus size={14} /> New Board
            </button>
          </div>

          {showCreateBoard ? (
            <form onSubmit={handleCreateBoard} className="flex gap-2 mb-3">
              <input
                type="text"
                placeholder="Board title..."
                value={newBoardName}
                onChange={(e) => setNewBoardName(e.target.value)}
                className="common-input py-2 text-xs"
                autoFocus
              />
              <button type="submit" className="common-btn py-2 px-4 text-xs font-bold whitespace-nowrap">
                Create
              </button>
            </form>
          ) : (
            <div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto pr-1">
              {boards.map((b) => (
                <button
                  key={b._id}
                  type="button"
                  onClick={() => setSelectedBoard(b._id)}
                  className={`p-2.5 rounded-xl text-left border flex items-center gap-2.5 transition cursor-pointer ${
                    selectedBoard === b._id
                      ? "border-purple-500 bg-purple-600/20 text-white shadow-sm ring-1 ring-purple-500/40"
                      : "border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]"
                  }`}
                >
                  <FiFolder className={selectedBoard === b._id ? "text-purple-400 shrink-0" : "text-slate-400 shrink-0"} />
                  <span className="text-xs font-semibold truncate">{b.name}</span>
                </button>
              ))}
              {boards.length === 0 && (
                <p className="text-xs text-slate-400 col-span-2 py-2 text-center bg-white/[0.02] rounded-xl border border-white/5">
                  No custom boards yet. Create one above!
                </p>
              )}
            </div>
          )}
        </div>

        {/* Reason Selector */}
        <div className="mb-5">
          <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-2.5 block">
            Reason for saving
          </label>
          <div className="grid grid-cols-2 gap-2">
            {REASONS.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setSelectedReason(r.id)}
                className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between transition cursor-pointer ${
                  selectedReason === r.id
                    ? "border-purple-500 bg-purple-600/20 text-purple-300 ring-1 ring-purple-500/40"
                    : "border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]"
                }`}
              >
                <span className="flex items-center gap-2 truncate">
                  <span>{r.icon}</span>
                  <span className="truncate">{r.label}</span>
                </span>
                {selectedReason === r.id && <FiCheck className="text-purple-400 shrink-0" />}
              </button>
            ))}
          </div>
        </div>

        {/* Custom Note input */}
        {selectedReason === "Custom Note" && (
          <div className="mb-5">
            <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1.5 block">
              Your Note
            </label>
            <textarea
              rows={2}
              placeholder="Why are you saving this idea?"
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              className="common-input text-xs"
            />
          </div>
        )}

        {/* Action Buttons (positions preserved) */}
        <div className="flex gap-2.5 pt-2 border-t border-white/[0.08]">
          <button
            type="button"
            onClick={onClose}
            className="secondary-btn flex-1 text-xs py-2.5 font-bold"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={handleSavePin}
            className="common-btn flex-1 text-xs py-2.5 font-bold shadow-lg shadow-purple-600/30"
          >
            {loading ? "Saving..." : "Save to Collection"}
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

export default SaveReasonModal;
