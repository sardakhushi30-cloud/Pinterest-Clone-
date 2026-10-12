import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { UserData } from "../context/UserContext";
import PinCard from "../components/PinCard";
import SaveReasonModal from "../components/SaveReasonModal";
import toast from "react-hot-toast";
import confetti from "canvas-confetti";
import {
  FiHeart,
  FiBookmark,
  FiMessageSquare,
  FiTrash2,
  FiEdit2,
  FiUserPlus,
  FiUserCheck,
  FiArrowLeft,
  FiSend,
} from "react-icons/fi";

const PinPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser, followUser, isAuth } = UserData();

  const [pinData, setPinData] = useState(null);
  const [relatedPins, setRelatedPins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState("");
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [likeAnim, setLikeAnim] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");

  const fetchPinDetails = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`/api/pin/${id}`);
      setPinData(data.pin);
      setRelatedPins(data.relatedPins || []);
      setIsLiked(data.pin.likes?.includes(currentUser?._id));
      setLikesCount(data.pin.likes?.length || 0);
      setEditTitle(data.pin.title);
      setEditDesc(data.pin.pin);
    } catch (error) {
      console.error("Error loading pin:", error);
      toast.error("Failed to load pin details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPinDetails();
  }, [id]);

  const handleLike = async () => {
    if (!isAuth) return toast.error("Please login to like pins");
    try {
      const { data } = await axios.put(`/api/pin/like/${id}`);
      setIsLiked(data.isLiked);
      setLikesCount(data.likesCount);
      if (data.isLiked) {
        setLikeAnim(true);
        confetti({
          particleCount: 35,
          spread: 60,
          origin: { y: 0.4 },
          colors: ["#ec4899", "#f43f5e", "#a855f7"],
          disableForReducedMotion: true,
        });
        setTimeout(() => setLikeAnim(false), 500);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Like failed");
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    if (!isAuth) return toast.error("Please login to comment");

    try {
      const { data } = await axios.post(`/api/pin/comment/${id}`, {
        comment: commentText,
      });
      setPinData((prev) => ({ ...prev, comments: data.comments }));
      setCommentText("");
      toast.success("Comment added!");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add comment");
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      const { data } = await axios.delete(
        `/api/pin/comment/${id}?commentId=${commentId}`
      );
      setPinData((prev) => ({ ...prev, comments: data.comments }));
      toast.success("Comment deleted");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete comment");
    }
  };

  const handleDeletePin = async () => {
    if (!window.confirm("Are you sure you want to delete this pin?")) return;
    try {
      await axios.delete(`/api/pin/${id}`);
      toast.success("Pin deleted");
      navigate("/");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete pin");
    }
  };

  const handleUpdatePin = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.put(`/api/pin/${id}`, {
        title: editTitle,
        pin: editDesc,
      });
      setPinData(data.pin);
      setIsEditing(false);
      toast.success("Pin updated!");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update pin");
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="glass-card rounded-3xl p-8 animate-pulse flex flex-col md:flex-row gap-8 border border-white/10">
          <div className="skeleton w-full md:w-1/2 h-96 rounded-2xl"></div>
          <div className="w-full md:w-1/2 space-y-4">
            <div className="skeleton h-8 w-3/4 rounded-md"></div>
            <div className="skeleton h-4 w-1/2 rounded-md"></div>
            <div className="skeleton h-20 w-full rounded-md"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!pinData) {
    return (
      <div className="text-center py-20 text-slate-400 glass-card max-w-md mx-auto my-12 rounded-3xl p-8 border border-white/10">
        Pin not found
      </div>
    );
  }

  const isOwner = currentUser?._id === pinData.owner?._id;
  const isFollowingCreator = currentUser?.following?.includes(pinData.owner?._id);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back Button (position preserved) */}
      <button
        onClick={() => navigate(-1)}
        className="mb-6 secondary-btn text-xs py-2 px-4 flex items-center gap-2 font-bold cursor-pointer hover:-translate-x-1 transition-transform"
      >
        <FiArrowLeft /> Back
      </button>

      {/* Main Container */}
      <div className="glass-card rounded-3xl overflow-hidden border border-white/10 shadow-2xl grid grid-cols-1 lg:grid-cols-2 gap-0 mb-14">
        
        {/* Left: Featured Visual Image */}
        <div className="p-4 sm:p-8 flex items-center justify-center bg-black/40 min-h-[380px]">
          <img
            src={pinData.image?.url}
            alt={pinData.title}
            className="max-h-[650px] w-auto max-w-full object-contain rounded-2xl sm:rounded-3xl shadow-2xl transition duration-300"
          />
        </div>

        {/* Right: Info & Interaction */}
        <div className="p-6 sm:p-8 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-white/[0.08] bg-slate-950/20">
          <div>
            {/* Header Actions (positions preserved) */}
            <div className="flex items-center justify-between mb-6 gap-2">
              <div className="flex items-center gap-3">
                <button
                  onClick={handleLike}
                  className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
                    isLiked
                      ? "bg-pink-600/20 text-pink-400 border border-pink-500/40 shadow-sm"
                      : "bg-white/[0.06] text-slate-300 hover:text-white border border-white/10"
                  }`}
                >
                  <FiHeart
                    className={`${isLiked ? "fill-pink-400 text-pink-400" : ""} ${
                      likeAnim ? "animate-spring-pop" : ""
                    } transition-transform`}
                    size={15}
                  />
                  <span>{likesCount}</span>
                </button>

                <button
                  onClick={() => setShowSaveModal(true)}
                  className="common-btn py-2 px-5 text-xs font-bold shadow-lg shadow-purple-600/30 cursor-pointer"
                >
                  <FiBookmark size={15} /> Save
                </button>
              </div>

              {isOwner && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsEditing(!isEditing)}
                    className="p-2.5 rounded-xl bg-white/[0.06] border border-white/10 text-slate-300 hover:text-white transition cursor-pointer"
                    title="Edit Pin"
                  >
                    <FiEdit2 size={15} />
                  </button>
                  <button
                    onClick={handleDeletePin}
                    className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition cursor-pointer"
                    title="Delete Pin"
                  >
                    <FiTrash2 size={15} />
                  </button>
                </div>
              )}
            </div>

            {/* Title & Description */}
            {isEditing ? (
              <form onSubmit={handleUpdatePin} className="space-y-3 mb-6">
                <div>
                  <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider block mb-1">
                    Title
                  </label>
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="common-input text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider block mb-1">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    className="common-input text-xs"
                  />
                </div>
                <div className="flex gap-2 pt-1">
                  <button type="submit" className="common-btn py-2 px-4 text-xs font-bold">
                    Save Changes
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="secondary-btn py-2 px-4 text-xs font-bold"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="mb-6">
                <span className="text-[10px] uppercase font-bold tracking-widest text-purple-300 px-3 py-1 rounded-full bg-purple-950/50 border border-purple-500/30 mb-3 inline-block">
                  {pinData.category || "General"}
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white mb-2 tracking-tight">
                  {pinData.title}
                </h1>
                <p className="text-slate-300 text-xs sm:text-sm leading-relaxed whitespace-pre-line">
                  {pinData.pin}
                </p>
              </div>
            )}

            {/* Creator Profile Info */}
            <div className="flex items-center justify-between p-3.5 sm:p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] mb-6">
              <Link
                to={`/user/${pinData.owner?._id}`}
                className="flex items-center gap-3 min-w-0"
              >
                {pinData.owner?.userPic?.url ? (
                  <img
                    src={pinData.owner.userPic.url}
                    alt={pinData.owner.name}
                    className="w-11 h-11 rounded-full object-cover ring-2 ring-purple-500/40 shrink-0"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 flex items-center justify-center font-bold text-white text-base shrink-0 shadow">
                    {pinData.owner?.name?.charAt(0)}
                  </div>
                )}
                <div className="min-w-0">
                  <h3 className="font-bold text-white text-sm hover:text-purple-300 transition truncate">
                    {pinData.owner?.name}
                  </h3>
                  <p className="text-xs text-slate-400 truncate">
                    {pinData.owner?.followers?.length || 0} Followers
                  </p>
                </div>
              </Link>

              {!isOwner && isAuth && (
                <button
                  onClick={() =>
                    followUser(pinData.owner?._id, fetchPinDetails)
                  }
                  className={`text-xs px-4 py-2 rounded-full font-bold flex items-center gap-1.5 transition shrink-0 ml-2 cursor-pointer ${
                    isFollowingCreator
                      ? "bg-white/[0.06] text-slate-300 border border-white/10 hover:bg-red-500/20 hover:text-red-400"
                      : "gradient-bg text-white shadow-md shadow-purple-500/20"
                  }`}
                >
                  {isFollowingCreator ? (
                    <>
                      <FiUserCheck size={14} /> Following
                    </>
                  ) : (
                    <>
                      <FiUserPlus size={14} /> Follow
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Comments List */}
            <div>
              <h3 className="font-bold text-white text-sm flex items-center gap-2 mb-3">
                <FiMessageSquare className="text-purple-400" /> Comments (
                {pinData.comments?.length || 0})
              </h3>

              <div className="max-h-52 overflow-y-auto space-y-2.5 pr-2 mb-4">
                {pinData.comments?.length === 0 ? (
                  <p className="text-xs text-slate-500 italic py-3 text-center">
                    No comments yet. Be the first to share your thoughts!
                  </p>
                ) : (
                  pinData.comments?.map((c) => (
                    <div
                      key={c._id}
                      className="p-3 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-start justify-between gap-3 text-xs"
                    >
                      <div className="flex gap-2.5 min-w-0">
                        {c.userPic ? (
                          <img
                            src={c.userPic}
                            alt={c.name}
                            className="w-7 h-7 rounded-full object-cover shrink-0"
                          />
                        ) : (
                          <div className="w-7 h-7 rounded-full bg-purple-700 flex items-center justify-center text-[10px] font-bold text-white shrink-0">
                            {c.name?.charAt(0)}
                          </div>
                        )}
                        <div className="min-w-0">
                          <span className="font-bold text-slate-200 block truncate">
                            {c.name}
                          </span>
                          <p className="text-slate-300 mt-0.5 break-words">{c.comment}</p>
                        </div>
                      </div>

                      {(currentUser?._id === c.user?._id ||
                        currentUser?._id === c.user ||
                        isOwner) && (
                        <button
                          onClick={() => handleDeleteComment(c._id)}
                          className="text-slate-500 hover:text-red-400 transition shrink-0 p-1 cursor-pointer"
                          title="Delete comment"
                        >
                          <FiTrash2 size={13} />
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Add Comment Input Form (positions preserved) */}
          <form onSubmit={handleAddComment} className="flex gap-2 pt-3 border-t border-white/[0.08]">
            <input
              type="text"
              placeholder="Add a comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              className="common-input py-2.5 text-xs flex-1"
            />
            <button 
              type="submit" 
              className="common-btn py-2.5 px-4 text-xs font-bold shrink-0 shadow-md shadow-purple-600/30 cursor-pointer"
            >
              <FiSend size={14} />
            </button>
          </form>
        </div>
      </div>

      {/* Related Pins */}
      {relatedPins.length > 0 && (
        <div className="mt-14">
          <div className="flex items-center gap-2 mb-6">
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">More Like This</h2>
          </div>
          <div className="masonry-grid">
            {relatedPins.map((p) => (
              <PinCard key={p._id} pin={p} />
            ))}
          </div>
        </div>
      )}

      {showSaveModal && (
        <SaveReasonModal
          pinId={pinData._id}
          onClose={() => setShowSaveModal(false)}
        />
      )}
    </div>
  );
};

export default PinPage;