import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { UserData } from "../context/UserContext";
import { PinData } from "../context/PinContext";
import PinCard from "../components/PinCard";
import FollowListModal from "../components/FollowListModal";
import { Link } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import {
  FiEdit2,
  FiFolder,
  FiBookmark,
  FiGrid,
  FiLock,
  FiX,
} from "react-icons/fi";

const Account = () => {
  const { user, setUser } = UserData();
  const { pins } = PinData();

  const [activeTab, setActiveTab] = useState("created");
  const [boards, setBoards] = useState([]);
  const [savedPins, setSavedPins] = useState([]);
  const [showFollowModal, setShowFollowModal] = useState(null);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPrev, setAvatarPrev] = useState("");
  const [editLoading, setEditLoading] = useState(false);

  // User uploaded pins
  const userPins = pins?.filter(
    (p) => (p.owner?._id || p.owner) === user?._id
  );

  const fetchBoards = async () => {
    try {
      const { data } = await axios.get("/api/board/user");
      setBoards(data);
    } catch (error) {
      console.error("Error fetching user boards", error);
    }
  };

  const fetchSavedPins = async () => {
    try {
      const { data } = await axios.get("/api/user/saved");
      setSavedPins(data);
    } catch (error) {
      console.error("Error fetching saved pins", error);
    }
  };

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setBio(user.bio || "");
      fetchBoards();
      fetchSavedPins();
    }
  }, [user?._id]);

  const handleAvatarChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      const reader = new FileReader();
      reader.readAsDataURL(selectedFile);
      reader.onloadend = () => {
        setAvatarPrev(reader.result);
        setAvatarFile(selectedFile);
      };
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setEditLoading(true);
    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("bio", bio);
      if (avatarFile) {
        formData.append("file", avatarFile);
      }

      const { data } = await axios.put("/api/user/update", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setUser(data.user);
      setShowEditProfile(false);
      toast.success("Profile updated successfully!");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update profile");
    } finally {
      setEditLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Profile Header Card */}
      <div className="glass-card rounded-3xl p-6 sm:p-10 border border-white/10 text-center max-w-3xl mx-auto relative mb-10 shadow-2xl backdrop-blur-2xl">
        {/* Edit Profile Button (placement preserved) */}
        <button
          onClick={() => setShowEditProfile(true)}
          className="sm:absolute sm:top-6 sm:right-6 mb-4 sm:mb-0 secondary-btn text-xs py-2 px-4 flex items-center gap-1.5 font-bold cursor-pointer mx-auto"
        >
          <FiEdit2 size={14} /> Edit Profile
        </button>

        <div className="relative inline-block mb-4">
          {user.userPic?.url ? (
            <img
              src={user.userPic.url}
              alt={user.name}
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover ring-4 ring-purple-500/50 mx-auto shadow-2xl"
            />
          ) : (
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-gradient-to-tr from-purple-600 via-indigo-600 to-pink-500 flex items-center justify-center font-extrabold text-white text-3xl mx-auto shadow-2xl">
              {user.name?.charAt(0)}
            </div>
          )}
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-white mb-1 tracking-tight">
          {user.name}
        </h1>
        <p className="text-xs text-purple-400 font-bold mb-3">
          {user.email}
        </p>

        <p className="text-slate-300 text-xs sm:text-sm max-w-md mx-auto mb-6 leading-relaxed">
          {user.bio || "Visual enthusiast on MoodNest ✨"}
        </p>

        {/* Follower / Following Stats */}
        <div className="flex justify-center items-center gap-8 py-3.5 border-t border-white/[0.08] max-w-xs mx-auto">
          <button
            onClick={() => setShowFollowModal("Followers")}
            className="text-center group cursor-pointer"
          >
            <span className="block text-lg font-extrabold text-white group-hover:text-purple-400 transition">
              {user.followers?.length || 0}
            </span>
            <span className="text-[11px] text-slate-400 uppercase tracking-wider font-bold">
              Followers
            </span>
          </button>

          <div className="w-px h-8 bg-white/[0.1]"></div>

          <button
            onClick={() => setShowFollowModal("Following")}
            className="text-center group cursor-pointer"
          >
            <span className="block text-lg font-extrabold text-white group-hover:text-purple-400 transition">
              {user.following?.length || 0}
            </span>
            <span className="text-[11px] text-slate-400 uppercase tracking-wider font-bold">
              Following
            </span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex justify-center border-b border-white/[0.08] mb-8 overflow-x-auto">
        <button
          onClick={() => setActiveTab("created")}
          className={`pb-3.5 px-5 sm:px-7 text-xs sm:text-sm font-bold flex items-center gap-2 transition border-b-2 whitespace-nowrap cursor-pointer ${
            activeTab === "created"
              ? "border-purple-500 text-purple-300"
              : "border-transparent text-slate-400 hover:text-white"
          }`}
        >
          <FiGrid size={15} /> Uploaded Pins ({userPins?.length || 0})
        </button>

        <button
          onClick={() => setActiveTab("boards")}
          className={`pb-3.5 px-5 sm:px-7 text-xs sm:text-sm font-bold flex items-center gap-2 transition border-b-2 whitespace-nowrap cursor-pointer ${
            activeTab === "boards"
              ? "border-purple-500 text-purple-300"
              : "border-transparent text-slate-400 hover:text-white"
          }`}
        >
          <FiFolder size={15} /> Created Boards ({boards.length})
        </button>

        <button
          onClick={() => setActiveTab("saved")}
          className={`pb-3.5 px-5 sm:px-7 text-xs sm:text-sm font-bold flex items-center gap-2 transition border-b-2 whitespace-nowrap cursor-pointer ${
            activeTab === "saved"
              ? "border-purple-500 text-purple-300"
              : "border-transparent text-slate-400 hover:text-white"
          }`}
        >
          <FiBookmark size={15} /> Saved Ideas ({savedPins.length})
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
          <div className="text-center py-20 text-slate-400 text-sm glass-card rounded-3xl p-8 max-w-md mx-auto border border-white/10">
            You haven't uploaded any pins yet.
          </div>
        )
      )}

      {activeTab === "boards" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {boards.map((b) => (
            <Link
              key={b._id}
              to={`/board/${b._id}`}
              className="glass-card glass-card-hover rounded-3xl p-5 border border-white/10 block group shadow-xl"
            >
              <div className="w-full h-44 rounded-2xl bg-slate-900/80 overflow-hidden mb-3.5 border border-white/10 flex items-center justify-center relative">
                {b.coverImage || b.pins?.[0]?.pin?.image?.url ? (
                  <img
                    src={b.coverImage || b.pins[0].pin.image?.url}
                    alt={b.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-2xl bg-purple-600/15 flex items-center justify-center text-purple-400">
                    <FiFolder size={32} />
                  </div>
                )}
                {b.isPrivate && (
                  <span className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-slate-950/80 backdrop-blur-md text-slate-300 border border-white/10">
                    <FiLock size={12} />
                  </span>
                )}
              </div>
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-white text-base group-hover:text-purple-300 transition truncate">
                  {b.name}
                </h3>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                {b.pins?.length || 0} pins saved
              </p>
            </Link>
          ))}
          {boards.length === 0 && (
            <div className="col-span-full text-center py-20 text-slate-400 text-sm glass-card rounded-3xl p-8 max-w-md mx-auto border border-white/10">
              No boards created yet.
            </div>
          )}
        </div>
      )}

      {activeTab === "saved" && (
        savedPins.length > 0 ? (
          <div className="masonry-grid">
            {savedPins.map((sp) => (
              <PinCard
                key={sp.pin?._id || sp._id}
                pin={sp.pin}
                saveReason={sp.saveReason}
                customNote={sp.customNote}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 text-slate-400 text-sm glass-card rounded-3xl p-8 max-w-md mx-auto border border-white/10">
            No saved pins yet. Save ideas with your custom reasons!
          </div>
        )
      )}

      {/* Followers / Following Modal */}
      {showFollowModal && (
        <FollowListModal
          userId={user._id}
          title={showFollowModal}
          onClose={() => setShowFollowModal(null)}
        />
      )}

      {/* Edit Profile Modal (Mounted cleanly via Portal) */}
      {showEditProfile &&
        createPortal(
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
            <div className="glass-modal max-w-md w-full rounded-3xl p-6 sm:p-7 border border-white/10 relative shadow-2xl backdrop-blur-2xl">
              <button
                onClick={() => setShowEditProfile(false)}
                className="absolute top-5 right-5 text-slate-400 hover:text-white p-2 rounded-xl hover:bg-white/[0.08] transition cursor-pointer"
              >
                <FiX size={18} />
              </button>
              <h3 className="text-xl font-extrabold text-white mb-5 tracking-tight">Edit Profile</h3>

              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div className="text-center mb-2">
                  <div className="relative inline-block">
                    <img
                      src={avatarPrev || user.userPic?.url || "https://via.placeholder.com/100"}
                      alt="Avatar"
                      className="w-20 h-20 rounded-full object-cover ring-4 ring-purple-500/40 mx-auto mb-2.5 shadow-lg"
                    />
                    <label className="text-xs text-purple-400 hover:text-purple-300 font-bold cursor-pointer transition block">
                      Change Picture
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider block mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="common-input text-xs sm:text-sm font-semibold"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider block mb-1.5">
                    Bio
                  </label>
                  <textarea
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="common-input text-xs leading-relaxed"
                  />
                </div>

                {/* Modal Buttons (placement preserved) */}
                <div className="flex gap-2.5 pt-3 border-t border-white/[0.08]">
                  <button
                    type="button"
                    onClick={() => setShowEditProfile(false)}
                    className="secondary-btn flex-1 text-xs py-2.5 font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={editLoading}
                    className="common-btn flex-1 text-xs py-2.5 font-bold shadow-lg shadow-purple-600/30"
                  >
                    {editLoading ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

export default Account;