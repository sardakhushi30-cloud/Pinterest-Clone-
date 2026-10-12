import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import PinCard from "../components/PinCard";
import Loading from "../components/Loading";
import { FiFolder, FiLock, FiTrash2, FiArrowLeft, FiZap } from "react-icons/fi";
import toast from "react-hot-toast";
import { UserData } from "../context/UserContext";

const BoardDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = UserData();
  const [board, setBoard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBoard();
  }, [id]);

  const fetchBoard = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`/api/board/${id}`);
      setBoard(data);
    } catch (error) {
      console.error("Failed to load board details", error);
      toast.error(error.response?.data?.message || "Failed to load board");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteBoard = async () => {
    if (!window.confirm("Are you sure you want to delete this board?")) return;
    try {
      await axios.delete(`/api/board/${id}`);
      toast.success("Board deleted");
      navigate("/account");
    } catch (error) {
      toast.error("Failed to delete board");
    }
  };

  if (loading) return <Loading />;
  if (!board) return <div className="text-center py-20 text-slate-400 glass-card max-w-md mx-auto my-12 rounded-3xl p-8 border border-white/10">Board not found</div>;

  const isOwner = currentUser?._id === board.owner?._id;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back Button (placement preserved) */}
      <button
        onClick={() => navigate(-1)}
        className="mb-6 secondary-btn text-xs py-2 px-4 flex items-center gap-2 font-bold cursor-pointer hover:-translate-x-1 transition-transform"
      >
        <FiArrowLeft /> Back
      </button>

      {/* Board Header (placement preserved) */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 border border-white/10 mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-2xl backdrop-blur-2xl">
        <div>
          <div className="flex items-center gap-3 mb-2 flex-wrap">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-purple-600 to-pink-500 flex items-center justify-center text-white shadow-lg shadow-purple-600/30">
              <FiFolder size={22} />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {board.name}
            </h1>
            {board.isPrivate && (
              <span className="px-3 py-1 rounded-full bg-white/[0.06] text-slate-300 text-xs flex items-center gap-1.5 border border-white/10 font-bold">
                <FiLock size={12} /> Private
              </span>
            )}
          </div>
          <p className="text-slate-400 text-xs sm:text-sm">
            {board.description || "Personal moodboard collection."} • <span className="text-purple-400 font-bold">{board.pins?.length || 0}</span> Saved Items
          </p>
        </div>

        {isOwner && (
          <button
            onClick={handleDeleteBoard}
            className="secondary-btn text-xs py-2 px-4 text-red-400 hover:bg-red-500/15 hover:border-red-500/40 flex items-center gap-2 font-bold cursor-pointer"
          >
            <FiTrash2 size={14} /> Delete Board
          </button>
        )}
      </div>

      {/* Board Pins Grid */}
      {board.pins?.length > 0 ? (
        <div className="masonry-grid">
          {board.pins.map((item) => (
            <PinCard
              key={item.pin?._id || item._id}
              pin={item.pin}
              saveReason={item.saveReason}
              customNote={item.customNote}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 glass-card rounded-3xl p-8 max-w-md mx-auto border border-white/10 shadow-2xl">
          <div className="w-14 h-14 rounded-2xl bg-purple-600/20 text-purple-400 flex items-center justify-center mx-auto mb-4">
            <FiZap size={24} />
          </div>
          <h3 className="font-extrabold text-white text-lg mb-1">Board is Empty</h3>
          <p className="text-slate-400 text-xs leading-relaxed">
            Save pins into "{board.name}" while browsing the home or explore feeds!
          </p>
        </div>
      )}
    </div>
  );
};

export default BoardDetails;
