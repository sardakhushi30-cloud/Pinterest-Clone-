import { useState, useEffect } from "react";
import { PinData } from "../context/PinContext";
import PinCard from "../components/PinCard";
import Loading from "../components/Loading";
import { FiCompass, FiZap, FiPlus } from "react-icons/fi";
import { Link } from "react-router-dom";

const CATEGORIES = [
  "All",
  "Design",
  "Photography",
  "Art",
  "Tech",
  "Architecture",
  "Fashion",
  "College",
  "Travel",
];

const Home = () => {
  const { pins, loading } = PinData();
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredPins = selectedCategory === "All"
    ? pins
    : pins.filter((p) => (p.category || "General").toLowerCase() === selectedCategory.toLowerCase());

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      
      {/* Category Pills Header */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-none mb-6">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-2 shrink-0 flex items-center gap-1">
          <FiCompass /> Explore:
        </span>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
              selectedCategory === cat
                ? "gradient-bg text-white shadow-lg shadow-purple-600/30 scale-105"
                : "bg-slate-900/60 text-slate-300 hover:bg-slate-800 border border-slate-800"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Main Pins Feed */}
      {loading ? (
        <Loading />
      ) : filteredPins && filteredPins.length > 0 ? (
        <div className="masonry-grid">
          {filteredPins.map((pin) => (
            <PinCard key={pin._id} pin={pin} />
          ))}
        </div>
      ) : (
        <div className="py-20 text-center glass-card rounded-3xl p-8 max-w-md mx-auto my-10 border border-slate-800">
          <div className="w-16 h-16 rounded-full bg-purple-600/20 text-purple-400 flex items-center justify-center mx-auto mb-4 text-2xl">
            <FiZap />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">No Pins Found</h3>
          <p className="text-slate-400 text-xs mb-6">
            Be the first to share an inspiring idea in {selectedCategory !== "All" ? selectedCategory : "MoodNest"}!
          </p>
          <Link to="/create" className="common-btn py-2.5 px-6 text-xs font-bold">
            <FiPlus size={16} /> Create New Pin
          </Link>
        </div>
      )}
    </div>
  );
};

export default Home;