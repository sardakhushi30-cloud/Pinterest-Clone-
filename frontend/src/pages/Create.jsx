import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { PinData } from "../context/PinContext";
import { FiUploadCloud, FiPlus, FiFolder, FiCheck } from "react-icons/fi";
import axios from "axios";
import toast from "react-hot-toast";

const CATEGORIES = [
  "General",
  "Design",
  "Photography",
  "Art",
  "Tech",
  "Architecture",
  "Fashion",
  "College",
  "Travel",
];

const Create = () => {
  const [title, setTitle] = useState("");
  const [pinDesc, setPinDesc] = useState("");
  const [category, setCategory] = useState("Design");
  const [file, setFile] = useState("");
  const [filePrev, setFilePrev] = useState("");
  const [boards, setBoards] = useState([]);
  const [selectedBoard, setSelectedBoard] = useState("");
  const [loading, setLoading] = useState(false);

  const { addPin } = PinData();
  const navigate = useNavigate();

  const fetchBoards = async () => {
    try {
      const { data } = await axios.get("/api/board/user");
      setBoards(data);
    } catch (error) {
      console.error("Failed to load user boards", error);
    }
  };

  useEffect(() => {
    fetchBoards();
  }, []);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      const reader = new FileReader();
      reader.readAsDataURL(selectedFile);
      reader.onloadend = () => {
        setFilePrev(reader.result);
        setFile(selectedFile);
      };
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return toast.error("Please upload an image");
    if (!title.trim()) return toast.error("Please add a title");
    if (!pinDesc.trim()) return toast.error("Please add a description");

    setLoading(true);
    const formData = new FormData();
    formData.append("title", title);
    formData.append("pin", pinDesc);
    formData.append("category", category);
    formData.append("file", file);

    if (selectedBoard) {
      formData.append("boardId", selectedBoard);
    }

    await addPin(formData, setFilePrev, setFile, setTitle, setPinDesc, navigate);
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="glass-card rounded-3xl p-6 sm:p-10 border border-white/10 shadow-2xl backdrop-blur-2xl">
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-600/10 border border-purple-500/20 text-purple-300 text-xs font-bold mb-3">
            <FiPlus /> New Creation
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-2 tracking-tight">
            Create New Pin
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm">
            Share your visual inspiration with the MoodNest community.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          {/* File Upload Box (placement preserved) */}
          <div className="flex flex-col items-center justify-center">
            {filePrev ? (
              <div className="relative w-full h-80 sm:h-96 rounded-3xl overflow-hidden group border border-white/10 shadow-xl bg-slate-900/60">
                <img
                  src={filePrev}
                  alt="Preview"
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <div className="absolute inset-0 bg-slate-950/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-xs">
                  <label className="secondary-btn text-xs font-bold cursor-pointer py-2 px-4 shadow-lg">
                    Change Image
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            ) : (
              <label className="w-full h-80 sm:h-96 rounded-3xl border-2 border-dashed border-white/15 hover:border-purple-500/60 bg-white/[0.02] hover:bg-white/[0.05] transition-all flex flex-col items-center justify-center p-6 cursor-pointer text-center group shadow-inner">
                <div className="w-16 h-16 rounded-2xl bg-purple-600/20 text-purple-400 group-hover:scale-110 flex items-center justify-center mb-4 transition duration-300 shadow-md">
                  <FiUploadCloud size={32} />
                </div>
                <p className="text-sm font-bold text-white mb-1">
                  Click to upload image
                </p>
                <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
                  High-quality JPG, PNG, WEBP or GIF recommended
                </p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {/* Form Inputs (placement preserved) */}
          <div className="space-y-4 flex flex-col justify-between h-full">
            <div className="space-y-4">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1.5 block">
                  Title
                </label>
                <input
                  type="text"
                  placeholder="Give your pin an inspiring title..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="common-input text-sm font-semibold"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1.5 block">
                  Description
                </label>
                <textarea
                  rows={4}
                  placeholder="What is this pin about? Add details, aesthetic vibe, or context..."
                  value={pinDesc}
                  onChange={(e) => setPinDesc(e.target.value)}
                  className="common-input text-xs leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1.5 block">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="common-input text-xs bg-slate-900 border border-white/10"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c} className="bg-slate-900 text-white">
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-1.5 block">
                    Save to Board
                  </label>
                  <select
                    value={selectedBoard}
                    onChange={(e) => setSelectedBoard(e.target.value)}
                    className="common-input text-xs bg-slate-900 border border-white/10"
                  >
                    <option value="" className="bg-slate-900 text-white">(None)</option>
                    {boards.map((b) => (
                      <option key={b._id} value={b._id} className="bg-slate-900 text-white">
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Submit Button (placement preserved) */}
            <button
              type="submit"
              disabled={loading}
              className="common-btn w-full py-3.5 text-sm font-bold shadow-xl shadow-purple-600/30 mt-4 cursor-pointer"
            >
              {loading ? "Publishing Pin..." : "Publish Pin"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Create;