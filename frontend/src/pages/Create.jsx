import { useRef, useState } from "react";
import { FaCloudUploadAlt, FaTimes } from "react-icons/fa";
import { PinData } from "../context/PinContext";
import { useNavigate } from "react-router-dom";
import { Loading } from "../components/Loading";

const Create = () => {
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const { addPin, loading } = PinData();

  const [file, setFile] = useState("");
  const [filePrev, setFilePrev] = useState("");
  const [title, setTitle] = useState("");
  const [pin, setPin] = useState("");

  const handleClick = () => {
    inputRef.current.click();
  };

  const changeFileHandler = (e) => {
    const fileObj = e.target.files[0];
    if (!fileObj) return;

    const reader = new FileReader();
    reader.readAsDataURL(fileObj);
    reader.onloadend = () => {
      setFilePrev(reader.result);
      setFile(fileObj);
    };
  };

  const addPinHandler = (e) => {
    e.preventDefault();

    if (!file) {
      alert("Please choose an image first!");
      return;
    }

    const formData = new FormData();
    formData.append("title", title);
    formData.append("pin", pin);
    formData.append("file", file);

    addPin(formData, setFilePrev, setFile, setTitle, setPin, navigate);
  };

  const clearFile = (e) => {
    e.stopPropagation();
    setFile("");
    setFilePrev("");
  };

  if (loading) return <Loading />;

  return (
    <div className="min-h-screen bg-[#f7f5f2] py-10 px-4">

      {/* HEADER */}
      <div className="max-w-5xl mx-auto text-center mb-10">
        <h1 className="text-4xl font-black text-gray-900">
          Create Your Inspiration Pin
        </h1>
        <p className="text-gray-500 mt-2">
          Upload, describe, and share your creative idea with the world
        </p>
      </div>

      {/* MAIN CARD */}
      <div className="max-w-5xl mx-auto bg-white rounded-3xl shadow-2xl overflow-hidden">

        <form onSubmit={addPinHandler} className="grid md:grid-cols-2">

          {/* ================= LEFT IMAGE UPLOAD ================= */}
          <div className="bg-gradient-to-br from-red-50 to-orange-50 p-6 flex items-center justify-center">

            <div
              onClick={handleClick}
              className={`relative w-full h-[420px] border-2 border-dashed rounded-2xl flex items-center justify-center cursor-pointer overflow-hidden transition ${
                filePrev
                  ? "border-transparent"
                  : "border-gray-300 hover:border-red-500"
              }`}
            >
              <input
                ref={inputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={changeFileHandler}
              />

              {/* IMAGE PREVIEW */}
              {filePrev ? (
                <>
                  <img
                    src={filePrev}
                    alt="preview"
                    className="w-full h-full object-cover"
                  />

                  <button
                    type="button"
                    onClick={clearFile}
                    className="absolute top-4 right-4 bg-black/70 text-white p-2 rounded-full hover:bg-black"
                  >
                    <FaTimes />
                  </button>
                </>
              ) : (
                <div className="text-center p-6">
                  <FaCloudUploadAlt className="text-red-500 text-5xl mx-auto mb-4" />
                  <p className="font-bold text-gray-700">
                    Drag & Drop or Click to Upload
                  </p>
                  <p className="text-sm text-gray-400 mt-2">
                    PNG, JPG, JPEG up to 10MB
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* ================= RIGHT FORM ================= */}
          <div className="p-8 flex flex-col justify-between">

            <div className="space-y-6">

              {/* TITLE */}
              <div>
                <label className="text-sm font-semibold text-gray-700">
                  Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter pin title"
                  className="w-full mt-2 p-3 border rounded-xl focus:ring-2 focus:ring-red-400 outline-none"
                  required
                />
              </div>

              {/* DESCRIPTION */}
              <div>
                <label className="text-sm font-semibold text-gray-700">
                  Description
                </label>
                <textarea
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="Describe your idea..."
                  className="w-full mt-2 p-3 border rounded-xl h-40 resize-none focus:ring-2 focus:ring-red-400 outline-none"
                  required
                />
              </div>
            </div>

            {/* BUTTON */}
            <button
              type="submit"
              disabled={loading || !file}
              className="mt-8 w-full bg-gradient-to-r from-red-500 to-orange-500 text-white py-3 rounded-xl font-semibold hover:opacity-90 transition disabled:opacity-50"
            >
              {loading ? "Publishing..." : "Publish Pin"}
            </button>

          </div>
        </form>
      </div>
    </div>
  );
};

export default Create;