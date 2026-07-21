import { useState, useEffect } from "react";
import { FiX, FiUserCheck, FiUserPlus } from "react-icons/fi";
import { Link } from "react-router-dom";
import axios from "axios";
import { UserData } from "../context/UserContext";

const FollowListModal = ({ userId, title, onClose }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user: currentUser, followUser } = UserData();

  useEffect(() => {
    fetchUsers();
  }, [userId, title]);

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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
      <div className="glass-modal max-w-sm w-full rounded-3xl p-5 shadow-2xl relative border border-slate-700/60">
        <div className="flex justify-between items-center pb-3 border-b border-slate-800 mb-3">
          <h3 className="font-bold text-white text-lg">{title}</h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-full hover:bg-slate-800 transition"
          >
            <FiX size={18} />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto space-y-3 pr-1">
          {loading ? (
            <div className="py-8 text-center text-slate-400 text-sm animate-pulse">Loading list...</div>
          ) : users.length === 0 ? (
            <div className="py-8 text-center text-slate-500 text-sm">No {title.toLowerCase()} yet</div>
          ) : (
            users.map((u) => {
              const isFollowing = currentUser?.following?.includes(u._id);
              const isSelf = currentUser?._id === u._id;

              return (
                <div key={u._id} className="flex items-center justify-between p-2 rounded-2xl hover:bg-slate-800/40 transition">
                  <Link
                    to={`/user/${u._id}`}
                    onClick={onClose}
                    className="flex items-center gap-3"
                  >
                    {u.userPic?.url ? (
                      <img src={u.userPic.url} alt={u.name} className="w-10 h-10 rounded-full object-cover ring-1 ring-purple-500/30" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-600 to-cyan-500 flex items-center justify-center font-bold text-white text-sm">
                        {u.name?.charAt(0)}
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-semibold text-white hover:text-purple-400 transition">{u.name}</p>
                      <p className="text-xs text-slate-400">{u.bio ? (u.bio.length > 25 ? u.bio.substring(0, 25) + "..." : u.bio) : u.email}</p>
                    </div>
                  </Link>

                  {!isSelf && (
                    <button
                      onClick={() => followUser(u._id, fetchUsers)}
                      className={`text-xs px-3 py-1.5 rounded-full font-semibold flex items-center gap-1 transition ${
                        isFollowing
                          ? "bg-slate-800 text-slate-300 hover:bg-red-500/20 hover:text-red-400 border border-slate-700"
                          : "gradient-bg text-white hover:opacity-90 shadow-md shadow-purple-500/20"
                      }`}
                    >
                      {isFollowing ? (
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
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default FollowListModal;
