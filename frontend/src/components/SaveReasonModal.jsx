import { useState, useEffect } from "react";
import { FiBookmark, FiPlus, FiX, FiCheck, FiFolder } from "react-icons/fi";
import axios from "axios";
import toast from "react-hot-toast";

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

  useEffect(() => {
    fetchBoards();
  }, []);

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
      if (onSuccess) onSuccess();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save pin");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="glass-modal max-w-md w-full rounded-2xl p-5 relative border border-[#2d3345]">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition"
        >
          <FiX size={18} />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white">
            <FiBookmark size={18} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Why I Saved This</h2>
            <p className="text-xs text-slate-400">
              Select collection board and reason
            </p>
          </div>
        </div>

        {/* Board Selection */}
        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <label className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider">
              Select Board
            </label>
            <button
              onClick={() => setShowCreateBoard(!showCreateBoard)}
              className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 font-medium"
            >
              <FiPlus size={13} /> New Board
            </button>
          </div>

          {showCreateBoard ? (
            <form onSubmit={handleCreateBoard} className="flex gap-2 mb-3">
              <input
                type="text"
                placeholder="Board title..."
                value={newBoardName}
                onChange={(e) => setNewBoardName(e.target.value)}
                className="common-input py-1.5 text-xs"
                autoFocus
              />
              <button type="submit" className="common-btn py-1.5 px-3 text-xs whitespace-nowrap">
                Create
              </button>
            </form>
          ) : (
            <div className="grid grid-cols-2 gap-2 max-h-28 overflow-y-auto pr-1">
              {boards.map((b) => (
                <button
                  key={b._id}
                  type="button"
                  onClick={() => setSelectedBoard(b._id)}
                  className={`p-2.5 rounded-xl text-left border flex items-center gap-2 transition ${
                    selectedBoard === b._id
                      ? "border-indigo-500 bg-indigo-600/15 text-white"
                      : "border-[#2d3345] bg-[#1a1e29] text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  <FiFolder className={selectedBoard === b._id ? "text-indigo-400" : "text-slate-400"} />
                  <span className="text-xs font-medium truncate">{b.name}</span>
                </button>
              ))}
              {boards.length === 0 && (
                <p className="text-xs text-slate-500 col-span-2 py-1.5 text-center">
                  No boards yet. Save to Quick Collection or create one above.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Reason Selector */}
        <div className="mb-4">
          <label className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-2 block">
            Reason for saving
          </label>
          <div className="grid grid-cols-2 gap-2">
            {REASONS.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setSelectedReason(r.id)}
                className={`p-2 rounded-xl border text-xs font-medium flex items-center justify-between transition ${
                  selectedReason === r.id
                    ? "border-indigo-500 bg-indigo-600/15 text-indigo-300"
                    : "border-[#2d3345] bg-[#1a1e29] text-slate-300 hover:bg-slate-800"
                }`}
              >
                <span className="flex items-center gap-2 truncate">
                  <span>{r.icon}</span>
                  <span className="truncate">{r.label}</span>
                </span>
                {selectedReason === r.id && <FiCheck className="text-indigo-400 shrink-0" />}
              </button>
            ))}
          </div>
        </div>

        {/* Custom Note input */}
        {selectedReason === "Custom Note" && (
          <div className="mb-4">
            <label className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1 block">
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

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="secondary-btn flex-1 text-xs py-2"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={handleSavePin}
            className="common-btn flex-1 text-xs py-2"
          >
            {loading ? "Saving..." : "Save to Collection"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SaveReasonModal;
