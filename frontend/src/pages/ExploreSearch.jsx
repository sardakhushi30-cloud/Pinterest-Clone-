import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import axios from "axios";
import PinCard from "../components/PinCard";
import Loading from "../components/Loading";
import { FiSearch, FiImage, FiUsers, FiFolder } from "react-icons/fi";

const ExploreSearch = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get("query") || "";

  const [query, setQuery] = useState(initialQuery);
  const [activeTab, setActiveTab] = useState("pins");
  const [pins, setPins] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery);
      performSearch(initialQuery);
    } else {
      performSearch("");
    }
  }, [initialQuery]);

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

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearchParams({ query });
    performSearch(query);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Search Header */}
      <div className="mb-8 text-center max-w-2xl mx-auto">
        <h1 className="text-3xl font-extrabold text-white mb-2">
          Explore & Discover
        </h1>
        <p className="text-slate-400 text-xs mb-6">
          Find images, creators, and visual boards tailored to your mood.
        </p>

        <form onSubmit={handleSearchSubmit} className="relative">
          <FiSearch className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search pins, tags, people..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-slate-900/80 border border-slate-700/80 text-white placeholder-slate-400 text-sm rounded-full pl-12 pr-28 py-3.5 outline-none focus:border-purple-500 shadow-xl"
          />
          <button
            type="submit"
            className="common-btn absolute right-2 top-1/2 -translate-y-1/2 py-2 px-5 text-xs font-bold"
          >
            Search
          </button>
        </form>
      </div>

      {/* Tabs */}
      <div className="flex justify-center border-b border-slate-800 mb-8">
        <button
          onClick={() => setActiveTab("pins")}
          className={`pb-3 px-6 text-sm font-bold flex items-center gap-2 transition border-b-2 ${
            activeTab === "pins"
              ? "border-purple-500 text-purple-300"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <FiImage /> Images ({pins.length})
        </button>
        <button
          onClick={() => setActiveTab("users")}
          className={`pb-3 px-6 text-sm font-bold flex items-center gap-2 transition border-b-2 ${
            activeTab === "users"
              ? "border-purple-500 text-purple-300"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <FiUsers /> Creators ({users.length})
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
          <div className="text-center py-16 text-slate-400 text-sm">
            No matching images found for "{query}".
          </div>
        )
      ) : (
        /* Users List */
        users.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {users.map((u) => (
              <Link
                key={u._id}
                to={`/user/${u._id}`}
                className="glass-card glass-card-hover rounded-3xl p-5 text-center border border-slate-800 flex flex-col items-center"
              >
                {u.userPic?.url ? (
                  <img
                    src={u.userPic.url}
                    alt={u.name}
                    className="w-16 h-16 rounded-full object-cover ring-2 ring-purple-500/40 mb-3"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-purple-600 to-cyan-500 flex items-center justify-center font-bold text-white text-xl mb-3">
                    {u.name?.charAt(0)}
                  </div>
                )}
                <h3 className="font-bold text-white text-base hover:text-purple-300 transition">
                  {u.name}
                </h3>
                <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                  {u.bio || "MoodNest Creator"}
                </p>
                <span className="mt-4 text-[11px] font-semibold px-3 py-1 rounded-full bg-purple-600/20 text-purple-300 border border-purple-500/30">
                  {u.followers?.length || 0} Followers
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 text-slate-400 text-sm">
            No matching creators found for "{query}".
          </div>
        )
      )}
    </div>
  );
};

export default ExploreSearch;
