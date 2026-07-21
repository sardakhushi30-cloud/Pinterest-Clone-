import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { UserData } from "../context/UserContext";
import { PinData } from "../context/PinContext";
import PinCard from "../components/PinCard";
import FollowListModal from "../components/FollowListModal";
import axios from "axios";
import { FiGrid, FiFolder, FiUserPlus, FiUserCheck, FiMessageSquare } from "react-icons/fi";
import { Link } from "react-router-dom";

const UserProfile = () => {
  const { id } = useParams();
  const { user: currentUser, followUser } = UserData();
  const { pins } = PinData();

  const [profileUser, setProfileUser] = useState(null);
  const [boards, setBoards] = useState([]);
  const [activeTab, setActiveTab] = useState("created");
  const [loading, setLoading] = useState(true);
  const [showFollowModal, setShowFollowModal] = useState(null);

  const userPins = pins?.filter(
    (p) => (p.owner?._id || p.owner) === id
  );

  useEffect(() => {
    fetchProfile();
    fetchUserBoards();
  }, [id]);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`/api/user/${id}`);
      setProfileUser(data);
    } catch (error) {
      console.error("Error fetching profile", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserBoards = async () => {
    try {
      const { data } = await axios.get(`/api/board/user/${id}`);
      setBoards(data);
    } catch (error) {
      console.error("Error fetching user boards", error);
    }
  };

  if (loading) {
    return <div className="text-center py-20 text-slate-400">Loading profile...</div>;
  }

  if (!profileUser) {
    return <div className="text-center py-20 text-slate-400">User not found</div>;
  }

  const isFollowing = currentUser?.following?.includes(profileUser._id);
  const isSelf = currentUser?._id === profileUser._id;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Profile Header */}
      <div className="glass-card rounded-3xl p-6 sm:p-10 border border-slate-800 text-center max-w-3xl mx-auto relative mb-10 shadow-2xl">
        <div className="relative inline-block mb-4">
          {profileUser.userPic?.url ? (
            <img
              src={profileUser.userPic.url}
              alt={profileUser.name}
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover ring-4 ring-purple-500/50 mx-auto shadow-xl"
            />
          ) : (
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-gradient-to-tr from-purple-600 via-indigo-600 to-cyan-400 flex items-center justify-center font-extrabold text-white text-3xl mx-auto shadow-xl">
              {profileUser.name?.charAt(0)}
            </div>
          )}
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-white mb-1">
          {profileUser.name}
        </h1>
        <p className="text-slate-300 text-xs sm:text-sm max-w-md mx-auto mb-6 leading-relaxed">
          {profileUser.bio || "Visual enthusiast on MoodNest ✨"}
        </p>

        {/* Action Buttons */}
        {!isSelf && (
          <div className="flex justify-center items-center gap-3 mb-6">
            <button
              onClick={() => followUser(profileUser._id, fetchProfile)}
              className={`text-xs px-6 py-2.5 rounded-full font-bold flex items-center gap-2 transition ${
                isFollowing
                  ? "bg-slate-800 text-slate-300 border border-slate-700 hover:bg-red-500/20 hover:text-red-400"
                  : "gradient-bg text-white shadow-lg"
              }`}
            >
              {isFollowing ? (
                <>
                  <FiUserCheck size={16} /> Following
                </>
              ) : (
                <>
                  <FiUserPlus size={16} /> Follow Creator
                </>
              )}
            </button>

            <Link
              to={`/chat?userId=${profileUser._id}`}
              className="secondary-btn text-xs py-2.5 px-5 flex items-center gap-2 font-bold"
            >
              <FiMessageSquare size={16} /> Message
            </Link>
          </div>
        )}

        {/* Stats */}
        <div className="flex justify-center items-center gap-8 py-3 border-t border-slate-800/80 max-w-xs mx-auto">
          <button
            onClick={() => setShowFollowModal("Followers")}
            className="text-center group"
          >
            <span className="block text-lg font-bold text-white group-hover:text-purple-400 transition">
              {profileUser.followers?.length || 0}
            </span>
            <span className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">
              Followers
            </span>
          </button>

          <div className="w-px h-8 bg-slate-800"></div>

          <button
            onClick={() => setShowFollowModal("Following")}
            className="text-center group"
          >
            <span className="block text-lg font-bold text-white group-hover:text-purple-400 transition">
              {profileUser.following?.length || 0}
            </span>
            <span className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">
              Following
            </span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex justify-center border-b border-slate-800 mb-8">
        <button
          onClick={() => setActiveTab("created")}
          className={`pb-3 px-6 text-sm font-bold flex items-center gap-2 transition border-b-2 ${
            activeTab === "created"
              ? "border-purple-500 text-purple-300"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <FiGrid /> Created ({userPins?.length || 0})
        </button>

        <button
          onClick={() => setActiveTab("boards")}
          className={`pb-3 px-6 text-sm font-bold flex items-center gap-2 transition border-b-2 ${
            activeTab === "boards"
              ? "border-purple-500 text-purple-300"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <FiFolder /> Public Boards ({boards.length})
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === "created" && (
        userPins && userPins.length > 0 ? (
          <div className="masonry-grid">
            {userPins.map((pin) => (
              <PinCard key={pin._id} pin={pin} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 text-slate-400 text-sm">
            {profileUser.name} has not created any pins yet.
          </div>
        )
      )}

      {activeTab === "boards" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {boards.map((b) => (
            <Link
              key={b._id}
              to={`/board/${b._id}`}
              className="glass-card glass-card-hover rounded-3xl p-5 border border-slate-800 block group"
            >
              <div className="w-full h-40 rounded-2xl bg-slate-900 overflow-hidden mb-3 border border-slate-800 flex items-center justify-center">
                {b.coverImage || b.pins?.[0]?.pin?.image?.url ? (
                  <img
                    src={b.coverImage || b.pins[0].pin.image?.url}
                    alt={b.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                ) : (
                  <FiFolder size={36} className="text-purple-400/50" />
                )}
              </div>
              <h3 className="font-bold text-white text-base group-hover:text-purple-300 transition">
                {b.name}
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                {b.pins?.length || 0} pins saved
              </p>
            </Link>
          ))}
        </div>
      )}

      {showFollowModal && (
        <FollowListModal
          userId={profileUser._id}
          title={showFollowModal}
          onClose={() => setShowFollowModal(null)}
        />
      )}
    </div>
  );
};

export default UserProfile;
