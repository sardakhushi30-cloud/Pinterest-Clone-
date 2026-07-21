import { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";
import { UserData } from "./UserContext";
import axios from "axios";
import toast from "react-hot-toast";

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState(0);
  const { user, isAuth } = UserData();

  // Fetch notifications
  const fetchNotifications = async () => {
    if (!isAuth || !user?._id) return;
    try {
      const { data } = await axios.get("/api/notification");
      setNotifications(data.notifications || []);
      setUnreadNotificationsCount(data.unreadCount || 0);
    } catch (error) {
      console.error("Error fetching notifications:", error);
    }
  };

  const markAllNotificationsRead = async () => {
    try {
      await axios.put("/api/notification/read-all");
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, read: true }))
      );
      setUnreadNotificationsCount(0);
    } catch (error) {
      console.error("Error marking notifications read:", error);
    }
  };

  useEffect(() => {
    if (isAuth && user?._id) {
      fetchNotifications();

      const socketInstance = io({
        query: {
          userId: user._id,
        },
      });

      setSocket(socketInstance);

      socketInstance.on("getOnlineUsers", (users) => {
        setOnlineUsers(users);
      });

      socketInstance.on("newNotification", (notification) => {
        setNotifications((prev) => [notification, ...prev]);
        setUnreadNotificationsCount((prev) => prev + 1);

        // Toast notification preview
        toast.custom(
          (t) => (
            <div
              className={`${
                t.visible ? "animate-enter" : "animate-leave"
              } max-w-md w-full bg-slate-900/90 backdrop-blur-md shadow-2xl rounded-2xl pointer-events-auto flex ring-1 ring-purple-500/30 p-4 text-white gap-3 items-center`}
            >
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center font-bold text-sm">
                🔔
              </div>
              <div className="flex-1">
                <p className="text-xs text-purple-400 font-semibold uppercase tracking-wider">
                  New Notification
                </p>
                <p className="text-sm font-medium text-slate-200">
                  You received a new update!
                </p>
              </div>
            </div>
          ),
          { duration: 4000 }
        );
      });

      return () => {
        socketInstance.close();
      };
    } else {
      if (socket) {
        socket.close();
        setSocket(null);
      }
    }
  }, [isAuth, user?._id]);

  return (
    <SocketContext.Provider
      value={{
        socket,
        onlineUsers,
        notifications,
        unreadNotificationsCount,
        fetchNotifications,
        markAllNotificationsRead,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
