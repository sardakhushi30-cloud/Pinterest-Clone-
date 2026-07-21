import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { PinData } from "../context/PinContext";
import { FiUploadCloud, FiPlus, FiFolder } from "react-icons/fi";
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

  useEffect(() => {
    fetchBoards();
  }, []);

  const fetchBoards = async () => {
    try {
      const { data } = await axios.get("/api/board/user");
      setBoards(data);
    } catch (error) {
      console.error("Failed to load user boards", error);
    }
  };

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
      <div className="glass-card rounded-3xl p-6 sm:p-10 border border-slate-800 shadow-2xl">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-extrabold text-white mb-2">Create New Pin</h1>
          <p className="text-slate-400 text-xs">
            Share your visual inspiration with the MoodNest community.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* File Upload Box */}
          <div className="flex flex-col items-center justify-center">
            {filePrev ? (
              <div className="relative w-full h-80 rounded-2xl overflow-hidden group border border-slate-700">
                <img
                  src={filePrev}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                  <label className="secondary-btn text-xs cursor-pointer">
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
              <label className="w-full h-80 rounded-2xl border-2 border-dashed border-slate-700 hover:border-purple-500 bg-slate-900/40 hover:bg-slate-900/70 transition flex flex-col items-center justify-center p-6 cursor-pointer text-center group">
                <div className="w-16 h-16 rounded-full bg-purple-600/20 text-purple-400 group-hover:scale-110 flex items-center justify-center mb-4 transition">
                  <FiUploadCloud size={32} />
                </div>
                <p className="text-sm font-bold text-white mb-1">
                  Click to upload image
                </p>
                <p className="text-xs text-slate-400">
                  PNG, JPG, WEBP or GIF (Max 10MB)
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

          {/* Form Inputs */}
          <div className="space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-1 block">
                  Title
                </label>
                <input
                  type="text"
                  placeholder="Add a catchy title..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="common-input text-sm font-semibold"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-1 block">
                  Description
                </label>
                <textarea
                  rows={4}
                  placeholder="What is this pin about?"
                  value={pinDesc}
                  onChange={(e) => setPinDesc(e.target.value)}
                  className="common-input text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-1 block">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="common-input text-xs bg-slate-900"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-1 block">
                    Save to Board
                  </label>
                  <select
                    value={selectedBoard}
                    onChange={(e) => setSelectedBoard(e.target.value)}
                    className="common-input text-xs bg-slate-900"
                  >
                    <option value="">(None)</option>
                    {boards.map((b) => (
                      <option key={b._id} value={b._id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="common-btn w-full py-3 text-sm font-bold shadow-xl shadow-purple-600/30"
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