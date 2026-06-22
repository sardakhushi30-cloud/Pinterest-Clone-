import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { PinData } from "../context/PinContext";
import { useUser } from "../context/useUser";
import { Loading } from "../components/Loading";
import { FaTrash, FaEdit, FaArrowLeft } from "react-icons/fa";

const PinPage = () => {
  const { pinId } = useParams();
  const navigate = useNavigate();
  const { user, followUser } = useUser();

  const {
    pin,
    singleLoading,
    fetchPin,
    updatePin,
    deletePin,
    addComment,
    deleteComment,
  } = PinData();

  const [commentText, setCommentText] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editPinDesc, setEditPinDesc] = useState("");

  useEffect(() => {
    fetchPin(pinId);
  }, [pinId]);

  useEffect(() => {
    if (pin) {
      setEditTitle(pin.title);
      setEditPinDesc(pin.pin);
    }
  }, [pin]);

  if (singleLoading || !pin) return <Loading />;

  const isOwner = pin.owner && pin.owner._id === user._id;
  const isFollowing = pin.owner && user.following.includes(pin.owner._id);

  return (
    <div className="min-h-screen bg-[#f6f5f2]">

      {/* ================= BACK BUTTON ================= */}
      <div className="max-w-6xl mx-auto px-4 pt-6">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 hover:text-black transition"
        >
          <FaArrowLeft />
          Back
        </button>
      </div>

      {/* ================= MAIN CARD ================= */}
      <div className="max-w-6xl mx-auto px-4 py-6">

        <div className="grid lg:grid-cols-2 bg-white rounded-3xl shadow-xl overflow-hidden">

          {/* ================= IMAGE SECTION ================= */}
          <div className="bg-black/5 flex items-center justify-center p-4">

            <img
              src={pin.image.url}
              alt={pin.title}
              className="max-h-[650px] w-full object-contain rounded-2xl shadow-md"
            />

          </div>

          {/* ================= DETAILS SECTION ================= */}
          <div className="p-6 flex flex-col justify-between">

            {/* TOP ACTIONS */}
            <div className="flex justify-between items-center mb-4">

              {isOwner && (
                <div className="flex gap-2">
                  <button
                    onClick={() => setIsEditing(!isEditing)}
                    className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 transition"
                  >
                    <FaEdit />
                  </button>

                  <button
                    onClick={() => deletePin(pin._id, navigate)}
                    className="w-10 h-10 flex items-center justify-center rounded-full bg-red-100 text-red-600 hover:bg-red-200 transition"
                  >
                    <FaTrash />
                  </button>
                </div>
              )}

              <a
                href={pin.image.url}
                target="_blank"
                className="bg-black text-white px-4 py-2 rounded-full text-sm hover:bg-gray-800 transition"
              >
                Open Image
              </a>

            </div>

            {/* ================= TITLE / EDIT ================= */}
            {isEditing ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updatePin(pin._id, editTitle, editPinDesc, fetchPin, setIsEditing);
                }}
                className="space-y-3"
              >
                <input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full p-3 border rounded-xl"
                />

                <textarea
                  value={editPinDesc}
                  onChange={(e) => setEditPinDesc(e.target.value)}
                  className="w-full p-3 border rounded-xl h-24"
                />

                <button className="bg-black text-white px-4 py-2 rounded-full">
                  Save Changes
                </button>
              </form>
            ) : (
              <div>
                <h1 className="text-3xl font-bold mb-3">{pin.title}</h1>
                <p className="text-gray-600 leading-relaxed">{pin.pin}</p>
              </div>
            )}

            {/* ================= OWNER SECTION ================= */}
            <div className="mt-6 flex items-center justify-between border-t border-b py-4">

              <Link
                to={isOwner ? "/account" : `/user/${pin.owner?._id}`}
                className="flex items-center gap-3"
              >
                <div className="w-11 h-11 rounded-full bg-red-100 flex items-center justify-center font-bold text-red-600">
                  {pin.owner?.name?.slice(0, 1).toUpperCase()}
                </div>

                <div>
                  <p className="font-semibold">{pin.owner?.name}</p>
                  <p className="text-xs text-gray-500">
                    {pin.owner?.followers?.length || 0} followers
                  </p>
                </div>
              </Link>

              {!isOwner && (
                <button
                  onClick={() => followUser(pin.owner._id, () => fetchPin(pinId))}
                  className={`px-4 py-2 rounded-full text-sm font-semibold ${
                    isFollowing
                      ? "bg-black text-white"
                      : "bg-red-600 text-white"
                  }`}
                >
                  {isFollowing ? "Following" : "Follow"}
                </button>
              )}

            </div>

            {/* ================= COMMENTS ================= */}
            <div className="mt-4">

              <h2 className="font-bold text-lg mb-3">Comments</h2>

              <div className="space-y-3 max-h-52 overflow-y-auto pr-2">

                {pin.comments?.length > 0 ? (
                  pin.comments.map((c) => (
                    <div
                      key={c._id}
                      className="flex justify-between bg-gray-50 p-3 rounded-xl"
                    >
                      <div>
                        <p className="font-semibold text-sm">{c.name}</p>
                        <p className="text-gray-600 text-sm">{c.comment}</p>
                      </div>

                      {c.user === user._id && (
                        <button
                          onClick={() => deleteComment(pin._id, c._id, fetchPin)}
                          className="text-red-500"
                        >
                          <FaTrash size={12} />
                        </button>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-gray-400 text-sm">No comments yet</p>
                )}

              </div>

              {/* COMMENT INPUT */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addComment(pin._id, commentText, setCommentText, fetchPin);
                }}
                className="flex gap-2 mt-4"
              >
                <input
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Write a comment..."
                  className="flex-1 p-3 border rounded-full"
                />

                <button className="bg-black text-white px-4 rounded-full">
                  Send
                </button>
              </form>

            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default PinPage;