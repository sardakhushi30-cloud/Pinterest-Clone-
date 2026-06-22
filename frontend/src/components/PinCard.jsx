import { Link } from "react-router-dom";

const PinCard = ({ pin }) => {
  return (
    <div className="group relative mb-4 break-inside-avoid overflow-hidden rounded-2xl bg-white shadow-sm hover:shadow-xl transition duration-300 cursor-pointer">

      {/* ================= IMAGE ================= */}
      <img
        src={pin.image.url}
        alt={pin.title || "Pin Image"}
        className="w-full object-cover rounded-2xl transition duration-300 group-hover:scale-105"
      />

      {/* ================= HOVER OVERLAY ================= */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-t from-black/70 via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition duration-300 flex flex-col justify-between p-4">

        {/* TOP ACTION */}
        <div className="flex justify-end">

          <Link
            to={`/pin/${pin._id}`}
            className="bg-red-600 hover:bg-red-700 text-white text-xs font-semibold px-4 py-2 rounded-full shadow-md transition"
          >
            View Pin
          </Link>

        </div>

        {/* BOTTOM CONTENT */}
        <div className="text-left">

          <h3 className="text-white font-bold text-sm sm:text-base leading-snug line-clamp-2">
            {pin.title}
          </h3>

          <p className="text-gray-200 text-xs mt-1 line-clamp-2">
            {pin.pin}
          </p>

        </div>

      </div>

      {/* ================= DEFAULT LABEL (VISIBLE WITHOUT HOVER) ================= */}
      <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/60 to-transparent rounded-b-2xl">
        <h4 className="text-white text-sm font-semibold truncate">
          {pin.title}
        </h4>
      </div>

    </div>
  );
};

export default PinCard;