import { PinData } from "../context/PinContext";
import PinCard from "../components/PinCard";
import toast from "react-hot-toast";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { UserData } from "../context/UserContext";

const Account = ({ user }) => {
  const navigate = useNavigate();
  const { setIsAuth, setUser } = UserData();

  const logoutHandler = async () => {
    try {
      const { data } = await axios.get("/api/user/logout");
      toast.success(data.message);
      setIsAuth(false);
      setUser(null);
      navigate("/login");
    } catch (error) {
      toast.error(error.response?.data?.message || "Logout failed");
    }
  };

  const { pins } = PinData();

  const userPins = pins ? pins.filter((pin) => pin.owner === user._id) : [];

  return (
    <div className="min-h-screen bg-[#f7f5f2]">

      {/* ================= PROFILE HEADER ================= */}
      <div className="bg-gradient-to-r from-red-500 via-rose-500 to-orange-400 text-white">

        <div className="max-w-6xl mx-auto px-6 py-14 text-center">

          {/* AVATAR */}
          <div className="w-28 h-28 mx-auto rounded-full bg-white/20 flex items-center justify-center text-4xl font-black shadow-lg backdrop-blur-md">
            {user?.name?.slice(0, 1).toUpperCase()}
          </div>

          {/* NAME */}
          <h1 className="text-3xl font-bold mt-4">
            {user?.name}
          </h1>

          <p className="text-white/80 text-sm">
            {user?.email}
          </p>

          {/* STATS */}
          <div className="flex justify-center gap-10 mt-6">

            <div>
              <p className="text-2xl font-bold">
                {user?.followers?.length || 0}
              </p>
              <p className="text-xs uppercase tracking-wider text-white/80">
                Followers
              </p>
            </div>

            <div>
              <p className="text-2xl font-bold">
                {user?.following?.length || 0}
              </p>
              <p className="text-xs uppercase tracking-wider text-white/80">
                Following
              </p>
            </div>

            <div>
              <p className="text-2xl font-bold">
                {userPins.length}
              </p>
              <p className="text-xs uppercase tracking-wider text-white/80">
                Pins
              </p>
            </div>

          </div>

          {/* LOGOUT BUTTON */}
          <button
            onClick={logoutHandler}
            className="mt-6 bg-white text-red-600 font-semibold px-6 py-2 rounded-full hover:bg-gray-100 transition"
          >
            Logout
          </button>

        </div>
      </div>

      {/* ================= USER PINS ================= */}
      <div className="max-w-7xl mx-auto px-6 py-10">

        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800">
            Your Creations
          </h2>

          <button
            onClick={() => navigate("/create")}
            className="bg-red-600 text-white px-4 py-2 rounded-full text-sm hover:bg-red-700 transition"
          >
            + Create Pin
          </button>
        </div>

        {/* PIN GRID */}
        {userPins.length > 0 ? (
          <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-5 space-y-5">

            {userPins.map((pin) => (
              <div
                key={pin._id}
                className="break-inside-avoid transform hover:scale-[1.02] transition duration-300"
              >
                <PinCard pin={pin} />
              </div>
            ))}

          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-2xl shadow">

            <p className="text-gray-400 text-lg">
              No pins created yet
            </p>

            <button
              onClick={() => navigate("/create")}
              className="mt-4 bg-gradient-to-r from-red-500 to-orange-500 text-white px-6 py-2 rounded-full font-medium hover:opacity-90"
            >
              Create Your First Pin
            </button>

          </div>
        )}

      </div>
    </div>
  );
};

export default Account;