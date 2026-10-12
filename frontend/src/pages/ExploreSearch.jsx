import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import axios from "axios";
import PinCard from "../components/PinCard";
import Loading from "../components/Loading";
import { FiSearch, FiImage, FiUsers, FiCompass } from "react-icons/fi";

const ExploreSearch = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get("query") || "";

  const [query, setQuery] = useState(initialQuery);
  const [activeTab, setActiveTab] = useState("pins");
  const [pins, setPins] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  const performSearch = async (searchTerm) => {
    setLoading(true);
    try {
      if (activeTab === "pins" || !searchTerm) {
        const { data: pinsData } = await axios.get(
          `/api/pin/search?query=${encodeURIComponent(searchTerm)}`
        );
        setPins(pinsData);
      }
      
      if (searchTerm) {
        const { data: usersData } = await axios.get(
          `/api/user/search?query=${encodeURIComponent(searchTerm)}`
        );
        setUsers(usersData);
      }
    } catch (error) {
      console.error("Search error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery);
      performSearch(initialQuery);
    } else {
      performSearch("");
    }
  }, [initialQuery]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearchParams({ query });
    performSearch(query);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Search Header */}
      <div className="mb-10 text-center max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-600/10 border border-purple-500/20 text-purple-300 text-xs font-bold mb-4">
          <FiCompass /> Discover MoodNest
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-3 tracking-tight">
          Explore Visual Inspiration
        </h1>
        <p className="text-slate-400 text-xs sm:text-sm mb-6 leading-relaxed">
          Find aesthetic ideas, boards, and fellow creators to follow.
        </p>

        {/* Search Input Bar */}
        <form onSubmit={handleSearchSubmit} className="relative w-full">
          <div className="flex items-center w-full bg-slate-900/90 border border-white/10 rounded-full p-1.5 focus-within:border-purple-500 focus-within:ring-2 focus-within:ring-purple-500/20 shadow-2xl backdrop-blur-xl transition">
            <span className="pl-4 pr-2 text-slate-400 flex items-center shrink-0">
              <FiSearch size={19} />
            </span>
            <input
              type="text"
              placeholder="Search pins, tags, people..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1 bg-transparent border-0 outline-none text-white placeholder-slate-400 text-sm px-2 py-2 sm:py-2.5 min-w-0"
            />
            <button
              type="submit"
              className="common-btn py-2 sm:py-2.5 px-5 sm:px-6 text-xs font-bold rounded-full cursor-pointer shadow-lg shadow-purple-600/30 shrink-0"
            >
              Search
            </button>
          </div>
        </form>
      </div>

      {/* Tabs */}
      <div className="flex justify-center border-b border-white/[0.08] mb-8">
        <button
          onClick={() => setActiveTab("pins")}
          className={`pb-3.5 px-6 sm:px-8 text-xs sm:text-sm font-bold flex items-center gap-2 transition border-b-2 cursor-pointer ${
            activeTab === "pins"
              ? "border-purple-500 text-purple-300"
              : "border-transparent text-slate-400 hover:text-white"
          }`}
        >
          <FiImage size={16} /> Images ({pins.length})
        </button>
        <button
          onClick={() => setActiveTab("users")}
          className={`pb-3.5 px-6 sm:px-8 text-xs sm:text-sm font-bold flex items-center gap-2 transition border-b-2 cursor-pointer ${
            activeTab === "users"
              ? "border-purple-500 text-purple-300"
              : "border-transparent text-slate-400 hover:text-white"
          }`}
        >
          <FiUsers size={16} /> Creators ({users.length})
        </button>
      </div>

      {/* Search Results */}
      {loading ? (
        <Loading />
      ) : activeTab === "pins" ? (
        pins.length > 0 ? (
          <div className="masonry-grid">
            {pins.map((pin) => (
              <PinCard key={pin._id} pin={pin} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 text-slate-400 text-sm glass-card rounded-3xl p-8 max-w-md mx-auto border border-white/10">
            No matching images found for "{query}".
          </div>
        )
      ) : (
        /* Users List */
        users.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {users.map((u) => (
              <Link
                key={u._id}
                to={`/user/${u._id}`}
                className="glass-card glass-card-hover rounded-3xl p-6 text-center border border-white/10 flex flex-col items-center group shadow-xl"
              >
                {u.userPic?.url ? (
                  <img
                    src={u.userPic.url}
                    alt={u.name}
                    className="w-16 h-16 rounded-full object-cover ring-2 ring-purple-500/40 mb-3 group-hover:scale-105 transition duration-300"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 flex items-center justify-center font-extrabold text-white text-xl mb-3 shadow-lg group-hover:scale-105 transition duration-300">
                    {u.name?.charAt(0)}
                  </div>
                )}
                <h3 className="font-bold text-white text-base group-hover:text-purple-300 transition">
                  {u.name}
                </h3>
                <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                  {u.bio || "MoodNest Visual Creator"}
                </p>
                <span className="mt-4 text-[11px] font-bold px-3 py-1 rounded-full bg-purple-600/20 text-purple-300 border border-purple-500/30">
                  {u.followers?.length || 0} Followers
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 text-slate-400 text-sm glass-card rounded-3xl p-8 max-w-md mx-auto border border-white/10">
            No matching creators found for "{query}".
          </div>
        )
      )}
    </div>
  );
};

export default ExploreSearch;
