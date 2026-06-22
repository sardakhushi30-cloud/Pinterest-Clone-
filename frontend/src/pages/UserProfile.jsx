import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { useUser } from "../context/useUser";
import { PinData } from "../context/PinContext";
import { Loading } from "../components/Loading";
import PinCard from "../components/PinCard";
import { FaArrowLeft } from "react-icons/fa";

const UserProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser, followUser, setUser } = useUser();
  const { pins } = PinData();

  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Sync logged in user profile
  const syncCurrentUser = async () => {
    try {
      const { data } = await axios.get("/api/user/me");
      setUser(data);
    } catch (error) {
      console.error("Error syncing current user:", error);
    }
  };

  // Fetch the target user's profile
  const fetchUserProfile = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`/api/user/${id}`);
      setUserProfile(data);
    } catch (error) {
      console.error("Error fetching user profile:", error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id === currentUser?._id) {
      navigate("/account");
    } else {
      fetchUserProfile();
    }
  }, [id, currentUser, navigate, fetchUserProfile]);

  if (loading || !userProfile) {
    return <Loading />;
  }

  const isFollowing = currentUser?.following?.includes(userProfile._id);

  const handleFollowToggle = async () => {
    await followUser(userProfile._id, async () => {
      // Refresh target profile user and current user context
      await syncCurrentUser();
      const { data } = await axios.get(`/api/user/${id}`);
      setUserProfile(data);
    });
  };

  // Filter pins created by this user
  const userPins = pins ? pins.filter((pin) => pin.owner === userProfile._id) : [];

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-600 hover:text-red-600 font-medium mb-6 transition"
      >
        <FaArrowLeft /> Back
      </button>

      {/* Profile Info Header */}
      <div className="flex flex-col items-center justify-center mb-10 pb-8 border-b border-gray-200">
        <div className="w-28 h-28 rounded-full bg-red-100 flex items-center justify-center text-red-600 text-4xl font-bold shadow-md">
          {userProfile.name?.slice(0, 1).toUpperCase()}
        </div>

        <h1 className="text-3xl font-extrabold text-gray-900 mt-4">{userProfile.name}</h1>
        <p className="text-gray-500 text-sm mt-1">{userProfile.email}</p>

        {/* Stats */}
        <div className="flex gap-6 mt-4">
          <div className="text-center">
            <span className="font-bold text-gray-900 text-lg">
              {userProfile.followers?.length || 0}
            </span>
            <p className="text-gray-500 text-xs uppercase tracking-wider font-semibold">
              Followers
            </p>
          </div>
          <div className="text-center">
            <span className="font-bold text-gray-900 text-lg">
              {userProfile.following?.length || 0}
            </span>
            <p className="text-gray-500 text-xs uppercase tracking-wider font-semibold">
              Following
            </p>
          </div>
        </div>

        {/* Follow/Unfollow Button */}
        <button
          onClick={handleFollowToggle}
          className={`mt-6 px-6 py-3 rounded-full font-bold text-sm tracking-wide transition shadow-sm ${
            isFollowing
              ? "bg-black text-white hover:bg-gray-800"
              : "bg-red-600 text-white hover:bg-red-700"
          }`}
        >
          {isFollowing ? "Following" : "Follow"}
        </button>
      </div>

      {/* User's Pins Feed */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-6 text-center">
          Pins by {userProfile.name}
        </h2>
        {userPins.length > 0 ? (
          <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-4 space-y-4">
            {userPins.map((pin) => (
              <div key={pin._id} className="break-inside-avoid">
                <PinCard pin={pin} />
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-400 italic py-12">No pins created yet.</p>
        )}
      </div>
    </div>
  );
};

export default UserProfile;
