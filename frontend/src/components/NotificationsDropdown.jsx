import { useSocket } from "../context/SocketContext";
import { FiHeart, FiMessageCircle, FiUserPlus, FiBookmark, FiCheckCircle, FiX } from "react-icons/fi";

const NotificationsDropdown = ({ onClose }) => {
  const { notifications, unreadNotificationsCount, markAllNotificationsRead } = useSocket();

  const getIcon = (type) => {
    switch (type) {
      case "like":
        return <FiHeart className="text-pink-400" size={13} />;
      case "comment":
        return <FiMessageCircle className="text-cyan-400" size={13} />;
      case "follow":
        return <FiUserPlus className="text-purple-400" size={13} />;
      case "save":
        return <FiBookmark className="text-amber-400" size={13} />;
      case "message":
        return <FiMessageCircle className="text-emerald-400" size={13} />;
      default:
        return <FiHeart className="text-purple-400" size={13} />;
    }
  };

  return (
    <div className="absolute right-0 top-14 w-80 sm:w-96 glass-modal rounded-3xl p-4 sm:p-5 shadow-2xl z-50 border border-white/10 animate-fade-in backdrop-blur-2xl">
      <div className="flex justify-between items-center pb-3 border-b border-white/[0.08] mb-3">
        <div className="flex items-center gap-2">
          <h3 className="font-extrabold text-white text-sm sm:text-base">Notifications</h3>
          {unreadNotificationsCount > 0 && (
            <span className="px-2 py-0.5 text-[10px] font-bold bg-purple-600 text-white rounded-full">
              {unreadNotificationsCount}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {unreadNotificationsCount > 0 && (
            <button
              onClick={markAllNotificationsRead}
              className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1 font-bold cursor-pointer transition"
            >
              <FiCheckCircle size={14} /> Mark all read
            </button>
          )}
          {onClose && (
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/[0.08] transition cursor-pointer"
            >
              <FiX size={16} />
            </button>
          )}
        </div>
      </div>

      <div className="max-h-80 overflow-y-auto space-y-2 pr-1">
        {notifications.length === 0 ? (
          <div className="py-8 text-center text-slate-400">
            <p className="text-xs font-semibold">No notifications yet</p>
            <p className="text-[11px] text-slate-500 mt-1">Interactions will appear here</p>
          </div>
        ) : (
          notifications.map((n) => (
            <div
              key={n._id}
              className={`p-3 rounded-2xl flex items-start gap-3 transition ${
                n.read ? "bg-white/[0.02] opacity-75" : "bg-purple-600/10 border border-purple-500/20"
              }`}
            >
              <div className="relative shrink-0">
                {n.sender?.userPic?.url ? (
                  <img
                    src={n.sender.userPic.url}
                    alt={n.sender.name}
                    className="w-9 h-9 rounded-full object-cover ring-2 ring-purple-500/40"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center font-bold text-white text-xs shadow">
                    {n.sender?.name?.charAt(0) || "U"}
                  </div>
                )}
                <div className="absolute -bottom-1 -right-1 bg-slate-900 p-1 rounded-full text-xs shadow-md border border-white/10">
                  {getIcon(n.type)}
                </div>
              </div>

              <div className="flex-1 text-xs min-w-0">
                <p className="text-slate-200 leading-snug">
                  <span className="font-bold text-white">{n.sender?.name || "Someone"}</span>{" "}
                  {n.type === "like" && "liked your pin."}
                  {n.type === "comment" && `commented: "${n.messageText}"`}
                  {n.type === "follow" && "started following you."}
                  {n.type === "save" && "saved your pin."}
                  {n.type === "message" && `sent you a message: "${n.messageText}"`}
                </p>
                <span className="text-[10px] text-slate-400 mt-1 block">
                  {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              {n.pin?.image?.url && (
                <img
                  src={n.pin.image.url}
                  alt={n.pin.title}
                  className="w-10 h-10 rounded-xl object-cover shrink-0 border border-white/10"
                />
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default NotificationsDropdown;
