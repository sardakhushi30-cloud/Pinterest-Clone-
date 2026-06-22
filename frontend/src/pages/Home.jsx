import { useState } from "react";
import { PinData } from "../context/PinContext";
import { Loading } from "../components/Loading";
import PinCard from "../components/PinCard";
import { Link } from "react-router-dom";
import { FaSearch, FaPlus } from "react-icons/fa";

const Home = () => {
  const { pins, loading } = PinData();
  const [activeTab, setActiveTab] = useState("forYou");

  const Items = ["All", "Design", "Travel", "Food", "Tech", "Art"];

  // 👉 SAMPLE IMAGES (you can replace with backend later)
  const categoryImages = {
  Design: [
    "https://images.unsplash.com/photo-1559028012-481c04fa702d",
    "https://images.unsplash.com/photo-1545239351-1141bd82e8a6",
  ],
    Travel: [
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e",
    "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1",
  ],

  Food: [
    "https://images.unsplash.com/photo-1551218808-94e220e084d2",
    "https://images.unsplash.com/photo-1504674900247-0877df9cc836",
  ],
};

  const trendingImages = [
  "https://images.unsplash.com/photo-1522202176988-66273c2fd55f",
  "https://images.unsplash.com/photo-1519389950473-47ba0277781c",
  "https://images.unsplash.com/photo-1498050108023-c5249f4df085",
];
  const newImages = [
  "https://images.unsplash.com/photo-1521737604893-d14cc237f11d",
  "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",
  "https://images.unsplash.com/photo-1529333166437-7750a6dd5a70",
];

  return (
    <div className="min-h-screen bg-[#f7f5f2]">

      {/* ================= NAVBAR ================= */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">

          {/* LOGO */}
          <Link to="/" className="flex items-center gap-2">
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/0/08/Pinterest-logo.png"
              className="h-8 w-8 object-contain"
              alt="logo"
            />
            <div className="hidden sm:block">
              <p className="font-bold text-red-600 leading-4">Pinterest</p>
              <p className="text-xs text-gray-500">Clone Project</p>
            </div>
          </Link>

          {/* SEARCH */}
          <div className="hidden md:flex items-center bg-gray-100 px-4 py-2 rounded-full w-[420px]">
            <FaSearch className="text-gray-400 mr-2" />
            <input
              type="text"
              placeholder="Search ideas..."
              className="bg-transparent w-full outline-none text-sm"
            />
          </div>

          <Link
            to="/create"
            className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-full text-sm font-semibold"
          >
            <FaPlus size={12} /> Create
          </Link>
        </div>
      </header>

      {/* ================= CATEGORY IMAGES SECTION ================= */}
      <div className="max-w-7xl mx-auto px-6 mt-6 grid gap-6">

        {/* DESIGN */}
        <div>
          <h2 className="text-xl font-bold mb-3">🎨 Design Ideas</h2>
          <div className="grid grid-cols-2 gap-3">
            {categoryImages.Design.map((img, i) => (
              <img
                key={i}
                src={img}
                className="h-40 w-full object-cover rounded-2xl hover:scale-[1.03] transition"
              />
            ))}
          </div>
        </div>

        {/* TRAVEL */}
        <div>
          <h2 className="text-xl font-bold mb-3">✈️ Travel Inspiration</h2>
          <div className="grid grid-cols-2 gap-3">
            {categoryImages.Travel.map((img, i) => (
              <img
                key={i}
                src={img}
                className="h-40 w-full object-cover rounded-2xl hover:scale-[1.03] transition"
              />
            ))}
          </div>
        </div>

        {/* FOOD */}
        <div>
          <h2 className="text-xl font-bold mb-3">🍜 Food Ideas</h2>
          <div className="grid grid-cols-2 gap-3">
            {categoryImages.Food.map((img, i) => (
              <img
                key={i}
                src={img}
                className="h-40 w-full object-cover rounded-2xl hover:scale-[1.03] transition"
              />
            ))}
          </div>
        </div>
      </div>

      {/* ================= TABS ================= */}
      <div className="max-w-7xl mx-auto px-6 mt-10 flex gap-6 text-sm font-medium">
        {["forYou", "trending", "new"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`pb-2 border-b-2 ${
              activeTab === tab
                ? "border-red-600 text-red-600"
                : "border-transparent text-gray-500"
            }`}
          >
            {tab.toUpperCase()}
          </button>
        ))}
      </div>

      {/* ================= TRENDING ================= */}
      {activeTab === "trending" && (
        <div className="max-w-7xl mx-auto px-6 py-8">
          <h2 className="text-2xl font-bold mb-4">🔥 Trending Now</h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {trendingImages.map((img, i) => (
              <img
                key={i}
                src={img}
                className="h-64 w-full object-cover rounded-2xl"
              />
            ))}
          </div>
        </div>
      )}

      {/* ================= NEW ================= */}
      {activeTab === "new" && (
        <div className="max-w-7xl mx-auto px-6 py-8">
          <h2 className="text-2xl font-bold mb-4">🆕 New Pins</h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {newImages.map((img, i) => (
              <img
                key={i}
                src={img}
                className="h-56 w-full object-cover rounded-2xl"
              />
            ))}
          </div>
        </div>
      )}

      {/* ================= FEED ================= */}
      {loading ? (
        <Loading />
      ) : (
        <div className="max-w-7xl mx-auto px-6 py-10">

          <h2 className="text-2xl font-bold mb-6">📌 Your Feed</h2>

          <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 space-y-6">
            {pins?.map((pin, i) => (
              <div key={i} className="break-inside-avoid">
                <PinCard pin={pin} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FLOAT BUTTON */}
      <Link
        to="/create"
        className="fixed bottom-6 right-6 bg-red-600 text-white p-4 rounded-full shadow-lg"
      >
        <FaPlus />
      </Link>
    </div>
  );
};

export default Home;