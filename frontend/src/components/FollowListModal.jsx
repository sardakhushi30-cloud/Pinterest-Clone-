import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { FiX, FiUserCheck, FiUserPlus } from "react-icons/fi";
import { Link } from "react-router-dom";
import axios from "axios";
import { UserData } from "../context/UserContext";

const FollowListModal = ({ userId, title, onClose }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user: currentUser, followUser } = UserData();

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const endpoint = title === "Followers" ? `/api/user/${userId}/followers` : `/api/user/${userId}/following`;
      const { data } = await axios.get(endpoint);
      setUsers(data);
    } catch (error) {
      console.error("Error fetching follow list", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [userId, title]);

  const modalContent = (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
      <div 
        className="glass-modal max-w-sm w-full rounded-3xl p-5 sm:p-6 shadow-2xl relative border border-white/10 backdrop-blur-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center pb-3.5 border-b border-white/[0.08] mb-4">
          <h3 className="font-extrabold text-white text-lg">{title}</h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-xl hover:bg-white/[0.08] transition cursor-pointer"
          >
            <FiX size={18} />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto space-y-2 pr-1">
          {loading ? (
            <div className="py-10 text-center text-slate-400 text-xs animate-pulse">
              Loading {title.toLowerCase()}...
            </div>
          ) : users.length === 0 ? (
            <div className="py-10 text-center text-slate-500 text-xs">
              No {title.toLowerCase()} yet
            </div>
          ) : (
            users.map((u) => {
              const isFollowing = currentUser?.following?.includes(u._id);
              const isSelf = currentUser?._id === u._id;

              return (
                <div key={u._id} className="flex items-center justify-between p-2.5 rounded-2xl hover:bg-white/[0.04] transition">
                  <Link
                    to={`/user/${u._id}`}
                    onClick={onClose}
                    className="flex items-center gap-3 min-w-0"
                  >
                    {u.userPic?.url ? (
                      <img src={u.userPic.url} alt={u.name} className="w-10 h-10 rounded-full object-cover ring-2 ring-purple-500/30 shrink-0" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 flex items-center justify-center font-bold text-white text-xs shrink-0 shadow">
                        {u.name?.charAt(0)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white hover:text-purple-400 transition truncate">{u.name}</p>
                      <p className="text-[11px] text-slate-400 truncate">{u.bio || u.email}</p>
                    </div>
                  </Link>

                  {!isSelf && (
                    <button
                      onClick={() => followUser(u._id, fetchUsers)}
                      className={`text-xs px-3 py-1.5 rounded-full font-bold flex items-center gap-1 transition shrink-0 ml-2 cursor-pointer ${
                        isFollowing
                          ? "bg-white/[0.06] text-slate-300 hover:bg-red-500/20 hover:text-red-400 border border-white/10"
                          : "gradient-bg text-white hover:opacity-90 shadow-md shadow-purple-500/20"
                      }`}
                    >
                      {isFollowing ? (
                        <>
                          <FiUserCheck size={13} /> Following
                        </>
                      ) : (
                        <>
                          <FiUserPlus size={13} /> Follow
                        </>
                      )}
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

export default FollowListModal;
