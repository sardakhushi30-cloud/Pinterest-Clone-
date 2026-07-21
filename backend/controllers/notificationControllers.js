import { Notification } from "../models/notificationModels.js";
import TryCatch from "../utils/TryCatch.js";

// Get user notifications
export const getNotifications = TryCatch(async (req, res) => {
  const notifications = await Notification.find({ recipient: req.user._id })
    .sort({ createdAt: -1 })
    .populate("sender", "name userPic")
    .populate("pin", "title image");

  const unreadCount = notifications.filter((n) => !n.read).length;

  res.json({
    notifications,
    unreadCount,
  });
});

// Mark single notification read
export const markNotificationAsRead = TryCatch(async (req, res) => {
  const notification = await Notification.findById(req.params.id);

  if (!notification) {
    return res.status(404).json({ message: "Notification not found" });
  }

  if (notification.recipient.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: "Unauthorized" });
  }

  notification.read = true;
  await notification.save();

  res.json({ message: "Marked as read", notification });
});

// Mark all notifications read
export const markAllAsRead = TryCatch(async (req, res) => {
  await Notification.updateMany(
    { recipient: req.user._id, read: false },
    { read: true }
  );

  res.json({ message: "All notifications marked as read" });
});
